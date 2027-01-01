import { useEffect, useState } from 'react'
import { signIn, signOut, signOutProblem, useSession } from '@/app/session.ts'
import { APP_NAME } from '@/config.ts'
import { Home } from '@/app/Home.tsx'
import { Button } from '@/ui/Button.tsx'
import './App.css'

export default function App() {
  const session = useSession()
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState<string | undefined>(signOutProblem)

  // Back from Google, the page may be restored from the browser's cache, mid-"starting".
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => event.persisted && setStarting(false)
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  async function start() {
    setStarting(true)
    setStartError(await signIn())
    setStarting(false)
  }

  switch (session.status) {
    case 'loading':
      return <main className="sign-in" aria-busy="true" />

    case 'signedOut':
      return (
        <main className="sign-in">
          <img className="sign-in-icon" src="/icons/icon-192.png" alt="" />
          <h1 className="sign-in-name">{APP_NAME}</h1>
          <button className="sign-in-google" disabled={starting} onClick={() => void start()}>
            Continue with Google
          </button>
          {(startError ?? session.error) && <p role="alert">{startError ?? session.error}</p>}
        </main>
      )

    case 'notAllowed':
      return (
        <main className="sign-in">
          <h1>{session.email ?? 'This account'} isn’t allowed</h1>
          <p className="sign-in-note">This app lets in only its owner’s Google account.</p>
          <Button onClick={() => void signOut()}>Use another account</Button>
        </main>
      )

    case 'owner':
      return <Home uid={session.uid} />
  }
}
