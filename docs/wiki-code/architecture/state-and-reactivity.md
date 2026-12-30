---
type: "Architecture"
title: "Estado y reactividad con Signals"
description: "Flujo de datos unidireccional sin zone.js entre NutritionStore multi-perfil, VoiceAssistant (Gemini Live), EmojiCatalog, FoodsCatalog, UiOverlay y los componentes OnPush."
language: "es"
tags: ["angular-signals", "state-management", "nutrition-store", "emoji-catalog", "caching", "voice-assistant"]
updated: "2026-12-08"
related: ["overview.md", "../concepts/nutrients-and-composition-model.md", "../operations/storage-persistence-and-migrations.md"]
sources:
  - id: "openwiki-source-c5a066a5a87f84989893d632"
    resource: "repo://src/app/models/nutrition.model.ts"
  - id: "openwiki-source-860cf95c0989e479dfa2821f"
    resource: "repo://src/app/services/emoji-catalog.ts"
  - id: "openwiki-source-60f0a119039c0145c5cd1944"
    resource: "repo://src/app/services/emoji-rain.ts"
  - id: "openwiki-source-8c13e5d5681431e5b1384498"
    resource: "repo://src/app/services/foods-catalog.ts"
  - id: "openwiki-source-a66e28a9cec15782487b5220"
    resource: "repo://src/app/services/meals-catalog.ts"
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
  - id: "openwiki-source-79d058cbee0c6a888af718cb"
    resource: "repo://src/app/services/ui-overlay.ts"
  - id: "openwiki-source-07a01588d334d72b068792b0"
    resource: "repo://src/app/services/voice-assistant.ts"
  - id: "openwiki-source-01300e66844728f204feaed7"
    resource: "repo://src/app/services/voice-choreographer.ts"
  - id: "openwiki-source-78833da8addaddc48123f83b"
    resource: "repo://src/app/services/voice-firebase.client.ts"
  - id: "openwiki-source-b957c4db177d36c0d8fef4cf"
    resource: "repo://src/app/utils/voice-assistant.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-30T22:44:27.045Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-30T22:44:27.045Z"
---

# Estado y reactividad con Signals

Al prescindir de `zone.js`, toda actualización de la interfaz en **Calculadora Nutricional** depende de **Angular Signals** (`signal`, `computed`, `effect`) sobre los contratos tipados de [`nutrition.model.ts`](../../../src/app/models/nutrition.model.ts), combinados con `ChangeDetectionStrategy.OnPush` en cada componente.

## Servicios singleton (`providedIn: 'root'`)

```mermaid
flowchart LR
  Store["NutritionStore Multi-Perfil + Fechas"] --> ActiveUser["usuarioActualObj y perfilesHumanos"]
  Store --> TotalesComida["totalesPorComida computed + cache"]
  Store --> TotalItems["totalItemsActivo computed"]
  TotalItems --> TotalActivo["totalesTotalActivo computed"]
  Store --> MostrarTotal["mostrarResumenTotal computed"]
  Foods["FoodsCatalog"] --> SearchIdx["searchIndex precalculado"]
  Foods --> Meals["MealsCatalog sincronizado"]
  Meals --> MealIdx["searchIndex de comidas"]
  Emojis["EmojiCatalog"] --> CanvasProbe["Sonda Canvas2D y FE0F heal"]
  Overlay["UiOverlay"] --> TopClose["closeTopOverlay LIFO"]
  Voice["VoiceAssistant Firebase AI Logic"] --> Store
  Voice --> Overlay
  Voice --> Choreo["VoiceChoreographer"]
```

### `NutritionStore`

[`NutritionStore`](../../../src/app/services/nutrition-store.ts) centraliza el estado nutricional multi-perfil sobre un usuario fantasma base (`GHOST_USER_KEY = 'Calculadora Nutricional'`) más todos los perfiles humanos creados:

- **Signals núcleo:**
  - `usuariosMap`: diccionario clave-valor de `UsuarioPerfil` (incluye perfil activo, `emoji`, `fechaNacimiento`, `edad`, `peso`, `altura`, metas `vdr`, `distribucionVDR` y `distribucionTemp` transitoria durante la vista previa en `DistributionPanel`).
  - `ordenUsuarios` y `usuarioActivo`: orden personalizado del carrusel horizontal y clave del perfil seleccionado actualmente.
  - `fechaHoy` y `fechaActiva`: fechas locales `YYYY-MM-DD` inicializadas con `getLocalDateString()`, mantenidas al día por `programarTemporizadorMedianoche()` y observadores `visibilitychange` / `focus` (`registrarObservadoresTiempo`, `actualizarFechaHoy`), de modo que el cambio de día avanza automáticamente si el usuario estaba viendo hoy.
  - `datosComidasMap` y `datosOriginales`: mapas indexados por `${usuario}-${fecha}-${comida}` (con respaldo de migración para claves legadas de hoy y migración transparente de nutrientes `migrarMapaNutrientesLegacy`) que almacenan los ítems actuales y la copia previa a la última división para permitir revertirla.
  - `lluviasIniciadasMap`: diccionario persistido bajo `lluviasIniciadas` con claves `${usuario}-${fecha}` para garantizar que la lluvia de emojis se dispare una única vez por perfil y fecha.
  - `mostrarTodosMap`, `datosManualesMap` y `datosManualesUnidadesMap`: estado efímero en memoria (sin persistir en `localStorage`) para alternar nutrientes vacíos y el borrador del editor manual aislado por `${usuario}-${comida}`.
- **Proyecciones `computed` compatibles para el perfil activo:** `usuarioActualObj`, `tituloCalculadora`, `esPerfilHumanoActivo`, `perfilesHumanos`, `vdr`, `cdrrSodioActivo` (techo CDRR oficial de sodio según la edad del perfil activo), `distribucionVDR`, `distribucionTemp`, `esFechaHistorica`, `fechaActivaLegible`, `datosComidas`, `datosOriginalesActivo`, `mostrarTodosLosNutrientes` y `resumenFechasUsuarioActivo` (que deduplica claves fechadas/legadas y calcula `estadoResumen` con `evaluarEstadoResumenCalendario`) derivan automáticamente al cambiar `usuarioActivo()` o `fechaActiva()`.
- **Caché por identidad de arreglo (`mealTotalsCache`):** Como las comidas sin modificaciones conservan la misma referencia `ComidaItem[]` al actualizar otra comida o perfil con `.update(...)`, `totalesPorComida` indexa por `${userKey}-${fecha}-${comida}` y compara `cached?.items === items` antes de invocar `calcularTotalesComida(items)`.
- **Signals derivados del día (`computed`):**
  - `totalItemsActivo`: concatena los ítems de las 4 comidas (`COMIDAS`) del usuario activo en `fechaActiva()`.
  - `totalesTotalActivo`: calcula los totales diarios agregados invocando `calcularTotalesComida(this.totalItemsActivo())`.
  - `comidasConAlimentosCount` y `mostrarResumenTotal`: habilitan tanto la quinta tarjeta `TotalSection` (`#card-total`) en el tablero principal como el acceso `Resumen total` en `LeftSidebar` cuando 2 o más comidas registran alimentos.
- **Sincronización y mutación reactiva con la UI:** Dos efectos iniciales normalizan emojis de perfiles tras cargar `EmojiCatalog` (`normalizarEmojisPerfiles`) y actualizan alimentos guardados en comidas cuando `FoodsCatalog` termina de cargar (`sincronizarAlimentosDesdeCatalogo`). Las mutaciones `seleccionarFecha`, `seleccionarFechaHoy`, `agregarAlimento`, `agregarItemsDeComida`, `agregarItemManual`, `eliminarItem`, `dividirAlimentos`, `revertirDivision`, `compartirAlimentos`, `guardarPerfil`, `eliminarUsuario`, `seleccionarUsuario`, `actualizarOrdenUsuarios`, `actualizarVDR`, `actualizarDistribucion`, `setDistribucionTemp`, `descartarDistribucionTemp`, `vaciarComidas` y `restaurarMetas` producen referencias inmutables nuevas y persisten en `localStorage` cuando corresponde.

### `EmojiCatalog` y `EmojiRain`

- [`EmojiCatalog`](../../../src/app/services/emoji-catalog.ts) carga de forma perezosa y deduplicada los archivos locales `/assets/emojibase/es/{data.json,messages.json}` (cacheando bajo `emojibase_es_18_0_0_local_v1`), combina `couple` y `face-hat-glasses`, excluye `1F46A`, repara secuencias sin `\uFE0F` (`normalizarEmojiGuardado`) y filtra emojis no soportados mediante una sonda Canvas2D dual (`initProbe` + `checkEmojiOnCanvas`).
- [`EmojiRain`](../../../src/app/services/emoji-rain.ts) proyecta una lluvia interactiva de hasta `MAX_EMOJIS_LLUVIA = 20` emojis alimentarios sobre `#lluvia-emojis` (`z-index: 2100`, visible por encima de páginas, paneles y modales) cuando el perfil activo completa las 4 comidas por primera vez en una fecha; `NutritionStore.verificarLluvia()` registra `${activo}-${fechaActiva}` en `lluviasIniciadasMap` para no reiniciarla tras recargar, navegar entre vistas o borrar y volver a cargar comidas, y tras el 20.º emoji (`lluviaFinalizada = true`) se auto-desactiva al salir todos de pantalla o ser tocados.

### `FoodsCatalog`

[`FoodsCatalog`](../../../src/app/services/foods-catalog.ts) gestiona el catálogo base y los alimentos creados por el usuario:

- **Carga asíncrona y deduplicación:** Inicia `cargarAlimentos()` de forma perezosa con caché de promesa compartida, descargando `/assets/data/foods.json` y normalizando cada registro mediante `parseFoodsJson`.
- **Fusión reactiva e índice de búsqueda (`searchIndex`):** Combina alimentos base y personalizados en un `computed` y precalcula cadenas normalizadas con `normalizarTextoBusqueda()` una sola vez al cambiar el catálogo.
- **Acciones CRUD y borrador desde comida (`FoodsCatalog`):** `agregarAlimentoPersonalizado`, `actualizarAlimentoPersonalizado` y `eliminarAlimentoPersonalizado` devuelven `CustomFoodActionResult` persistiendo en `calculadora_nutricional_custom_foods_v1`, mientras `prepararBorradorDesdeComida(items)` / `consumirBorrador()` transfieren los nutrientes totales de una comida a `CustomFoodModal`.

### `MealsCatalog`

[`MealsCatalog`](../../../src/app/services/meals-catalog.ts) administra las comidas compuestas reutilizables (`ComidaPersonalizada`) creadas por el usuario:

- **Signals e índice de búsqueda (`searchIndex`):** Mantiene `comidas` (persistidas bajo `calculadora_nutricional_custom_meals_v1`), `pendingDraft` y un `computed` `searchIndex` (`Map<ComidaPersonalizada, MealSearchMeta>`) precalculado con cadenas normalizadas para `MealPage`.
- **Ciclo de borradores y CRUD:** `prepararBorradorDesdeComida(etiqueta, items)` y `consumirBorrador()` transfieren una comida registrada hacia `CustomMealModal`; `agregarComida`, `actualizarComida` y `eliminarComida` devuelven `CustomMealActionResult`.
- **Sincronización con alimentos del catálogo:** Un `effect` observa `foodsCatalog.cargado()` y `foodsCatalog.alimentos()` para propagar en `sincronizarAlimentosEnComidas()` actualizaciones de composición o categorías hacia las comidas guardadas sin alterar suplementos manuales.

### `UiOverlay`

[`UiOverlay`](../../../src/app/services/ui-overlay.ts) coordina pila de visibilidad, foco y notificaciones efímeras:

- **Pila LIFO de cierre (`closeTopOverlay()`):** Al pulsar `Escape`, cierra en estricto orden descendente: `confirmacion` → `legalModalAbierto` (`closeLegal()`) → `subOverlayEscapeHandler` (manejador opcional registrado vía `registerSubOverlayEscape()`, usado por `OpenwikiModal` para salir de pantalla completa) → `activePanel` → `activePage`.
- **Modo dual de Wiki (`wikiMode`, `openCodeWiki()`, `openNutriWiki()`) y modal legal (`openLegal()`, `setLegalTab()`):** Administra `wikiMode` (`'code' | 'nutrition'`), `nutriwikiPendingTarget`, `nutriwikiPreferReaderMobile` y la capa superpuesta `legalModalAbierto` / `legalTab` (`'terminos' | 'privacidad' | 'fuentes'`) restaurando el foco sobre `legalReturnFocusEl` al cerrar.
- **Foco, título y estado abierto (`hasOpenOverlay`, `requestTotalView`, `sidebarProfileRequest`):** Un `effect` actualiza `<title>` según `legalModalAbierto()`, la capa activa y `wikiMode()` (`Legal, privacidad y fuentes`, `openwiki: 'Wiki de Nutrición' | 'Wiki de código'`, `custom-food: 'Alimentos personalizados'`, `custom-meal: 'Crear comida'`, etc.), `requestTotalView()` incrementa `totalFocusRequest` y abre `'total'`, `registerSidebarProfileHandler()` / `requestSidebarProfileEditor()` coordinan de forma síncrona el formulario inline `#sidebar-profile-creator` en `LeftSidebar` (`create` \| `edit` \| `patch` \| `request_save` \| `save` \| `request_delete` \| `close`, devolviendo `esperandoConfirmacion` cuando delega en `#alerta-modal`), y otro `effect` guarda `document.activeElement` antes de abrir un overlay y devuelve el foco al cerrarse (preservando la restauración al saltar de panel a panel).
- **Confirmaciones con checklist, opciones de elección y Toast pausable:** `AlertModal` soporta `checkboxOpciones` + `toggleConfirmCheckbox(value)` + `onAceptarSeleccion` para compartir comidas entre perfiles y `accionesOpciones` + `seleccionarOpcionConfirmacion(opcion)` para elegir destino (`Crear comida` o `Crear alimento`), mientras `Toast` soporta `toastItems` y control por hover (`pausarToastTimer`, `reanudarToastTimer`, `cerrarToastActual`).

### `VoiceAssistant`, cliente Firebase AI Logic y `VoiceChoreographer`

[`VoiceAssistant`](../../../src/app/services/voice-assistant.ts) administra la sesión bidireccional en vivo con **Gemini Live (`gemini-2.5-flash-native-audio-preview-12-2025`)** directamente desde el navegador sin servidor intermedio:

- **Cliente perezoso Firebase AI Logic ([`voice-firebase.client.ts`](../../../src/app/services/voice-firebase.client.ts)):** Importado dinámicamente mediante `import('./voice-firebase.client')` solo al pulsar el micrófono para no penalizar el arranque inicial. Inicializa `FirebaseApp` con `firebase-applet-config.json`, activa opcionalmente **Firebase App Check (`ReCaptchaV3Provider`)** si existe `recaptchaSiteKey`, y abre `LiveSession` sobre `getAI(app, { backend: new GoogleAIBackend() })` con voz `Aoede`, transcripción bidireccional y herramientas convertidas a esquema en minúsculas (`construirDeclaracionesHerramientasFirebase()`).
- **Captura `AudioWorklet` + reproducción 24 kHz y contexto reactivo:** Captura micrófono a `16 kHz` mediante `AudioWorkletNode` cargado desde Blob URL inline (`crearInlineAudioWorkletCode()`, con respaldo a `ScriptProcessorNode` y `downsampleFloat32`), calcula nivel visual con `computeRmsLevel`, reproduce audio PCM16 entrante a `24 kHz` con soporte de interrupción (`interrupted`), sincroniza cambios de pantalla o modales activos mediante un `effect` reactivo (`scheduleLiveContextSync()` → `construirResumenContextoVivo()`) y normaliza errores (`normalizeFirebaseLiveErrorMessage`).
- **Coreografía visual ([`VoiceChoreographer`](../../../src/app/services/voice-choreographer.ts)) y confirmación obligatoria:** Marca controles con `.voice-choreo-highlight` (`850 ms`) e introduce pausas breves (`shouldAnimate()` desactiva esperas en `jsdom` o `prefers-reduced-motion: reduce`). Todas las acciones sensibles (`vaciar_comida`, `solicitar_guardar`/`guardar`, `solicitar_eliminar`/`eliminar`) abren primero el diálogo visual `#alerta-modal` y esperan `confirmar_modal` / `cancelar_modal` o interacción manual sobre las 8 herramientas de `VOICE_LIVE_TOOL_SPECS` ([`voice-assistant.utils.ts`](../../../src/app/utils/voice-assistant.utils.ts)).

## Enlaces relacionados

- Revisa las reglas de mutación e hidratación en [Almacenamiento y migraciones](../operations/storage-persistence-and-migrations.md).
- Consulta cómo se optimizó el cálculo en [Conversiones de unidades y evaluación VDR](../concepts/conversions-and-vdr-evaluation.md).
