---
id: fundamentos/evaluacion-dual-del-sodio-ai-cdrr
title: "Evaluación Dual del Sodio: Ingesta Adecuada (AI) vs CDRR"
domain: fundamentos
nodeType: Tabla Oficial
description: "Por qué el sodio se evalúa con banda saludable verde entre AI y 90% del CDRR, amarillo hasta 100% y rojo solo sobre el techo de riesgo cardiovascular."
levels:
  - Básico
  - Intermedio
  - Profesional
  - Clínico
audience: "Profesionales clínicos, estudiantes de dietética y usuarios avanzados"
order: 4
readingMinutes: 5
prerequisites:
  - fundamentos/valores-referencia-dri-oms-efsa
objectives:
  - "Entender la diferencia entre Ingesta Adecuada (AI) y Reducción de Riesgo de Enfermedad Crónica (CDRR)."
  - "Interpretar correctamente por qué la calculadora muestra en verde días con sodio bajo (por debajo del AI)."
  - "Comparar el CDRR de NASEM 2019 (2,300 mg/día) con la meta OMS (<2,000 mg/día)."
clinicalSummary:
  poblacionSana: "Adultos: AI 1,500 mg/día; CDRR NASEM <= 2,300 mg/día (OMS < 2,000 mg/día); en <1 año solo aplica AI."
  limiteSuperior: "CDRR 2,300 mg/día en >= 14 años; valores menores escalados en pediatría (1,200 mg en 1–3 años, 1,500 en 4–8, 1,800 en 9–13)."
  senalesAlerta: "El déficit verdadero de sodio en dieta normal es excepcional; el riesgo poblacional dominante es hipertensión por exceso crónico."
  ajusteCalculadora: "En comidas o Resumen total, Sodio (Na) permanece verde <= 90% del techo CDRR, amarillo en 90–100% y rojo únicamente si supera 100%."
sourceIds:
  - nasem-2019-na-k
  - who-sodium-2025
  - aha-diet-guidance-2021
tags:
  - sodio
  - cdrr
  - ai
  - hipertension
related:
  - micronutrientes/electrolitos-na-k-cl
  - patologias/hipertension-y-dislipidemias
  - patologias/enfermedad-renal-cronica
nutrientAnchors: []
updated: "2026-12-05"
---

# Evaluación Dual del Sodio: Ingesta Adecuada (AI) vs CDRR

En 2019, las Academias Nacionales (**NASEM**) introdujeron una categoría completamente nueva en las tablas DRI para el **Sodio (`Na`)**: el **CDRR (*Chronic Disease Risk Reduction Intake*)**, separando la necesidad fisiológica mínima del umbral de daño cardiovascular crónico.

## Por qué una sola meta porcentual inducía a error

Si se evalúa el sodio como un nutriente clásico de meta mínima (por ejemplo, marcar en rojo cuando una comida o un día completo aporta `35%` de `1,500 mg`), se transmite el mensaje clínico erróneo de que "falta sal" en dietas basadas en alimentos frescos sin procesar. En la práctica:
- El cuerpo humano sano conserva eficientemente el sodio mediante aldosterona y reabsorción tubular renal.
- El problema epidemiológico real es la ingesta crónica excesiva que eleva la presión arterial sistólica y el riesgo de accidente cerebrovascular e infarto.

## Modelo de banda dual en la calculadora

| Zona evaluada (Sodio) | Criterio matemático | Semántica visual | Interpretación clínica |
| --- | --- | --- | --- |
| Zona saludable | `valor <= 90%` del techo CDRR | Verde | Ingesta segura sin exceso presor; nunca se penaliza el consumo bajo en sodio |
| Zona de proximidad | `90% < valor <= 100%` del techo CDRR | Amarillo | Cercano al umbral CDRR (o meta OMS); moderar sal añadida o ultraprocesados en la siguiente comida |
| Exceso de riesgo crónico | `valor > 100%` del techo CDRR | Rojo | Supera el límite de reducción de riesgo crónico (`2,300 mg/día` NASEM o meta manual) |

## Diferencia NASEM 2019 vs OMS

| Grupo | AI NASEM 2019 | CDRR NASEM 2019 | Meta OMS adultos |
| --- | --- | --- | --- |
| 0–6 meses | 110 mg/día | No aplica | Leche materna / fórmula (sin sal) |
| 7–12 meses | 370 mg/día | No aplica | Sin sal añadida |
| 1–3 años | 800 mg/día | 1,200 mg/día | Proporcional menor a adulto |
| 4–8 años | 1,000 mg/día | 1,500 mg/día | Proporcional menor a adulto |
| 9–13 años | 1,200 mg/día | 1,800 mg/día | Proporcional menor a adulto |
| ≥ 14 años y adultos | 1,500 mg/día | 2,300 mg/día | `< 2,000 mg/día` (~5 g sal) |

Para profundizar en fisiología renal de electrolitos, consulta [Electrolitos: Sodio, Potasio y Cloruro](../micronutrientes/electrolitos-na-k-cl.md) y [Hipertensión Arterial y Dislipidemias](../patologias/hipertension-y-dislipidemias.md).
