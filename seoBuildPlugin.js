/**
 * Plugin Vite untuk SEO statis:
 * - Mengganti __SITE_URL__ di index.html dengan alamat situs (tag Open Graph butuh URL
 *   absolut karena pratinjau WhatsApp/Facebook tidak menjalankan JavaScript).
 * - Menghasilkan robots.txt yang menunjuk ke sitemap di backend.
 *
 * Alamat situs: VITE_SITE_URL, lalu https://DOMAIN, lalu default produksi.
 */

import { PRIVATE_PATHS } from './src/utils/seoPaths.js'

export const DEFAULT_SITE_URL = 'https://lmsagtech.jagoanindonesia.com'

export function resolveSiteUrl(env) {
  const raw = env.VITE_SITE_URL || (env.DOMAIN ? `https://${env.DOMAIN}` : DEFAULT_SITE_URL)
  return raw.replace(/\/+$/, '')
}

export function buildRobotsTxt(backendUrl) {
  const lines = ['User-agent: *', 'Allow: /', ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`)]
  if (backendUrl) lines.push('', `Sitemap: ${backendUrl.replace(/\/+$/, '')}/sitemap.xml`)
  return `${lines.join('\n')}\n`
}

export default function seoBuildPlugin({ siteUrl, backendUrl }) {
  return {
    name: 'seo-build',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', siteUrl)
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobotsTxt(backendUrl) })
    },
    configureServer(server) {
      // Saat development, /robots.txt juga tersedia untuk dicek
      server.middlewares.use('/robots.txt', (_req, res) => {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(buildRobotsTxt(backendUrl))
      })
    },
  }
}
