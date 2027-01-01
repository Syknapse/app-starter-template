// Whether an account is the owner's: their Google email, verified, as the security
// rules check it (firestore.rules). The rules are the real lock; this only decides
// which screen to show.

export interface Account {
  email: string | null
  emailVerified: boolean
}

export function isOwnerAccount(account: Account | null, ownerEmail: string): boolean {
  return (
    !!account?.emailVerified &&
    account.email !== null &&
    account.email.toLowerCase() === ownerEmail.toLowerCase()
  )
}
