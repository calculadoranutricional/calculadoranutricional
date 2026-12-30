---
type: "Operations"
title: "Persistencia en localStorage y migración v1/v2"
description: "Esquema multi-perfil calculadora_nutricional_state_v2, compatibilidad con v2 usuario único y v1 heredado, caché de Emojibase, alimentos personalizados y comidas guardadas."
language: "es"
tags: ["localstorage", "persistence", "state-migration", "multi-profile", "custom-foods", "custom-meals"]
updated: "2026-12-05"
related: ["../architecture/state-and-reactivity.md", "../integrations/security-and-sanitization.md", "build-lint-and-environment.md"]
sources:
  - id: "openwiki-source-753a9033cc8a2230e703a4b8"
    resource: "repo://src/app/data/foods.data.ts"
  - id: "openwiki-source-8c13e5d5681431e5b1384498"
    resource: "repo://src/app/services/foods-catalog.ts"
  - id: "openwiki-source-a66e28a9cec15782487b5220"
    resource: "repo://src/app/services/meals-catalog.ts"
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
  - id: "openwiki-source-f0422d70b7a6e2e7d24760ec"
    resource: "repo://src/app/utils/custom-meal.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-30T22:22:43.726Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-30T22:22:43.726Z"
---

# Persistencia en `localStorage` y migración v1/v2

La aplicación funciona completamente sin servidor de base de datos, persistiendo el estado multi-perfil (usuarios, metas VDR, distribución por comidas, ingestas y copias previas a división), catálogo personalizado y caché del selector de emojis en `localStorage` con hidratación defensiva y migración automática desde formatos anteriores.

## Claves de almacenamiento persistente

| Clave `localStorage` | Propietario | Contenido persistido |
| --- | --- | --- |
| `calculadora_nutricional_state_v2` | `NutritionStore` | Estado multi-perfil (`usuariosMap`, `ordenUsuarios`, `usuarioActivo`, `datosComidas` y `datosOriginales` indexados principalmente por `${userKey}-${YYYY-MM-DD}-${comida}` con respaldo `${userKey}-${comida}` para `fechaHoy`, y `lluviasIniciadas`) |
| `calculadora_nutricional_state_v1` | `NutritionStore` (solo lectura migratoria) | Esquema multiusuario heredado compatible con `hidratarMultiPerfil` |
| `calculadora_nutricional_custom_foods_v1` | `FoodsCatalog` | Arreglo JSON de alimentos creados por el usuario |
| `calculadora_nutricional_custom_meals_v1` | `MealsCatalog` | Arreglo JSON de comidas guardadas (`ComidaPersonalizada`) con alimentos y suplementos |
| `emojibase_es_18_0_0_local_v1` | `EmojiCatalog` | Caché local compacto de Emojibase ES v18.0.0 |

## Flujo de hidratación y migración (`v2` y `v1`)

```mermaid
flowchart TB
  Start["Inicio de NutritionStore"] --> CheckV2{"Existe clave v2?"}
  CheckV2 -- Si --> CheckMulti{"Tiene usuariosMap?"}
  CheckMulti -- Si --> HydrateMulti["hidratarMultiPerfil con guardas"]
  CheckMulti -- No --> MigrateSingle["Migrar v2 usuario unico al perfil Calculadora Nutricional"]
  CheckV2 -- No --> CheckV1{"Existe clave v1 con usuariosMap?"}
  CheckV1 -- Si --> HydrateLegacy["hidratarMultiPerfil desde v1"]
  CheckV1 -- No --> Defaults["Inicializar perfil fantasma base"]
```

Durante la carga inicial en navegador (`isPlatformBrowser`), [`NutritionStore`](../../../src/app/services/nutrition-store.ts) aplica hidratación estricta:

1. Si existe `calculadora_nutricional_state_v2` con `usuariosMap`, ejecuta `hidratarMultiPerfil()`, reconstruyendo el perfil fantasma base (`GHOST_USER_KEY = 'Calculadora Nutricional'`), sanitizando cada perfil humano (`sanitizarUsuarioPerfil`), validando `ordenUsuarios` y `usuarioActivo` con `Object.hasOwn`, migrando claves legadas `${userKey}-${comida}` hacia `${userKey}-${fechaHoy}-${comida}` (descartando claves huérfanas cuyo `userKey` no exista en `usuariosSanitizados`) e hidratando `lluviasIniciadas` (`<= 160` caracteres, booleano estricto `true`, tope de `2000` entradas y filtrado `FORBIDDEN_KEYS`). Al guardar el primer perfil humano (`guardarPerfil`), limpia todas las claves fechadas/legadas y lluvias de `GHOST_USER_KEY`, y al borrar un perfil (`eliminarUsuario`), purga sus registros y llaves `${usuario}-*`.
2. Si existe `v2` en formato antiguo de usuario único (`datosComidas` indexado por comida sin `usuariosMap`), migra automáticamente sus metas `vdr`, `distribucionVDR` e ítems al perfil fantasma base.
3. Si no existe `v2` pero sí `calculadora_nutricional_state_v1` con `usuariosMap`, hidrata íntegramente los perfiles e ingestas desde `v1`.
4. Ante JSON corrupto o fallo de cuota en `localStorage`, captura la excepción sin interrumpir el arranque y conserva el estado funcional en memoria.

## Límites de saneamiento en persistencia

- Los pesos por alimento se acotan hasta `MAX_PESO_ALIMENTO_G = 1_000_000` g (1 tonelada), las ingestas por comida hasta `MAX_ITEMS_POR_COMIDA = 500`, y cada nutriente total hasta `MAX_NUTRIENTE_TOTAL = 9_999_999`.
- Las comidas guardadas en `MealsCatalog` aplican `MAX_COMIDAS_PERSONALIZADAS = 200`, `MAX_ITEMS_POR_COMIDA_PERSONALIZADA = 100` y `MAX_MEAL_NAME_LENGTH = 120` ([`custom-meal.utils.ts`](../../../src/app/utils/custom-meal.utils.ts)); los nombres de alimentos en [`foods.data.ts`](../../../src/app/data/foods.data.ts) se truncan a `MAX_FOOD_STRING_LENGTH = 120`.
- Las claves desconocidas o de prototipo (`__proto__`, `constructor`, `prototype`) son descartadas durante la hidratación en `NutritionStore`, `FoodsCatalog`, `MealsCatalog` y `EmojiCatalog`.

## Enlaces relacionados

- Revisa las reglas de seguridad de deserialización en [Seguridad y sanitización](../integrations/security-and-sanitization.md).
- Consulta cómo se disparan señales al cambiar de perfil en [Estado y reactividad](../architecture/state-and-reactivity.md).
