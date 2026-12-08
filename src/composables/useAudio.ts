import { computed, onBeforeUnmount, ref } from 'vue'

import type { Music } from '../data/invitation'

const bgmModules = import.meta.glob('@/assets/bgm/*.{mp3,m4a,ogg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const TARGET_GAIN = 0.7
const OPEN_FADE_MS = 1400
const RESUME_FADE_MS = 700
const HIDE_FADE_MS = 100
const STORAGE_KEY = 'wedding_bgm_enabled'

type ConnectionWithSaveData = Navigator & {
  connection?: { saveData?: boolean }
}

function readUserDisabled(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '0'
  } catch {
    return false
  }
}

function writeUserDisabled(disabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, disabled ? '0' : '1')
  } catch {
    // Ignore storage failures (private mode, disabled cookies, quota).
  }
}

function isSaveDataActive(): boolean {
  try {
    return Boolean((navigator as ConnectionWithSaveData).connection?.saveData)
  } catch {
    return false
  }
}

export function resolveMusicSrc(source: string | Music): string {
  if (typeof source === 'string') {
    return source.trim()
  }
  if (source.enabled === false) {
    return ''
  }
  const explicit = source.src?.trim()
  if (explicit) {
    return explicit
  }
  const firstKey = Object.keys(bgmModules).sort()[0]
  return firstKey ? (bgmModules[firstKey] ?? '') : ''
}

/**
 * Background music controller (Fase 6).
 * - Discovers audio from src/assets/bgm/ via import.meta.glob unless disabled.
 * - Calls audio.play() synchronously inside the click gesture; never creates AudioContext beforehand.
 * - Fades via Web Audio GainNode (never relying on audio.volume for iOS compatibility).
 * - Buffers with preload="auto" only when cover is shown and idle (unless Save-Data is active).
 * - Pauses on visibilitychange/pagehide with a short fade and remembers user mute preference.
 */
export function useAudio(source: string | Music) {
  const cleanSrc = resolveMusicSrc(source)
  const hasAudio = computed(() => cleanSrc.length > 0)
  const isPlaying = ref(false)
  const hasError = ref(false)

  let audio: HTMLAudioElement | null = null
  let audioCtx: AudioContext | null = null
  let sourceNode: MediaElementAudioSourceNode | null = null
  let gainNode: GainNode | null = null
  let webAudioUnavailable = false

  let userDisabled = readUserDisabled()
  let wasPlayingBeforeHide = false
  let bufferingScheduled = false
  let idleHandle: number | null = null
  let idleUsesTimeout = false
  let hideTimer: number | null = null

  function clearHideTimer(): void {
    if (hideTimer !== null) {
      window.clearTimeout(hideTimer)
      hideTimer = null
    }
  }

  function clearIdleSchedule(): void {
    if (idleHandle === null) return
    if (!idleUsesTimeout && typeof window.cancelIdleCallback === 'function') {
      window.cancelIdleCallback(idleHandle)
    } else {
      window.clearTimeout(idleHandle)
    }
    idleHandle = null
  }

  function ensureAudio(): HTMLAudioElement | null {
    if (!cleanSrc) return null
    if (audio) return audio

    const el = new Audio()
    el.src = cleanSrc
    el.loop = true
    el.preload = 'none'

    el.addEventListener('play', () => {
      isPlaying.value = true
    })
    el.addEventListener('pause', () => {
      isPlaying.value = false
    })
    el.addEventListener('error', () => {
      hasError.value = true
      isPlaying.value = false
    })

    audio = el
    return el
  }

  /** Must only be called inside a user gesture handler. */
  function ensureWebAudio(el: HTMLAudioElement): boolean {
    if (webAudioUnavailable) return false
    if (audioCtx && gainNode) {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {})
      }
      return true
    }

    const Ctx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) {
      webAudioUnavailable = true
      return false
    }

    try {
      const ctx = new Ctx()
      // createMediaElementSource may only be called once per HTMLAudioElement.
      const srcNode = ctx.createMediaElementSource(el)
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, ctx.currentTime)
      srcNode.connect(gain)
      gain.connect(ctx.destination)

      audioCtx = ctx
      sourceNode = srcNode
      gainNode = gain

      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {})
      }
      return true
    } catch {
      webAudioUnavailable = true
      audioCtx = null
      sourceNode = null
      gainNode = null
      return false
    }
  }

  function rampGain(target: number, durationMs: number, startFromCurrent = true): void {
    if (!audioCtx || !gainNode) return
    const now = audioCtx.currentTime
    const param = gainNode.gain
    param.cancelScheduledValues(now)
    if (startFromCurrent) {
      param.setValueAtTime(param.value, now)
    } else {
      param.setValueAtTime(0, now)
    }
    param.linearRampToValueAtTime(target, now + Math.max(0.01, durationMs / 1000))
  }

  function setGainImmediate(value: number): void {
    if (!audioCtx || !gainNode) return
    const now = audioCtx.currentTime
    gainNode.gain.cancelScheduledValues(now)
    gainNode.gain.setValueAtTime(value, now)
  }

  function playWithFade(durationMs: number): void {
    const el = ensureAudio()
    if (!el) return

    clearHideTimer()
    const hasWebAudio = ensureWebAudio(el)
    if (hasWebAudio) {
      setGainImmediate(0)
    }

    // Call play() synchronously inside the caller's user-gesture stack.
    try {
      const promise = el.play()
      if (promise !== undefined) {
        promise
          .then(() => {
            isPlaying.value = !el.paused
            if (!el.paused && hasWebAudio) {
              rampGain(TARGET_GAIN, durationMs, false)
            }
          })
          .catch(() => {
            isPlaying.value = false
            setGainImmediate(0)
          })
      } else {
        isPlaying.value = !el.paused
        if (!el.paused && hasWebAudio) {
          rampGain(TARGET_GAIN, durationMs, false)
        }
      }
    } catch {
      isPlaying.value = false
      setGainImmediate(0)
    }
  }

  /** Schedules preload="auto" once cover is displayed and main thread is idle (respecting Save-Data). */
  function prepareBuffering(): void {
    if (!cleanSrc || bufferingScheduled) return
    bufferingScheduled = true

    const run = () => {
      idleHandle = null
      if (isSaveDataActive()) {
        if (audio) audio.preload = 'none'
        return
      }
      const el = ensureAudio()
      if (el) el.preload = 'auto'
    }

    if (typeof window.requestIdleCallback === 'function') {
      idleUsesTimeout = false
      idleHandle = window.requestIdleCallback(run, { timeout: 2000 })
    } else {
      idleUsesTimeout = true
      idleHandle = window.setTimeout(run, 250)
    }
  }

  /** Must be invoked synchronously inside the "Buka Undangan" click handler. */
  function start(): void {
    if (!cleanSrc) return
    wasPlayingBeforeHide = false
    if (userDisabled) return
    playWithFade(OPEN_FADE_MS)
  }

  function pause(): void {
    userDisabled = true
    writeUserDisabled(true)
    wasPlayingBeforeHide = false
    clearHideTimer()
    setGainImmediate(0)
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
      userDisabled = false
      writeUserDisabled(false)
      playWithFade(RESUME_FADE_MS)
    }
  }

  function handleHide(immediate: boolean): void {
    if (!audio || audio.paused) {
      wasPlayingBeforeHide = false
      return
    }
    wasPlayingBeforeHide = true
    clearHideTimer()

    if (immediate || !audioCtx || !gainNode) {
      setGainImmediate(0)
      audio.pause()
      isPlaying.value = false
      return
    }

    rampGain(0, HIDE_FADE_MS, true)
    hideTimer = window.setTimeout(() => {
      hideTimer = null
      if (audio && !audio.paused) {
        audio.pause()
      }
      isPlaying.value = false
    }, HIDE_FADE_MS + 20)
  }

  function handleShow(): void {
    clearHideTimer()
    if (!audio || !wasPlayingBeforeHide || userDisabled) return
    wasPlayingBeforeHide = false

    if (audio.paused) {
      playWithFade(RESUME_FADE_MS)
    } else if (audioCtx && gainNode) {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {})
      }
      rampGain(TARGET_GAIN, RESUME_FADE_MS, true)
    }
  }

  function onVisibilityChange(): void {
    if (document.hidden) {
      handleHide(false)
    } else {
      handleShow()
    }
  }

  function onPageHide(): void {
    handleHide(true)
  }

  function onPageShow(): void {
    if (!document.hidden) {
      handleShow()
    }
  }

  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pagehide', onPageHide)
  window.addEventListener('pageshow', onPageShow)

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pagehide', onPageHide)
    window.removeEventListener('pageshow', onPageShow)
    clearIdleSchedule()
    clearHideTimer()
    if (audio) {
      audio.pause()
      audio.src = ''
      audio = null
    }
    sourceNode?.disconnect()
    gainNode?.disconnect()
    sourceNode = null
    gainNode = null
    if (audioCtx) {
      audioCtx.close().catch(() => {})
      audioCtx = null
    }
  })

  return {
    hasAudio,
    isPlaying,
    hasError,
    prepareBuffering,
    start,
    pause,
    toggle,
  }
}
