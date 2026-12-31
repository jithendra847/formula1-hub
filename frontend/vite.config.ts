
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Only used during development: requests to /api go to FastAPI.
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
  test: { environment: 'jsdom' },
})
