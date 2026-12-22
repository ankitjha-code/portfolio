import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { env } from 'node:process'

export default defineConfig({
  // GitHub Pages serves the site under /portfolio/; local builds and tests use /.
  base: env.BASE_PATH || '/',
  plugins: [react()],
  // Baked into both the client and SSR bundles so server and browser render the same year.
  define: { 'import.meta.env.BUILD_YEAR': JSON.stringify(new Date().getFullYear()) },
})
