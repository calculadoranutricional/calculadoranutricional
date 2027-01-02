---
type: "Overview"
title: "Visión general de la arquitectura"
description: "Topología de componentes standalone, capa de overlays apilados, sistema multiusuario de perfiles inline en LeftSidebar, control flotante por voz Gemini Live (VoiceFab) y barra lateral izquierda/derecha en Angular 21."
language: "es"
tags: ["architecture", "angular-components", "ui-overlays", "profiles", "sidebar", "voice-fab"]
updated: "2026-12-08"
related: ["state-and-reactivity.md", "../quickstart.md", "../workflows/mobile-drawers-and-overlays.md"]
sources:
  - id: "openwiki-source-d3086358408fd7acf5360013"
    resource: "repo://src/app/app.html"
  - id: "openwiki-source-407c70ba325b6f9e6aa4707e"
    resource: "repo://src/app/app.routes.ts"
  - id: "openwiki-source-533e7761316e2fac327194b8"
    resource: "repo://src/app/app.ts"
  - id: "openwiki-source-7e2607835ca5aad6cc19b4f4"
    resource: "repo://src/app/components/birth-date-picker/birth-date-picker.ts"
  - id: "openwiki-source-e424d5aa92df7aebf496060c"
    resource: "repo://src/app/components/custom-meal-modal/custom-meal-modal.ts"
  - id: "openwiki-source-0c3d1ca469258b1317e0608e"
    resource: "repo://src/app/components/emoji-picker/emoji-picker.ts"
  - id: "openwiki-source-3631d58e41a7edde431b567c"
    resource: "repo://src/app/components/left-sidebar/left-sidebar.ts"
  - id: "openwiki-source-89b33196532cce8a4e1568fb"
    resource: "repo://src/app/components/right-sidebar/right-sidebar.ts"
  - id: "openwiki-source-90557abc3fcd113a1b1fe7ed"
    resource: "repo://src/app/components/total-section/total-section.ts"
  - id: "openwiki-source-8116fa60edb45419a2c5b469"
    resource: "repo://src/app/components/voice-fab/voice-fab.ts"
  - id: "openwiki-source-97c2493cb53b6c5aab5e6bdb"
    resource: "repo://src/app/data/social-links.data.ts"
  - id: "openwiki-source-6a82e0dd3766a80ca5761f6b"
    resource: "repo://src/app/utils/birth-date.utils.ts"
  - id: "openwiki-source-d4189bbeecb62806cb297b5a"
    resource: "repo://src/main.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2027-01-02T08:29:34.745Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2027-01-02T08:29:34.745Z"
---

# Visión general de la arquitectura

**Calculadora Nutricional** adopta una arquitectura Angular 21 Zoneless 100 % estática en cliente (sin `zone.js`, sin servidor SSR y lista para Firebase Hosting Spark), sin rutas hijas activas en [`routes`](../../../src/app/app.routes.ts) y arrancada en navegador desde [`main.ts`](../../../src/main.ts), donde el tablero diario y las cuatro comidas conviven en la vista principal, la gestión de perfiles reside de forma integrada en `LeftSidebar`, el asistente por voz **Gemini Live** (`VoiceFab` vía `firebase/ai`) flota sobre toda la aplicación y las vistas detalladas, configuraciones, editor manual, alimentos/comidas personalizadas y documentación Wiki se presentan mediante **overlays apilados a pantalla completa**.

## Topología de componentes y capas

```mermaid
flowchart TB
  App["App Root"] --> TopBar["Header + Drawers"]
  App --> Left["LeftSidebar Nav, Perfiles Inline y Resumen Total"]
  Left --> BirthPicker["BirthDatePicker Material"]
  Left --> EmoPickerLeft["EmojiPicker inline"]
  App --> Main["Main Workspace"]
  App --> Right["RightSidebar Historial, Metas y Alimentos"]
  Right --> MealCal["MealCalendar Historial"]
  Main --> HistBanner["Banner Historial si fecha != hoy"]
  Main --> Meals["4x MealSection"]
  Main --> TotalCard["TotalSection si 2 o mas comidas"]
  App --> Voice["VoiceFab Gemini Live z 1760"]
  App --> Overlays["Capa de Overlays"]
  Overlays --> MealPg["MealPage"]
  Overlays --> TotalPg["TotalPage"]
  Overlays --> Vdr["VdrPanel (#panel)"]
  Overlays --> Dist["DistributionPanel (#panel2)"]
  Overlays --> Editor["ManualEditor"]
  Overlays --> Custom["CustomFoodModal"]
  Overlays --> CustomMeal["CustomMealModal"]
  Overlays --> Settings["SettingsModal"]
  Overlays --> Legal["LegalModal (#legal-modal)"]
  Overlays --> WikiModal["Visor Wiki (#openwiki)"]
  Overlays --> Alert["AlertModal + Toast"]
```

### Contenedor principal (`App` y barras laterales)

- **`App`** ([`src/app/app.ts`](../../../src/app/app.ts), [`src/app/app.html`](../../../src/app/app.html)) coordina las consultas signal `viewChild(...)` hacia `#sidebar`, `#rightSidebar`, `#envoltorio`, botones de cabecera y `#overlay` para inicializar `DrawerController` tras el render (`afterNextRender`), presenta en la cabecera `#main-header` únicamente el título `<h1>{{ store.tituloCalculadora() }}</h1>` (nombre del perfil activo o `Calculadora Nutricional` en modo fantasma) sin botones, emojis ni disparadores de perfil, añade la pestaña centrada `#btn-toggle-top-bar` bajo la cabecera para colapsar/expandir la barra superior (`ui.topBarCollapsed()`, aplicando `inert` al colapsarla), muestra `.historial-banner` con botón **Volver a hoy** sobre las comidas cuando `store.esFechaHistorica()` es verdadero, monta `<app-voice-fab />` fuera de `.app-container` para mantenerlo operativo durante cualquier overlay y responde a `document:keydown.escape` cerrando el overlay superior activo mediante `UiOverlay.closeTopOverlay()`.
- **`LeftSidebar`** ([`left-sidebar.ts`](../../../src/app/components/left-sidebar/left-sidebar.ts)) gestiona directamente la sección superior `Perfiles` (`#sidebar-lista-usuarios`, título-botón discreto `#btn-toggle-vista-perfiles.menu-section-title-action` para alternar vista solo-perfil, botón `#btn-crear-perfil-sidebar`, formulario inline `#sidebar-profile-creator` con `BirthDatePicker` Material `multi-year` y `EmojiPicker` inline sin tarjeta con categorías principales colapsables/expandibles mediante `hidden="until-found"` y `beforematch`, cálculo automático de edad, reordenamiento/eliminación sobre `#sidebar-trash-bin` y manejador síncrono `registerSidebarProfileHandler` para completar campos, solicitar confirmación visual en `#alerta-modal` al guardar/eliminar y resaltar controles mediante `VoiceChoreographer`), navegación rápida hacia las 4 secciones de comida, el botón condicional `Resumen total` (visible cuando hay al menos 2 comidas con alimentos para abrir `TotalPage`), configuración (`Objetivos`, `Ajustes`) y la sección `Documentación` (`Wiki de código` `#btn-abrir-openwiki` y `Wiki de Nutrición` `#btn-abrir-nutriwiki`), cerrando los drawers móviles antes de activar la vista destino.
- **`RightSidebar`** ([`right-sidebar.ts`](../../../src/app/components/right-sidebar/right-sidebar.ts)) encabeza la sección `Historial de Comidas` con el título-botón discreto `.menu-section-title-action` (sin efectos, animaciones ni botón `Hoy` adicional, ejecutando `irAHoy()` directamente en `.menu-section-header-row`) sobre [`MealCalendar`](../../../src/app/components/meal-calendar/meal-calendar.ts) (tarjeta con borde superior multicolor `--app-gradient`, selección sin contorno azul y leyenda con nombres completos `Desayuno`, `Almuerzo`, `Merienda`, `Cena`), seguido de `Distribución VDR%` (`panel2`), `Personalizar VDR%` (`panel`), el bloque `Alimentos y comidas` con accesos a `Crear alimento` (`custom-food`) y `Crear comida` (`custom-meal`), y la tarjeta `Metas activas` con `Fecha`, `Perfil` (únicamente el nombre sin emoji mediante `store.tituloCalculadora()`), meta energética diaria y reparto porcentual vivo de `NutritionStore`.
- **`VoiceFab`** ([`voice-fab.ts`](../../../src/app/components/voice-fab/voice-fab.ts)) mantiene siempre montada la barra fija inferior con arco central y borde multicolor continuo (`#bottom-nav-bar`, `z-index: 1760`, por encima de drawers laterales y páginas/paneles de comida, usando `.bottom-nav-fullwidth` cuando hay overlay abierto, sin ocultarse al hacer scroll) sin etiquetas de texto ni efectos hover/animación en reposo en el orden `YouTube · TikTok · Gemini Live (#voice-fab-btn con fondo var(--card-bg) y SVG colorido transparente tematizado en modo oscuro) · Facebook · Instagram` alimentada por [`social-links.data.ts`](../../../src/app/data/social-links.data.ts); mientras `GEMINI_LIVE_ENABLED = false`, `#voice-fab-btn` expone `data-state="disabled"` y al tocarse muestra el toast informativo `"Gemini Live está momentáneamente desactivado"` sin iniciar sesión de voz (al reactivarse, funciona por pulsación larga de `600 ms`, sin `#voice-live-dock` ni `#voice-transcript-popover`, escalando la estrella entre `0.76` y `1.0` según `voice.micLevel()`). Incluye una pestaña manual centrada `#btn-toggle-bottom-bar` (`z-index: 1761`) fuera de `<nav>` que permite colapsar/expandir la barra inferior (`ui.bottomBarCollapsed()`, marcando `<nav>` como `inert` al colapsarla).
- **`[inert]="ui.hasOpenOverlay()"`:** Cuando existe una página (`activePage()`) o un panel (`activePanel()`) abierto, el contenedor `.app-container` principal recibe el atributo nativo `inert` para impedir navegación por teclado o lectores de pantalla fuera del diálogo activo; a su vez, `VoiceFab` queda inerte cuando `ui.confirmacion().visible` muestra un diálogo modal bloqueante (y `<nav id="bottom-nav-bar">` además cuando `ui.bottomBarCollapsed()` es verdadero).

### Jerarquía de overlays y `z-index`

`UiOverlay` ([`ui-overlay.ts`](../../../src/app/services/ui-overlay.ts)) administra niveles independientes con transferencia y restauración automática del foco (`document.activeElement`), apoyados sobre capas CSS ordenadas en [`src/styles.css`](../../../src/styles.css) y `EmojiRain` (`#overlay` en `1350`, drawers laterales en `1400`, `#sidebar-trash-bin` dinámico en `1650`, `.cdk-overlay-container` de Material Datepicker en `1750`, `#bottom-nav-bar` persistente en `1760` y `#lluvia-emojis` en `2100`):

| Capa | `z-index` | Estado en `UiOverlay` / Servicio | Uso en plantilla | Propósito |
| --- | --- | --- | --- | --- |
| 1. Página activa | `1550` | `activePage()` (`comida` \| `'total'` \| `null`) | `MealPage`, `TotalPage` | Desglose tabular de los 51 nutrientes, gráficos, división y envío entre perfiles |
| 2. Panel lateral/modal | `1600` (dock `1620`, legal `1630`, popover emoji `1700`, Material `1750`) | `activePanel()` (`'panel'` \| `'panel2'` \| `'settings'` \| `'custom-food'` \| `'custom-meal'` \| `'openwiki'`) + `legalModalAbierto()` | `VdrPanel`, `DistributionPanel`, `SettingsModal`, `LegalModal`, `CustomFoodModal`, `CustomMealModal`, `OpenwikiModal` | Metas VDR, porcentajes, ajustes y documentación legal, catálogo propio, comidas reutilizables y grafo de Wiki |
| 3. Barra inferior y Gemini Live | `1760` | `VoiceAssistant.status()` / `GEMINI_LIVE_ENABLED` | `VoiceFab` (`#bottom-nav-bar`, `#voice-fab-btn`) | Barra fija persistente (redes sociales + aviso toast momentáneamente desactivado para Gemini Live mientras `GEMINI_LIVE_ENABLED = false`) |
| 4. Confirmación / Aviso y Toast | `2000` (`Toast`: `2050`, `#lluvia-emojis`: `2100`) | `confirmacion().visible` / `toast()` | `AlertModal`, `Toast`, `EmojiRain` | Confirmaciones, opciones de guardado, checklist de perfiles destino, alertas, avisos efímeros y lluvia de emojis |

Un contrato fundamental heredado por las pruebas es que **`VdrPanel` (`#panel`) y `DistributionPanel` (`#panel2`) siempre mantienen montada su barra superior en el DOM** (envolviendo únicamente su cuerpo interno `#tabla-vdr` / `#tabla-distribucion-vdr` con `@if (ui.activePanel() === ...)`) para permitir consultas síncronas inmediatas a `.btn-guardar-icono`, mientras que `MealPage`, `TotalPage` y `#sidebar-profile-creator` se montan condicionalmente con `@if`. Los hosts de `SettingsModal`, `LegalModal`, `CustomFoodModal`, `CustomMealModal`, `OpenwikiModal` y `VoiceFab` permanecen declarados en `app.html`.

## Separación de responsabilidades por carpeta

- **`src/app/models/`** — Interfaces y tipos estrictos (`NutrienteInfo`, `NutrientePlano`, `CategoriaGrupo`, `Alimento`, `ComidaItem`, `UsuarioPerfil`, `EtiquetaComidaPersonalizada`, `ComidaPersonalizada`, `PanelId`, `ConfirmTipo`, `ToastTipo`, `ConfirmCheckboxColor`, `ConfirmCheckboxOption`, `ConfirmChoiceOption`, `ConfirmOpcionesBoton`, `ConfirmacionState`).
- **`src/app/data/`** — Definición de 51 nutrientes (`nutrients.json` + `nutrients.data.ts`), tablas poblacionales offline (`vdr-referencias-oficiales.json`), documentos legales, privacidad y fuentes científicas (`legal-documents.data.ts`) y normalización/validación bioquímica de alimentos (`foods.data.ts`).
- **`src/app/utils/`** — Funciones puras de conversión de unidades, agregación por comida, evaluación de semáforos VDR/Límite y banda dual de sodio, cálculo de edad (`calcularEdadDesdeTexto`), filtrado de nombres (`soloLetras`) y división de nombres (`dividirNombrePerfil`) en `nutrition.utils.ts`; cálculo de EER NASEM 2023 y generación VDR/UL en `vdr-referencias.utils.ts`; armado/expansión de comidas guardadas con nutrientes manuales (`custom-meal.utils.ts`); fechas locales y grilla/estado del calendario (`date-history.utils.ts`); calendario de nacimiento (`birth-date.utils.ts`); física de arrastre en bordes (`profile-drag.utils.ts`); y resolución por voz, PCM16, AudioWorklet inline y esquemas Firebase AI Logic (`voice-assistant.utils.ts`).
- **`src/app/services/`** — Estado reactivo multi-perfil (`NutritionStore`), catálogo de alimentos (`FoodsCatalog`), comidas compuestas guardadas (`MealsCatalog`), catálogo local Emojibase ES (`EmojiCatalog`), lluvia de emojis (`EmojiRain`), overlays/toast (`UiOverlay`), controlador táctil GPU (`DrawerController`), coreografía visual por voz (`VoiceChoreographer`), cliente perezoso de Firebase AI Logic / App Check (`voice-firebase.client.ts`) y sesión `AudioWorklet` + Gemini Live (`VoiceAssistant`).
- **`src/app/components/`** — Los 22 componentes standalone `OnPush` encapsulados por dominio funcional (`LeftSidebar`, `BirthDatePicker`, `RightSidebar`, `MealCalendar`, `EmojiPicker`, `MealSection`, `TotalSection`, `MealPage`, `TotalPage`, `NutrientTable`, `DonutChart`, `ManualEditor`, `VdrPanel`, `DistributionPanel`, `CustomFoodModal`, `CustomMealModal`, `SettingsModal`, `LegalModal`, `OpenwikiModal`, `AlertModal`, `Toast`, `VoiceFab`).
- **`src/app/directives/`** — Directiva `EditableInput` para edición inline limpia de porciones, metas VDR y campos numéricos de perfil.

## Enlaces relacionados

- Profundiza en el grafo de señales en [Estado y reactividad con Signals](state-and-reactivity.md).
- Revisa el ciclo de vida móvil en [Drawers móviles y capa de overlays](../workflows/mobile-drawers-and-overlays.md).
