import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath } from 'url'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import { visualizer } from 'rollup-plugin-visualizer'
import viteCompression from 'vite-plugin-compression'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const root = fileURLToPath(new URL('.', import.meta.url))
  const env = loadEnv(mode, root, '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Treemap bundle report di dist/stats.html (aktif saat build)
      visualizer({ filename: 'dist/stats.html', template: 'treemap', gzipSize: true, brotliSize: true }),
      // Kompresi output (brotli)
      viteCompression({ algorithm: 'brotliCompress' })
    ],
    build: {
      minify: 'esbuild',
      esbuild: { drop: ['console', 'debugger'] },
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            charts: ['recharts'],
            motion: ['framer-motion'],
            alerts: ['sweetalert2']
          }
        }
      }
    },
    server: {
      port: 3002,
      host: true,
      // Proxy untuk menghindari CORS saat development
      proxy: env.VITE_BACKEND_URL
        ? {
            '/api': {
              target: env.VITE_BACKEND_URL,
              changeOrigin: true,
              secure: false,
            },
            // Proxy file static dari backend (audio/pdf/image) agar tidak CORS saat dev
            '/storage': {
              target: env.VITE_BACKEND_URL,
              changeOrigin: true,
              secure: false,
            },
          }
        : undefined
    }
  }
})
