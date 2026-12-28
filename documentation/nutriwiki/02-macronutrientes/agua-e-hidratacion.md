---
id: macronutrientes/agua-e-hidratacion
title: "Agua, Hidratación y Sólidos Totales"
domain: macronutrientes
nodeType: Nutriente
description: "Necesidades de agua total (bebidas y humedad alimentaria), fisiología osmótica y cálculo dinámico de sólidos totales en la calculadora."
levels:
  - Estudiante
  - Básico
  - Intermedio
  - Profesional
audience: "Estudiantes y profesionales de nutrición"
order: 6
readingMinutes: 5
prerequisites:
  - fundamentos/valores-referencia-dri-oms-efsa
objectives:
  - "Calcular y diferenciar el aporte de agua procedente de bebidas y alimentos sólidos."
  - "Comprender cómo la calculadora deriva Sólidos totales = peso - agua sin almacenarlos en foods.json."
  - "Identificar poblaciones vulnerables a deshidratación o sobrecarga hídrica."
clinicalSummary:
  poblacionSana: "AI NASEM adultos: 3,700 g/día hombres (≈3.7 L total) y 2,700 g/día mujeres (≈2.7 L total), incluyendo ~20% desde alimentos."
  limiteSuperior: "Sin UL rígido en función renal sana; el exceso agudo extremo puede inducir hiponatremia dilucional."
  senalesAlerta: "Adultos mayores (menor reflejo de sed), fiebre, diarrea o ejercicio en calor requieren ajuste activo; la ERC avanzada puede exigir restricción."
  ajusteCalculadora: "Agua está en Peso Total; Sólidos totales se calcula en vivo como peso total menos Agua y sirve para comparar densidad nutricional seca."
sourceIds:
  - nasem-water-electrolytes
  - efsa-drv-finder
  - usda-fdc
tags:
  - agua
  - hidratacion
  - solidos-totales
related:
  - micronutrientes/electrolitos-na-k-cl
  - sistemas/funcion-renal-y-equilibrio-hidroelectrolitico
  - ciclos-vida/adulto-mayor-51-y-70-mas
nutrientAnchors:
  - Agua
  - Sólidos totales
updated: "2026-12-05"
---

# Agua, Hidratación y Sólidos Totales

El **agua** representa entre el 55% y el 65% de la masa corporal de un adulto (hasta 75% en el recién nacido) y constituye el medio indispensable para el transporte plasmático, las reacciones enzimáticas, la excreción renal y la termorregulación. No aporta energía (`0 kcal/g`).

## Ingestas Adecuadas (AI) de agua total

| Etapa / Sexo | AI NASEM (Agua total: bebidas + alimentos) | Contribución típica de bebidas |
| --- | --- | --- |
| Lactantes 0–6 m | 700 g/día | Exclusivamente leche materna o fórmula |
| Lactantes 7–12 m | 800 g/día | Leche + agua y purés húmedos |
| 1–3 años | 1,300 g/día | ~900 mL/día en bebidas |
| 4–8 años | 1,700 g/día | ~1,200 mL/día en bebidas |
| Varones 14–18 años | 3,300 g/día | ~2,600 mL/día en bebidas |
| Mujeres 14–18 años | 2,300 g/día | ~1,800 mL/día en bebidas |
| Varones adultos (≥19 años) | 3,700 g/día | ~3,000 mL/día en bebidas |
| Mujeres adultas (≥19 años) | 2,700 g/día | ~2,200 mL/día en bebidas |

## Sólidos totales

En nuestra calculadora, **Sólidos totales (`solidos_totales`)** aparece inmediatamente debajo de **Agua** dentro de la tarjeta **Peso Total**. Representa la fracción de materia seca de cada alimento o comida:

```text
Sólidos totales (g) = Peso total del alimento (g) - Agua (g)
```

- En alimentos deshidratados (harinas, legumbres secas, frutos secos, aceites), los sólidos totales superan el 85–99% del peso.
- En verduras frescas, leche o caldos, el agua representa 85–95%, mientras que los sólidos agrupan proteínas, carbohidratos, grasas, fibra y minerales.
- A diferencia del agua, `Sólidos totales` **no tiene VDR oficial** poblacional y se calcula dinámicamente en cada comida y resumen total.

## Significado clínico

En [Adulto Mayor (51 a 70+ años)](../ciclos-vida/adulto-mayor-51-y-70-mas.md), la atenuación hipotalámica de la sed hace frecuente llegar a menos del 60% del AI hídrico; inversamente, en [Enfermedad Renal Crónica](../patologias/enfermedad-renal-cronica.md) estadio G5 o insuficiencia cardíaca descompensada puede requerirse restricción hídrica individualizada.

## Propiedades y beneficios respaldados por evidencia

Una hidratación suficiente sostiene el volumen plasmático, la perfusión renal y cerebral, la lubricación articular, el transporte de nutrientes y la consistencia del bolo fecal (especialmente cuando aumenta el consumo de fibra). Según NASEM y EFSA, en población sana el agua no aporta calorías y sustituye con beneficio a bebidas azucaradas para el control ponderal y glucémico.

## Preparación, fuentes y biodisponibilidad

- Aproximadamente el **75–80 %** del agua total diaria proviene de agua potable e infusiones sin azúcar, y el **20–25 %** restante procede de frutas, verduras, lácteos, caldos y preparaciones cocidas.
- Los alimentos deshidratados o cocidos en seco pierden agua y concentran sus **sólidos totales**, por lo que hidratar semillas, legumbres o cereales incrementa su humedad sin añadir calorías.

## Advertencias, precauciones y contraindicaciones

- **Deshidratación:** fiebre, diarrea, vómitos, ejercicio intenso en calor y edad avanzada incrementan rápidamente las pérdidas y el riesgo de mareos, caída de tensión arterial y daño renal agudo.
- **Sobrecarga hídrica e hiponatremia:** beber volúmenes extremos en pocas horas (especialmente durante pruebas de resistencia sin reposición de sodio) puede diluir el sodio plasmático.

## Interacciones y poblaciones sensibles

- **Adultos mayores:** presentan menor percepción de sed; conviene ofrecer líquidos de forma fraccionada a lo largo del día.
- **Enfermedad renal crónica avanzada, insuficiencia cardíaca y cirrosis descompensada:** pueden requerir tope hídrico médico estricto.
- **Diuréticos y litio:** las variaciones bruscas de hidratación modifican la concentración sanguínea y el balance electrolítico.

