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
  // Each toast has its own wait: a new one is a new component (give it a new key).
  useEffect(() => {
    const timer = setTimeout(done, TOAST_MS)
    return () => clearTimeout(timer)
  }, [])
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
