import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Proxy API calls to the real backend to avoid CORS during development
      '/flights': {
        target: 'https://yys2movhv0.execute-api.eu-central-1.amazonaws.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path,
      },
      // if your API base includes additional prefix, add it here
    },
  },
})
