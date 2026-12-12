---
type: "Workflow"
title: "Resumen diario, tablas VDR y exportación compartida"
description: "Flujo de consolidación en TotalPage desde LeftSidebar, alternancia de gráfico/tablas, gráficas DonutChart y exportación al portapapeles por perfil."
language: "es"
tags: ["total-summary", "sharing", "nutrient-table", "donut-chart", "vdr-progress"]
updated: "2026-12-06"
related: ["meal-logging-and-manual-editor.md", "../concepts/conversions-and-vdr-evaluation.md", "../concepts/theming-and-chart-rendering.md"]
sources:
  - id: "openwiki-source-3631d58e41a7edde431b567c"
    resource: "repo://src/app/components/left-sidebar/left-sidebar.ts"
  - id: "openwiki-source-f18b68e2e8920877cafd27b4"
    resource: "repo://src/app/components/total-page/total-page.ts"
  - id: "openwiki-source-90557abc3fcd113a1b1fe7ed"
    resource: "repo://src/app/components/total-section/total-section.ts"
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-12T08:23:32.631Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-12T08:23:32.631Z"
---

# Resumen diario, tablas VDR y exportación compartida

El consolidado diario reúne las ingestas de `Desayuno`, `Almuerzo`, `Merienda` y `Cena` del perfil activo y la `fechaActiva()` seleccionada en el overlay detallado [`TotalPage`](../../src/app/components/total-page/total-page.ts), accesible tanto desde la quinta tarjeta multicolor [`TotalSection`](../../src/app/components/total-section/total-section.ts) (`#card-total`) en el tablero principal como desde **Resumen total** en [`LeftSidebar`](../../src/app/components/left-sidebar/left-sidebar.ts) cuando al menos dos comidas contienen alimentos (`store.mostrarResumenTotal()`).

## Vista completa (`TotalPage`) y alternancia Gráfico / Tablas

- **Activación y foco (`requestTotalView`):** Al pulsar `#card-total` (que conserva el icono `fact_check` con `.google-gradient`) o **Resumen total** (tras cerrar los drawers móviles en `LeftSidebar`), se llama a `ui.requestTotalView()`, que incrementa `totalFocusRequest()` y abre `#total-page` encabezado por el icono neutro (`--text-secondary`) `fact_check` junto al nombre del perfil activo (`store.tituloCalculadora()`), mostrando tanto el gráfico como las tablas con iconos neutros.
- **`TotalPage`, `DonutChart` y `NutrientTable`:** Reutiliza [`NutrientTable`](../../src/app/components/nutrient-table/nutrient-table.ts) pasando `comida="total"` y `cdrrSodioMax` (`store.cdrrSodioActivo()`) —donde el objetivo general equivale al 100 %, el umbral verde VDR corresponde a `95 % – 105 %`, `Sodio (Na)` aplica la doble banda `AI – CDRR` por grupo etario y por defecto `mostrarTodos = false` muestra solo los nutrientes con consumo distinto de `0` o límites en `0`— junto con [`DonutChart`](../../src/app/components/donut-chart/donut-chart.ts), que compara el `% VDR` alcanzado de `Energía`, `Proteínas`, `Grasas totales` y `Carbohidratos` con píldoras interactivas en las esquinas para ocultar o mostrar porciones.
- **Barra de visibilidad:** Los botones `Gráfico` (`#btn-grafico-total`), `Todo` (`#btn-seccion-total`) y `Tablas` (`#btn-tabla-total`) alternan `graficoVisible` y `tablaVisible` sin recalcular `totalesTotalActivo()`.

## Exportación estructurada al portapapeles (`compartirResultados`)

[`TotalPage`](../../src/app/components/total-page/total-page.ts) expone al final de sus tablas el botón **Compartir** (`.btn-compartir`) que invoca `NutritionStore.compartirResultados('total')` ([`nutrition-store.ts`](../../src/app/services/nutrition-store.ts)) —mientras [`MealPage`](../../src/app/components/meal-page/meal-page.ts) conserva `.btn-guardar-como-comida` / `.btn-compartir-perfiles`—:

1. Formatea la fecha activa mediante `formatDateReadable(fecha, this.fechaHoy())` e incluye el nombre del perfil humano filtrado con `soloLetras` (`usuario !== GHOST_USER_KEY`) tanto en el encabezado del reporte (`📊 Resultados Totales de <Nombre> (<fechaTexto>)`, o `📊 Resultados Totales (<fechaTexto>)` en modo fantasma; el mismo método también soporta comidas individuales como `🍽️ <Comida> de <Nombre> (<fechaTexto>)` / `🍽️ <Comida> (<fechaTexto>)`) como en el mensaje del `Toast`.
2. Exporta los nutrientes con consumo distinto de `0` (más los nutrientes con `esLimite` y meta `0`) formateados con su unidad activa e icono de evaluación (`✔️`, `❗`, `❌`), aplicando la banda `AI – CDRR` para `Sodio (Na)` según la edad del perfil activo e incluyendo `Sólidos totales` si su valor acumulado supera `0`.
3. Copia el reporte en texto plano mediante `navigator.clipboard.writeText(texto)` y dispara un `Toast` de confirmación (`tipo: 'copiado'`).

## Enlaces relacionados

- Revisa las fórmulas de coloración y límites en [Conversiones de unidades y evaluación VDR](../concepts/conversions-and-vdr-evaluation.md).
- Consulta cómo `DonutChart` resuelve colores claro/oscuro en [Tematización y renderizado de gráficos](../concepts/theming-and-chart-rendering.md).
