---
type: "Quickstart"
title: "Guía rápida de Calculadora Nutricional"
description: "Introducción práctica al stack Angular 21 Zoneless, comandos de desarrollo y verificación, e invariantes críticos del proyecto."
language: "es"
tags: ["angular-21", "zoneless", "quickstart", "vitest", "tailwind-v4"]
updated: "2026-12-08"
related: ["architecture/overview.md", "operations/build-lint-and-environment.md", "testing/unit-testing-and-contracts.md"]
sources:
  - id: "openwiki-source-8037e2358a2c4f9b2c722a11"
    resource: "repo://AGENTS.md"
  - id: "openwiki-source-5b54a58d1b51cd490b0e7162"
    resource: "repo://package.json"
  - id: "openwiki-source-1b6b17b8afa47babcf26380f"
    resource: "repo://src/app/app.config.ts"
  - id: "openwiki-source-d3086358408fd7acf5360013"
    resource: "repo://src/app/app.html"
  - id: "openwiki-source-90557abc3fcd113a1b1fe7ed"
    resource: "repo://src/app/components/total-section/total-section.ts"
  - id: "openwiki-source-dccb615612ddaff4b1190b0b"
    resource: "repo://src/app/data/nutrients.data.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-30T22:22:43.726Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-30T22:22:43.726Z"
---

# Guía rápida de Calculadora Nutricional

**Calculadora Nutricional** es una aplicación web modular construida con **Angular 21** en modo **Zoneless** (sin `zone.js`), basada en Signals y `ChangeDetectionStrategy.OnPush`, estilos con **Tailwind CSS v4** + variables CSS `light-dark()` y visualización lipídica/calórica con **Chart.js**.

## Arquitectura mínima en un vistazo

```mermaid
flowchart LR
  AppRoot["App Root Zoneless"] --> Store["NutritionStore Signals + Historial"]
  AppRoot --> Catalog["FoodsCatalog + MealsCatalog"]
  AppRoot --> Emojis["EmojiCatalog + EmojiRain"]
  AppRoot --> Overlay["UiOverlay Modals & Focus"]
  AppRoot --> Drawer["DrawerController GPU 3-Estados"]
  Store --> Utils["nutrition.utils + date-history.utils"]
  Store --> Local["localStorage v2 + Migracion v1"]
```

- **Arranque sin `zone.js` (100 % CSR estático):** [`appConfig`](../../src/app/app.config.ts) registra únicamente `provideBrowserGlobalErrorListeners()` y `provideRouter(routes)` para ejecutarse directamente en navegador o Firebase Hosting Spark sin servidor Node, mientras [`VoiceFab`](../../src/app/components/voice-fab/voice-fab.ts) activa y desactiva mediante pulsación larga (`600 ms`) la sesión directa de Gemini Live (`firebase/ai`).
- **Cuatro comidas fijas, historial diario y resumen total condicional:** `Desayuno`, `Almuerzo`, `Merienda` y `Cena` definidas en [`COMIDAS`](../../src/app/data/nutrients.data.ts), navegables por fecha local desde `MealCalendar` (mostrando `.historial-banner` en fechas pasadas o futuras), más una quinta tarjeta multicolor ([`TotalSection`](../../src/app/components/total-section/total-section.ts), `#card-total`) y la vista consolidada [`TotalPage`](../../src/app/components/total-page/total-page.ts) habilitadas cuando al menos 2 comidas tienen alimentos cargados.
- **51 nutrientes modelados:** 50 nutrientes editables respaldados por DRI/OMS/EFSA en `nutrients.json` más `Sólidos totales`, derivado dinámicamente (`peso - agua`). Ver [Modelo de nutrientes y composición](concepts/nutrients-and-composition-model.md).

## Comandos y herramientas principales (Google AI Studio Build)

| Propósito | Herramienta / Comando | Notas |
| --- | --- | --- |
| Compilación y lint | `compile_applet` + `lint_applet` | Co-ejecutar en AI Studio Build (`npm run build` / `ng lint` + `--check --strict` en `package.json`) |
| Pruebas Vitest | `npm test -- --watch=false` | Ejecuta 68 specs en 10 archivos con `jsdom` vía `run_command` |
| Pruebas puras (`node:test`) | `npx --yes tsx --test tests/*.test.ts` | Ejecuta 58 tests en 11 archivos de utilidades vía `run_command` |
| Verificar NutriWiki | `node scripts/build-and-verify-nutriwiki.mjs --check` | Compila/valida 44 fichas, 51 nutrientes, BFS y fuentes HTTPS de `docs/wiki-nutri/` |
| Diagnóstico Wiki de código | `node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --diff` | Detecta deriva por archivo sin Git y archivos en `src/`/`tests/` sin cobertura |
| Sincronizar Wiki de código | `node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --write` | Recalcula claims, índices, manifiestos (`sourceFiles`) y `openwiki-graph.json` |
| Verificar Wiki de código | `node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --check --strict` | Gate estricto ejecutado por `npm run lint` contra deriva o archivos sin cobertura |
| Vista previa en vivo | `restart_dev_server` | Reinicia el servidor Angular/Vite (`npm run dev` en `0.0.0.0:3000`) |

## Invariantes que no debes romper

1. **Regla de los 51 nutrientes:** `Sólidos totales` **nunca** se persiste en `public/assets/data/foods.json`; se calcula en tiempo de ejecución mediante `calcularTotalesComida` o en `ManualEditor`.
2. **Protección contra contaminación de prototipos:** Toda lectura de JSON o `localStorage` valida claves con `Object.hasOwn` y descarta `__proto__`, `constructor` y `prototype` ([Seguridad y sanitización](integrations/security-and-sanitization.md)).
3. **Angular 21 estricto:** Prohibido importar `zone.js`, `FormsModule`/`ngModel`, `@angular/animations` o usar `bypassSecurityTrust*`.
4. **Tabla accesible sin roturas de layout:** Nunca apliques `hidden="until-found"` sobre `<tr>` (mantén la clase `.hidden` en filas de descripción y aplica `hidden="until-found"` solo en contenedores `<div>`).
5. **Gráficos en Canvas2D con `light-dark()`:** `Chart.js` no interpreta cadenas `light-dark(...)` crudas; `DonutChart` resuelve los colores con una sonda DOM conectada ([Tematización y renderizado de gráficos](concepts/theming-and-chart-rendering.md)).
6. **Contratos de tests y drawer móvil:** `DrawerController` anima exclusivamente con `translateX()` en GPU y `app.spec.ts` consulta `#panel .btn-guardar-icono` y `#panel2 .btn-guardar-icono` de forma síncrona tras el render inicial ([Pruebas unitarias y contratos DOM](testing/unit-testing-and-contracts.md)).

## Próximos pasos recomendados

- Explora la [Visión general de la arquitectura](architecture/overview.md) para recorrer componentes y overlays.
- Revisa el flujo diario en [Registro de comidas y editor manual](workflows/meal-logging-and-manual-editor.md).
- Consulta [Almacenamiento y migraciones](operations/storage-persistence-and-migrations.md) antes de tocar claves persistidas.
