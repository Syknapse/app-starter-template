// What every write shares: a `saved` promise that never rejects, and one place where
// refused writes are reported, so nothing is ever lost silently.

export interface Write {
  id: string
  /** True once the server has it, false if it was refused. */
  saved: Promise<boolean>
}

export interface Refusal {
  action: string
  id: string
  error: unknown
}

// With no screen to show it (signed out), a refusal is only logged, without the content.
function logRefusal({ action, id, error }: Refusal) {
  const code = (error as { code?: unknown } | null)?.code
  console.error(`Refused: ${action} ${id}`, code ?? '')
}

let reportRefusal: (refusal: Refusal) => void = logRefusal

/** Sets the one place refused writes are reported; with none, back to logging only. */
export function onRefused(handler: (refusal: Refusal) => void = logRefusal) {
  reportRefusal = handler
}

export function settle(write: Promise<void>, refusal: Omit<Refusal, 'error'>): Promise<boolean> {
  return write.then(
    () => true,
    (error: unknown) => {
      reportRefusal({ ...refusal, error })
      return false
    },
  )
}
