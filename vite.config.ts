import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fontGuard } from './scripts/font-guard'

export default defineConfig({
  // Relative base so the same build works at the domain root and on a
  // GitHub Pages project subpath (e.g. /Sergio-Landing/).
  base: './',
  plugins: [react(), tailwindcss(), fontGuard()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
  },
})
