// A short message at the bottom of the screen, with one action, gone after a while.
import { useEffect, useEffectEvent } from 'react'
import './Toast.css'

export const TOAST_MS = 6000

export function Toast({
  text,
  action,
  onAction,
  onDone,
}: {
  text: string
  action?: string
  onAction?: () => void
  onDone: () => void
}) {
  const done = useEffectEvent(onDone)
  // A new message starts the wait again.
  useEffect(() => {
    const timer = setTimeout(done, TOAST_MS)
    return () => clearTimeout(timer)
  }, [text])
  return (
    <div className="toast" role="status">
      <span>{text}</span>
      {action && (
        <button className="toast-action" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  )
}
