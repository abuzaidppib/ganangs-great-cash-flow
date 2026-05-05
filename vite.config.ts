import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Set VITE_BASE_URL env variable during CI/CD build for GitHub Pages.
// e.g. VITE_BASE_URL=/ganangs-great-cash-flow/ npm run build
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_URL ?? '/',
})
