---
type: "Integration"
title: "Ecosistema de skills para agentes y mantenimiento de Wiki de código"
description: "Guía de las workspace skills en .agents/skills/, reglas de AGENTS.md y flujo determinista de sincronización de Wiki de código en Google AI Studio."
language: "es"
tags: ["agent-skills", "wiki-sync", "food-research", "performance-bolt", "security-sentinel"]
updated: "2026-12-05"
related: ["security-and-sanitization.md", "../operations/build-lint-and-environment.md", "../quickstart.md"]
sources:
  - id: "openwiki-source-3ba468a4568fbcc2e296ad6e"
    resource: "repo://.agents/skills/food-wiki-research/SKILL.md"
  - id: "openwiki-source-e0ea702ee281ce8abd9c44cf"
    resource: "repo://.agents/skills/openwiki-sync/scripts/strict-drift.mjs"
  - id: "openwiki-source-d9c0b0574865431c33fa89ab"
    resource: "repo://.agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs"
  - id: "openwiki-source-3e61945201989b8e96ffaa17"
    resource: "repo://.agents/skills/openwiki-sync/SKILL.md"
  - id: "openwiki-source-8037e2358a2c4f9b2c722a11"
    resource: "repo://AGENTS.md"
  - id: "openwiki-source-d6c313b86909a3c9ba84e5bb"
    resource: "repo://documentation/foodwiki/sources-registry.json"
  - id: "openwiki-source-5c15e6158fed3c9079b91523"
    resource: "repo://scripts/build-and-verify-foodwiki.mjs"
  - id: "openwiki-source-3a91c058d6a782388cda68b9"
    resource: "repo://scripts/build-and-verify-nutriwiki.mjs"
  - id: "openwiki-source-ac04227de7b9392d025a357d"
    resource: "repo://src/app/components/meal-page/foodwiki-integration.spec.ts"
  - id: "openwiki-source-530d2ca94136e1189731dc28"
    resource: "repo://src/app/components/openwiki-modal/openwiki-graph-fit.ts"
  - id: "openwiki-source-3503f53380e0b3f2862c0766"
    resource: "repo://src/app/components/openwiki-modal/openwiki-inline-spans.ts"
  - id: "openwiki-source-3527f9d45749368ad36df3c9"
    resource: "repo://src/app/components/openwiki-modal/openwiki-markdown.ts"
  - id: "openwiki-source-a40d3f14098bbfd794fb578b"
    resource: "repo://src/app/components/openwiki-modal/openwiki-modal.ts"
  - id: "openwiki-source-80ae307a0b634b076315ed35"
    resource: "repo://src/app/services/food-wiki-catalog.ts"
  - id: "openwiki-source-79d058cbee0c6a888af718cb"
    resource: "repo://src/app/services/ui-overlay.ts"
  - id: "openwiki-source-602b4275a8e86709461a9307"
    resource: "repo://src/app/utils/foodwiki.utils.ts"
  - id: "openwiki-source-e70aef3dde796b7dad7dfb22"
    resource: "repo://src/app/utils/nutriwiki.utils.ts"
  - id: "openwiki-source-ad5f9df3aebed17259a2e7df"
    resource: "repo://tests/foodwiki.test.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-28T04:03:05.962Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-28T04:03:05.962Z"
---

# Ecosistema de skills para agentes y mantenimiento de Wiki de código

El repositorio integra un conjunto modular de **Workspace Skills** bajo [`.agents/skills/`](../../../.agents/skills/openwiki-sync/SKILL.md) coordinadas desde [`AGENTS.md`](../../../AGENTS.md) para que cualquier cambio futuro en código, composición de alimentos, rendimiento, seguridad o documentación siga las invariantes exactas del proyecto.

## Inventario de skills registradas en `AGENTS.md`

| Skill | Ruta | Cuándo activarla |
| --- | --- | --- |
| `food-composition-research` | `.agents/skills/food-composition-research/SKILL.md` | Al añadir o auditar alimentos en `foods.json`, consultar USDA FDC o validar las 50 claves editables (e invocar `food-wiki-research` en Paso 5) |
| `food-wiki-research` | `.agents/skills/food-wiki-research/SKILL.md` | Al redactar o auditar monografías en `documentation/foodwiki/alimentos/<id>.md` con fuentes oficiales HTTPS verificadas |
| `modern-web-guidance` | `.agents/skills/modern-web-guidance/SKILL.md` | Antes de modificar modales `<dialog>`, `popover`, `inert`, `light-dark()`, foco o accesibilidad |
| `performance-bolt` | `.agents/skills/performance-bolt/SKILL.md` | Pases de optimización (renderizado, búsqueda, `DonutChart`, `DrawerController`) y revisión preventiva en rutas activas (listas `@for`, timers/cámara/`rAF`, canvas/SVG, caché o APIs/paquetes nuevos sin micro-optimizar rutas frías) |
| `security-sentinel` | `.agents/skills/security-sentinel/SKILL.md` | Auditorías de `localStorage`, prototipos, límites numéricos y XSS en Angular cliente |
| `openwiki-sync` | `.agents/skills/openwiki-sync/SKILL.md` | Sincronización incremental de `documentation/codewiki/`, `.claims/`, manifiestos y `openwiki-graph.json` |

### Protocolo de evolución condicional (`AGENTS.md` §5)

Para mantener al día las workspace skills, [`AGENTS.md`](../../../AGENTS.md) y [`DESIGN.md`](../../../DESIGN.md) sin inflar tokens ni introducir ruido innecesario, `AGENTS.md` aplica una compuerta estrictamente condicional (**se omite cualquier edición si las reglas vigentes ya cubren el cambio**):

- **Umbral de disparo (100% necesario):** Solo se actualiza un contrato ante deriva verificada de hechos o baselines (`nutrients.json`, `localStorage`, comandos, pruebas o disparadores de skills), cambios reales de tokens/capas/componentes en `src/styles.css` o plantillas (`DESIGN.md`), fallos o falsos positivos en herramientas/checklists, o nuevos invariantes/flujos recurrentes sin cobertura.
- **Ubicación quirúrgica y economía de tokens:** En skills propias (`food-composition-research`, `performance-bolt`, `security-sentinel`, `openwiki-sync`), los hallazgos durables pasan primero a `references/` (`journal.md`, checklists, `foods-provenance.md`), reservando `SKILL.md` y `scripts/*.mjs` para disparadores o validaciones (podando reglas obsoletas). Los wrappers externos (`modern-web-guidance`) delegan políticas locales a `AGENTS.md` §3–§4 (incluida la regla selectiva de búsqueda web para APIs externas cambiantes, diagnósticos o fuentes nutricionales oficiales sin duplicar búsquedas sobre conocimiento ya resuelto en el repositorio), y tanto `AGENTS.md` como `DESIGN.md` mantienen únicamente reglas esenciales orientadas al 100 % a **Google AI Studio Build** y coherentes con el código fuente.
- **Compuerta de verificación y cascada:** Toda actualización exige validar scripts modificados, ejecutar `npx --yes tsx --test tests/*.test.ts` (14 archivos, **78 tests**), `npm test -- --watch=false` (13 archivos, **76 specs**), `node scripts/build-and-verify-nutriwiki.mjs --check`, `node scripts/build-and-verify-foodwiki.mjs --check`, resincronizar `documentation/codewiki/` con `openwiki-sync` (`--diff` → `--write` → `--check --strict`) y co-ejecutar `compile_applet` y `lint_applet` (que valida automáticamente `--check --strict`).

## Pipeline de sincronización de Wiki de código en Google AI Studio Build

Todo el desarrollo y mantenimiento documental se realiza exclusivamente en **Google AI Studio Build** de forma autónoma y sin depender de Git local: [`sync-and-verify-openwiki.mjs`](../../../.agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs) implementa localmente con módulos nativos de Node.js el ciclo completo OKF v0.2:

```mermaid
flowchart LR
  Diff["--diff Detectar deriva"] --> Edit["Editar paginas .md y .claims/*.json"]
  Edit --> Write["--write Resolver hashes y grafos"]
  Write --> Graph["public/assets/data/openwiki-graph.json"]
  Write --> Check["--check --strict en lint_applet"]
```

1. **`--diff`:** Sin depender de Git, reutiliza `analyzeSourceDrift` ([`strict-drift.mjs`](../../../.agents/skills/openwiki-sync/scripts/strict-drift.mjs)) para comparar el `sourceFingerprint` global y el mapa por archivo `sourceFiles` guardado en `.page-manifest.json`, reportando `addedSourceFiles`, `modifiedSourceFiles` (con sus `impactedPages`), `removedSourceFiles`, archivos no vacíos bajo `src/` y `tests/` sin cobertura en `.claims/` (`uncoveredCodeAndTestFiles`), `bodyHash` y citas `repo://<archivo>#L<inicio>-L<fin>`.
2. **`--write`:**
   - Resuelve y relocaliza líneas fuente mediante el formato `repo-lines-v1:<sha256>:<base64url>` con 3 líneas de contexto exterior (o `repo-file-v1:sha256:...` para archivos completos).
   - Proyecta automáticamente `sources:`, `generated:` (conservando `generated.at` si el cuerpo no cambió) y `verified:` en el frontmatter de cada página.
   - Regenera índices deterministas (`index.md` con `Archivos` / `Directorios`, y `okf_version: "0.2"` exclusivamente en la raíz `documentation/codewiki/index.md`).
   - Actualiza `.page-manifest.json` (incluyendo `sourceFingerprint` y `sourceFiles`), `.last-update.json` (`status: "complete"`, sin campos de Git) y exporta `public/assets/data/openwiki-graph.json`.
3. **`--check` y `--check --strict`:** En modo solo lectura valida enlaces relativos, anclas Unicode, diagramas Mermaid seguros y correspondencia exacta entre SHA-256 de páginas y sidecars; con `--strict` (`evaluateStrictDriftErrors`, ejecutado automáticamente por `npm run lint` y `lint_applet`) bloquea el cierre si hay archivos no vacíos bajo `src/` o `tests/` sin cobertura o deriva de archivos sin sincronizar tras el último `--write`.

## Visualizador triple Wiki de código, Wiki de Nutrición y Wiki de Alimentos (`OpenwikiModal`)

Desde la sección **Documentación** de [`LeftSidebar`](../../../src/app/components/left-sidebar/left-sidebar.ts) (`Wiki de código` `#btn-abrir-openwiki`, `Wiki de Nutrición` `#btn-abrir-nutriwiki` o `Wiki de Alimentos` `#btn-abrir-foodwiki`), o desde saltos contextuales en `NutrientTable`, `VdrPanel` y `MealPage` (`#lista-<comida>`), el usuario abre el visor modal (`#openwiki`):

- **Aislamiento de grafos y carga perezosa:** Según `UiOverlay.wikiMode()`, descarga bajo demanda `/assets/data/openwiki-graph.json` (`'code'`), `/assets/data/nutriwiki-graph.json` (`'nutrition'`, 44 fichas y 51 nutrientes en [`nutriwiki.utils.ts`](../../../src/app/utils/nutriwiki.utils.ts)) o `/assets/data/foodwiki-graph.json` (`'food'`, compilado por [`build-and-verify-foodwiki.mjs`](../../../scripts/build-and-verify-foodwiki.mjs) desde los 43 alimentos en `/documentation/foodwiki/alimentos/`, 32 fuentes oficiales verificadas y 16 categorías junto a `foodwiki-summaries.json` consumido por [`FoodWikiCatalog`](../../../src/app/services/food-wiki-catalog.ts)).
- **Monografías de alimentos (`FoodWiki`):** En modo `'food'`, muestra el encabezado H1 en `.ow-doc-header` junto al nombre científico/estado/alérgenos, tarjeta `.food-quick-summary` (origen, beneficios, advertencias con icono `warning` y preparación), filtros de seguridad (`Todos`, `Alerta sanitaria`, `Precaución`, `Con alérgenos` vía `matchesFoodWikiSafetyFilter` en [`foodwiki.utils.ts`](../../../src/app/utils/foodwiki.utils.ts)) y botones en el pie para saltar directamente a los nutrientes relacionados dentro de `Wiki de Nutrición`.
- **Curriculum, resumen clínico y navegación secuencial en `NutriWiki`:** En modo `'nutrition'`, incorpora filtros de nivel (`.nw-level-filters`: `Todos`, `Estudiante / Básico`, `Intermedio`, `Profesional`, `Clínico`), metadatos de curriculum/etiquetas sin chips pill (`.nw-curriculum-meta`, `.nw-doc-tags`), caja `.nw-objectives-box`, ficha clínica rápida `.nutri-clinical-summary` con marco uniforme `1px solid var(--border)` y aviso con icono `warning` + `Señales de alerta`, citas oficiales HTTPS filtradas contra la lista cerrada de 26 dominios (`OFFICIAL_NUTRITION_ALLOWED_DOMAINS` en [`nutriwiki.utils.ts`](../../../src/app/utils/nutriwiki.utils.ts) y `documentation/nutriwiki/sources-registry.json`) y navegación curricular `Anterior / Siguiente` (`.nw-seq-nav`, `obtenerVecinosSecuenciales`).
- **Grafo force-directed en vivo, centrado exacto y pantalla completa:** Posiciona el núcleo central (`quickstart` / `00-curriculum/plan-curricular`) con radio mayor (`22 px`) y masa ponderada (`getSimulationNodeMass`), agrupa dominios en sectores radiales con física `requestAnimationFrame` en vivo (`5600` de repulsión y distancias mínimas ampliadas), aristas curvas Bezier con partículas direccionales, halos luminosos por tipo, arrastre individual de nodos y retención temporal tras soltar (`releaseHoldNodeId` durante 36 frames + gravedad activa `simGravityX` / `simGravityY`) para que los nodos conectados acompañen suavemente el movimiento del núcleo en lugar de quedar congelados. [`openwiki-graph-fit.ts`](../../../src/app/components/openwiki-modal/openwiki-graph-fit.ts) (`computeGraphFitView`) calcula el zoom mínimo (`0.22`–`3.5`) y desplazamiento desde la caja delimitadora real de los nodos para que el botón `center_focus_strong` (`resetearVista`) centre el grafo completo incluso en móvil o tras mover el núcleo, y `toggleGraphFullscreen` activa el modo pantalla completa (`.is-graph-fullscreen` + API nativa `requestFullscreen` cuando está disponible, registrando `UiOverlay.registerSubOverlayEscape` para salir prioritariamente con `Escape`). Incluye `viewBox` dinámico mediante `ResizeObserver`, etiquetas contextuales sin solapamientos y zoom/paneo táctil multi-touch o por rueda.
- **Carrusel horizontal de dominios y lista de páginas sin solapamientos:** Los filtros de dominio (`Todos`, `Arquitectura`, `Concepto`, etc., o `Curriculum`, `Tabla`, `Nutriente`, `Bioactivo`, `Sistema`, `CicloVital`, `Patologia`) se mantienen en una única fila desplazable (`.ow-domain-carousel`) con botones `.ow-carousel-prev` / `.ow-carousel-next` (`scrollDomainCarousel`), soporte de rueda (`onDomainCarouselWheel`) y centrado automático (`scrollIntoView`). Debajo, cada fila `.ow-page-item` conserva `flex: 0 0 auto` y altura automática para que títulos largos con salto de línea no solapen los metadatos.
- **Lector AST sin `innerHTML`, scroll limpio al inicio y tablas responsivas:** [`openwiki-markdown.ts`](../../../src/app/components/openwiki-modal/openwiki-markdown.ts) y [`OpenwikiInlineSpans`](../../../src/app/components/openwiki-modal/openwiki-inline-spans.ts) parsean encabezados con anclas, tablas (preservando barras escapadas `\|` en `parseTableCells`), código, bloques Mermaid interactivos y navegación interna `.md`, validando enlaces externos contra `allowedExternalDomains` (en `NutriWiki` vía `isOfficialNutritionUrl`) y bloqueando esquemas inseguros (`javascript:`, `data:`, `vbscript:`). Un `afterRenderEffect` dedicado (combinado con `overflow-anchor: none` en `.ow-reader-pane`) reinicia el scroll lector a `0` tras el renderizado y al activarse la pestaña móvil `Documento`, preservando saltos `#ancla`. Además, `tableHeaderLabel` expone `data-label` por celda sobre contenedores `.ow-table-wrap` con `@container (width < 500px)` en [`src/styles.css`](../../../src/styles.css) para transformar tablas anchas en tarjetas apiladas legibles en móvil.
- **Diseño adaptable:** Tres columnas en escritorio (`>= 1100 px`) y selector segmentado (`Grafo` | `Documento` | `Páginas`) en tablet/móvil (`< 1100 px`) reutilizando la paleta `light-dark()` de [`src/styles.css`](../../../src/styles.css).

## Enlaces relacionados

- Revisa las exclusiones y scripts en [Compilación y entorno](../operations/build-lint-and-environment.md).
- Consulta las protecciones contra XSS en [Seguridad y sanitización](security-and-sanitization.md).
- Consulta las garantías de validación automatizada en [Pruebas unitarias y contratos DOM](../testing/unit-testing-and-contracts.md).
