import { computed, onBeforeUnmount, ref } from 'vue'

const TARGET_VOLUME = 0.65
const OPEN_FADE_MS = 1400
const RESUME_FADE_MS = 800

function canWriteVolume(el: HTMLAudioElement): boolean {
  try {
    el.volume = 0
    return el.volume === 0
  } catch {
    return false
  }
}

/**
 * Background music controller.
 * - Does nothing and exposes `hasAudio = false` when `src` is empty.
 * - `start()` calls `audio.play()` synchronously inside the user click handler.
 * - Automatically pauses when the tab becomes hidden and resumes smoothly if not user-paused.
 */
export function useAudio(src: string) {
  const cleanSrc = src.trim()
  const hasAudio = computed(() => cleanSrc.length > 0)
  const isPlaying = ref(false)
  const hasError = ref(false)

  let audio: HTMLAudioElement | null = null
  let userPaused = false
  let wasPlayingBeforeHide = false
  let fadeRaf = 0
  let volumeWritable = true

  function cancelFade(): void {
    if (fadeRaf) {
      cancelAnimationFrame(fadeRaf)
      fadeRaf = 0
    }
  }

  function fadeIn(durationMs: number): void {
    if (!audio || !volumeWritable) return
    cancelFade()
    const el = audio
    const startAt = performance.now()

    const step = (now: number) => {
      if (!audio || audio.paused) {
        fadeRaf = 0
        return
      }
      const t = Math.min(1, (now - startAt) / durationMs)
      const eased = 1 - (1 - t) * (1 - t)
      try {
        el.volume = TARGET_VOLUME * eased
      } catch {
        fadeRaf = 0
        return
      }
      if (t < 1) {
        fadeRaf = requestAnimationFrame(step)
      } else {
        fadeRaf = 0
      }
    }

    fadeRaf = requestAnimationFrame(step)
  }

  function ensureAudio(): HTMLAudioElement | null {
    if (!cleanSrc) return null
    if (audio) return audio

    const el = new Audio()
    el.src = cleanSrc
    el.loop = true
    el.preload = 'none'
    volumeWritable = canWriteVolume(el)

    el.addEventListener('play', () => {
      isPlaying.value = true
    })
    el.addEventListener('pause', () => {
      isPlaying.value = false
    })
    el.addEventListener('error', () => {
      hasError.value = true
      isPlaying.value = false
      cancelFade()
    })

    audio = el
    return el
  }

  function playWithFade(durationMs: number): void {
    const el = ensureAudio()
    if (!el) return

    if (volumeWritable) {
      try {
        el.volume = 0
      } catch {
        volumeWritable = false
      }
    }

    // Call play() synchronously inside the caller's gesture stack.
    try {
      const promise = el.play()
      if (promise !== undefined) {
        promise
          .then(() => {
            isPlaying.value = !el.paused
            if (!el.paused) fadeIn(durationMs)
          })
          .catch(() => {
            isPlaying.value = false
          })
      } else {
        isPlaying.value = !el.paused
        if (!el.paused) fadeIn(durationMs)
      }
    } catch {
      isPlaying.value = false
    }
  }

  /** Must be invoked synchronously inside the "Buka Undangan" click handler. */
  function start(): void {
    if (!cleanSrc) return
    userPaused = false
    wasPlayingBeforeHide = false
    playWithFade(OPEN_FADE_MS)
  }

  function pause(): void {
    userPaused = true
    wasPlayingBeforeHide = false
    cancelFade()
    if (audio && !audio.paused) {
      audio.pause()
    }
    isPlaying.value = false
  }

  function toggle(): void {
    if (!cleanSrc) return
    if (isPlaying.value) {
      pause()
    } else {
      userPaused = false
      playWithFade(RESUME_FADE_MS)
    }
  }

  function onVisibilityChange(): void {
    if (!audio) return
    if (document.hidden) {
      if (!audio.paused) {
        wasPlayingBeforeHide = true
        cancelFade()
        audio.pause()
        isPlaying.value = false
      } else {
        wasPlayingBeforeHide = false
      }
    } else if (wasPlayingBeforeHide && !userPaused) {
      wasPlayingBeforeHide = false
      playWithFade(RESUME_FADE_MS)
    }
  }

  document.addEventListener('visibilitychange', onVisibilityChange)

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibilityChange)
    cancelFade()
    if (audio) {
      audio.pause()
      audio.src = ''
      audio = null
    }
  })

  return {
    hasAudio,
    isPlaying,
    hasError,
    start,
    pause,
    toggle,
  }
}
