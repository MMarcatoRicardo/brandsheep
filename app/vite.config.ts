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

// O WhatsApp (e as outras redes) só mostram a imagem da prévia com endereço completo e que exista de verdade.
// Enquanto o domínio não está no ar, o workflow informa o endereço do Pages; sem nada, vale o domínio.
// Sempre https: o Pages informa http enquanto o certificado do domínio não sai, e o WhatsApp prefere https.
const SITE_URL = (process.env.SITE_URL || 'https://brandsheep.com.br').replace(/^http:/, 'https:').replace(/\/+$/, '')
const siteUrl = () => ({
  name: 'site-url',
  transformIndexHtml: (html: string) => html.replaceAll('%SITE_URL%', SITE_URL),
})

export default defineConfig({
  // No Pages sem domínio o site fica em /brandsheep/; com o domínio, na raiz. O workflow informa qual.
  base: process.env.BASE_PATH ? `${process.env.BASE_PATH}/` : '/',
  plugins: [react(), siteUrl(), spaFallback()],
  build: {
    chunkSizeWarningLimit: 900,
  },
})
