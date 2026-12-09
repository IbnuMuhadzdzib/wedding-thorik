/**
 * Fails when a file under `api/` imports from the app source tree
 * (`../src`, `src/`, or the `@/` alias).
 *
 * The Vercel Node runtime transpiles only files inside `api/`; a relative import
 * that reaches into `src/` (a `.ts` file) is left untouched in the emitted
 * function and crashes at load with ERR_MODULE_NOT_FOUND.
 *
 * Run together with: npm run check:secrets
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const API_DIR = path.join(ROOT, 'api')
const CODE_EXT = /\.(?:ts|mts|cts|js|mjs|cjs)$/
const SPECIFIER_RE = /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g

function isAppSourceImport(specifier) {
  if (specifier === 'src' || specifier.startsWith('src/')) return true
  if (specifier === '@/src' || specifier.startsWith('@/')) return true
  // Relative path that escapes api/ into the project source.
  return /^(?:\.\.\/)+src(?:\/|$)/.test(specifier)
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walk(full))
    else if (CODE_EXT.test(entry.name)) files.push(full)
  }
  return files
}

if (!fs.existsSync(API_DIR)) {
  console.error('check:api-imports FAILED — api/ directory not found.')
  process.exit(1)
}

const offenders = []
for (const file of walk(API_DIR)) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  lines.forEach((line, index) => {
    for (const match of line.matchAll(SPECIFIER_RE)) {
      const specifier = match[1]
      if (isAppSourceImport(specifier)) {
        offenders.push({
          file: path.relative(ROOT, file).split(path.sep).join('/'),
          line: index + 1,
          specifier,
        })
      }
    }
  })
}

if (offenders.length > 0) {
  console.error('check:api-imports FAILED — api/ must not import from the app source:')
  for (const { file, line, specifier } of offenders) {
    console.error(`  - ${file}:${line} imports "${specifier}"`)
  }
  console.error('Copy the needed logic into api/ (own file, relative .js import) instead.')
  process.exit(1)
}

console.log('check:api-imports OK — no api/ imports reach into src/ or the @/ alias.')
