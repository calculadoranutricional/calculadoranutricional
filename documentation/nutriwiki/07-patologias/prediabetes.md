---
id: patologias/prediabetes
title: "Prediabetes: Resistencia a la Insulina y Prevención"
domain: patologias
nodeType: Patología
description: "Intervención nutricional estructurada según ADA 2025 para revertir glucemia basal alterada o intolerancia a la glucosa mediante fibra, déficit moderado y calidad lipídica."
levels:
  - Básico
  - Intermedio
  - Profesional
  - Clínico
audience: "Estudiantes, medicina preventiva y consulta de nutrición metabólica"
order: 36
readingMinutes: 6
prerequisites:
  - macronutrientes/carbohidratos-y-fibra-dietetica
  - sistemas/sistema-endocrino-glucemia-y-tiroides
objectives:
  - "Traducir el objetivo de pérdida ponderal del 7% (DPP/ADA) en un déficit energético sostenible dentro de la calculadora."
  - "Priorizar densidad de fibra (≥14 g/1000 kcal) y recorte estricto de azúcares líquidos sobre la restricción extrema de carbohidratos."
  - "Ajustar manualmente Energía, Fibra, Azúcares añadidos y Grasas saturadas en Personalizar VDR%."
clinicalSummary:
  poblacionSana: "Base sana adulta: 45–65% energía de CHO, fibra ≥14 g/1000 kcal y azúcares añadidos lo más bajos posible."
  limiteSuperior: "Azúcares añadidos <10% kcal (ideal <5% o <25 g/d OMS), Grasas saturadas <10% kcal y Sodio ≤2300 mg/d."
  senalesAlerta: "HbA1c 5.7–6.4%, glucemia basal 100–125 mg/dL, triglicéridos elevados o perímetro abdominal aumentado requieren cribado continuo."
  ajusteCalculadora: "Reduce Energía un 15–20% (máx 500–750 kcal/d si sobrepeso), fija Fibra ≥30–35 g y Azúcares añadidos ≤25 g."
sourceIds:
  - ada-standards-care
  - ada-nutrition-consensus
  - who-carbs-2023
  - harvard-nutrition-source
tags:
  - prediabetes
  - resistencia-insulina
  - fibra
  - prevencion
related:
  - patologias/diabetes-tipo-2
  - bioactivos/azucares-anadidos-alcohol-y-cafeina
  - patologias/guia-ajuste-manual-en-calculadora
nutrientAnchors: []
updated: "2026-12-05"
---

# Prediabetes: Resistencia a la Insulina y Prevención

En la **prediabetes**, la intervención estructurada de estilo de vida reduce la progresión a diabetes tipo 2 hasta en un **58%** (programa DPP respaldado por la ADA). El foco metabólico no es eliminar carbohidratos enteros, sino reducir grasa ectópica hepática/muscular y amortiguar picos posprandiales de glucosa e insulina.

## Metas terapéuticas orientativas (ADA 2025)

| Parámetro en calculadora | Meta clínica sugerida | Fundamento fisiopatológico | Ajuste en la app |
| --- | --- | --- | --- |
| **Energía** | Pérdida ponderal del **7–10%** si sobrepeso/obesidad (déficit 500 kcal/d) | Disminuye grasa intrahepática y restaura sensibilidad hepática a la insulina | Editar `Energía` manual en **Personalizar VDR%** |
| **Fibra total** | **≥14 g / 1000 kcal** (28–38 g/d) | Ralentiza vaciamiento gástrico y fermenta a ácidos grasos de cadena corta | Subir meta de `Fibra total` |
| **Azúcares añadidos** | **<5–10% kcal**; **0 ml** de bebidas azucaradas | Evita sobrecarga de fructosa hepática (`lipogénesis de novo`) | Fijar tope `Azúcares añadidos` (ej. 20–25 g) |
| **Grasas saturadas** | **<10% kcal** (reemplazar por MUFA/PUFA) | Mejora fluidez de membrana y señalización del receptor insulínico | Reducir tope de `Grasas saturadas` |
| **Proteínas** | **1.0–1.2 g/kg** (peso ajustado si obesidad) | Preserva masa muscular captadora de glucosa durante déficit calórico | Validar cobertura `Proteínas` y `Leucina` |

## Relación con el eje endocrino y seguimiento

Revisa el mecanismo hormonal en [Sistema Endocrino: Glucemia y Tiroides](../sistemas/sistema-endocrino-glucemia-y-tiroides.md) y su continuidad terapéutica hacia [Diabetes Tipo 2](diabetes-tipo-2.md). En usuarios tratados con metformina de forma preventiva, vigila periódicamente los niveles de [Vitamina B12](../micronutrientes/eje-metilacion-folato-b12-colina.md) según se detalla en [Interacciones Fármaco-Nutriente](interacciones-farmaco-nutriente.md).
