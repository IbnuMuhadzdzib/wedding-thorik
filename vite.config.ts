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

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  plugins: [vue(), invitationMetaPlugin(), devReferenceOverlayPlugin()],
})
