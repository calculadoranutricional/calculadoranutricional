export const PWA_CACHE_VERSION = 'cn-pwa-v2';

export const PWA_CORE_PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/favicon.ico',
  '/assets/data/foods.json',
  '/assets/fonts/google-sans-flex-latin.woff2',
  '/assets/fonts/google-sans-flex-latin-ext.woff2',
  '/assets/fonts/material-symbols-outlined.woff2',
] as const;

export const PWA_WIKI_BACKGROUND_URLS = [
  '/assets/data/nutriwiki-graph.json',
  '/assets/data/foodwiki-graph.json',
  '/assets/data/openwiki-graph.json',
  '/assets/data/foodwiki-summaries.json',
] as const;

const BUNDLE_ATTR_RE =
  /(?:src|href)=["']\/?((?:main|polyfills|scripts|styles|chunk)-[A-Za-z0-9_-]+\.(?:js|css))["']/gi;

export function extractSameOriginBundleAssetUrls(html: string): string[] {
  if (typeof html !== 'string' || !html) return [];
  const urls: string[] = [];
  const seen = new Set<string>();
  BUNDLE_ATTR_RE.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = BUNDLE_ATTR_RE.exec(html)) !== null) {
    const file = match[1];
    if (!file) continue;
    const normalized = `/${file}`;
    if (!seen.has(normalized)) {
      seen.add(normalized);
      urls.push(normalized);
      if (urls.length >= 40) break;
    }
  }
  return urls;
}

export function isOfflineNetworkFailure(
  status: number | null,
  err: unknown,
  isOffline: boolean,
): boolean {
  if (status === 504 || isOffline) return true;
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('load failed') ||
    msg.includes('offline')
  );
}

export function formatWikiGraphLoadError(
  label: string,
  status: number | null,
  err: unknown,
  isOffline: boolean,
): string {
  if (isOfflineNetworkFailure(status, err, isOffline)) {
    return `No pudimos abrir ${label} sin conexión porque ese grafo todavía no se descargó en este dispositivo. Conectate un momento a internet y tocá Reintentar para guardarlo.`;
  }
  if (status !== null) {
    return `No se pudo cargar el grafo ${label} (HTTP ${status}).`;
  }
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  return `Error al cargar ${label}.`;
}
