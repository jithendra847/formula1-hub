import { defineConfig } from '@neon/config/v1'

// Settings for Neon's command line tool. The website and the backend do not use them.
export default defineConfig({
  // `neon deploy` writes the address of the Neon database to this file. It must never
  // write to .env, because that file has the address of our own database.
  envFiles: ['.env.local'],
})
