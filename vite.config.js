import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

//https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000'
    }
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: {
          'motion-vendor': ['framer-motion'],
          'lenis-vendor': ['lenis'],
          'swiper-vendor': ['swiper'],
          'pdf-vendor': ['jspdf', 'jspdf-autotable'],
          'excel-vendor': ['xlsx'],
          'i18n-vendor': ['i18next', 'i18next-browser-languagedetector', 'react-i18next']
        }
      }
    }
  }
})
