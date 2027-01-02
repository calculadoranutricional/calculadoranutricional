---
type: "Testing"
title: "Pruebas unitarias con Vitest, node:test y contratos DOM"
description: "Cobertura de app.spec.ts, voice-fab.spec.ts, meal-calendar.spec.ts, openwiki-modal.spec.ts, legal-modal.spec.ts, nutrients.data.spec.ts, foods-catalog.spec.ts, meals-catalog.spec.ts, open-food-facts.spec.ts, emoji-rain.spec.ts, profile-logic.spec.ts y los 13 archivos node:test de tests/, junto con contratos DOM síncronos."
language: "es"
tags: ["vitest", "node-test", "unit-tests", "jsdom", "dom-contracts", "regression-suite"]
updated: "2026-12-08"
related: ["../architecture/overview.md", "../concepts/nutrients-and-composition-model.md", "../workflows/mobile-drawers-and-overlays.md"]
sources:
  - id: "openwiki-source-46765014c454f37f94d95d13"
    resource: "repo://src/app/app.spec.ts"
  - id: "openwiki-source-89d5058a399b2c1e92fe25a5"
    resource: "repo://src/app/components/left-sidebar/dietary-preference.spec.ts"
  - id: "openwiki-source-7f798b28284096336e95fec1"
    resource: "repo://src/app/components/legal-modal/legal-modal.spec.ts"
  - id: "openwiki-source-94ca376b8f6360823609b33e"
    resource: "repo://src/app/components/meal-calendar/meal-calendar.spec.ts"
  - id: "openwiki-source-57fdfc46fe332fbb6d829c34"
    resource: "repo://src/app/components/openwiki-modal/openwiki-modal.spec.ts"
  - id: "openwiki-source-950854b100ee4712e0216110"
    resource: "repo://src/app/components/voice-fab/voice-fab.spec.ts"
  - id: "openwiki-source-f9e1fe6e841854fb576fc7c9"
    resource: "repo://src/app/data/nutrients.data.spec.ts"
  - id: "openwiki-source-8db97acf19f0ef89cc4a5833"
    resource: "repo://src/app/services/emoji-rain.spec.ts"
  - id: "openwiki-source-19ea3758fcbd95401fbb3cfe"
    resource: "repo://src/app/services/foods-catalog.spec.ts"
  - id: "openwiki-source-3ff243b2c31b98a16077a84a"
    resource: "repo://src/app/services/meals-catalog.spec.ts"
  - id: "openwiki-source-d2d383d3e35f81a805f50b44"
    resource: "repo://src/app/services/open-food-facts.spec.ts"
  - id: "openwiki-source-f894a432cd99e6f60eb1ff42"
    resource: "repo://src/app/services/pwa-install.spec.ts"
  - id: "openwiki-source-68d444f7bd925a0fadeb5ebc"
    resource: "repo://src/app/utils/profile-logic.spec.ts"
  - id: "openwiki-source-ca6daf4e5abe6f3c318af4e1"
    resource: "repo://tests/birth-date-utils.test.ts"
  - id: "openwiki-source-4ca2cc48bf2a74f913ebe3d9"
    resource: "repo://tests/custom-meals.test.ts"
  - id: "openwiki-source-4ba821ec7fd0c5798959d485"
    resource: "repo://tests/date-history-utils.test.ts"
  - id: "openwiki-source-8c032529829edc41503775b3"
    resource: "repo://tests/dietary-preference.test.ts"
  - id: "openwiki-source-ec12ed4d4eb2ab4df952d5f3"
    resource: "repo://tests/legal-documents.test.ts"
  - id: "openwiki-source-b60166ff20ddfb5bd61d2c57"
    resource: "repo://tests/nutrition-utils.test.ts"
  - id: "openwiki-source-1e7de0bab4c9b7c74731aa17"
    resource: "repo://tests/nutriwiki.test.ts"
  - id: "openwiki-source-b7cb558153ac3ae6971655f0"
    resource: "repo://tests/open-food-facts.test.ts"
  - id: "openwiki-source-d39d7918c0109b52ba82ae96"
    resource: "repo://tests/openwiki-graph-fit.test.ts"
  - id: "openwiki-source-0c92eb0158ee7e2fc797d728"
    resource: "repo://tests/openwiki-sync.test.ts"
  - id: "openwiki-source-d5d52fceeaec2329c8df8edf"
    resource: "repo://tests/profile-drag.test.ts"
  - id: "openwiki-source-6d3f4eab3a1c40993352f446"
    resource: "repo://tests/pwa-offline.test.ts"
  - id: "openwiki-source-ba39313f11a07d411cc24219"
    resource: "repo://tests/share-report.test.ts"
  - id: "openwiki-source-51714dbe2efecdef6a14e69c"
    resource: "repo://tests/social-links.test.ts"
  - id: "openwiki-source-8376491796ea90103e4400f3"
    resource: "repo://tests/vdr-referencias.test.ts"
  - id: "openwiki-source-a43420d8b097e767f612620c"
    resource: "repo://tests/voice-assistant.test.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2027-01-02T04:07:41.042Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2027-01-02T04:07:41.042Z"
---

# Pruebas unitarias con Vitest, `node:test` y contratos DOM

La suite principal ejecuta **Vitest + jsdom** mediante `npm test -- --watch=false` (**91 specs en 15 archivos**), complementada por pruebas puras con **`node:test`** (`npx --yes tsx --test tests/*.test.ts`, **92 tests en 18 archivos**), cubriendo desde integridad bioquímica de datos, cobertura `Sin dato` vs `0` comprobado, asistente Gemini Live, precarga PWA offline, importación Open Food Facts y documentación legal hasta interacciones multi-perfil completas en el DOM sin `zone.js`.

## Mapa de archivos de prueba

| Archivo de pruebas | Alcance principal | Verificaciones destacadas |
| --- | --- | --- |
| [`app.spec.ts`](../../../src/app/app.spec.ts) | Integración end-to-end de `App` y componentes | Creación y edición de perfiles en el creador integrado `#sidebar-profile-creator` (sin foco automático en el input de nombre ni overlays heredados `#panel1`/`#editor-usuario`), título dinámico en `header h1` y `RightSidebar` `Perfil` sin emoji, cambio/reorden/eliminación de perfiles, calendario Material de fecha de nacimiento (`BirthDatePicker`) con botón izquierdo de apertura y botón derecho de limpieza, reordenamiento de borde a borde en menú izquierdo a 290 px, nombres divididos e ícono monocromo, visibilidad de la quinta tarjeta `TotalSection` (`#card-total`) con `>= 2` comidas y persistencia de `.btn-compartir` en `#total-page` aun con tablas ocultas, distinción `Sin dato` (`—`) en nutrientes no medidos (`Molibdeno (Mo)`) frente a `0.00` / `0.0%` en ceros comprobados (`Vitamina C`) con `.tabla-cobertura-resumen`, edad por fecha, división y reversión de comidas, compartir con checklist `AlertModal` (`tipo: 'info'`, color por comida, sin emojis) y tope 7 dígitos, migración `v2`/`v1` anti-prototipos, tarjeta oficial DRI/NASEM 2023/OMS/EFSA en `VdrPanel` (carga sin mutar el perfil, enlaces externos seguros y `Nutrientes no esenciales` limpio sin presets), doble banda `AI – CDRR` de `Sodio (Na)`, `CustomFoodModal`, `CustomMealModal` (búsqueda de alimentos, `ManualEditor` directo en `#editor-custom-meal` con alternancia de dock y cálculo de `Sólidos totales`/`Energía`, tarjeta `Nutrientes y Alimentos` con 4 macros/energía, filtrado en `Alimentos y comidas` para alimentos propios y comidas guardadas manteniendo 21 categorías vacías, `MealPage` con `Nutrientes y Alimentos` / columna `Nutriente / Alimento`, orden `Guardar como comida o alimento` antes de `Compartir comida entre perfiles` y modal de elección hacia `CustomFoodModal` o `CustomMealModal`), `ManualEditor`, interpolación sin rebote de `DrawerController` y renderizado en ventana/delegado de `EmojiPicker` |
| [`voice-fab.spec.ts`](../../../src/app/components/voice-fab/voice-fab.spec.ts) | Integración de `VoiceFab`, barra inferior y `VoiceAssistant` (6 specs) | Orden icon-only de `#bottom-nav-bar` (`YouTube · TikTok · Gemini · Facebook · Instagram`), íconos sociales `20×20`, persistencia de `#bottom-nav-bar` con `.bottom-nav-fullwidth` dentro de comidas y overlays, colapso/expansión manual de la barra superior (`#btn-toggle-top-bar`) y de la barra inferior (`#btn-toggle-bottom-bar`) con `aria-expanded` e `inert`, aviso toast para enlaces pendientes y aviso `"Gemini Live está momentáneamente desactivado"` en `#voice-fab-btn` (`data-state="disabled"`, sin `aria-disabled` para permanecer enfocable y accionable, sin iniciar micrófono ante toque o pulsación larga mientras `GEMINI_LIVE_ENABLED = false`), escala reactiva `[0.76, 1.0]` de `.gemini-star-svg` sin `#voice-live-dock` ni `#voice-transcript-popover`, chip de error descartable `.bottom-nav-error-chip`, navegación por voz (`controlar_interfaz`, `abrir_comida`), carga múltiple y desambiguación en `Desayuno`, y confirmación obligatoria en `#alerta-modal` sobre `#sidebar-profile-creator` |
| [`social-links.test.ts`](../../../tests/social-links.test.ts) | Configuración de enlaces sociales y flag Gemini Live (`node:test`, 4 tests) | Orden exacto `youtube`, `tiktok`, `facebook`, `instagram`, validación estricta `https://` en `getSafeSocialUrl`, mensaje `Próximamente: enlace de ...` y estado `GEMINI_LIVE_ENABLED = false` / `GEMINI_LIVE_DISABLED_TOAST` |
| [`meal-calendar.spec.ts`](../../../src/app/components/meal-calendar/meal-calendar.spec.ts) | Calendario mensual e historial (`MealCalendar`, 5 specs) | Grilla de 7 columnas Lunes–Domingo (`L`..`D`), leyenda completa (`Desayuno`, `Almuerzo`, `Merienda`, `Cena`), ausencia de `.cal-today-action`, navegación `mesAnterior`/`mesSiguiente`, selección de fecha histórica y retorno con `irAHoy()`, puntos `.cal-dot-desayuno` y clases `cal-status-verde`/`amarillo`/`rojo` equivalentes a `Resumen Total` sin doble conteo |
| [`profile-logic.spec.ts`](../../../src/app/utils/profile-logic.spec.ts) | Helpers puros de perfiles (Vitest) | Validación de `calcularEdadDesdeTexto` (años bisiestos, formatos inválidos, fechas futuras), `soloLetras` Unicode y `dividirNombrePerfil` en dos líneas |
| [`nutrition-utils.test.ts`](../../../tests/nutrition-utils.test.ts), [`voice-assistant.test.ts`](../../../tests/voice-assistant.test.ts), [`nutriwiki.test.ts`](../../../tests/nutriwiki.test.ts), [`vdr-referencias.test.ts`](../../../tests/vdr-referencias.test.ts), [`legal-documents.test.ts`](../../../tests/legal-documents.test.ts), [`date-history-utils.test.ts`](../../../tests/date-history-utils.test.ts), [`custom-meals.test.ts`](../../../tests/custom-meals.test.ts), [`birth-date-utils.test.ts`](../../../tests/birth-date-utils.test.ts), [`openwiki-graph-fit.test.ts`](../../../tests/openwiki-graph-fit.test.ts), [`openwiki-sync.test.ts`](../../../tests/openwiki-sync.test.ts), [`profile-drag.test.ts`](../../../tests/profile-drag.test.ts), [`share-report.test.ts`](../../../tests/share-report.test.ts) y [`open-food-facts.test.ts`](../../../tests/open-food-facts.test.ts) | Lógica pura desacoplada (`node:test`, 66 tests) | Cálculo de edad, `soloLetras`, conversiones métricas, `calcularCoberturaNutrientes` (`completo`/`parcial`/`sin_datos`), doble banda `AI – CDRR` de `Sodio (Na)` en `evaluarMetaOLimite`, exportación clínica en texto plano (`formatearReporteNutricional` con peso total de alimentos, ítems por comida, macros `% kcal`, metas VDR, cobertura parcial y separación entre `ingesta 0 (comprobada)` y `sin datos medidos`), resolución de comidas/alimentos/emojis/fechas por voz, conversión `PCM16` bidireccional, `downsampleFloat32`, `computeRmsLevel`, `crearInlineAudioWorkletCode`, `construirDeclaracionesHerramientasFirebase` (modelo `gemini-2.5-flash-native-audio-preview-12-2025` y acciones de confirmación modal), `construirResumenContextoVivo` y `normalizeFirebaseLiveErrorMessage` en `VOICE_LIVE_TOOL_SPECS`, referencias DRI/NASEM 2023/OMS/EFSA y alertas UL (`generarRecomendacionVdrOficial`, `detectarExcesosUl`), metadatos legales/Ley 25.326/Ley 24.240/inventario de 5 claves y `isSafeLegalUrl` (`legal-documents.data.ts`), cobertura de los 51 nutrientes en `NUTRIENTE_A_FICHA`, lista blanca HTTPS `isOfficialNutritionUrl`, filtros de nivel y navegación secuencial (`nutriwiki.utils.ts` + `build-and-verify-nutriwiki.mjs --check`), utilidades de calendario/historial (`getLocalDateString` sin desfasaje UTC, `isValidDateString`, `parseDateString`, `formatDateReadable`, `formatMonthYearHeader`, `getMsUntilNextMidnight`, `construirClaveComida`/`desglosarClaveComida`, `generarGrillaMes` y `evaluarEstadoResumenCalendario`), armado/expansión proporcional de comidas, `construirItemsDesdeEditorManual` sin doble conteo ni duplicación al editar ítems manuales y `construirBorradorAlimentoDesdeComida` (`custom-meal.utils.ts`), validación/formateo `DD/MM/AAAA` (`birth-date.utils.ts`), mapeo Open Food Facts (`normalizarCodigoBarras`, `construirUrlOpenFoodFacts`, `mapearProductoOpenFoodFacts`, conversión `mg`/`µg`, anti-prototipos e inconsistencias de etiqueta), derivación en runtime de `Sólidos totales`, límites VDR, ajuste del grafo (`computeGraphFitView`), evaluación estricta de deriva documental (`analyzeSourceDrift`/`evaluateStrictDriftErrors`) y paso continuo de arrastre en bordes (`computeProfileDragStep`) |
| [`nutrients.data.spec.ts`](../../../src/app/data/nutrients.data.spec.ts) | Integridad de 51 nutrientes, `foods.json`, pares DRI y migración | Conteo exacto (50 editables + `solidos_totales`), exclusión de `solidos_totales` en `foods.json`, pares `Metionina + Cisteína`, `Fenilalanina + Tirosina` y `EPA + DHA`, `migrarMapaNutrientesLegacy`, unidades válidas y carga asíncrona/reintento de `FoodsCatalog.cargarAlimentos()` |
| [`foods-catalog.spec.ts`](../../../src/app/services/foods-catalog.spec.ts) | `construirAlimentoPersonalizado`, CRUD propio y endurecimiento | Validaciones bioquímicas y fórmula Atwater por 100 g, CRUD de alimentos personalizados con recarga en `localStorage` y bloqueo anti-prototipos en `normalizarAlimento` y `NutritionStore` |
| [`open-food-facts.spec.ts`](../../../src/app/services/open-food-facts.spec.ts) | Servicio `OpenFoodFacts` | Validación previa de dígitos antes de `fetch`, mapeo + caché de sesión por código de barras y manejo seguro de respuestas `404` o errores de red |
| [`meals-catalog.spec.ts`](../../../src/app/services/meals-catalog.spec.ts) | `MealsCatalog` y expansión atómica por lote | Persistencia en `calculadora_nutricional_custom_meals_v1`, rechazo de duplicados/prototipos, escalado proporcional con suplementos e inserción atómica con tope de 7 dígitos |
| [`emoji-rain.spec.ts`](../../../src/app/services/emoji-rain.spec.ts) | Servicio `EmojiRain` | Tope estricto `MAX_EMOJIS_LLUVIA = 20`, auto-desactivación al caer o hacer clic en el 20.º emoji y reinicio de ciclo tras bajar de 4 comidas |
| [`openwiki-modal.spec.ts`](../../../src/app/components/openwiki-modal/openwiki-modal.spec.ts) | Visualizador dual `OpenwikiModal` (`Wiki de código` + `Wiki de Nutrición`) y parser AST | Apertura desde `#btn-abrir-openwiki` y `#btn-abrir-nutriwiki`, carga de `openwiki-graph.json` y `nutriwiki-graph.json`, mensaje amigable offline ante HTTP `504` sin caché previa, filtros curriculares por nivel, tarjeta `.nutri-clinical-summary`, enlaces HTTPS en lista blanca, navegación secuencial, saltos contextuales desde `NutrientTable` y `VdrPanel` (abriendo pestaña móvil `Documento`), reinicio de scroll preservando saltos `#ancla`, `data-label` con escape `\|`, pinch-to-zoom, Mermaid y bloqueo XSS |
| [`legal-modal.spec.ts`](../../../src/app/components/legal-modal/legal-modal.spec.ts) | `SettingsModal`, `LegalModal` (`#legal-modal`) y descargo de `VdrPanel` | Tarjeta `Legal, privacidad y fuentes` en `#settings`, apertura directa por pestaña, atributo `inert` sobre el panel subyacente, navegación por teclado en `role="tablist"`, `hidden="until-found"`, cierre LIFO por `Escape`, aviso de población general sana `.vdr-ref-disclaimer` y acceso `#btn-vdr-ver-legal` sin icono de aval oficial |
| [`pwa-install.spec.ts`](../../../src/app/services/pwa-install.spec.ts) y [`pwa-offline.test.ts`](../../../tests/pwa-offline.test.ts) | Servicio `PwaInstall` (Vitest) y cobertura offline PWA (`node:test`) | Detección de iOS/iPadOS y modo `standalone`, conservación del aviso automático nativo en `beforeinstallprompt` (`defaultPrevented === false`) con respaldo guía si `.prompt()` es rechazado, modal guía sin prompt nativo, evento `appinstalled`, envío de `WARM_OFFLINE_CACHE` al registrarse y al reconectarse, extracción de bundles con hash (`extractSameOriginBundleAssetUrls`), formateo amigable offline (`formatWikiGraphLoadError`), nombre corto `"Calculadora"` y cobertura de `/assets/data/*.json` y fuentes `.woff2` en `sw.js` |

## Contratos DOM críticos protegidos por `app.spec.ts`

Cualquier refactorización visual o de ciclo de vida debe respetar estos contratos verificados por aserciones síncronas:

1. **Botones de guardado síncronos en `#panel` y `#panel2`:** Tras crear `App` y llamar a `fixture.detectChanges()`, `app.spec.ts` consulta directamente `#panel .btn-guardar-icono` y `#panel2 .btn-guardar-icono`; por ello `VdrPanel` y `DistributionPanel` permanecen montados en [`app.html`](../../../src/app/app.html).
2. **Índices y resumen del menú derecho (`#rightSidebar`):** Las pruebas inspeccionan los accesos y filas de `Metas activas` (incluyendo la fila `Perfil`, energía diaria y reparto por comida).
3. **Drawer táctil GPU sin cambio de `width`:** Las pruebas simulan eventos `touchstart`/`touchmove`/`touchend` sobre `#rightSidebar` en viewport móvil validando desplazamiento continuo con `translateX()` entre los estados `0`, `1` (290 px) y `2` (pantalla completa).
4. **Tarjeta poblacional DRI (`VdrPanel`) y `Nutrientes no esenciales` limpio:** Se verifica que `.vdr-ref-card` aparezca en cabecera con carga automática hacia `vdrDraft` sin alterar el perfil, que `Nutrientes no esenciales` contenga únicamente las tablas limpias de los 5 nutrientes no esenciales (sin cajas `.vdr-presets-box` ni `"Adulto sano"`), que muestre `Límite%` o `VDR%` según `esLimite`, marque `Excedido` en `--red` cuando un límite `0` es superado y evalúe `Sodio (Na)` con doble banda `AI – CDRR`.
5. **Flujo multi-perfil integrado en `LeftSidebar` y `#meal-page`:** Valida cabecera sin botón de perfiles (`<h1>{{ store.tituloCalculadora() }}</h1>` con el nombre del perfil activo o `Calculadora Nutricional` en modo fantasma), ausencia explícita de `#panel1`, `#lista-usuarios` y `#editor-usuario`, autocalculado de `#sidebar-input-edad` desde `#sidebar-input-fecha` dentro de `#sidebar-profile-creator`, aislamiento de comidas entre perfiles, `.divisor-box` / `.btn-divisor-revertir` y `.btn-compartir-perfiles` con checklist `AlertModal` (`tipo: 'info'`, color por comida y nombres sin emoji).

## Enlaces relacionados

- Consulta por qué `#panel` y `#panel2` no usan `@if` en [Visión general de la arquitectura](../architecture/overview.md).
- Revisa los criterios DRI/OMS/EFSA y pares probados en [Modelo de 51 nutrientes](../concepts/nutrients-and-composition-model.md).
