import { onMounted, ref } from 'vue'

import { waitForFonts } from '../utils/fonts'

interface AssetReadyOptions {
  /** Critical image URLs to decode before the loader is released. */
  sources?: string[]
  /** Minimum time the loader stays visible (ms). */
  minMs?: number
  /** Maximum time to wait for critical assets (ms). */
  maxMs?: number
  /** Max time to wait for fonts (ms). */
  fontTimeoutMs?: number
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

async function decodeImage(src: string): Promise<void> {
  const img = new Image()
  img.src = src
  try {
    await img.decode()
  } catch {
    // Ignore: a failed critical asset must not block the loader forever.
  }
}

/**
 * Resolves `ready` once critical assets (fonts + given images) are decoded,
 * never before `minMs`, and never after `maxMs`.
 */
export function useAssetReady(options: AssetReadyOptions = {}) {
  const { sources = [], minMs = 600, maxMs = 6000, fontTimeoutMs = 3000 } = options

  const ready = ref(false)

  onMounted(async () => {
    const started = performance.now()

    const tasks: Promise<unknown>[] = [waitForFonts(fontTimeoutMs)]
    for (const src of sources) tasks.push(decodeImage(src))

    await Promise.race([Promise.all(tasks).catch(() => undefined), delay(maxMs)])

    const elapsed = performance.now() - started
    if (elapsed < minMs) await delay(minMs - elapsed)

    ready.value = true
  })

  return { ready }
}
