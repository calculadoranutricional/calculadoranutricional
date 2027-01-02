---
type: "Workflow"
title: "Drawers móviles GPU de 3 estados y capa de overlays"
description: "Mecánica táctil de DrawerController en pantallas menores a 768 px, bloqueo de scroll, accesibilidad inert y cierre por Escape."
language: "es"
tags: ["drawer-controller", "mobile-gestures", "gpu-transform", "accessibility", "inert"]
updated: "2026-12-08"
related: ["../architecture/overview.md", "../architecture/state-and-reactivity.md", "../testing/unit-testing-and-contracts.md"]
sources:
  - id: "openwiki-source-d86d8a8ef503d42fdef28835"
    resource: "repo://src/app/components/alert-modal/alert-modal.ts"
  - id: "openwiki-source-7e2607835ca5aad6cc19b4f4"
    resource: "repo://src/app/components/birth-date-picker/birth-date-picker.ts"
  - id: "openwiki-source-3631d58e41a7edde431b567c"
    resource: "repo://src/app/components/left-sidebar/left-sidebar.ts"
  - id: "openwiki-source-9621c20848b9d35eff15b629"
    resource: "repo://src/app/components/meal-calendar/meal-calendar.ts"
  - id: "openwiki-source-f8bcfb7b55b0ed8a6ec4f81b"
    resource: "repo://src/app/components/toast/toast.ts"
  - id: "openwiki-source-6af2c48dc576476091ab7378"
    resource: "repo://src/app/services/drawer-controller.ts"
  - id: "openwiki-source-79d058cbee0c6a888af718cb"
    resource: "repo://src/app/services/ui-overlay.ts"
  - id: "openwiki-source-2343ff165ad24230c7d763e1"
    resource: "repo://src/app/utils/date-history.utils.ts"
  - id: "openwiki-source-23966c02319d381791d872fb"
    resource: "repo://src/app/utils/profile-drag.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2027-01-02T08:29:34.745Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2027-01-02T08:29:34.745Z"
---

# Drawers móviles GPU de 3 estados y capa de overlays

En escritorio (`>= 768 px`), los paneles laterales izquierdo (`#sidebar`) y derecho (`#rightSidebar`) permanecen visibles en columna fija. En dispositivos móviles (`< 768 px`), [`DrawerController`](../../../src/app/services/drawer-controller.ts) transforma ambos paneles en drawers deslizables de alta fluidez optimizados para GPU.

## Máquina de estados del drawer derecho (3 posiciones)

```mermaid
stateDiagram-v2
  [*] --> Cerrado: estado = 0
  Cerrado --> Parcial: deslizar o pulsar resumen (290 px)
  Parcial --> Completo: seguir deslizando (ancho total)
  Completo --> Parcial: deslizar hacia derecha
  Parcial --> Cerrado: deslizar o pulsar backdrop
  Completo --> Cerrado: cerrar todo
```

- **Animación pura en compositor (`translateX()`):** `DrawerController` nunca modifica el `width` CSS de `#rightSidebar` durante el arrastre ni al alternar entre estado `1` (290 px visibles) y estado `2` (pantalla completa); desliza `#rightSidebar`, sincroniza la alineación de `.right-summary-row strong` con `transform: translateX(...)` y expone `--right-drawer-width` y `--right-drawer-duration` para que las secciones del menú derecho adapten únicamente el ancho horizontal, mientras `app-meal-calendar` mantiene un ancho máximo fijo de `270 px` centrado con `margin-inline: auto` (sin estirarse ni activar las reglas `@container meal-calendar` de pantalla ancha) y altura fija (`34 px` por celda) evitando *reflows* en cada frame. En [`RightSidebar`](../../../src/app/components/right-sidebar/right-sidebar.ts), el título-botón discreto `Historial de Comidas` (`.menu-section-header-row .menu-section-title-action`, sin botón lateral adicional) invoca `irAHoy()` y [`MealCalendar`](../../../src/app/components/meal-calendar/meal-calendar.ts) muestra los nombres completos (`Desayuno`, `Almuerzo`, `Merienda`, `Cena`) en una fila a `270 px` y en cuadrícula 2×2 cuando el contenedor mide `<= 244 px`. En `#sidebar`, interpola continuamente `--sidebar-profile-width` y `--sidebar-profile-duration` entre 4 columnas (290 px) y 5 columnas (ancho completo) para evitar efecto rebote al abrir a pantalla completa, cacheando escrituras de `#sidebarInner`.
- **Estado visual en `MealCalendar` (`cal-status-verde/amarillo/rojo`):** Cuando un día cumple `comidasCount >= 2 && totalKcal > 0 && vdrEnergia > 0`, `evaluarEstadoResumenCalendario` proyecta sobre cada celda `.cal-day-cell` los mismos umbrales de cumplimiento calórico VDR% del `Resumen Total` (`95–105 %` verde, `90–<95 %` o `>105–110 %` amarillo, `<90 %` o `>110 %` rojo) manteniendo legibilidad y contraste en temas claro y oscuro.
- **Umbral direccional de 4 px, filtro rápido y coalescencia rAF:** El listener `touchstart` es `passive: true` y descarta ancestros no desbordados con `scrollWidth <= clientWidth + 1` antes de invocar `getComputedStyle`, mientras `touchmove` bloquea el scroll vertical únicamente una vez superado un desplazamiento horizontal neto de 4 px y agrupa actualizaciones visuales dentro de `requestAnimationFrame`.
- **Reordenamiento táctil de perfiles y papelera en 290 px (`computeProfileDragStep`):** [`LeftSidebar`](../../../src/app/components/left-sidebar/left-sidebar.ts) (que inyecta dinámicamente `#sidebar-trash-bin` con `zIndex: 1650`) configura `SortableJS` con `touchStartThreshold: 8`, bloquea `touch-action: none` en el asa `.perfil-avatar .emoji` y en el contenedor activo `.is-sorting-profiles`, y ejecuta un bucle rAF continuo mediante [`computeProfileDragStep`](../../../src/app/utils/profile-drag.utils.ts) con `bridgeProfileOrderAtEdge` para desplazar y reordenar de principio a fin incluso cuando el dedo supera el borde de 280 px, suprimiendo el auto-scroll al situarse sobre la papelera. Adicionalmente, `LeftSidebar` integra [`BirthDatePicker`](../../../src/app/components/birth-date-picker/birth-date-picker.ts) con `[touchUi]="isTouchViewport()"` y `panelClass="nutri-mat-datepicker-panel"` sobre `.cdk-overlay-container`.
- **Coordinación de la barra inferior Gemini Live (`VoiceFab`):** [`VoiceFab`](../../../src/app/components/voice-fab/voice-fab.ts) mantiene siempre visible `#bottom-nav-bar` en `z-index: 1760` por encima de los drawers móviles, paneles y calendarios (pero debajo de `dialog#alerta-modal` y `#toast`), mientras `.editor-floating-dock` se eleva a `bottom: calc(82px + env(safe-area-inset-bottom, 0px))` para no quedar cubierto; los comandos de voz de navegación (`abrirMenuIzquierdo`, `abrirMenuDerecho`, `cerrarMenus`) se delegan directamente en `DrawerController` y `UiOverlay`.
- **Respeto a `prefers-reduced-motion` y cierre seguro:** Al cambiar el tamaño de ventana por encima de 768 px o invocar `closeAll()`, limpia transformaciones en línea, propiedades `--sidebar-profile-*` y `--right-drawer-*`, `drawer-scroll-locked` y restaura `aria-expanded` / `aria-hidden` / `inert` correctamente.

## Coordinación con `UiOverlay` y teclado

1. Abrir un drawer cierra automáticamente el drawer opuesto, activa `#overlay` y sincroniza `aria-hidden`, `inert` y `drawer-scroll-locked` sobre `#sidebar` y `#rightSidebar`.
2. Cualquier botón de navegación en `LeftSidebar` o `RightSidebar` llama a `drawer.closeAll()` antes de abrir un overlay modal para que el usuario nunca quede atrapado detrás de un backdrop móvil.
3. Pulsar `Escape` con overlays apilados resuelve desde el enlace `host` de `App` (`'(document:keydown.escape)': 'ui.closeTopOverlay()'`) en orden LIFO (`confirmacion` → `legalModalAbierto` (`closeLegal()`) → `subOverlayEscapeHandler`, como el modo pantalla completa de `OpenwikiModal` → `activePanel` → `activePage`), mientras que los drawers móviles se cierran tocando `#overlay`, deslizando hacia el borde o mediante `drawer.closeAll()`.
4. [`AlertModal`](../../../src/app/components/alert-modal/alert-modal.ts) usa `<dialog id="alerta-modal">` con `closedby="any"` (más respaldo `pointerdown`/`pointerup` en navegadores sin soporte), renderiza `accionesOpciones` o `checkboxOpciones` y mueve el foco inicial según el modo; [`Toast`](../../../src/app/components/toast/toast.ts) usa `#toast` con `popover="manual"`, pausa automática en `mouseenter`/`focusin`, `ariaNotify` (o región viva `polite`) y retorno de foco al cerrar manualmente.
5. En vista móvil (`<= 767 px`), `#toast` aplica `inset: calc(60px + env(safe-area-inset-top, 0px)) 0 auto 0` para aparecer debajo de la cabecera de `52 px` sin superponerse con `#openSidebar`, `#openRightSidebar` ni los botones de `.barra`.

## Enlaces relacionados

- Revisa la pila completa de modales y gestión de foco en [Visión general de la arquitectura](../architecture/overview.md).
- Consulta cómo `ManualEditor` y `CustomFoodModal` reposicionan acciones sobre teclados virtuales móviles en [Registro de comidas y editor manual](meal-logging-and-manual-editor.md).
