import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Node globals without pulling in @types/node for these lines.
declare const process: { env: Record<string, string | undefined> }
declare const __dirname: string

// Pages: the concept site, the presentation, the audit of the current site, the datasheets and the hero ideas.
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
        datasheet: `${__dirname}/datasheet/index.html`,
        herolab: `${__dirname}/hero-lab/index.html`,
        stories: `${__dirname}/scroll-stories/index.html`,
        prototypes: `${__dirname}/prototypes/index.html`,
        v2: `${__dirname}/v2/index.html`,
        photonflow: `${__dirname}/photon-flow/index.html`,
      },
    },
  },
})
