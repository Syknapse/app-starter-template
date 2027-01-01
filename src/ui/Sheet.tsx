// A bottom sheet: a modal dialog, so focus, Escape and the backdrop work natively.
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { openSheets } from './sheets.ts'
import './Sheet.css'

export function Sheet({
  label,
  onClose,
  guarded = false,
  kind = 'sheet',
  children,
}: {
  label: string
  /** Escape, the back gesture, a tap outside, and the back button. */
  onClose: () => void
  /**
   * A form: onClose asks before dropping changes. If the browser closes the dialog by
   * force, it opens again with the typing.
   */
  guarded?: boolean
  /**
   * A bottom sheet, a question in the middle, or a panel from the side (the menu).
   */
  kind?: 'sheet' | 'alert' | 'side'
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const close = useRef(onClose)
  useLayoutEffect(() => {
    close.current = onClose
  })
  // A tap on the backdrop closes; a drag that starts inside (selecting text) doesn't.
  const downOnBackdrop = useRef(false)
  const unmounting = useRef(false)
  useLayoutEffect(() => {
    const dialog = ref.current
    unmounting.current = false
    openSheets.push(close)
    if (dialog && !dialog.open) dialog.showModal()
    // showModal focuses the first control; React's autoFocus runs before it and is lost.
    dialog?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    // Closed before React removes it, so focus goes back to what opened it.
    return () => {
      unmounting.current = true
      openSheets.splice(openSheets.indexOf(close), 1)
      dialog?.close()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={kind === 'sheet' ? 'sheet' : `sheet ${kind}`}
      aria-label={label}
      // The browser closes the dialog itself on a repeated Escape or back with no tap in
      // between (the cancel can't be prevented then). While the sheet is meant to be open,
      // a form reopens with its typing; other sheets close for real.
      // A dialog inside this one (a question) sends its events up through React: not ours.
      onClose={(event) => {
        if (event.target !== event.currentTarget) return
        const dialog = ref.current
        if (unmounting.current || !dialog || dialog.open) return
        if (guarded) {
          // Back at once: the opening motion doesn't play again (Sheet.css).
          dialog.dataset.again = ''
          dialog.showModal()
          // A question it had open goes back on top of it.
          for (const inner of dialog.querySelectorAll('dialog[open]')) {
            ;(inner as HTMLDialogElement).dataset.again = ''
            ;(inner as HTMLDialogElement).close()
            ;(inner as HTMLDialogElement).showModal()
          }
        } else onClose()
      }}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        onClose()
      }}
      onPointerDown={(event) => {
        downOnBackdrop.current = event.target === ref.current
      }}
      onClick={(event) => {
        if (event.target === ref.current && downOnBackdrop.current) onClose()
      }}
    >
      <div className="sheet-body">{children}</div>
    </dialog>
  )
}
