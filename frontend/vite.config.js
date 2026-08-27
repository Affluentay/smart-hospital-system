import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// PWA configuration — implements the low-bandwidth / offline-first design
// principle from Chapter 3 (Section 3.4.1) and Chapter 2 (Section 2.8.2).
//
// Caching strategy:
//   - App shell (HTML/JS/CSS): precached on install, served instantly even offline
//   - GET API calls (reading data): NetworkFirst — always try the network for
//     fresh data, but fall back to the last cached response if offline
//   - POST/PUT/DELETE (write operations, e.g. booking): NOT cached — writing
//     data while offline is out of scope here and would risk silent data loss;
//     the service worker only ever caches read (GET) responses
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Smart Hospital Records and Appointment Management System',
        short_name: 'Smart Hospital',
        description: 'Hospital records and appointment management for Nigerian healthcare facilities',
        theme_color: '#0f766e',
        background_color: '#f8fafc',
        display: 'standalone',
        start_url: '/login',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: ({ url, request }) =>
              url.pathname.startsWith('/api/') && request.method === 'GET',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-get-cache',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 }, // 1 day
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
