
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

// A browser only accepts what this list allows, so a script that someone manages to
// add to a page cannot run. The web server must send the same headers when the website
// is online. `npm run preview` sends them too, to try the built website with them.
const securityHeaders = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "style-src-attr 'unsafe-inline'", // the charts set colours and sizes this way
    'font-src https://fonts.gstatic.com',
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  // Always use HTTPS from now on. Browsers ignore this on http://localhost.
  'Strict-Transport-Security': 'max-age=31536000',
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Only used during development: requests to /api go to FastAPI.
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
  preview: { headers: securityHeaders },
  test: { environment: 'jsdom' },
})
