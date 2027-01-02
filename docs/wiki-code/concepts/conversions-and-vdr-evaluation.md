---
type: "Concept"
title: "Conversiones de unidades y evaluación VDR"
description: "Algoritmos puros de conversión métrica, puente masa-volumen para agua, reglas de coloración VDR%/Límite% y banda dual AI–CDRR de Sodio."
language: "es"
tags: ["unit-conversion", "vdr-evaluation", "pure-functions", "sodium-cdrr"]
updated: "2026-12-06"
related: ["nutrients-and-composition-model.md", "../workflows/total-summary-and-sharing.md", "../workflows/vdr-and-distribution-settings.md"]
sources:
  - id: "openwiki-source-91a8042d4f3f22221bcbd3da"
    resource: "repo://src/app/utils/nutrition.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2027-01-02T08:08:56.018Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2027-01-02T08:08:56.018Z"
---

# Conversiones de unidades y evaluación VDR

Toda la aritmética nutricional reutilizable reside en funciones puras dentro de [`src/app/utils/nutrition.utils.ts`](../../../src/app/utils/nutrition.utils.ts), acompañadas por un diccionario precalculado (`NUTRIENTE_METADATOS_MAP`) que evita recorrer la taxonomía completa durante el renderizado de tablas.

## Matriz de conversión y regla especial del agua

[`CONVERSIONES`](../../../src/app/utils/nutrition.utils.ts) y [`convertir`](../../../src/app/utils/nutrition.utils.ts) soportan tres dominios dimensionales independientes:

- **Energía:** `kcal` (`1`) ↔ `kJ` (`4.184`).
- **Masa:** `1 g = 1000 mg = 1 000 000 µg` (`CONVERSIONES`: `g: 1`, `mg: 1000`, `µg: 1_000_000`).
- **Volumen:** `1 L = 1000 ml` (`CONVERSIONES`: `L: 1`, `ml: 1000`).
- **Puente masa ↔ volumen exclusivo para `Agua`:** Dado que la densidad estándar del agua es `1 g/ml` (`1000 g/L`), convertir `Agua` entre `g`/`mg`/`µg` y `L`/`ml` convierte primero a gramos/mililitros equivalentes; para cualquier otro nutriente, la conversión cruzada entre masa y volumen está deshabilitada y retorna el valor original.

## Semáforo VDR%, Límite% y banda dual de Sodio (`evaluarMetaOLimite`)

[`evaluarMetaOLimite`](../../../src/app/utils/nutrition.utils.ts) distingue entre metas nutricionales positivas (`colorPorcentajeVDR`), límites máximos tolerables (`esLimite = true`, `colorPorcentajeLimite`) y la banda segura `AI mínima – CDRR máximo` exclusiva para `Sodio (Na)` (`cdrrSodioMax`), devolviendo verde (`--green`), amarillo (`--yellow`), rojo (`--red`) o neutro (`--text-secondary`) cuando el consumo es `0`:

| Modo | Regla de evaluación | Verde (`--green`) | Amarillo (`--yellow`) | Rojo (`--red`) |
| --- | --- | --- | --- | --- |
| **Meta VDR estándar (`colorPorcentajeVDR`)** | Banda centrada en `obj` (`100` en total; `% distribución` por comida, margen `m = obj * 0.05`) | Total: `95 % – 105 %`; Comida: `[obj - m, obj + m]` | Total: `90 % – <95 %` o `>105 % – 110 %`; Comida: `[obj - 2m, obj - m)` o `(obj + m, obj + 2m]` | Total: `< 90 %` o `> 110 %`; Comida: `< obj - 2m` o `> obj + 2m` |
| **Banda dual Sodio (`esNutrienteSodio`)** | Evalúa consumo frente al techo `cdrrSodioMax` escalado por fracción de comida (`AI mínima` nunca genera alerta roja por déficit) | `valor <= techoPeriodo * 0.9` | `> techoPeriodo * 0.9` hasta `<= techoPeriodo` | `> techoPeriodo` |
| **Límite máximo (`colorPorcentajeLimite`)** | Contra `umbral = esTotal ? 100 : obj` | `<= umbral * 0.9` (o `0` si límite `0` con consumo `0`) | `> umbral * 0.9` hasta `<= umbral` | `> umbral` (texto `Excedido` cuando el límite es `0` y valor `> 0`) |

- Para **límite estricto `0`** (como `Alcohol (etanol) = 0` o `Grasas trans = 0`): si el consumo es `0`, muestra `0.0%` en verde (`--green`, icono `✔️`); si el consumo supera `0`, muestra **`Excedido`** en rojo (`--red`, icono `❌`).

## Agregación por comida y utilidades de perfil

- **`calcularTotalesComida`:** Suma cada nutriente escalado por `(peso / 100)`, omite redondear ceros exactos y deriva `solidos_totales = Math.max(0, peso - aguaItem)` únicamente cuando `!alimento.esManual && !tieneSolidosExplicito`, permitiendo que entradas manuales o suplementos con `'Sólidos totales'` explícito conserven su valor sin doble conteo.
- **`calcularCoberturaNutrientes`:** Clasifica cada nutriente de los ítems cargados como `'completo'`, `'parcial'` o `'sin_datos'` separando alimentos pesados (`total`) de entradas manuales (`tieneManual`) y considerando `'Sólidos totales'` siempre cubierto en alimentos pesados, para distinguir `0` comprobado de `Sin dato` (clave omitida en `foods.json`).
- **`calcularPorcentajesMacrosVDR` y `calcularProporcionesBarraVDR`:** Calculan el `% VDR` alcanzado de `Energía`, `Proteínas`, `Carbohidratos` y `Grasas totales`, y acotan el llenado total de la barra segmentada (`min(100, (kcal / kcalObjetivo) * 100)`, recurriendo a `prot * 4 + carb * 4 + gras * 9` solo si `Energía <= 0`) repartido proporcionalmente entre las cuatro porciones (`blue`, `red`, `yellow`, `green`).
- **Formato y perfiles:** También exporta `formatMacroValor`, `calcularEdadDesdeTexto`, `soloLetras` y `dividirNombrePerfil`.

## Enlaces relacionados

- Revisa las columnas y colores en las tablas de nutrientes dentro de [Resumen diario, tablas VDR y exportación compartida](../workflows/total-summary-and-sharing.md).
- Consulta las constantes y referencias oficiales en [Modelo de 51 nutrientes y referencias oficiales](nutrients-and-composition-model.md).
