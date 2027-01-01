// The open sheets, newest last: the back button closes the top one first (useAddress).

export const openSheets: { current: () => void }[] = []

/** Asks the top sheet to close, as Escape would. False when none is open. */
export function closeTopSheet(): boolean {
  const top = openSheets.at(-1)
  top?.current()
  return top !== undefined
}

export const hasOpenSheet = (): boolean => openSheets.length > 0
