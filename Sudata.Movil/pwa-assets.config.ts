import { defineConfig } from '@vite-pwa/assets-generator/config'

// The logo already fills the canvas and respects the "maskable" safe zone,
// so no extra padding is added.
export default defineConfig({
  preset: {
    transparent: { sizes: [64, 192, 512], favicons: [[48, 'favicon.ico']], padding: 0 },
    maskable: { sizes: [512], padding: 0 },
    apple: { sizes: [180], padding: 0 },
  },
  images: ['public/logo.svg'],
})
