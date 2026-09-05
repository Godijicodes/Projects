import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  // maplibre-gl ships its own web worker; Vite's dep pre-bundling breaks the
  // worker request (it hangs "pending"), leaving the map blank. Exclude it.
  optimizeDeps: {
    exclude: ['maplibre-gl'],
  },
})
