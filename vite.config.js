import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  build: {
    chunkSizeWarningLimit: 1000, // Increase warning limit to 1MB (medical app with reasonable bundle)
    rollupOptions: {
      output: {
        // Manual chunk splitting strategy
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-ui': ['react-hot-toast'],
          'vendor-i18n': ['i18next', 'react-i18next'],
          'vendor-supabase': ['@supabase/supabase-js'],
          
          // Feature chunks
          'scanner': [
            './src/pages/ScanPage.jsx',
            './src/components/CameraPreview.jsx',
            './src/hooks/useCamera.js',
            './src/hooks/useDragDrop.js',
          ],
          'result': [
            './src/pages/ResultPage.jsx',
            './src/components/ResultCard.jsx',
          ],
          'api': [
            './src/services/api.js',
            './src/services/supabase.js',
          ],
        },
      },
    },
  },
})
