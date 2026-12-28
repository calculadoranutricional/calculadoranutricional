---
id: patologias/interacciones-farmaco-nutriente
title: "Interacciones Fármaco-Nutriente Críticas en Clínica"
domain: patologias
nodeType: Patología
description: "Matriz de interacciones farmacocinéticas y farmacodinámicas entre alimentos/nutrientes y fármacos comunes: levotiroxina, warfarina, metformina, IECA, estatinas, TAR y litio."
levels:
  - Profesional
  - Clínico
audience: "Farmacia clínica, médicos, dietistas-nutricionistas hospitalarios"
order: 44
readingMinutes: 7
prerequisites:
  - sistemas/sistema-digestivo-y-absorcion
  - sistemas/metabolismo-hepatico-y-transporte-lipoproteico
objectives:
  - "Prevenir fracasos terapéuticos por quelación intestinal (Ca/Fe/Mg con levotiroxina, tetraciclinas, quinolonas o inhibidores de integrasa)."
  - "Mantener estabilidad de Vitamina K con antagonistas cumarínicos (warfarina/acenocumarol) en lugar de eliminar verduras verdes."
  - "Identificar toxicidades electrolíticas y metabólicas inducidas por fármacos (B12 por metformina/IBP, K por IECA, Na con litio, CYP3A4 con pomelo)."
clinicalSummary:
  poblacionSana: "En personas sin medicación crónica, los horarios de calcio, hierro, café o vitamina K siguen únicamente confort digestivo."
  limiteSuperior: "Fluctuaciones bruscas de Vitamina K destabilizan INR; cationes cercanos a levotiroxina o TAR inhiben absorción hasta >40%."
  senalesAlerta: "INR fuera de rango, TSH descontrolada, rabdomiolisis con estatinas+pomelo, hiperpotasemia con IECA+suplementos K o intoxicación por litio tras dieta sin sal brusca."
  ajusteCalculadora: "Usa la calculadora para mantener ingesta diaria constante de Vitamina K y Potasio, y revisa cobertura de Vitamina B12 en usuarios de metformina o IBP."
sourceIds:
  - nih-ods-professionals
  - ata-hypothyroidism
  - ada-standards-care
  - kdigo-ckd-2024
tags:
  - interacciones
  - farmacologia
  - levotiroxina
  - warfarina
  - metformina
related:
  - patologias/hipotiroidismo
  - patologias/diabetes-tipo-2
  - patologias/vih-sida
nutrientAnchors: []
updated: "2026-12-05"
---

# Interacciones Fármaco-Nutriente Críticas en Clínica

Las interacciones alimento-fármaco y nutriente-fármaco modifican la biodisponibilidad oral, compiten en citocromos hepáticos o alteran el balance electrolítico y vitamínico del paciente. La calculadora permite monitorizar la consistencia diaria de esos compuestos.

## Tabla clínica de interacciones de alto impacto

| Fármaco / Grupo | Nutriente o alimento implicado | Mecanismo clínico | Conducta nutricional recomendada |
| --- | --- | --- | --- |
| **Levotiroxina (LT4)** | [Calcio](../micronutrientes/macrominerales-oseos-ca-p-mg.md), **Hierro**, fibra insoluble, soja, café | Quelación luminal y cambio de pH gástrico | Tomar LT4 en ayunas; separar suplementos/lácteos ricos en Ca/Fe **≥4 horas** ([Hipotiroidismo](hipotiroidismo.md)) |
| **Warfarina / Acenocumarol** | [Vitamina K](../micronutrientes/vitaminas-e-y-k.md) | Antagonismo competitivo sobre reciclaje epóxido-reductasa (VKOR) | **NO prohibir** hoja verde; mantener ingesta diaria **estable** (ej. 90–120 µg/d consistentes) |
| **Metformina e IBP crónicos** | [Vitamina B12](../micronutrientes/eje-metilacion-folato-b12-colina.md) | Disminuye absorción dependiente de calcio en íleon / menor liberación gástrica | Vigilar B12 anual y garantizar ≥2.4 µg/d ([Diabetes Tipo 2](diabetes-tipo-2.md)) |
| **IECA / ARA-II / Espironolactona** | [Potasio (K)](../micronutrientes/electrolitos-na-k-cl.md) | Retención tubular distal de potasio por supresión de aldosterona | Evitar sustitutos de sal (KCl) y suplementos de K; vigilar en [ERC](enfermedad-renal-cronica.md) |
| **Estatinas (simvastatina, atorvastatina) / Bloq. Ca** | Furanocumarinas del **pomelo / toronja** | Inhibición irreversible de **CYP3A4 intestinal**, elevando concentración plasmática del fármaco | Evitar zumo o fruta fresca de pomelo durante el tratamiento |
| **TAR: Dolutegravir / Bictegravir** | Cationes divalentes (`Ca`, `Fe`, `Mg`, `Al`, `Zn`) | Quelación de sitio activo de la integrasa en luz intestinal | Separar suplementos minerales **2 h antes o 6 h después** (o tomar junto con comida según ficha de [VIH/SIDA](vih-sida.md)) |
| **Litio** | [Sodio (Na)](../micronutrientes/electrolitos-na-k-cl.md) y **Agua** | Reabsorción tubular proximal paralela de Na+ y Li+ | Mantener ingesta de sodio e hidratación **estables**; dietas hiposódicas bruscas precipitan toxicidad por litio |
| **Diuréticos de asa (furosemida)** | **Tiamina (B1)**, **Potasio**, **Magnesio**, **Calcio** | Aumento de excreción renal urinaria | Vigilar aporte de B1, Mg y K en insuficiencia cardíaca crónica |
