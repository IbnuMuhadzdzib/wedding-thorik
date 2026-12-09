/**
 * Simulates the Vercel Node runtime for `api/comments.ts`.
 *
 * Vercel transpiles the TypeScript under `api/` to ESM but leaves relative
 * imports untouched, which is how the deployed function ended up importing
 * `/var/task/src/utils/guest.ts` and crashing with ERR_MODULE_NOT_FOUND.
 *
 * This script compiles `api/` the same way (module NodeNext -> temp dir),
 * imports the emitted JavaScript with plain Node, and invokes the handler for a
 * ping, a normal GET and invalid POSTs. It never reads or prints real
 * credentials: a fake service-account blob is generated for the run and
 * `fetch` is stubbed so no request leaves the machine.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = process.cwd()
const API_DIR = path.join(ROOT, 'api')
const TSC = path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
const OUT = path.join(ROOT, 'node_modules', '.cache', 'vercel-api-sim')

const apiFiles = []
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (full.endsWith('.ts')) apiFiles.push(full)
  }
}

const results = []
function record(name, pass, detail) {
  results.push({ name, pass, detail })
}

fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })
walk(API_DIR)

const tsconfigPath = path.join(OUT, 'tsconfig.json')
fs.writeFileSync(
  tsconfigPath,
  JSON.stringify(
    {
      compilerOptions: {
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        target: 'ES2022',
        lib: ['ES2022'],
        types: ['node'],
        rootDir: API_DIR,
        outDir: OUT,
        noCheck: true,
        skipLibCheck: true,
        esModuleInterop: true,
        declaration: false,
        sourceMap: false,
      },
      files: apiFiles,
    },
    null,
    2,
  ),
)

try {
  execFileSync(process.execPath, [TSC, '-p', tsconfigPath], { stdio: 'inherit' })
  record('compile api/ (module NodeNext)', true, `${apiFiles.length} file(s)`)

  const emitted = path.join(OUT, 'comments.js')
  record('emit api/comments.js', fs.existsSync(emitted), emitted)
  if (!fs.existsSync(emitted)) throw new Error('emit failed')

  // The runtime artifact must not reference anything outside the function bundle.
  const SPECIFIER_RE = /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g
  const badRefs = []
  for (const entry of fs.readdirSync(OUT, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.js')) continue
    const text = fs.readFileSync(path.join(OUT, entry.name), 'utf8')
    for (const match of text.matchAll(SPECIFIER_RE)) {
      const spec = match[1]
      if (/(^|\/)src\//.test(spec) || spec.endsWith('.ts')) badRefs.push(`${entry.name}: ${spec}`)
    }
  }
  record('emitted ESM has no src/ or .ts imports', badRefs.length === 0, badRefs.join(', ') || 'clean')

  // No outbound network during the simulation.
  globalThis.fetch = async () => {
    throw new Error('network disabled in simulation')
  }

  const logs = []
  const realError = console.error
  console.error = (...args) => {
    logs.push(args.map((a) => String(a)).join(' '))
  }

  const mod = await import(pathToFileURL(emitted).href)
  const handler = mod.default
  record('import emitted handler with plain node', typeof handler === 'function', typeof handler)
  if (typeof handler !== 'function') throw new Error('no default export')

  function makeRes() {
    return {
      statusCode: 0,
      headers: {},
      body: undefined,
      headersSent: false,
      setHeader(key, value) {
        this.headers[String(key).toLowerCase()] = value
      },
      getHeader(key) {
        return this.headers[String(key).toLowerCase()]
      },
      status(code) {
        this.statusCode = code
        return this
      },
      json(payload) {
        this.body = payload
        this.headersSent = true
        return this
      },
    }
  }

  function makeReq({ method = 'GET', query = {}, headers = {}, body } = {}) {
    return { method, query, headers, body, socket: { remoteAddress: '127.0.0.1' } }
  }

  async function call(label, req) {
    const res = makeRes()
    try {
      await handler(req, res)
      return { res, error: null }
    } catch (err) {
      return { res, error: err instanceof Error ? `${err.name}: ${err.message}` : String(err) }
    }
  }

  // 1. ping — env deliberately absent: must not need Sheets or configuration.
  delete process.env.GOOGLE_SA_KEY_B64
  delete process.env.GOOGLE_SHEET_ID
  delete process.env.GOOGLE_SHEET_TAB
  delete process.env.SITE_ORIGINS
  {
    const { res, error } = await call('ping', makeReq({ method: 'GET', query: { ping: '1' } }))
    record(
      'GET ?ping=1 without env -> 200 {ok:true}',
      !error && res.statusCode === 200 && res.body && res.body.ok === true,
      error ? error : `status ${res.statusCode} body ${JSON.stringify(res.body)}`,
    )
  }

  // Fake, non-real credentials so loadConfig() succeeds for the remaining calls.
  process.env.GOOGLE_SA_KEY_B64 = Buffer.from(
    JSON.stringify({
      client_email: 'simulation@example.test',
      private_key: `${['-----BEGIN', 'PRIVATE KEY-----'].join(' ')}\nsimulation-not-a-real-key\n${['-----END', 'PRIVATE KEY-----'].join(' ')}\n`,
    }),
  ).toString('base64')
  process.env.GOOGLE_SHEET_ID = 'simulation-sheet'
  process.env.GOOGLE_SHEET_TAB = 'comments'
  process.env.SITE_ORIGINS = 'https://example.test'

  // 2. normal GET — reaches the Sheets path, fails gracefully with our JSON.
  {
    const logsBefore = logs.length
    const { res, error } = await call(
      'get',
      makeReq({ method: 'GET', query: {}, headers: { host: 'example.test' } }),
    )
    record(
      'GET (normal) -> 503 JSON, no crash',
      !error && res.statusCode === 503 && typeof res.body?.error === 'string',
      error ? error : `status ${res.statusCode} body ${JSON.stringify(res.body)}`,
    )
    const newLogs = logs.slice(logsBefore)
    record(
      'GET failure logged (name + message)',
      newLogs.some((line) => line.startsWith('[api/comments] GET list:')),
      newLogs.length ? `${newLogs.length} log line(s)` : 'no log',
    )
    record(
      'GET did not fail on the lazy google-auth-library import',
      !newLogs.some((line) => line.includes('load google-auth-library')),
      'import resolved',
    )
  }

  // 3. invalid POSTs — validation paths, no Sheets access.
  {
    const { res, error } = await call(
      'post-ctype',
      makeReq({ method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}' }),
    )
    record(
      'POST text/plain -> 415',
      !error && res.statusCode === 415,
      error ? error : `status ${res.statusCode}`,
    )
  }
  {
    const { res, error } = await call(
      'post-json',
      makeReq({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{ not json',
      }),
    )
    record(
      'POST invalid JSON -> 400',
      !error && res.statusCode === 400,
      error ? error : `status ${res.statusCode}`,
    )
  }
  {
    const { res, error } = await call(
      'post-invalid-field',
      makeReq({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Tamu', attendance: 'nope', ts: Date.now() - 5000 }),
      }),
    )
    record(
      'POST invalid attendance -> 400',
      !error && res.statusCode === 400,
      error ? error : `status ${res.statusCode}`,
    )
  }
  {
    // Honeypot is answered before any Sheets access.
    const { res, error } = await call(
      'post-honeypot',
      makeReq({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ hp: 'bot', name: 'Tamu', attendance: 'present', ts: Date.now() - 5000 }),
      }),
    )
    record(
      'POST honeypot -> 200 {ok:true}',
      !error && res.statusCode === 200 && res.body?.ok === true,
      error ? error : `status ${res.statusCode}`,
    )
  }
  {
    const { res, error } = await call('delete', makeReq({ method: 'DELETE' }))
    record('DELETE -> 405', !error && res.statusCode === 405, error ? error : `status ${res.statusCode}`)
  }

  console.error = realError

  console.log('API_SIM_LOG_LINES', logs.length)
  for (const line of logs.slice(0, 5)) console.log('  log:', line)
} finally {
  fs.rmSync(OUT, { recursive: true, force: true })
}

console.log('API_SIM_REPORT')
for (const row of results) {
  console.log(`${row.pass ? 'PASS' : 'FAIL'}  ${row.name} — ${row.detail}`)
}

const failed = results.filter((row) => !row.pass)
if (failed.length > 0) {
  console.error(`verify:api FAILED — ${failed.length} check(s) failed.`)
  process.exit(1)
}
console.log('verify:api OK — api/comments runs under a plain Node ESM runtime.')
