---
type: "Concept"
title: "Tematización claro/oscuro y renderizado en Chart.js"
description: "Sistema dual de variables CSS light-dark(), cambio reactivo de esquema de color y resolución Canvas2D cacheada en DonutChart."
language: "es"
tags: ["theming", "light-dark", "css-tokens", "chartjs", "canvas2d"]
updated: "2026-12-05"
related: ["../architecture/overview.md", "../workflows/total-summary-and-sharing.md", "../integrations/security-and-sanitization.md"]
sources:
  - id: "openwiki-source-216de0e44168aadbe2a01448"
    resource: "repo://src/app/components/donut-chart/donut-chart.ts"
  - id: "openwiki-source-7335dab2b9628607110f6b96"
    resource: "repo://src/index.html"
  - id: "openwiki-source-146419bb9b2415894a6bd677"
    resource: "repo://src/styles.css"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-30T22:22:43.726Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-30T22:22:43.726Z"
---

# Tematización claro/oscuro y renderizado en Chart.js

La interfaz visual de **Calculadora Nutricional** está diseñada sobre un sistema unificado de variables CSS en [`src/styles.css`](../../../src/styles.css) con soporte automático para modo claro y modo oscuro según las preferencias del sistema operativo y navegador (`color-scheme: light dark` y `prefers-color-scheme`).

## Sistema dual de tokens (`light-dark()` + `prefers-color-scheme`)

[`src/index.html`](../../../src/index.html) declara `<meta name="color-scheme" content="light dark" />` y [`src/styles.css`](../../../src/styles.css) define sobre `html` `color-scheme: light dark` junto con cada token estructural (`--bg`, `--surface`, `--surface-alt`, `--card-bg`, `--text`, `--title-color`, `--text-secondary`, `--border`, `--hover-bg`, `--menu-bg`) y semántico (`--blue`, `--red`, `--yellow`, `--green`) en dos capas:

1. Valores base claros seguidos de reglas `@media (prefers-color-scheme: dark)` para compatibilidad universal.
2. Declaraciones modernas `light-dark(...)` cuando el navegador soporta `@supports (color: light-dark(white, black))`.
3. Mapeo de tokens Material 3 (`--mat-sys-*` sobre `html`), `.cdk-overlay-container` y `.nutri-mat-datepicker-panel` sobre las variables semánticas anteriores, aislando `.mat-calendar-table` de las reglas globales de tablas (`table:not(.mat-calendar-table)`).
4. Tokens cromáticos para grafos de Wiki de código (`--ow-*`) y Wiki de Nutrición (`--nw-curriculum`, `--nw-tabla`, `--nw-nutriente`, `--nw-bioactivo`, `--nw-sistema`, `--nw-ciclo`, `--nw-patologia`) junto con el marco uniforme `1px solid var(--border)` de `.nutri-clinical-summary` (sin franja lateral) en [`src/styles.css`](../../../src/styles.css).
4. Tokens cromáticos para grafos OpenWiki (`--ow-*`) y NutriWiki (`--nw-curriculum`, `--nw-tabla`, `--nw-nutriente`, `--nw-bioactivo`, `--nw-sistema`, `--nw-ciclo`, `--nw-patologia`) junto con el marco uniforme `1px solid var(--border)` de `.nutri-clinical-summary` (sin franja lateral) en [`src/styles.css`](../../../src/styles.css).

La tipografía principal `Google Sans Flex` y la fuente de iconografía `Material Symbols Outlined` están alojadas localmente en [`public/assets/fonts/`](../../../public/assets/fonts/) y precargadas desde [`src/index.html`](../../../src/index.html) para funcionamiento 100 % offline sin peticiones externas a la red.

## El puente `light-dark()` → Canvas2D en `DonutChart`

```mermaid
flowchart LR
  VarCss["Token CSS light-dark(...)"] --> Sonda["Elemento sonda conectado en DOM"]
  Sonda --> Computed["getComputedStyle().color"]
  Computed --> Cache["Cache por esquema light/dark"]
  Cache --> Chart["Chart.js Canvas2D Doughnut"]
```

Canvas2D (y por extensión `Chart.js`) **no evalúa expresiones `light-dark(...)`** pasadas directamente en `backgroundColor` o `borderColor`. [`DonutChart`](../../../src/app/components/donut-chart/donut-chart.ts) resuelve esta limitación sin degradar rendimiento:

- Lee el esquema efectivo combinando `window.matchMedia('(prefers-color-scheme: dark)')` para seleccionar la clave de caché (`'light'` | `'dark'`).
- Mantiene un caché de colores resueltos por esquema de color (`cachedColors` / `cachedSchemeKey`), evitando crear nodos DOM en cada render de gráfico.
- Cuando falta la entrada en caché, inserta brevemente un elemento sonda oculto conectado al DOM con `style.color = 'var(--token)'` y lee `getComputedStyle(probe).color` en formato `rgb(...)` válido para Canvas2D.
- Escucha cambios del sistema operativo mediante `matchMedia(...).addEventListener('change', ...)` y re-renderiza el gráfico cuando cambian las porciones, el esquema claro/oscuro del navegador o la visibilidad de las porciones de `Energía`, `Proteínas`, `Grasas totales` y `Carbohidratos`.
- **Estado neutro sin VDR, animación y recuperación de contexto:** Cuando ninguno de esos 4 macros tiene VDR `> 0`, dibuja porciones equitativas `[25, 25, 25, 25]` mostrando `(VDR: —)` en el tooltip. Inicia en `rotation: -90` con `animation: { duration: 0 }` en el primer pintado y `400 ms` en actualizaciones; ante el evento `contextlost` (`handleContextLost`), reemplaza el `<canvas>` en `.donut-canvas-wrap` y re-renderiza tras `100 ms`.

## Rendimiento de tablas extensas y renderizado diferido

Para mantener interacciones fluidas al abrir listas de 51 nutrientes y múltiples tarjetas de sección:
- Las tarjetas de sección posteriores a las primeras en tablas de nutrientes y en `#tabla-vdr .seccion-card:nth-of-type(n+4)` utilizan `content-visibility: auto` y `contain-intrinsic-size` en [`src/styles.css`](../../../src/styles.css).
- `VdrPanel` (`#panel`) y `DistributionPanel` (`#panel2`) mantienen siempre su `.barra` en el DOM pero montan sus tablas extensas (`#tabla-vdr` y `#tabla-distribucion-vdr`) condicionalmente con `@if`.
- Las descripciones expandibles y subsecciones en `<tr>` usan la clase `.hidden` dentro de tablas (`NutrientTable`, `VdrPanel`) para no distorsionar la geometría tabular (`AGENTS.md` prohíbe `hidden="until-found"` en `<tr>`), mientras los bloques `div` colapsables de gráficos y tarjetas usan `hidden="until-found"` con `(beforematch)`.

## Enlaces relacionados

- Revisa las tarjetas de gráficos dentro de [Resumen total y compartido](../workflows/total-summary-and-sharing.md).
- Consulta el impacto en accesibilidad de foco en [Drawers móviles y capa de overlays](../workflows/mobile-drawers-and-overlays.md).
