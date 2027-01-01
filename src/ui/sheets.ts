// The open sheets, newest last. Escape closes the top one; so does back while a note is
// open (useAddress), since an open note has its own address.

export const openSheets: { current: () => void }[] = []

/** Asks the top sheet to close, as Escape would. False when none is open. */
export function closeTopSheet(): boolean {
  const top = openSheets.at(-1)
  top?.current()
  return top !== undefined
}

export const hasOpenSheet = (): boolean => openSheets.length > 0
