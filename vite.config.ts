import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

import { invitation } from './src/data/invitation.ts'

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function buildInvitationMeta() {
  const couple = `${invitation.groom.nickname} & ${invitation.bride.nickname}`
  const dateText = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(invitation.weddingDateISO))

  const title = `Undangan Pernikahan ${couple}`
  const description = `Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i pada pernikahan ${couple} (${dateText}).`
  const baseUrl = invitation.siteUrl.trim().replace(/\/+$/, '')
  const ogUrl = baseUrl ? `${baseUrl}/` : '/'
  const ogImage = baseUrl ? `${baseUrl}/og-placeholder.svg` : '/og-placeholder.svg'

  return { title, description, ogUrl, ogImage }
}

/**
 * Injects OG / Twitter metadata derived from src/data/invitation.ts at build/serve time
 * (without any guest query values).
 */
function invitationMetaPlugin(): Plugin {
  return {
    name: 'invitation-meta',
    transformIndexHtml(html) {
      const { title, description, ogUrl, ogImage } = buildInvitationMeta()
      const eTitle = escapeHtmlAttr(title)
      const eDesc = escapeHtmlAttr(description)
      const eUrl = escapeHtmlAttr(ogUrl)
      const eImg = escapeHtmlAttr(ogImage)

      return html
        .replace(/<title>.*?<\/title>/, `<title>${eTitle}</title>`)
        .replace(
          /<meta name="description" content="[^"]*" \/>/,
          `<meta name="description" content="${eDesc}" />`,
        )
        .replace(
          /<meta property="og:title" content="[^"]*" \/>/,
          `<meta property="og:title" content="${eTitle}" />`,
        )
        .replace(
          /<meta property="og:description" content="[^"]*" \/>/,
          `<meta property="og:description" content="${eDesc}" />`,
        )
        .replace(
          /<meta property="og:url" content="[^"]*" \/>/,
          `<meta property="og:url" content="${eUrl}" />`,
        )
        .replace(
          /<meta property="og:image" content="[^"]*" \/>/,
          `<meta property="og:image" content="${eImg}" />`,
        )
        .replace(
          /<meta name="twitter:title" content="[^"]*" \/>/,
          `<meta name="twitter:title" content="${eTitle}" />`,
        )
        .replace(
          /<meta name="twitter:description" content="[^"]*" \/>/,
          `<meta name="twitter:description" content="${eDesc}" />`,
        )
        .replace(
          /<meta name="twitter:image" content="[^"]*" \/>/,
          `<meta name="twitter:image" content="${eImg}" />`,
        )
    },
  }
}

/**
 * DEV-only middleware to serve reference/compare/final.png for the layout overlay tool.
 * `apply: 'serve'` ensures it never runs or bundles during production builds.
 */
function devReferenceOverlayPlugin(): Plugin {
  return {
    name: 'dev-reference-overlay',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev/reference-final.png', (_req, res, next) => {
        const filePath = path.resolve(process.cwd(), 'reference/compare/final.png')
        if (!fs.existsSync(filePath)) return next()
        res.setHeader('Content-Type', 'image/png')
        res.setHeader('Cache-Control', 'no-store')
        fs.createReadStream(filePath).pipe(res)
      })
    },
  }
}

/**
 * Loads .env.local into process.env for DEV-only API middleware without overriding
 * variables already set in the shell environment. Never logs values.
 */
function loadLocalEnv(): void {
  const envPath = path.resolve(process.cwd(), '.env.local')
  if (!fs.existsSync(envPath)) return

  const raw = fs.readFileSync(envPath, 'utf8')
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex <= 0) continue
    const key = trimmed.slice(0, eqIndex).trim()
    let val = trimmed.slice(eqIndex + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    if (process.env[key] === undefined) {
      process.env[key] = val
    }
  }
}

/**
 * DEV-only middleware forwarding /api/* requests to local Vercel-style handlers.
 * `apply: 'serve'` ensures it never runs or bundles during production builds.
 */
function devApiPlugin(): Plugin {
  return {
    name: 'dev-api-proxy',
    apply: 'serve',
    configureServer(server) {
      loadLocalEnv()
      if (!process.env.GOOGLE_SHEET_TAB) {
        process.env.GOOGLE_SHEET_TAB = 'comments_test'
      }

      server.middlewares.use('/api', async (req, res, next) => {
        const reqUrl = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
        const cleanPath = reqUrl.pathname.replace(/^\/+|\/+$/g, '')

        if (cleanPath !== 'comments') {
          return next()
        }

        try {
          const mod = await server.ssrLoadModule('/api/comments.ts')
          const handler = mod.default as (
            vReq: unknown,
            vRes: unknown,
          ) => Promise<void> | void

          const query: Record<string, string | string[]> = {}
          for (const [k, v] of reqUrl.searchParams.entries()) {
            const existing = query[k]
            if (existing === undefined) {
              query[k] = v
            } else if (Array.isArray(existing)) {
              existing.push(v)
            } else {
              query[k] = [existing, v]
            }
          }

          const vercelReq = Object.assign(req, { query })
          const vercelRes = Object.assign(res, {
            status(code: number) {
              res.statusCode = code
              return vercelRes
            },
            json(payload: unknown) {
              if (!res.headersSent) {
                res.setHeader('Content-Type', 'application/json; charset=utf-8')
              }
              res.end(JSON.stringify(payload))
              return vercelRes
            },
            send(payload: unknown) {
              if (typeof payload === 'object' && payload !== null && !Buffer.isBuffer(payload)) {
                return vercelRes.json(payload)
              }
              res.end(payload as string | Buffer)
              return vercelRes
            },
          })

          await handler(vercelReq, vercelRes)
        } catch {
          if (!res.headersSent) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify({ error: 'Terjadi kesalahan pada server lokal.' }))
          }
        }
      })
    },
  }
}

/**
 * Fails production builds immediately if VITE_COMMENTS_ADAPTER=mock is set.
 */
function forbidMockInProdPlugin(): Plugin {
  return {
    name: 'forbid-mock-in-prod',
    apply: 'build',
    configResolved() {
      const mode = process.env.VITE_COMMENTS_ADAPTER?.trim().toLowerCase()
      if (mode === 'mock') {
        throw new Error(
          'Build produksi dibatalkan: VITE_COMMENTS_ADAPTER=mock tidak diizinkan untuk build produksi.',
        )
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  plugins: [
    forbidMockInProdPlugin(),
    vue(),
    invitationMetaPlugin(),
    devReferenceOverlayPlugin(),
    devApiPlugin(),
  ],
})
