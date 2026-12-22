import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Em desenvolvimento, o Vite repassa /api para o Express.
    // Assim o front chama "/api/..." sem se preocupar com CORS ou porta.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
