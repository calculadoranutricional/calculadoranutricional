import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  extractSameOriginBundleAssetUrls,
  formatWikiGraphLoadError,
  isOfflineNetworkFailure,
  PWA_CACHE_VERSION,
  PWA_CORE_PRECACHE_URLS,
  PWA_WIKI_BACKGROUND_URLS,
} from '../src/app/utils/pwa-offline.utils.ts';

const ROOT_DIR = process.cwd();

test('PWA_CACHE_VERSION y listas de precarga cubren los activos críticos y wikis', () => {
  assert.equal(PWA_CACHE_VERSION, 'cn-pwa-v4');
  assert.ok(PWA_CORE_PRECACHE_URLS.includes('/'));
  assert.ok(PWA_CORE_PRECACHE_URLS.includes('/index.html'));
  assert.ok(PWA_CORE_PRECACHE_URLS.includes('/assets/data/foods.json'));
  assert.deepEqual([...PWA_WIKI_BACKGROUND_URLS], [
    '/assets/data/nutriwiki-graph.json',
    '/assets/data/foodwiki-graph.json',
    '/assets/data/openwiki-graph.json',
    '/assets/data/foodwiki-summaries.json',
  ]);
});

test('extractSameOriginBundleAssetUrls extrae chunks con hash sin duplicados e ignora orígenes externos', () => {
  const html = `
    <!doctype html>
    <html>
      <head>
        <link rel="stylesheet" href="styles-ABC123DEF.css" />
        <link rel="stylesheet" href="https://cdn.example.com/styles-EVIL.css" />
      </head>
      <body>
        <script src="/polyfills-FF0011AA.js" type="module"></script>
        <script src="main-XYZ98765.js" type="module"></script>
        <script src="chunk-QWERTY12.js" type="module"></script>
        <script src="/main-XYZ98765.js" type="module"></script>
      </body>
    </html>
  `;

  assert.deepEqual(extractSameOriginBundleAssetUrls(html), [
    '/styles-ABC123DEF.css',
    '/polyfills-FF0011AA.js',
    '/main-XYZ98765.js',
    '/chunk-QWERTY12.js',
  ]);
  assert.deepEqual(extractSameOriginBundleAssetUrls(''), []);
});

test('isOfflineNetworkFailure y formatWikiGraphLoadError distinguen fallos offline de errores HTTP online', () => {
  assert.equal(isOfflineNetworkFailure(504, null, false), true);
  assert.equal(isOfflineNetworkFailure(null, new TypeError('Failed to fetch'), false), true);
  assert.equal(isOfflineNetworkFailure(null, new Error('NetworkError when attempting to fetch resource.'), false), true);
  assert.equal(isOfflineNetworkFailure(500, null, false), false);
  assert.equal(isOfflineNetworkFailure(null, null, true), true);

  const offlineMsg = formatWikiGraphLoadError('Wiki de Nutrición', 504, null, true);
  assert.match(offlineMsg, /Wiki de Nutrición/);
  assert.match(offlineMsg, /todavía no se descargó en este dispositivo/);
  assert.match(offlineMsg, /Reintentar/);

  const onlineServerErr = formatWikiGraphLoadError('Wiki de Alimentos', 404, null, false);
  assert.equal(onlineServerErr, 'No se pudo cargar el grafo Wiki de Alimentos (HTTP 404).');
});

test('manifest.webmanifest usa "Calculadora" y fondo blanco; index.html aplica modo oscuro (#1f1f1f) en el primer render', () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public/manifest.webmanifest'), 'utf8'),
  ) as {
    short_name: string;
    name: string;
    display: string;
    start_url: string;
    background_color: string;
    theme_color: string;
  };

  assert.equal(manifest.short_name, 'Calculadora');
  assert.equal(manifest.name, 'Calculadora Nutricional');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.background_color, '#ffffff');
  assert.equal(manifest.theme_color, '#ffffff');

  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'src/index.html'), 'utf8');
  assert.match(
    indexHtml,
    /<meta\s+name="apple-mobile-web-app-title"\s+content="Calculadora"\s*\/>/i,
  );
  assert.match(
    indexHtml,
    /<meta\s+name="theme-color"\s+content="#1f1f1f"\s+media="\(prefers-color-scheme:\s*dark\)"\s*\/>/i,
  );
  assert.match(
    indexHtml,
    /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*html,\s*body\s*\{\s*background-color:\s*#1f1f1f;/i,
  );
});

test('public/sw.js declara caché v4, calentamiento en segundo plano y cubre todos los JSON y fuentes locales', () => {
  const swSource = fs.readFileSync(path.join(ROOT_DIR, 'public/sw.js'), 'utf8');

  assert.match(swSource, /const CACHE_PREFIX = 'cn-pwa-';/);
  assert.match(swSource, /const CACHE_NAME = `\$\{CACHE_PREFIX\}v4`;/);
  assert.match(swSource, /WARM_OFFLINE_CACHE/);
  assert.match(swSource, /Object\.hasOwn\(data, 'type'\)/);
  assert.match(swSource, /event\.origin !== self\.location\.origin/);

  const dataFiles = fs
    .readdirSync(path.join(ROOT_DIR, 'public/assets/data'))
    .filter((file) => file.endsWith('.json'));
  assert.ok(dataFiles.length >= 5);
  for (const file of dataFiles) {
    assert.ok(
      swSource.includes(`/assets/data/${file}`),
      `public/sw.js debe precachear /assets/data/${file}`,
    );
  }

  const fontFiles = fs
    .readdirSync(path.join(ROOT_DIR, 'public/assets/fonts'))
    .filter((file) => file.endsWith('.woff2'));
  assert.ok(fontFiles.length >= 3);
  for (const font of fontFiles) {
    assert.ok(
      swSource.includes(`/assets/fonts/${font}`),
      `public/sw.js debe precachear /assets/fonts/${font}`,
    );
  }
});
