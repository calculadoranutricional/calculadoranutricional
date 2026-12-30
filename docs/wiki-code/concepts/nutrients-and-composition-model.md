---
type: "Concept"
title: "Modelo de 51 nutrientes y referencias oficiales DRI/OMS/EFSA"
description: "Jerarquía de cuatro grupos en nutrients.json (50 editables + Sólidos totales), migración legacy desde 70 nutrientes, ecuaciones NASEM 2023 EER y límites UL/OMS."
language: "es"
tags: ["nutrients-schema", "solidos-totales", "dri-references", "food-composition"]
updated: "2026-12-06"
related: ["food-catalog-and-custom-foods.md", "conversions-and-vdr-evaluation.md", "../testing/unit-testing-and-contracts.md"]
sources:
  - id: "openwiki-source-8b6a5ec96e9e0f8c75621c54"
    resource: "repo://src/app/components/manual-editor/manual-editor.ts"
  - id: "openwiki-source-dccb615612ddaff4b1190b0b"
    resource: "repo://src/app/data/nutrients.data.ts"
  - id: "openwiki-source-e6cb719efa82b96fbce6cdb3"
    resource: "repo://src/app/data/nutrients.json"
  - id: "openwiki-source-244a5a920f02f265468047e7"
    resource: "repo://src/app/data/vdr-referencias-oficiales.json"
  - id: "openwiki-source-f0422d70b7a6e2e7d24760ec"
    resource: "repo://src/app/utils/custom-meal.utils.ts"
  - id: "openwiki-source-91a8042d4f3f22221bcbd3da"
    resource: "repo://src/app/utils/nutrition.utils.ts"
  - id: "openwiki-source-4a16c99de11d0fcecc0ec82a"
    resource: "repo://src/app/utils/vdr-referencias.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-30T18:51:45.023Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-30T18:51:45.023Z"
---

# Modelo de 51 nutrientes y referencias oficiales DRI/OMS/EFSA

El motor nutricional modela exactamente **51 nutrientes** respaldados por valores de referencia oficiales (DRI/NASEM, OMS y EFSA) estructurados jerárquicamente en [`src/app/data/nutrients.json`](../../../src/app/data/nutrients.json) e indexados de forma plana y determinista en [`nutrients.data.ts`](../../../src/app/data/nutrients.data.ts).

## Taxonomía jerárquica de 4 tarjetas

| Tarjeta / Sección raíz | Cantidad | Desglose interno | Comportamiento especial |
| --- | --- | --- | --- |
| `Peso Total` | 2 | `Agua`, `Sólidos totales` | `Sólidos totales` nunca se edita ni guarda en `foods.json`; se deriva en runtime |
| `Macronutrientes` | 17 | 4 principales, 9 aminoácidos/pares indispensables (`Metionina + Cisteína`, `Fenilalanina + Tirosina`), 3 ácidos grasos (`ALA`, `LA`, `EPA + DHA`), `Fibra total` | Alimentan `DonutChart`, cálculo calórico Atwater y evaluación VDR |
| `Micronutrientes` | 27 | 13 vitaminas (4 liposolubles + 9 hidrosolubles), 13 minerales (6 macro + 7 oligo), `Colina` | Evalúan cumplimiento frente a `VDR_BASE` o referencias DRI/EFSA/OMS |
| `Nutrientes no esenciales` | 5 | `Grasas saturadas`, `Grasas trans`, `Azúcares añadidos`, `Alcohol (etanol)`, `Cafeína` | Todos llevan `esLimite: true`; se muestran únicamente en tablas limpias sin presets |

Durante la carga del módulo [`nutrients.data.ts`](../../../src/app/data/nutrients.data.ts), una función recursiva puebla:
- `NUTRIENTES_PLANOS`: arreglo ordenado con `id`, `nombre`, `unidad`, `descripcion`, `niveles` y `esLimite`.
- `NUTRIENTES_POR_ID` y `NUTRIENTES_POR_NOMBRE`: diccionarios O(1) con resolución segura (`resolverNombreNutriente`, `esNutrienteSodio` y `esNutrienteLimite`).
- `migrarMapaNutrientesLegacy`: normaliza registros heredados de 70 nutrientes fusionando `Cisteína`→`Metionina + Cisteína`, `Tirosina`→`Fenilalanina + Tirosina` y `EPA`/`DHA`→`EPA + DHA` (sin doble conteo si la clave combinada ya existe) y descartando los 16 nutrientes sin DRI oficial.
- `VDR_BASE` (`{}`) y `DISTRIBUCION_VDR_BASE` (`25 %` por comida).

## Cálculo automático de `Sólidos totales`

Por invariante del proyecto, `foods.json` contiene como máximo **50 claves de nutrientes editables** por alimento (omitiendo siempre `solidos_totales`). Su valor se deriva automáticamente en dos contextos distintos:

```mermaid
flowchart TB
  Fuente["Origen de ingesta"] --> Catalogo["Alimento de catalogo o personalizado"]
  Fuente --> Manual["Editor manual por comida"]
  Catalogo --> FormulaCat["Solidos = max(0, Peso - Agua)"]
  Manual --> FormulaMan["Sumar max(Macro, SumaComponentes) + Micro"]
```

1. **Alimentos pesados del catálogo (`calcularTotalesComida`):** Suma `pesoTotal - totalAgua` acotado a `>= 0` (si falta agua explícita se descuenta `0`), manteniendo congruencia gravimétrica por cada 100 g.
2. **Entradas del editor manual (`ManualEditor.calcularSolidosManualG` y `construirItemsDesdeEditorManual`):** Como el editor manual permite introducir nutrientes aislados sin un peso total externo declarado, estima los sólidos mediante `Math.max(protG, compProtG) + Math.max(carbG, compCarbosG) + Math.max(grasG, compGrasasG) + microG`, sin incluir `Nutrientes no esenciales`. En [`custom-meal.utils.ts`](../../../src/app/utils/custom-meal.utils.ts), `construirItemsDesdeEditorManual` replica exactamente esta fórmula para `CustomMealModal`.

## Desglose informativo `EPA` vs. `DHA` sin alterar las 51 filas

La fila oficial `EPA + DHA` mantiene su meta conjunta EFSA/FAO/OMS (`250 mg/día`) sin dividir el modelo en 52 nutrientes ni exigir campos manuales separados. Cuando los alimentos del catálogo incluyen la metadato verificada `desgloseEpaDha` (`{ epa, dha }` en mg/100 g), [`calcularDesgloseEpaDha`](../../../src/app/utils/nutrition.utils.ts) y sus formateadores (`formatearDesgloseEpaDhaTabla`, `formatearDesgloseEpaDhaReporte`, `formatearDesgloseEpaDhaDetalle`) transparentan la proporción real de EPA y DHA en `NutrientTable` y `formatearReporteNutricional`, declarando cualquier aporte de suplementos manuales o alimentos sin separar como `+X sin desglose`.

## Motor offline de referencias oficiales (`vdr-referencias`)

[`vdr-referencias-oficiales.json`](../../../src/app/data/vdr-referencias-oficiales.json) y [`vdr-referencias.utils.ts`](../../../src/app/utils/vdr-referencias.utils.ts) calculan 100 % offline metas diarias para **10 grupos etarios NASEM** × **2 sexos biológicos** (`masculino`, `femenino`):

- **Energía (EER NASEM 2023):** `calcularEerNasem2023` aplica las ecuaciones de `< 3 años` (sin PAL, con depósito de crecimiento), pediátrico `3–18 años` y adultos `19+ años` usando peso (kg), talla (cm), edad y nivel de actividad física (`NIVELES_PAL_OFICIALES`: `inactivo`, `poco_activo`, `activo`, `muy_activo`).
- **Macronutrientes, aminoácidos, micronutrientes y no esenciales:** `generarRecomendacionVdrOficial` escala proteína y aminoácidos por peso, aplica `Carbohidratos`/`Grasas` según edad, carga las vitaminas/minerales/agua/fibra/colina de NIH/NASEM/EFSA, fija límites OMS 2023 (`Grasas saturadas` <10 % kcal y `Grasas trans` <1 % kcal omitidos en `< 2 años`; `Azúcares añadidos` <10 % kcal o `0` en `< 2 años`), `Alcohol = 0` y `Cafeína` EFSA, además de `detectarExcesosUl` frente a los límites superiores conservadores (EFSA 2023–2024 / NASEM) y los 8 enlaces oficiales verificados en `FUENTES_OFICIALES_VDR` filtrados por `esUrlFuenteVdrSegura` contra `VDR_OFFICIAL_ALLOWED_DOMAINS`.

## Enlaces relacionados

- Descubre cómo se validan alimentos personalizados contra estos 51 nutrientes en [Catálogo y validación de alimentos](food-catalog-and-custom-foods.md).
- Consulta cómo se escalan unidades y semáforos en [Conversiones y evaluación VDR](conversions-and-vdr-evaluation.md).
