import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Path the app is served from, with a trailing slash. GitHub Pages uses "/Sudata/".
const base = process.env.BASE_PATH || '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'logo.svg', 'apple-touch-icon-180x180.png'],
      // The fonts must also work offline; other alphabets are downloaded only if needed.
      workbox: {
        globPatterns: ['**/*.{js,css,html}', '**/{roboto,shrikhand}-latin-*.woff2'],
        // The exercises (src/exercises/free.json) are over the default 2 MiB.
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
      manifest: {
        id: base,
        name: 'Sudata Móvil',
        short_name: 'Sudata',
        description: 'Aplicación móvil de Sudata',
        lang: 'es',
        start_url: base,
        scope: base,
        display: 'standalone',
        theme_color: '#0f4c81',
        background_color: '#0f4c81',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
})
