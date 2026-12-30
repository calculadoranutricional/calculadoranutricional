---
type: "Integration"
title: "Seguridad cliente, sanitización DOM y prevención de prototipos"
description: "Defensas XSS sin innerHTML, bloqueo de esquemas peligrosos, validación de claves Object.hasOwn y límites numéricos en perfiles, emojis y alimentos."
language: "es"
tags: ["security", "xss-prevention", "prototype-pollution", "input-bounds", "sanitization"]
updated: "2026-12-08"
related: ["../operations/storage-persistence-and-migrations.md", "../concepts/food-catalog-and-custom-foods.md", "agent-skills-and-tooling.md"]
sources:
  - id: "openwiki-source-8037e2358a2c4f9b2c722a11"
    resource: "repo://AGENTS.md"
  - id: "openwiki-source-60046532d2027f1a6540ff30"
    resource: "repo://firebase-applet-config.json"
  - id: "openwiki-source-3527f9d45749368ad36df3c9"
    resource: "repo://src/app/components/openwiki-modal/openwiki-markdown.ts"
  - id: "openwiki-source-753a9033cc8a2230e703a4b8"
    resource: "repo://src/app/data/foods.data.ts"
  - id: "openwiki-source-dba99afcb1a2b85e58f3d19b"
    resource: "repo://src/app/directives/editable-input.ts"
  - id: "openwiki-source-860cf95c0989e479dfa2821f"
    resource: "repo://src/app/services/emoji-catalog.ts"
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
  - id: "openwiki-source-07a01588d334d72b068792b0"
    resource: "repo://src/app/services/voice-assistant.ts"
  - id: "openwiki-source-78833da8addaddc48123f83b"
    resource: "repo://src/app/services/voice-firebase.client.ts"
  - id: "openwiki-source-f0422d70b7a6e2e7d24760ec"
    resource: "repo://src/app/utils/custom-meal.utils.ts"
  - id: "openwiki-source-843e17c3254ee8b022aadb60"
    resource: "repo://src/app/utils/dietary-preference.utils.ts"
  - id: "openwiki-source-4a16c99de11d0fcecc0ec82a"
    resource: "repo://src/app/utils/vdr-referencias.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-30T22:22:43.726Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-30T22:22:43.726Z"
---

# Seguridad cliente, sanitización DOM y prevención de prototipos

Aunque toda la persistencia del usuario permanece en `localStorage` sin base de datos remota, la aplicación maneja entrada libre del usuario (nombres de perfiles, alimentos y comidas), JSON estático (`foods.json`, `vdr-referencias-oficiales.json` y `emojibase-data/es`), renderizado del selector de emojis, lector Markdown en Wiki de código / Wiki de Nutrición y conexión en cliente mediante Firebase AI Logic + App Check opcional para Gemini Live, aplicando defensa en profundidad por capas.

## Eliminación de sinks DOM peligrosos (`innerHTML` prohibido)

- Ningún componente de la aplicación utiliza `innerHTML`, `outerHTML`, `[innerHTML]` ni `bypassSecurityTrust*`; todo marcado se proyecta mediante interpolación declarativa de Angular (`@if`, `@for`) o construcción explícita de nodos seguros con `document.createElement`, `document.createTextNode`, `textContent` y `replaceChildren()` (como ocurre en `EmojiPicker` y `EmojiRain`).
- Para cualquier formato visual complejo (incluyendo el lector Markdown de Wiki de código y Wiki de Nutrición en [`openwiki-markdown.ts`](../../../src/app/components/openwiki-modal/openwiki-markdown.ts) que bloquea `javascript:`, `data:`, `vbscript:` y rutas absolutas de raíz `/`, la checklist de `AlertModal`, las listas de `Toast` y las tablas de nutrientes), se utilizan estructuras tipadas AST/arrays de componentes en lugar de cadenas HTML concatenadas.
- Los enlaces hacia documentación científica oficial en [`VdrPanel`](../../../src/app/components/vdr-panel/vdr-panel.ts) provienen del catálogo estático `FUENTES_OFICIALES_VDR` con esquema `https://` y apertura segura declarativa (`target="_blank" rel="noopener noreferrer"`), sin emplear `window.open`.

## Prevención de contaminación de prototipos y JSON malicioso

Toda hidratación de estructuras clave-valor en [`NutritionStore`](../../../src/app/services/nutrition-store.ts), [`EmojiCatalog`](../../../src/app/services/emoji-catalog.ts), [`MealsCatalog`](../../../src/app/services/meals-catalog.ts) ([`custom-meal.utils.ts`](../../../src/app/utils/custom-meal.utils.ts)), [`foods.data.ts`](../../../src/app/data/foods.data.ts) y [`vdr-referencias.utils.ts`](../../../src/app/utils/vdr-referencias.utils.ts) implementa tres barreras consistentes:

1. **Lista explícita de bloqueo (`FORBIDDEN_KEYS`):** Rechaza sistemáticamente las claves `__proto__`, `constructor` y `prototype` antes de asignar propiedades en `usuariosMap`, `ordenUsuarios`, `usuarioActivo`, `datosComidas`, mapas numéricos `groups`/`subgroups` de emojis, mapas DRI `GRUPOS_MAP`/`generarRecomendacionVdrOficial`/`detectarExcesosUl` o composiciones de alimentos y comidas personalizadas (`clonarComidaItemSeguro`). Al crear un perfil cuya clave coincida con una palabra reservada, `guardarPerfil` aplica prefijo seguro (`perfil_${nombreLimpio}`).
2. **Verificación de propiedad propia (`Object.hasOwn`):** Evita iterar o copiar propiedades heredadas de `Object.prototype` al normalizar nutrientes, resolver referencias oficiales, resolver destinatarios de alimentos compartidos o migrar desde `calculadora_nutricional_state_v1`.
3. **Validación de tipo, entrada y rango numérico:** Descarta objetos no planos (`isPlainRecord`), valores `NaN`, `Infinity`, negativos o fuera de cota al restaurar perfiles (`edad` 0–150, `peso`/`altura` 0–999), `datosComidas`, `datosOriginales`, `lluviasIniciadas` (claves ≤ 160 caracteres, valor booleano estricto `true`, tope de 2000 entradas y filtrado `FORBIDDEN_KEYS`), `vdr`, `distribucionVDR`, metas DRI oficiales (peso `2–250 kg`, talla `40–230 cm`), comidas guardadas (`MAX_COMIDAS_PERSONALIZADAS = 200`, `MAX_ITEMS_POR_COMIDA_PERSONALIZADA = 100`, `MAX_MEAL_NAME_LENGTH = 120` en `normalizarComidaPersonalizada`) y caché de Emojibase. Asimismo, la directiva [`EditableInput`](../../../src/app/directives/editable-input.ts) sanitiza escritura y pegado (`onInput`, `onPaste`) restringiendo caracteres y longitud según `maxDigitos` y `soloEnteros`.

## Reglas de seguridad en entorno y pruebas

- **Límites anti-desbordamiento:** Topes de 1 tonelada (`1_000_000` g) por alimento, tope estricto de 7 dígitos enteros (`MAX_NUTRIENTE_TOTAL = 9_999_999`) validado tanto al agregar ítems como antes de clonar comidas compartidas hacia otros perfiles, y validación de porción positiva (`> 0`).
- **Cliente estático Firebase AI Logic y App Check ([`voice-firebase.client.ts`](../../../src/app/services/voice-firebase.client.ts), [`voice-assistant.ts`](../../../src/app/services/voice-assistant.ts), [`firebase-applet-config.json`](../../../firebase-applet-config.json)):** Al operar como SPA estática sin servidor Node, no almacena llaves privadas ni expone secretos en bundles: usa únicamente la configuración web pública en `firebase-applet-config.json`, activa **Firebase App Check (`ReCaptchaV3Provider` con autorefresh)** cuando `recaptchaSiteKey` está presente para proteger cuota en producción (`.web.app`), revoca inmediatamente el Blob URL efímero del `AudioWorklet` tras su carga (`URL.revokeObjectURL` en `finally`), bloquea mutaciones destructivas o persistentes por voz (`vaciar_comida`, `solicitar_guardar`, `solicitar_eliminar`) detrás de `dialog#alerta-modal`, y normaliza errores sensibles de permisos o API (`normalizeFirebaseLiveErrorMessage`).
- **Sin diálogos nativos bloqueantes:** Queda prohibido el uso de `window.alert`, `window.confirm` o `window.open` (reemplazados por `AlertModal` y `Toast` dentro del flujo accesible `UiOverlay`), garantizando compatibilidad en iFrames embebidos.

## Enlaces relacionados

- Consulta el flujo de migración de `localStorage` en [Persistencia y migraciones](../operations/storage-persistence-and-migrations.md).
- Revisa el catálogo de skills de auditoría en [Skills de agentes y herramientas](agent-skills-and-tooling.md).
