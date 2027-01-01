// The app's own confirmation, in place of the browser's: a question in the middle of the
// screen, with the action named on its button. Escape, back or a tap outside says no.
import { useCallback, useState, type ReactNode } from 'react'
import { Sheet } from './Sheet.tsx'
import { Button } from './Button.tsx'
import './useConfirm.css'

export interface Question {
  title: string
  text?: string
  /** The action, such as "Discard". */
  yes: string
  no?: string
  /** It loses something: the button is marked. */
  danger?: boolean
}

/** Closing a form with changes. */
export const DISCARD: Question = {
  title: 'Discard changes?',
  yes: 'Discard',
  no: 'Keep editing',
  danger: true,
}

/** Asks a question: true when the action is chosen. */
export type Ask = (question: Question) => Promise<boolean>

/** `ask` resolves true when the action is chosen; render `dialog` in the component. */
export function useConfirm(): { ask: Ask; dialog: ReactNode } {
  const [asking, setAsking] = useState<Question & { answer: (yes: boolean) => void }>()
  const ask = useCallback(
    (question: Question) =>
      new Promise<boolean>((resolve) => setAsking({ ...question, answer: resolve })),
    [],
  )
  const answer = (yes: boolean) => {
    asking?.answer(yes)
    setAsking(undefined)
  }
  const dialog = asking && (
    <Sheet label={asking.title} onClose={() => answer(false)} kind="alert">
      <div className="confirm">
        <h2>{asking.title}</h2>
        {asking.text && <p>{asking.text}</p>}
        <div className="confirm-actions">
          <Button onClick={() => answer(false)}>{asking.no ?? 'Cancel'}</Button>
          <Button variant="primary" danger={asking.danger} onClick={() => answer(true)}>
            {asking.yes}
          </Button>
        </div>
      </div>
    </Sheet>
  )
  return { ask, dialog }
}
