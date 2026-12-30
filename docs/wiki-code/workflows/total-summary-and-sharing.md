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
  - id: "openwiki-source-ee22f5898f8de9498118d1f5"
    resource: "repo://src/app/utils/share-report.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-30T22:22:43.726Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-30T22:22:43.726Z"
---

# Resumen diario, tablas VDR y exportación compartida

El consolidado diario reúne las ingestas de `Desayuno`, `Almuerzo`, `Merienda` y `Cena` del perfil activo y la `fechaActiva()` seleccionada en el overlay detallado [`TotalPage`](../../../src/app/components/total-page/total-page.ts), accesible tanto desde la quinta tarjeta multicolor [`TotalSection`](../../../src/app/components/total-section/total-section.ts) (`#card-total`) en el tablero principal como desde **Resumen total** en [`LeftSidebar`](../../../src/app/components/left-sidebar/left-sidebar.ts) cuando al menos dos comidas contienen alimentos (`store.mostrarResumenTotal()`).

## Vista completa (`TotalPage`) y alternancia Gráfico / Tablas

- **Activación y foco (`requestTotalView`):** Al pulsar `#card-total` (que conserva el icono `fact_check` con `.google-gradient`) o **Resumen total** (tras cerrar los drawers móviles en `LeftSidebar`), se llama a `ui.requestTotalView()`, que incrementa `totalFocusRequest()` y abre `#total-page` encabezado por el icono neutro (`--text-secondary`) `fact_check` junto al nombre del perfil activo (`store.tituloCalculadora()`), mostrando tanto el gráfico como las tablas con iconos neutros.
- **`TotalPage`, `DonutChart` y `NutrientTable`:** Reutiliza [`NutrientTable`](../../../src/app/components/nutrient-table/nutrient-table.ts) pasando `comida="total"`, `[items]="store.totalItemsActivo()"` y `cdrrSodioMax` (`store.cdrrSodioActivo()`) —donde el objetivo general equivale al 100 %, el umbral verde VDR corresponde a `95 % – 105 %`, `Sodio (Na)` aplica la doble banda `AI – CDRR` por grupo etario, se muestra `Sin dato` (en lugar de `0.00` / `0.0%`) cuando ningún alimento mide ese nutriente y por defecto `mostrarTodos = false` muestra solo los nutrientes con consumo distinto de `0` o límites en `0`— junto con [`DonutChart`](../../../src/app/components/donut-chart/donut-chart.ts), que compara el `% VDR` alcanzado de `Energía`, `Proteínas`, `Grasas totales` y `Carbohidratos` con píldoras interactivas en las esquinas para ocultar o mostrar porciones.
- **Barra de visibilidad:** Los botones `Gráfico` (`#btn-grafico-total`), `Todo` (`#btn-seccion-total`) y `Tablas` (`#btn-tabla-total`) alternan `graficoVisible` y `tablaVisible` sin recalcular `totalesTotalActivo()`.

## Exportación estructurada al portapapeles (`compartirResultados`)

[`TotalPage`](../../../src/app/components/total-page/total-page.ts) ubica en `.total-share-actions` (inmediatamente debajo de `.vista-toggle-bar`, por lo que permanece accesible incluso si el usuario oculta `Tablas`) el botón **Compartir** (`.btn-compartir`) con región viva `role="status"` e intercambio temporal a icono `check` / texto `Copiado`, invocando `NutritionStore.compartirResultados('total')` ([`nutrition-store.ts`](../../../src/app/services/nutrition-store.ts)), mientras [`MealPage`](../../../src/app/components/meal-page/meal-page.ts) conserva `.btn-guardar-como-comida` / `.btn-compartir-perfiles`:

1. Delega el armado del informe en texto plano a `formatearReporteNutricional()` ([`share-report.utils.ts`](../../../src/app/utils/share-report.utils.ts)), que formatea la fecha mediante `formatDateReadable(fecha, this.fechaHoy())` más la fecha ISO, incluye nombre filtrado con `soloLetras` (`usuario !== GHOST_USER_KEY`), edad/grupo etario y antropometría (`peso`, `altura`, IMC) cuando están cargados en el perfil.
2. Resume el peso total de alimentos (`!esManual`), el peso físico (`Agua + Sólidos totales`), la distribución calórica por macronutrientes, relaciones clave (`Proteína/kg`, `% kcal` de grasas saturadas y azúcares añadidos, `Omega 6 : Omega 3`, `EPA + DHA` y `Na:K`) y desglosa cada comida con su subtotal de peso, energía e ítems individuales (alimentos con peso y macros o registros `[Manual]`).
3. Agrupa los totales nutricionales por categoría (`Peso Total`, `Macronutrientes`, `Micronutrientes`, `Nutrientes no esenciales`) con sus metas/límites (`Meta`, `Límite`, `AI` y `Límite CDRR` de `Sodio (Na)`), anotando cobertura parcial (`[cobertura: X/Y alimentos]` o `[solo manual; Y alimentos sin dato]`) y separando al pie los nutrientes esenciales con **ingesta 0 (comprobada)** de aquellos **sin datos medidos en los alimentos cargados (no implica ingesta 0)**, para copiar mediante `navigator.clipboard.writeText(texto)` con respaldo síncrono `textarea` + `execCommand('copy')` y `Toast` (`tipo: 'copiado'` o `'error'` si el navegador bloquea el portapapeles).

## Enlaces relacionados

- Revisa las fórmulas de coloración y límites en [Conversiones de unidades y evaluación VDR](../concepts/conversions-and-vdr-evaluation.md).
- Consulta cómo `DonutChart` resuelve colores claro/oscuro en [Tematización y renderizado de gráficos](../concepts/theming-and-chart-rendering.md).
