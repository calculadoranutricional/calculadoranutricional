---
type: "Workflow"
title: "Comparativa de alimentos lado a lado"
description: "Flujo de FoodCompareModal (#compare-foods) desde RightSidebar (#btn-comparar-alimentos) y motor puro food-compare.utils.ts para comparar dos alimentos con gramos personalizados, barras de macros, destacados, filtros y tabla accesible."
language: "es"
tags: ["food-comparison", "compare-foods", "right-sidebar", "responsive-table", "zero-fabrication"]
updated: "2026-12-21"
related: ["../concepts/food-catalog-and-custom-foods.md", "../concepts/nutrients-and-composition-model.md", "mobile-drawers-and-overlays.md"]
sources:
  - id: "openwiki-source-bef6e50d117326eb34cd26f2"
    resource: "repo://src/app/components/food-compare-modal/food-compare-modal.spec.ts"
  - id: "openwiki-source-eccec0282ba3f31238d89b4f"
    resource: "repo://src/app/components/food-compare-modal/food-compare-modal.ts"
  - id: "openwiki-source-fdf111e0ecf5c79bd92117bd"
    resource: "repo://src/app/utils/food-compare.utils.ts"
  - id: "openwiki-source-91ccbfce2db189f06dff3986"
    resource: "repo://tests/food-compare.test.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-30T22:22:43.726Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-30T22:22:43.726Z"
---

# Comparativa de alimentos lado a lado

Desde la sección **Alimentos y comidas** de [`RightSidebar`](../../../src/app/components/right-sidebar/right-sidebar.ts) (`#btn-comparar-alimentos`), el usuario abre el panel completo [`FoodCompareModal`](../../../src/app/components/food-compare-modal/food-compare-modal.ts) (`#compare-foods`, `role="dialog"`) gestionado por `UiOverlay` bajo `PanelId = 'compare-foods'`.

## Motor puro (`food-compare.utils.ts`)

[`food-compare.utils.ts`](../../../src/app/utils/food-compare.utils.ts) concentra toda la lógica determinista sin depender de Angular ni del DOM:

- `normalizarPesoComparacion()` acepta coma o punto decimal, rechaza valores negativos/no finitos y acota al límite global `MAX_PESO_ALIMENTO_G`.
- `calcularComparacionAlimentos()` escala los 51 nutrientes (50 claves editables más `Sólidos totales` derivado **únicamente** cuando `Agua` está medida, preservando `Zero Fabrication` en etiquetas comerciales incompletas), calcula `% VDR` usando las metas del perfil activo, escala `desgloseEpaDha`, distingue `0` confirmado frente a `Sin dato` (`null`), bloquea claves de prototipo (`__proto__`, `constructor`, `prototype`) y excluye nutrientes límite (`esLimite`, `Sodio`) de `destacadosA`/`destacadosB`.
- `filtrarFilasComparacion()` admite los filtros `todos`, `diferencias`, `solo_a`, `solo_b` y `sin_datos`, combinables con búsqueda de texto insensible a tildes.
- `formatearTextoComparacion()` genera un informe plano listo para copiar al portapapeles.

## Interfaz responsiva y accesible (`FoodCompareModal`)

- Selectores **Alimento A** (`--blue`) y **Alimento B** (`--green`) alimentados por `FoodsCatalog.alimentos()` y `searchIndex()`, con inputs decimales en gramos, resumen compacto de macros/cobertura (`X/50 datos medidos`), botón **Intercambiar**, botón **Igualar peso** y ejemplos rápidos (`Nori vs Wakame (15 g)`, `Nori vs Kombu (5 g)`, `Huevo crudo vs cocido (100 g)`).
- Tarjeta de **Resumen energético y macros** con barras comparativas CSS puras y línea de desglose `EPA + DHA` cuando está disponible.
- Bloque **¿Qué aporta uno y qué no el otro?** con etiquetas `Solo A` / `Solo B` y nota metodológica sobre `0` frente a `Sin dato`.
- Tabla semántica `<table class="cmp-table">` aislada de las reglas globales de ancho fijo en `src/styles.css` (`:not(.cmp-table)`), envuelta en `.cmp-table-region` (`container-type: inline-size`) + `.cmp-table-wrap` (`tabindex="0"`, `role="region"`, `aria-labelledby`). En tablet y escritorio (`>= 540px`) mantiene 4 columnas con `thead` y primera columna `th[scope="row"]` adhesivos; en móvil (`< 540px`) se transforma mediante `@container cmp-table-region` en tarjetas apiladas de comparación lado a lado (`cmp-cell-a` / `cmp-cell-b` + `Dif.`) sin scroll horizontal y con leyenda adhesiva `.cmp-mobile-legend`.

## Pruebas automatizadas

- [`tests/food-compare.test.ts`](../../../tests/food-compare.test.ts) (`node:test`) valida escalado, `Sólidos totales`, `Sin dato` vs `0`, exclusión de nutrientes límite en destacados, protección contra contaminación de prototipo, filtros y formato de exportación.
- [`src/app/components/food-compare-modal/food-compare-modal.spec.ts`](../../../src/app/components/food-compare-modal/food-compare-modal.spec.ts) (Vitest) verifica la apertura desde `#btn-comparar-alimentos`, el ejemplo `Nori vs Wakame (15 g)`, igualación de peso, intercambio, búsqueda/filtros, limpieza y copia al portapapeles.
