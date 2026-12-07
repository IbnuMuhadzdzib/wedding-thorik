/**
 * Wait until web fonts are ready, but never longer than `timeoutMs`.
 * Used so loaders/open-sequence animations can start without waiting forever.
 */
export function waitForFonts(timeoutMs = 3000): Promise<boolean> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return Promise.resolve(false)
  }

  const ready = document.fonts.ready.then(() => true)
  const timeout = new Promise<boolean>((resolve) => {
    window.setTimeout(() => resolve(false), timeoutMs)
  })

  return Promise.race([ready, timeout])
}
