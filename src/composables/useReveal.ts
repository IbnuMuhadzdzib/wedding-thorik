import { inject, onBeforeUnmount, onMounted, watch, type InjectionKey, type Ref } from 'vue'

export const REVEAL_READY_KEY: InjectionKey<Ref<boolean>> = Symbol('revealReady')
/** Scroll container used as the IntersectionObserver root (desktop rail). Null = viewport. */
export const REVEAL_ROOT_KEY: InjectionKey<Ref<HTMLElement | null>> = Symbol('revealRoot')

const STAGGER_STEP_MS = 110
const MAX_STAGGER_MS = 550
const FALLBACK_CLEANUP_MS = 1350

/**
 * One-shot IntersectionObserver scroll-reveal for `[data-reveal]` elements inside `containerRef`.
 * - Plays once per element (~1.2s ease-out) and immediately unobserves.
 * - Combines opacity with directional transform variants (`up`, `down`, `left`, `right`, `scale`).
 * - Applies `will-change` only during the active transition.
 * - Supports `prefers-reduced-motion` via a brief opacity-only crossfade.
 */
export function useReveal(containerRef: Ref<HTMLElement | null>) {
  const readyRef = inject(REVEAL_READY_KEY, null)
  const rootRef = inject(REVEAL_ROOT_KEY, null)

  let observer: IntersectionObserver | null = null
  const timers = new Set<number>()
  let isReduced = false

  function scheduleCleanup(el: HTMLElement, delayMs: number): void {
    const clean = () => {
      el.classList.remove('is-revealing')
      el.style.transitionDelay = ''
    }

    const onEnd = (event: TransitionEvent) => {
      if (event.target !== el || event.propertyName !== 'opacity') return
      el.removeEventListener('transitionend', onEnd)
      clean()
    }

    el.addEventListener('transitionend', onEnd)
    const timer = window.setTimeout(() => {
      timers.delete(timer)
      el.removeEventListener('transitionend', onEnd)
      clean()
    }, delayMs + FALLBACK_CLEANUP_MS)
    timers.add(timer)
  }

  function revealElement(el: HTMLElement, batchIndex: number): void {
    if (el.classList.contains('is-revealed')) return

    if (isReduced) {
      el.style.transitionDelay = '0ms'
      el.classList.add('is-revealed')
      return
    }

    const rawStagger = el.dataset.revealStagger
    const parsed = rawStagger !== undefined ? Number(rawStagger) : NaN
    const step = Number.isFinite(parsed) ? parsed : batchIndex
    const delayMs = Math.min(Math.max(0, step) * STAGGER_STEP_MS, MAX_STAGGER_MS)

    el.style.transitionDelay = delayMs > 0 ? `${delayMs}ms` : ''
    el.classList.add('is-revealing')

    requestAnimationFrame(() => {
      el.classList.add('is-revealed')
    })

    scheduleCleanup(el, delayMs)
  }

  function disconnect(): void {
    observer?.disconnect()
    observer = null
  }

  function connect(): void {
    disconnect()
    const root = containerRef.value
    if (!root) return

    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
      (el) => !el.classList.contains('is-revealed'),
    )
    if (targets.length === 0) return

    isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el, idx) => revealElement(el, idx))
      return
    }

    observer = new IntersectionObserver(
      (entries, obs) => {
        let batchIndex = 0
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target as HTMLElement
          obs.unobserve(el)
          revealElement(el, batchIndex++)
        }
      },
      {
        root: rootRef?.value ?? null,
        rootMargin: '0px 0px -6% 0px',
        threshold: 0.08,
      },
    )

    for (const el of targets) {
      observer.observe(el)
    }
  }

  onMounted(() => {
    if (!readyRef || readyRef.value) {
      connect()
    } else {
      const stop = watch(readyRef, (ready) => {
        if (!ready) return
        stop()
        connect()
      })
    }
  })

  onBeforeUnmount(() => {
    disconnect()
    for (const t of timers) {
      window.clearTimeout(t)
    }
    timers.clear()
  })
}
