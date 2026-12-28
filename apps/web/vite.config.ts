import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const src = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Vite 8 can otherwise prebundle a second React copy for Floating UI.
    dedupe: ['react', 'react-dom'],
    // Mirrors compilerOptions.paths in tsconfig.json.
    alias: [
      { find: '@atoms', replacement: fileURLToPath(new URL('./src/atoms', import.meta.url)) },
      { find: '@components', replacement: fileURLToPath(new URL('./src/components', import.meta.url)) },
      { find: '@hooks', replacement: fileURLToPath(new URL('./src/hooks', import.meta.url)) },
      { find: '@lib', replacement: fileURLToPath(new URL('./src/lib', import.meta.url)) },
      { find: '@', replacement: src }
    ]
  },
  server: {
    proxy: {
      '/health': 'http://localhost:3001',
      '/me': 'http://localhost:3001',
      '/worlds': 'http://localhost:3001'
    }
  }
})
