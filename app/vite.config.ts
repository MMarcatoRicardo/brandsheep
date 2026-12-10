import react from '@vitejs/plugin-react'
import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// GitHub Pages não conhece as rotas do app: o 404.html igual ao index.html deixa o React Router decidir
// (endereço inexistente cai na página 404 com o jogo; /app/... abre o portal).
const spaFallback = () => ({
  name: 'spa-404',
  closeBundle() {
    const out = resolve(__dirname, 'dist')
    copyFileSync(resolve(out, 'index.html'), resolve(out, '404.html'))
  },
})

export default defineConfig({
  base: '/',
  plugins: [react(), spaFallback()],
  build: {
    chunkSizeWarningLimit: 900,
  },
})
