#!/usr/bin/env bash
# Sets up everything the app needs on Google's side, in one go, from Google Cloud Shell.
# Claude gives the owner the exact command to paste (setup/command.mjs), with this script
# inside it and the values filled in.
#
# It creates (or finds, when run again) a free Firebase project on the Spark plan, with
# no billing account, so no bill is ever possible:
#   1. the project, with Firebase added;
#   2. the database (Firestore), in the chosen region;
#   3. the web app, with Google sign-in turned on and the sign-in addresses set;
#   4. the website (Firebase Hosting);
#   5. the deploy credential: GitHub may deploy, from this repository's Deploy workflow on
#      main only. No key is ever created (Workload Identity Federation).
# It ends by printing one line for the owner to paste back to Claude.
#
# Safe to run again: each step checks what already exists.
set -euo pipefail

usage() {
  echo "Usage: bash google-cloud.sh --project ID --name NAME --region REGION --repo OWNER/NAME --repo-id N --owner-id N"
  exit 1
}

while [ $# -gt 0 ]; do
  case "$1" in
    --project) PROJECT="$2"; shift 2 ;;
    --name) NAME="$2"; shift 2 ;;
    --region) REGION="$2"; shift 2 ;;
    --repo) REPO="$2"; shift 2 ;;
    --repo-id) REPO_ID="$2"; shift 2 ;;
    --owner-id) OWNER_ID="$2"; shift 2 ;;
    *) usage ;;
  esac
done
[ -n "${PROJECT:-}" ] && [ -n "${NAME:-}" ] && [ -n "${REGION:-}" ] && [ -n "${REPO:-}" ] \
  && [ -n "${REPO_ID:-}" ] && [ -n "${OWNER_ID:-}" ] || usage

SA_NAME=github-deploy
SA="$SA_NAME@$PROJECT.iam.gserviceaccount.com"
POOL=github
PROVIDER=github-repo
SIGN_IN=enabled

step() { printf '\n\033[1m%s\033[0m\n' "$1"; }
ok() { printf '  \033[32m✓\033[0m %s\n' "$1"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$1"; }
fail() {
  printf '  \033[31m✗\033[0m %s\n' "$1"
  printf '\nSetup stopped. Select everything above with the mouse, right-click, Copy, and paste it to Claude.\n'
  exit 1
}

# Retries a command: a new account or permission can take a minute to reach every part
# of Google Cloud.
retry() {
  local n
  for n in 1 2 3 4 5 6; do
    if "$@" >/dev/null 2>/tmp/setup-error; then return 0; fi
    sleep $((n * 10))
  done
  cat /tmp/setup-error >&2
  return 1
}

# Calls a Google API as the signed-in account. Prints the response; fails on an error
# unless the status is in ALLOW (space-separated).
api() {
  local method="$1" url="$2" body="${3:-}" allow="${ALLOW:-}" out status
  out=$(curl -sS -X "$method" "$url" \
    -H "Authorization: Bearer $(gcloud auth print-access-token)" \
    -H "x-goog-user-project: $PROJECT" \
    -H 'Content-Type: application/json' \
    ${body:+--data "$body"} -w '\n%{http_code}')
  status="${out##*$'\n'}"
  out="${out%$'\n'*}"
  if [[ "$status" != 2* && " $allow " != *" $status "* ]]; then
    echo "$out" >&2
    return 1
  fi
  echo "$out"
}

# Waits for a long-running Firebase operation to finish.
wait_for() {
  local name="$1" result
  for _ in $(seq 1 60); do
    result=$(api GET "https://firebase.googleapis.com/v1beta1/$name")
    if [ "$(jq -r '.done // false' <<<"$result")" = true ]; then
      if jq -e '.error' <<<"$result" >/dev/null; then
        jq -r '.error.message' <<<"$result" >&2
        return 1
      fi
      echo "$result"
      return 0
    fi
    sleep 5
  done
  echo "Timed out waiting for $name" >&2
  return 1
}

ACCOUNT=$(gcloud config get-value account 2>/dev/null)
[ -n "$ACCOUNT" ] || fail "Not signed in to Google Cloud. Open Cloud Shell from console.cloud.google.com."
echo "Setting up $NAME as $ACCOUNT"

step "1. The project"
if gcloud projects describe "$PROJECT" >/dev/null 2>&1; then
  ok "Project $PROJECT already exists"
else
  # No --name: Google allows only a few characters there. The app's name goes on the web app.
  gcloud projects create "$PROJECT" >/dev/null 2>/tmp/setup-error \
    || { cat /tmp/setup-error; fail "Couldn't create the project"; }
  ok "Created project $PROJECT (free Spark plan, no billing)"
fi
gcloud config set project "$PROJECT" >/dev/null 2>&1
NUMBER=$(gcloud projects describe "$PROJECT" --format 'value(projectNumber)') \
  || fail "Couldn't read the project"
if ! BILLING=$(gcloud billing projects describe "$PROJECT" --format 'value(billingAccountName)' 2>/dev/null); then
  warn "Couldn't check billing. The app is meant for the free plan: make sure the project has no billing account."
elif [ -n "$BILLING" ]; then
  warn "This project has a billing account. The app is meant for the free plan: remove billing in the console to be sure no bill is possible."
fi

retry gcloud services enable firebase.googleapis.com firestore.googleapis.com \
  identitytoolkit.googleapis.com firebasehosting.googleapis.com firebaserules.googleapis.com \
  iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com \
  cloudresourcemanager.googleapis.com serviceusage.googleapis.com \
  || fail "Couldn't turn on the services the app needs"
ok "Services turned on"

if ALLOW=404 api GET "https://firebase.googleapis.com/v1beta1/projects/$PROJECT" | jq -e '.projectId' >/dev/null 2>&1; then
  ok "Firebase already added"
else
  op=$(api POST "https://firebase.googleapis.com/v1beta1/projects/$PROJECT:addFirebase" '{}') \
    || fail "Couldn't add Firebase. If it mentions terms of service: open console.firebase.google.com once, accept the terms, then run this again."
  wait_for "$(jq -r '.name' <<<"$op")" >/dev/null || fail "Couldn't add Firebase"
  ok "Firebase added"
fi

step "2. The database"
if gcloud firestore databases describe --database '(default)' >/dev/null 2>&1; then
  ok "Database already exists"
else
  retry gcloud firestore databases create --database '(default)' --location "$REGION" --type firestore-native \
    || fail "Couldn't create the database"
  ok "Database created in $REGION, locked until the app's rules are published"
fi

step "3. The web app and Google sign-in"
apps=$(api GET "https://firebase.googleapis.com/v1beta1/projects/$PROJECT/webApps") \
  || fail "Couldn't read the web apps"
APP_ID=$(jq -r '.apps[0].appId // empty' <<<"$apps")
if [ -n "$APP_ID" ]; then
  ok "Web app already registered"
else
  op=$(api POST "https://firebase.googleapis.com/v1beta1/projects/$PROJECT/webApps" \
    "$(jq -n --arg name "$NAME" '{displayName: $name}')") || fail "Couldn't register the web app"
  APP_ID=$(wait_for "$(jq -r '.name' <<<"$op")" | jq -r '.response.appId') || fail "Couldn't register the web app"
  ok "Web app registered"
fi
CONFIG=$(api GET "https://firebase.googleapis.com/v1beta1/projects/$PROJECT/webApps/$APP_ID/config") \
  || fail "Couldn't read the web app's settings"
API_KEY=$(jq -r '.apiKey' <<<"$CONFIG")

# Google sign-in, with the app's own address allowed to finish signing in (phones need it).
signin=$(jq -n --arg app "$APP_ID" --arg name "$NAME" --arg email "$ACCOUNT" \
  --arg parent "projects/$PROJECT" --arg uri "https://$PROJECT.web.app/__/auth/handler" '{
  appNamespace: $app, displayName: $name, parent: $parent, webInput: {},
  firebaseAuthInput: {
    googleSigninProviderMode: "PROVIDER_ENABLED",
    googleSigninProviderConfig: { publicDisplayName: $name, customerSupportEmail: $email, oauthRedirectUris: [$uri] }
  }
}')
if op=$(api POST "https://firebase.googleapis.com/v1alpha/firebase:provisionFirebaseApp" "$signin" 2>/tmp/setup-error) \
  && wait_for "$(jq -r '.name' <<<"$op")" >/dev/null 2>>/tmp/setup-error; then
  ok "Google sign-in turned on"
else
  SIGN_IN=manual
  warn "Couldn't turn on Google sign-in automatically. Claude will give you a link to do it by hand."
  sed 's/^/    /' /tmp/setup-error
fi

# Only the app's own addresses may sign in: not localhost.
if ALLOW='400 404' api PATCH "https://identitytoolkit.googleapis.com/admin/v2/projects/$PROJECT/config?updateMask=authorizedDomains" \
  "$(jq -n --arg p "$PROJECT" '{authorizedDomains: [($p + ".web.app"), ($p + ".firebaseapp.com")]}')" \
  | jq -e '.authorizedDomains' >/dev/null 2>&1; then
  ok "Sign-in allowed only from the app's own address"
else
  warn "Couldn't set the sign-in addresses. Claude will tell you what to check."
  SIGN_IN=manual
fi

step "4. The website"
if ALLOW=409 api POST "https://firebasehosting.googleapis.com/v1beta1/projects/$PROJECT/sites?siteId=$PROJECT" '{}' >/dev/null; then
  ok "Website ready at https://$PROJECT.web.app"
else
  fail "Couldn't set up the website"
fi

step "5. The deploy credential"
if gcloud iam service-accounts describe "$SA" >/dev/null 2>&1; then
  ok "Deploy account already exists"
else
  gcloud iam service-accounts create "$SA_NAME" \
    --display-name "GitHub deploy: app and rules, no data access" >/dev/null \
    || fail "Couldn't create the deploy account"
  ok "Deploy account created"
fi
for ROLE in roles/firebasehosting.admin roles/firebaserules.admin \
  roles/serviceusage.serviceUsageConsumer roles/serviceusage.serviceUsageViewer; do
  retry gcloud projects add-iam-policy-binding "$PROJECT" --member "serviceAccount:$SA" \
    --role "$ROLE" --condition None || fail "Couldn't give the deploy account $ROLE"
done
ok "Deploy account may publish the app and the rules, and read no data"

if ! gcloud iam workload-identity-pools describe "$POOL" --location global >/dev/null 2>&1; then
  retry gcloud iam workload-identity-pools create "$POOL" --location global --display-name "GitHub" \
    || fail "Couldn't create the GitHub connection"
fi
CONDITION="assertion.repository_id == '$REPO_ID' && assertion.repository_owner_id == '$OWNER_ID' && assertion.job_workflow_ref == '$REPO/.github/workflows/deploy.yml@refs/heads/main' && assertion.event_name == 'workflow_run' && assertion.ref == 'refs/heads/main'"
# Short subject (Google allows 127 bytes), and the repository by ID, which survives a rename.
MAPPING="google.subject=assertion.repository_id+':'+assertion.ref,attribute.repository_id=assertion.repository_id,attribute.ref=assertion.ref"
if gcloud iam workload-identity-pools providers describe "$PROVIDER" --location global \
  --workload-identity-pool "$POOL" >/dev/null 2>&1; then
  # Run again (a renamed repository, a wrong value the first time): brought up to date.
  retry gcloud iam workload-identity-pools providers update-oidc "$PROVIDER" --location global \
    --workload-identity-pool "$POOL" --attribute-mapping "$MAPPING" \
    --attribute-condition "$CONDITION" || fail "Couldn't update the GitHub connection"
else
  retry gcloud iam workload-identity-pools providers create-oidc "$PROVIDER" --location global \
    --workload-identity-pool "$POOL" --issuer-uri https://token.actions.githubusercontent.com \
    --attribute-mapping "$MAPPING" --attribute-condition "$CONDITION" \
    || fail "Couldn't create the GitHub connection"
fi
retry gcloud iam service-accounts add-iam-policy-binding "$SA" --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/projects/$NUMBER/locations/global/workloadIdentityPools/$POOL/attribute.repository_id/$REPO_ID" \
  || fail "Couldn't let GitHub use the deploy account"
ok "Only $REPO's Deploy workflow, on main, may deploy"

step "Done"
echo "Copy the line below and paste it to Claude. To copy: select it with the mouse, then"
echo "right-click and choose Copy (Ctrl+C doesn't copy here)."
echo
jq -cn --arg projectId "$PROJECT" --arg projectNumber "$NUMBER" --arg apiKey "$API_KEY" \
  --arg appId "$APP_ID" --arg signIn "$SIGN_IN" --arg account "$ACCOUNT" \
  '{setup: "done", projectId: $projectId, projectNumber: $projectNumber, apiKey: $apiKey, appId: $appId, signIn: $signIn, account: $account}'
echo
