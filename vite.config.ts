import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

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
  plugins: [vue(), devReferenceOverlayPlugin()],
})
