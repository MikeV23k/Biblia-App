import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
        manifest: {
          id: './',
          name: 'Biblia · Lectura y estudio',
          short_name: 'Biblia',
          description: 'Biblia gratuita para leer, comparar traducciones, escuchar y guardar notas sin internet.',
          theme_color: '#1A535C',
          background_color: '#F7F8F8',
          display: 'standalone',
          orientation: 'any',
          lang: 'es',
          start_url: './',
          scope: './',
          icons: [
            {
              src: './pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: './pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: './pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'Continuar lectura',
              short_name: 'Leer',
              url: './?tab=leer',
              icons: [{ src: './pwa-192x192.png', sizes: '192x192' }],
            },
            {
              name: 'Versículo del día',
              short_name: 'Hoy',
              url: './?tab=hoy&focus=daily',
              icons: [{ src: './pwa-192x192.png', sizes: '192x192' }],
            },
            {
              name: 'Plan de hoy',
              short_name: 'Plan',
              url: './?tab=hoy&focus=plan',
              icons: [{ src: './pwa-192x192.png', sizes: '192x192' }],
            },
            {
              name: 'Atlas y arte bíblico',
              short_name: 'Atlas',
              url: './?tab=buscar&sub=atlas',
              icons: [{ src: './pwa-192x192.png', sizes: '192x192' }],
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,woff,woff2}'],
          globIgnores: ['**/og-image.jpg'],
          navigateFallbackDenylist: [
            /\/robots\.txt$/i,
            /\/sitemap\.xml$/i,
            /\/og-image\.jpg$/i,
            /\/en(\/|$)/i,
            /\/[^/]+\.(txt|xml|ico|png|jpg|jpeg|svg|webmanifest)$/i,
          ],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: { maxEntries: 12, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/bible\.helloao\.org\/api\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'helloao-bible-api',
                expiration: { maxEntries: 250, maxAgeSeconds: 60 * 60 * 24 * 90 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'generate-english-entry-html',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcHtmlPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(srcHtmlPath)) {
            return;
          }
          const esTitle = 'Biblia · Lectura y estudio gratis en español e inglés';
          const enTitle = 'Bible · Free Reading & Study in English & Spanish';
          const esDesc = 'Lee la Biblia gratis, sin anuncios ni rastreadores. Traducciones en español e inglés, comparador, audio, planes, atlas y notas sin internet.';
          const enDesc = 'Read the Bible free with no ads or trackers. Open English and Spanish translations, verse comparison, audio, plans, atlas, and offline notes.';

          let enHtml = fs.readFileSync(srcHtmlPath, 'utf-8');
          enHtml = enHtml
            .replace('<html lang="es">', '<html lang="en">')
            .replaceAll(esTitle, enTitle)
            .replaceAll(esDesc, enDesc)
            .replace('<link rel="canonical" href="https://biblica.click/" />', '<link rel="canonical" href="https://biblica.click/en/" />')
            .replace('<meta property="og:url" content="https://biblica.click/" />', '<meta property="og:url" content="https://biblica.click/en/" />')
            .replace('<meta property="og:locale" content="es_ES" />', '<meta property="og:locale" content="en_US" />')
            .replace('<meta property="og:locale:alternate" content="en_US" />', '<meta property="og:locale:alternate" content="es_ES" />')
            .replace('Biblia abierta iluminada por la luz de la mañana en biblica.click', 'Open Bible illuminated by morning light at biblica.click')
            .replace('"name": "Biblia · Lectura y estudio"', '"name": "Bible · Reading & Study"')
            .replace('"alternateName": "Bible · Reading & Study"', '"alternateName": "Biblia · Lectura y estudio"')
            .replace('"url": "https://biblica.click/"', '"url": "https://biblica.click/en/"')
            .replace('<meta name="apple-mobile-web-app-title" content="Biblia" />', '<meta name="apple-mobile-web-app-title" content="Bible" />')
            .replace(
              '<h1>Biblia · Lectura y estudio gratis en español e inglés</h1>',
              '<h1>Bible · Free Reading &amp; Study in English &amp; Spanish</h1>'
            )
            .replace(
              '<p>Lee la Biblia sin anuncios ni rastreadores. Incluye traducciones abiertas en español (ONBV, VBL, Reina-Valera 1909, BES, PDPT, BLM, RVG) y en inglés (BSB, WEB, KJV, ASV), comparador paralelo, audio, planes de lectura, atlas histórico, búsqueda rápida y notas locales sin internet.</p>',
              '<p>Read the Bible with no ads or trackers. Includes open English translations (BSB, WEB, KJV, ASV) and Spanish translations (ONBV, VBL, Reina-Valera 1909, BES, PDPT, BLM, RVG), parallel comparison, audio, reading plans, historical atlas, fast search, and offline local notes.</p>'
            )
            .replace('<p><a href="https://biblica.click/en/">Read in English</a></p>', '<p><a href="https://biblica.click/">Leer en español</a></p>')
            .replaceAll('href="./', 'href="../')
            .replaceAll('src="./', 'src="../')
            .replace(
              '<script id="vite-plugin-pwa:register-sw" src="../registerSW.js"></script>',
              '<script id="vite-plugin-pwa:register-sw">if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("../sw.js",{scope:"../"})})}</script>'
            );

          const enDir = path.join(distDir, 'en');
          fs.mkdirSync(enDir, { recursive: true });
          fs.writeFileSync(path.join(enDir, 'index.html'), enHtml, 'utf-8');
        },
      },
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
