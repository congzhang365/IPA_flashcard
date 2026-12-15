import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { readdirSync } from 'node:fs';
import packageInfo from './package.json';

// Playback and Sound-prompt filters share the actual files present at build time.
const bundledAudioFiles = readdirSync(new URL('./public/audio/', import.meta.url))
  .filter(name => name.toLowerCase().endsWith('.mp3')).sort();
const bundledWordFiles = readdirSync(new URL('./public/audio/words/', import.meta.url))
  .filter(name => name.toLowerCase().endsWith('.mp3')).sort();

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(packageInfo.version),
    __BUNDLED_AUDIO_FILES__: JSON.stringify(bundledAudioFiles),
    __BUNDLED_WORD_FILES__: JSON.stringify(bundledWordFiles),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'IPA365 Flashcards',
        short_name: 'IPA365',
        description: 'Master the International Phonetic Alphabet with interactive flashcards, sounds and quizzes.',
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#fcfdfd',
        theme_color: '#FC7B5D',
        icons: [
          { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: './icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/audio\/.*\.mp3$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'ipa365-audio',
              expiration: {
                maxEntries: bundledAudioFiles.length + bundledWordFiles.length,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/fonts\/.*\.woff2$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'ipa365-fonts',
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  base: './', // Ensures assets are loaded correctly on GitHub Pages
  build: {
    outDir: 'dist',
  },
});
