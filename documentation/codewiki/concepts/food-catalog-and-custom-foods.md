---
type: "Concept"
title: "Catálogo de alimentos y validación bioquímica"
description: "Estructura del catálogo foods.json por 21 categorías, normalización segura de entradas y validaciones bioquímicas de alimentos personalizados por 100 g."
language: "es"
tags: ["foods-catalog", "custom-foods", "validation", "biochemistry", "atwater"]
updated: "2026-12-05"
related: ["nutrients-and-composition-model.md", "../workflows/meal-logging-and-manual-editor.md", "../integrations/security-and-sanitization.md"]
sources:
  - id: "openwiki-source-e167c510391e86ae2493392d"
    resource: "repo://public/assets/data/foods.json"
  - id: "openwiki-source-8b6a5ec96e9e0f8c75621c54"
    resource: "repo://src/app/components/manual-editor/manual-editor.ts"
  - id: "openwiki-source-753a9033cc8a2230e703a4b8"
    resource: "repo://src/app/data/foods.data.ts"
  - id: "openwiki-source-6d92f85ba6c2ad3f0470f76d"
    resource: "repo://src/app/services/open-food-facts.ts"
  - id: "openwiki-source-c255dbaa630e91e519937780"
    resource: "repo://src/app/utils/open-food-facts.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-28T04:03:05.962Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-28T04:03:05.962Z"
---

# Catálogo de alimentos y validación bioquímica

El catálogo combina alimentos base inmutables almacenados en [`public/assets/data/foods.json`](../../../public/assets/data/foods.json) (43 alimentos de referencia verificados con USDA, INCAP, MEXT, BEDCA, literatura científica revisada por pares, tablas oficiales o etiquetas nutricionales) y alimentos creados por el usuario persistidos en `localStorage`, normalizados y validados por [`foods.data.ts`](../../../src/app/data/foods.data.ts).

## Taxonomía de 21 categorías y subcategorías

[`CATEGORIAS_ESTRUCTURA`](../../../src/app/data/nutrients.data.ts) define **21 categorías** principales agrupadas con sus subcategorías específicas (por ejemplo `Huevos` → `Clara de huevo`, `Huevo entero`, `Ovoproductos`, `Yema de huevo`; `Lácteos` → `Cremas, natas y dulce de leche`, `Leches`, `Quesos`, `Yogures y leches fermentadas`; `Alimentos infantiles y fórmulas`, `Suplementos nutricionales`, entre otras), indexadas también en `SUBCATEGORIAS_POR_CATEGORIA`.

## Normalización y protección contra datos corruptos

Cada entrada proveniente de `foods.json` o `localStorage` pasa por [`normalizarAlimento`](../../../src/app/data/foods.data.ts):

- Resuelve claves de composición tanto por `nombre` legible (`"Proteínas"`) como por `id` canónico (`"proteinas"`) mediante `NUTRIENTES_POR_ID` y `NUTRIENTES_POR_NOMBRE`.
- Valida `Object.hasOwn` y bloquea claves prototipo (`__proto__`, `constructor`, `prototype`), garantizando valores finitos `>= 0`; además normaliza de forma segura la subfracción informativa opcional `desgloseEpaDha` (`{ epa, dha }` en mg/100 g) para alimentos del catálogo con `epa_dha > 0`.
- La exclusión de `Sólidos totales` y `solidos_totales` en la composición persistida la garantizan `foods.json`, [`construirAlimentoPersonalizado`](../../../src/app/data/foods.data.ts), [`CustomFoodModal`](../../../src/app/components/custom-food-modal/custom-food-modal.ts) y [`construirBorradorAlimentoDesdeComida`](../../../src/app/utils/custom-meal.utils.ts).
- Normaliza búsquedas en [`normalizarTextoBusqueda`](../../../src/app/data/foods.data.ts) mediante descomposición NFD eliminando diacríticos y pasando a minúsculas.

## Reglas bioquímicas para alimentos personalizados (`construirAlimentoPersonalizado`)

Al crear o editar un alimento propio desde [`CustomFoodModal`](../../../src/app/components/custom-food-modal/custom-food-modal.ts), [`construirAlimentoPersonalizado`](../../../src/app/data/foods.data.ts) exige un nombre no vacío de hasta `MAX_FOOD_STRING_LENGTH = 120` caracteres, una `categoria` válida dentro de `CATEGORIAS` (y `subcategoria` perteneciente a `SUBCATEGORIAS_POR_CATEGORIA[categoria]` si se informa) y una porción de referencia positiva acotada (`0 < porcionG <= 100000` g, por defecto `100` g si se omite), convierte todos los nutrientes introducidos (omitiendo `Sólidos totales`) a la base canónica **por 100 g** (`valor100 = valor * (100 / porcionG)`) y aplica controles fisiológicos estrictos con tolerancias para redondeo de etiquetas:

| Validación bioquímica | Restricción verificada (base 100 g) |
| --- | --- |
| Agua máxima | `agua <= 100 g` |
| Masa efectiva declarada | `agua + max(prot, aminoSumG) + max(carb, fibra, azucaresAnadidos) + max(gras, lipidSubSum, pufaSumG) + alcohol + mineralG <= 105.5 g` |
| Perfil proteico | Si se declaran `Proteínas`: `aminoSumG <= prot * 1.05 + 0.05 g` (sobre los 9 aminoácidos/pares DRI) |
| Perfil glucídico | Si se declaran `Carbohidratos`: `fibra <= carb + 0.05 g`, `azucaresAnadidos <= carb + 0.1 g` y `fibra + azucaresAnadidos <= carb + 0.5 g` |
| Perfil lipídico | Si se declaran `Grasas totales`: `grasSat <= gras + 0.1 g`, `grasTrans <= gras + 0.1 g`, `grasSat + pufaSumG <= gras + 0.25 g` y `pufaSumG <= gras + 0.1 g` (`omega_3_ala + omega_6_la + epa_dha/1000`) |

### Energía Atwater: diferencia documentada entre `CustomFoodModal` y `ManualEditor`

- **`CustomFoodModal` / `construirAlimentoPersonalizado` y `construirItemSuplementoManual` (`custom-meal.utils.ts`):** Cuando se deja la energía sin especificar o se consulta `energiaEstimadaPorPorcion`, calcula la fibra a **2 kcal/g** y los carbohidratos disponibles (`max(0, carb - fibra)`) a **4 kcal/g**:
  `prot * 4 + max(0, carb - fibra) * 4 + fibra * 2 + grasas * 9 + alcohol * 7` (y en suplementos individuales, `Fibra total` aporta `2 kcal/g`).
- **`ManualEditor` (`calcularEnergiaManualKcal`) y `construirItemsDesdeEditorManual`:** Cuando el editor manual (en `MealPage` o embebido en `CustomMealModal`) autocalcula calorías desde macros ingresados manualmente, aplica los factores clásicos sobre carbohidratos totales (`prot * 4 + carb * 4 + grasas * 9 + alcohol * 7`).

## Importación por código de barras (Open Food Facts)

- [`normalizarCodigoBarras`](../../../src/app/utils/open-food-facts.utils.ts) restringe el código a **8–14 dígitos ASCII** (EAN-8/UPC-A/EAN-13/ITF-14) antes de construir la URL HTTPS v2 (`construirUrlOpenFoodFacts`) con proyección mínima `OPEN_FOOD_FACTS_FIELDS`.
- [`OpenFoodFacts`](../../../src/app/services/open-food-facts.ts) ejecuta `fetch` exclusivamente en navegador (`isPlatformBrowser`), aplica timeout y cancelación con `AbortController` (`10 s`) y mantiene una caché en memoria acotada (`MAX_SESSION_CACHE = 30`).
- [`mapearProductoOpenFoodFacts`](../../../src/app/utils/open-food-facts.utils.ts) valida registros planos (`Object.hasOwn`, `FORBIDDEN_KEYS`), infiere categoría/subcategoría válida mediante `inferirCategoriaOpenFoodFacts`, convierte los campos `*_100g` desde gramos por 100 g a las unidades base (`g`, `mg`, `µg`), deriva `Sodio (Na)` desde `salt_100g` (`sal ÷ 2,5`) cuando falta `sodium_100g`, suma los pares DRI (`Metionina + Cisteína`, `Fenilalanina + Tirosina`, `EPA + DHA`), transparenta en `omitidos` valores fuera del esquema (`Azúcares totales`, `Colesterol`) y emite `advertencias` ante tablas vacías o inconsistencias de etiqueta antes de que el usuario guarde mediante `construirAlimentoPersonalizado`.

## Enlaces relacionados

- Revisa la gestión reactiva de búsquedas en [Estado y reactividad](../architecture/state-and-reactivity.md).
- Consulta las pruebas de regresión de validación bioquímica en [Pruebas unitarias y contratos DOM](../testing/unit-testing-and-contracts.md).
