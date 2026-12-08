/**
 * Scroll lock with an exact scroll-position restore so unlocking never jumps.
 *
 * Without a target it locks the body (`position: fixed` + `top: -scrollY`).
 * With a target (the desktop rail's internal scroller) it only freezes that
 * element's overflow, which keeps the decorative panel and document stable.
 */
export function useScrollLock(target?: () => HTMLElement | null) {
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
  let savedElement: { el: HTMLElement; overflowY: string; scrollTop: number } | null = null

  function lock(): void {
    if (locked) return
    const el = target?.() ?? null

    if (el) {
      locked = true
      savedElement = {
        el,
        overflowY: el.style.overflowY,
        scrollTop: el.scrollTop,
      }
      el.style.overflowY = 'hidden'
      return
    }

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
    if (!locked) return

    if (savedElement) {
      const { el, overflowY, scrollTop } = savedElement
      locked = false
      savedElement = null
      el.style.overflowY = overflowY
      if (el.scrollTop !== scrollTop) el.scrollTop = scrollTop
      return
    }

    if (!saved) {
      locked = false
      return
    }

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
