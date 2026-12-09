import react from '@vitejs/plugin-react-swc'
import { defineConfig } from 'vitest/config'

// Unit test (utils/api, helper, komponen kecil). Sengaja terpisah dari vite.config.js
// agar plugin build (kompresi, visualizer) tidak ikut berjalan saat test.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx,ts,tsx}'],
    restoreMocks: true,
  },
})
