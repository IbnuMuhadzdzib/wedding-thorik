/**
 * Deploy gate: fails (exit 1) when a USED asset still has licenseCleared: false.
 * Run before deploy (Fase 11): npm run check:assets
 */
import { assets, audioAssets } from './assets.config.mjs'

const blocked = [...assets, ...(audioAssets ?? [])].filter((a) => a.licenseCleared === false)

if (blocked.length) {
  console.error('check:assets FAILED — these used assets are not license-cleared:')
  for (const a of blocked) console.error(`  - ${a.id} (${a.src})`)
  console.error('Replace them with clean assets (update scripts/assets.config.mjs) before deploying.')
  process.exit(1)
}

console.log('check:assets OK — all used assets are license-cleared.')
