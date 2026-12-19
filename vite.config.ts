import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const BASE = process.env.BASE_PATH ?? './';

export default defineConfig(() => {
  return {
    base: BASE,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
        manifest: {
          id: BASE,
          name: 'Biblia · Lectura y estudio',
          short_name: 'Biblia',
          description: 'Biblia gratuita para leer, comparar traducciones, escuchar y guardar notas sin internet.',
          theme_color: '#1A535C',
          background_color: '#F7F8F8',
          display: 'standalone',
          orientation: 'any',
          lang: 'es',
          start_url: BASE,
          scope: BASE,
          icons: [
            {
              src: `${BASE}pwa-192x192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${BASE}pwa-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${BASE}pwa-maskable-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'Continuar lectura',
              short_name: 'Leer',
              url: `${BASE}?tab=leer`,
              icons: [{ src: `${BASE}pwa-192x192.png`, sizes: '192x192' }],
            },
            {
              name: 'Versículo del día',
              short_name: 'Hoy',
              url: `${BASE}?tab=hoy&focus=daily`,
              icons: [{ src: `${BASE}pwa-192x192.png`, sizes: '192x192' }],
            },
            {
              name: 'Plan de hoy',
              short_name: 'Plan',
              url: `${BASE}?tab=hoy&focus=plan`,
              icons: [{ src: `${BASE}pwa-192x192.png`, sizes: '192x192' }],
            },
            {
              name: 'Atlas y arte bíblico',
              short_name: 'Atlas',
              url: `${BASE}?tab=buscar&sub=atlas`,
              icons: [{ src: `${BASE}pwa-192x192.png`, sizes: '192x192' }],
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,woff,woff2}'],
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
