
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'
import vercel from './vercel.json' with { type: 'json' }

// Vercel sends these security headers with every page. `npm run preview` sends the same
// ones, to try the built website with them. The Content-Security-Policy lists what a
// browser may load, so a script that someone manages to add to a page cannot run.
// Only style attributes may be 'unsafe-inline', because the charts need them.
const securityHeaders = Object.fromEntries(
  vercel.headers[0].headers.map((header) => [header.key, header.value]),
)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Only used during development: requests to /api go to FastAPI.
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
  preview: { headers: securityHeaders },
  test: { environment: 'jsdom', maxWorkers: 2 },
})
