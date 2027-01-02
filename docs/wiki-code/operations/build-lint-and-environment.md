---
type: "Operations"
title: "Compilación, linting y restricciones de entorno"
description: "Configuración estática CSR de Angular CLI (@angular/build) lista para Firebase Hosting Spark, carga perezosa de Firebase AI Logic, activos de Emojibase ES, presupuestos CSS/JS, puerto 3000 y exclusiones .openwikiignore."
language: "es"
tags: ["build", "angular-cli", "csr", "firebase-hosting", "gemini-live", "eslint", "budgets", "emojibase"]
updated: "2026-12-08"
related: ["../quickstart.md", "storage-persistence-and-migrations.md", "../integrations/agent-skills-and-tooling.md"]
sources:
  - id: "openwiki-source-e119253b3c3737247dc63f2a"
    resource: "repo://.openwikiignore"
  - id: "openwiki-source-73378d4ee3f791429188ddb5"
    resource: "repo://angular.json"
  - id: "openwiki-source-60046532d2027f1a6540ff30"
    resource: "repo://firebase-applet-config.json"
  - id: "openwiki-source-e2d36065640e6201821ff884"
    resource: "repo://firebase.json"
  - id: "openwiki-source-001a022da8cc098df7fd3649"
    resource: "repo://metadata.json"
  - id: "openwiki-source-5b54a58d1b51cd490b0e7162"
    resource: "repo://package.json"
  - id: "openwiki-source-e21de4e070e82eb7a1025ce0"
    resource: "repo://public/manifest.webmanifest"
  - id: "openwiki-source-72438075c3eeb391c0bc622a"
    resource: "repo://public/robots.txt"
  - id: "openwiki-source-081155d46b331267578d3705"
    resource: "repo://public/sitemap.xml"
  - id: "openwiki-source-d9a126c7b65e7504a3f0c163"
    resource: "repo://public/sw.js"
  - id: "openwiki-source-32916820116b8f90a5b1c694"
    resource: "repo://src/app/services/pwa-install.ts"
  - id: "openwiki-source-0e1a0c1393f107465ef278ef"
    resource: "repo://src/app/utils/pwa-offline.utils.ts"
  - id: "openwiki-source-7335dab2b9628607110f6b96"
    resource: "repo://src/index.html"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2027-01-02T08:29:34.745Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2027-01-02T08:29:34.745Z"
---

# Compilación, linting y restricciones de entorno

La aplicación utiliza el toolchain oficial de **Angular CLI 21** (`@angular/build:application`), **Tailwind CSS v4** (vía `.postcssrc.json`) y **`angular-eslint`** como **SPA 100 % estática del lado del cliente (CSR)** apta para el plan gratuito **Firebase Hosting Spark**, sin backend Node ni SSR en tiempo de ejecución, conservando guardas `isPlatformBrowser` para compatibilidad con `jsdom` en pruebas y conectando el micrófono de Gemini Live directamente vía **Firebase AI Logic** (`firebase@^13.4.0` importado de forma perezosa).

## Configuración de build y presupuestos (`angular.json`)

[`angular.json`](../../../angular.json) define los siguientes parámetros clave en el objetivo `build`:

- **Builder moderno CSR estático:** `@angular/build:application` con `browser: "src/main.ts"` (sin entradas `server`, `outputMode` ni `ssr`), `styles: ["src/styles.css"]`, publicación estática de `public/` (donde residen `assets/data/foods.json`, `assets/data/openwiki-graph.json`, `assets/data/nutriwiki-graph.json` y las fuentes offline `assets/fonts/google-sans-flex-latin.woff2`, `google-sans-flex-latin-ext.woff2` y `material-symbols-outlined.woff2` precargadas desde [`src/index.html`](../../../src/index.html)) y copia directa de `data.json` y `messages.json` de `node_modules/emojibase-data/es` hacia `/assets/emojibase/es`.
- **Carga perezosa del SDK de Firebase AI Logic y configuración pública:** [`firebase-applet-config.json`](../../../firebase-applet-config.json) aporta los identificadores públicos del proyecto (`agustin-diaz` y el campo opcional `recaptchaSiteKey`), mientras `VoiceAssistant` carga [`voice-firebase.client.ts`](../../../src/app/services/voice-firebase.client.ts) bajo demanda mediante `import()` solo al activar la voz, sin penalizar el bundle inicial ni exigir variables de entorno secretas.
- **Presupuestos de tamaño en producción:**
  - Bundle `initial`: advertencia en `1MB`, error en `2MB`.
  - `anyComponentStyle`: advertencia en `4kB`, error en `8kB`. Por esta razón los estilos compartidos y extensos (incluyendo el selector de perfiles, tarjetas de carrusel, dock de voz y filas de emojis) se centralizan en [`src/styles.css`](../../../src/styles.css) en lugar de inflar hojas por componente.
  - En configuración `development`, desactiva `optimization` y `extractLicenses` y habilita `sourceMap: true`.
- **Servidor de desarrollo:** [`angular.json`](../../../angular.json) fija `port: 3000`, `host: "0.0.0.0"` y `allowedHosts: true` en `serve.options`, mientras [`package.json`](../../../package.json) ejecuta `ng serve` directamente con soporte condicional `DISABLE_HMR` (evitando advertencias por flags duplicados y procesos wrapper innecesarios).

## Linting estático y tipos estrictos

- `npm run lint` invoca `ng lint` (respaldado por `eslint` + `typescript-eslint` + `angular-eslint`) seguido de `node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --check --strict`, bloqueando `lint_applet` si quedan archivos en `src/` o `tests/` sin cobertura o deriva sin sincronizar.
- `npm test -- --watch=false` ejecuta Vitest con entorno `jsdom` sobre los 15 archivos `*.spec.ts` (**91 specs**), mientras que `npx --yes tsx --test tests/*.test.ts` valida utilidades puras con `node:test` en los 18 archivos de `tests/` (**92 tests**), junto con `node scripts/build-and-verify-nutriwiki.mjs --check` y `node scripts/build-and-verify-foodwiki.mjs --check` para ambas wikis científicas.
- El documento [`metadata.json`](../../../metadata.json) conserva el nombre oficial `"Calculadora Nutricional"`, los permisos de marco `["microphone", "camera"]` y la capacidad declarada `"MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"`, sincronizados con `<title>` y metaetiquetas OpenGraph en [`src/index.html`](../../../src/index.html).

## Control de alcance en Wiki de código (`.openwikiignore`)

[`.openwikiignore`](../../../.openwikiignore) excluye `node_modules/`, `dist/`, `.angular/`, `.vitest/`, `out-tsc/`, `coverage/`, `docs/`, `public/assets/data/openwiki-graph.json`, `public/assets/data/nutriwiki-graph.json`, `public/assets/data/foodwiki-graph.json`, `public/assets/data/foodwiki-summaries.json`, `factory/`, `.github/`, artefactos de sesión o captura (`.aistudio/`, `.playwright-cli/`), adjuntos pesados en `public/assets/aistudio/`, archivos `.env`/`.env.local` y las guías masivas externas en `.agents/skills/modern-web-guidance/guides/` para evitar auto-contaminación del `sourceFingerprint`.

## Soporte PWA instalable (Android e iOS)

- [`public/manifest.webmanifest`](../../../public/manifest.webmanifest) declara la app como `standalone` en español (`short_name: "Calculadora"`, `apple-mobile-web-app-title="Calculadora"`, `background_color` y `theme_color` `#ffffff` para mantener el ícono instalado `pwa-maskable-512x512.png` con fondo blanco puro sin desfasaje en el splash nativo estático de Android; `pwa-192x192.png` y `pwa-512x512.png` son transparentes), mientras [`src/index.html`](../../../src/index.html) aplica un `<style>` crítico en `<head>` y `<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#1f1f1f">` para que el primer fotograma web al renderizar en modo oscuro sea `#1f1f1f` sin destello blanco.
- [`public/sw.js`](../../../public/sw.js) (caché `cn-pwa-v4`) aplica precarga en 2 etapas: precarga inmediata en `install` del shell (`/` e `/index.html`), catálogo [`foods.json`](../../../public/assets/data/foods.json) y fuentes `.woff2` locales, seguida de calentamiento no bloqueante en segundo plano (`WARM_OFFLINE_CACHE` en `activate` y mensaje autenticado por origen) de `nutriwiki-graph.json`, `foodwiki-graph.json`, `openwiki-graph.json`, `foodwiki-summaries.json` y chunks con hash extraídos de `/index.html`; además usa *network-first* para navegación y *stale-while-revalidate* para estáticos del mismo origen.
- [`pwa-offline.utils.ts`](../../../src/app/utils/pwa-offline.utils.ts) centraliza las constantes `PWA_CACHE_VERSION`, `extractSameOriginBundleAssetUrls` y `formatWikiGraphLoadError`, usado por `OpenwikiModal` para mostrar mensajes amigables cuando un grafo todavía no fue descargado sin conexión.
- [`firebase.json`](../../../firebase.json) sirve `/sw.js` con `Cache-Control: no-cache, no-store, must-revalidate` y `/manifest.webmanifest` con `Content-Type: application/manifest+json; charset=utf-8`.
- [`PwaInstall`](../../../src/app/services/pwa-install.ts) se inyecta en `App` con guardas `isPlatformBrowser`, registra `/sw.js`, programa el mensaje `WARM_OFFLINE_CACHE` tras el registro y al reconectarse (`online`), permite el aviso automático nativo en `beforeinstallprompt` (sin invocar `preventDefault()`, con respaldo hacia la guía modal si el navegador bloquea `.prompt()` manual), escucha `appinstalled`, detecta iOS Safari y modo `standalone`, informa cambios de conectividad vía `UiOverlay.mostrarToast` y ofrece instalación o guía desde `LeftSidebar` (`#btn-instalar-pwa`) y `SettingsModal` (`#btn-settings-instalar-pwa`).

## SEO y tarjeta social OpenGraph (WhatsApp / redes)

- [`src/index.html`](../../../src/index.html) define `<title>`, `description`, `canonical`, OpenGraph (`og:image` absoluto `1200×630` apuntando a `/og-image.jpg` en `https://agustin-diaz.web.app/`), Twitter Card `summary_large_image` y datos estructurados JSON-LD `WebApplication`.
- [`public/robots.txt`](../../../public/robots.txt) y [`public/sitemap.xml`](../../../public/sitemap.xml) habilitan indexación pública y referencian la URL desplegada.

## Enlaces relacionados

- Revisa las instrucciones de despliegue y pruebas en [Guía rápida](../quickstart.md).
- Consulta las suites automatizadas en [Pruebas unitarias y contratos DOM](../testing/unit-testing-and-contracts.md).
