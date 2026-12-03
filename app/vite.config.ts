import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Strenge Content-Security-Policy nur im Build (der Entwicklungsserver braucht Inline-Skripte).
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",  // VexFlow bringt Bravura als data:-URL mit (ADR 0011)
  "connect-src 'self'",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ');

function csp(): Plugin {
  return {
    name: 'compendium-csp',
    apply: 'build',
    transformIndexHtml: (html) => html.replace('<meta charset="utf-8" />',
      `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
  };
}

// Erzeugt den Service Worker mit der Liste aller Dateien des Builds (Offline-Betrieb, Architektur 14).
function serviceWorker(): Plugin {
  return {
    name: 'compendium-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const pub = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-maskable.svg', 'content.sqlite', 'content-manifest.json'];
      const assets = [...new Set([...pub, ...files])];
      const version = createHash('sha256').update(assets.join('\n'))
        .update(readFileSync(resolve(import.meta.dirname, 'public/content-manifest.json'))).digest('hex').slice(0, 12);
      const template = readFileSync(resolve(import.meta.dirname, 'src/sw-template.js'), 'utf8');
      this.emitFile({ type: 'asset', fileName: 'sw.js',
        source: template.replace('__VERSION__', version).replace('__ASSETS__', JSON.stringify(assets)) });
    },
  };
}

export default defineConfig({
  // Für Hosting in einem Unterordner (z. B. GitHub Pages): COMPENDIUM_BASE=/guitar-compendium/
  base: process.env.COMPENDIUM_BASE ?? '/',
  plugins: [react(), csp(), serviceWorker()],
  optimizeDeps: { exclude: ['@sqlite.org/sqlite-wasm'] },
  worker: { format: 'es' },
  server: { fs: { allow: ['..'] } },
  build: { target: 'es2022', sourcemap: true, chunkSizeWarningLimit: 1100 }, // VexFlow (~1 MB mit Schrift) wird nur bei Bedarf geladen
});
