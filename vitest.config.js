import { defineConfig } from 'vitest/config'

// Unit test modul non-UI (utils/api, helper). Sengaja terpisah dari vite.config.js
// agar plugin build (kompresi, visualizer) tidak ikut berjalan saat test.
export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx,ts,tsx}'],
    restoreMocks: true,
  },
})
