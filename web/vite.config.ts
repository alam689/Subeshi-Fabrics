import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const shared = fileURLToPath(new URL('../shared/src', import.meta.url))

// BASE_PATH is the URL prefix the site is served under: '/' locally, '/<repo>/' on GitHub Pages.
const base = process.env.BASE_PATH ?? '/'

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@sf/shared': shared } },
  server: {
    port: 5174,
    fs: { allow: ['..'] },
    // /api will be the API server once it exists (VITE_API_URL=/api).
    proxy: {
      '/api': { target: `http://127.0.0.1:${process.env.SF_API_PORT ?? 4100}` },
    },
  },
})
