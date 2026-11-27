import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Node globals without pulling in @types/node for these lines.
declare const process: { env: Record<string, string | undefined> }
declare const __dirname: string

// Three pages: the concept site, the presentation and the audit of the current site.
// BASE is '/' locally; a Pages workflow sets it to the hosting sub-path.
export default defineConfig({
  base: process.env.BASE ?? '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: `${__dirname}/index.html`,
        present: `${__dirname}/present/index.html`,
        audit: `${__dirname}/audit/index.html`,
      },
    },
  },
})
