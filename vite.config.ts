import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Served from https://yulia-x.github.io/homepage/
  base: '/homepage/',
  plugins: [react(), tailwindcss()],
})
