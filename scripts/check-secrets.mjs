import { execFileSync } from 'node:child_process'

const PATTERNS = [
  ['BEGIN', 'PRIVATE', 'KEY'].join(' '),
  '"' + 'private' + '_key"\\s*:',
  'GOOGLE_SA_' + 'KEY_B64=[A-Za-z0-9+/=]{20,}',
]

let found = false

for (const pattern of PATTERNS) {
  try {
    const out = execFileSync(
      'git',
      ['grep', '-nE', pattern],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    ).trim()

    if (out) {
      found = true
      console.error(`[check:secrets] Match found for pattern (${pattern.slice(0, 12)}...):`)
      // Print only file:line without printing the secret value
      for (const line of out.split(/\r?\n/)) {
        const parts = line.split(':')
        console.error(`  ${parts[0]}:${parts[1]}`)
      }
    }
  } catch (err) {
    // git grep exits with status 1 when no matches are found
    if (err && typeof err === 'object' && 'status' in err && err.status === 1) {
      continue
    }
    throw err
  }
}

if (found) {
  console.error('[check:secrets] FAILED: Potential secret detected in tracked files.')
  process.exit(1)
}

console.log('[check:secrets] OK: No secrets detected in tracked files.')
