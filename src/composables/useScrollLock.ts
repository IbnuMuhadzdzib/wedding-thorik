/**
 * Body scroll lock that reliably blocks scrolling and restores the exact
 * previous scroll position on release, so unlocking never causes a jump.
 *
 * Technique: pin the body with `position: fixed` + `top: -scrollY` (the only
 * approach that also blocks programmatic scrolling), then restore on unlock.
 */
export function useScrollLock() {
  let locked = false
  let savedY = 0
  let saved: {
    position: string
    top: string
    left: string
    right: string
    width: string
    overflow: string
  } | null = null

  function lock(): void {
    if (locked) return
    locked = true
    savedY = window.scrollY

    const body = document.body
    saved = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    }

    body.style.position = 'fixed'
    body.style.top = `-${savedY}px`
    body.style.left = '0'
    body.style.right = '0'
    body.style.width = '100%'
    body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
  }

  function unlock(): void {
    if (!locked || !saved) return
    locked = false

    const body = document.body
    body.style.position = saved.position
    body.style.top = saved.top
    body.style.left = saved.left
    body.style.right = saved.right
    body.style.width = saved.width
    body.style.overflow = saved.overflow
    document.documentElement.style.overflow = ''
    saved = null

    if (window.scrollY !== savedY) {
      window.scrollTo(0, savedY)
    }
  }

  return { lock, unlock, isLocked: () => locked }
}
