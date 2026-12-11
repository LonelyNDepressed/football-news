import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// BASE_PATH is set by CI to the GitHub Pages subpath (e.g. "/football-news").
// With a custom domain it's empty, so the site is served from "/".
const base = `${(process.env.BASE_PATH || '').replace(/\/$/, '')}/`

export default defineConfig({
  base,
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{js,jsx}', 'scripts/**/*.test.js'],
  },
})
