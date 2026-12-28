---
id: patologias/guia-ajuste-manual-en-calculadora
title: "Guía de Ajuste Manual Terapéutico en Calculadora"
domain: patologias
nodeType: Patología
description: "Cómo partir de la referencia poblacional sana en Personalizar VDR% y modificar manualmente metas y topes según patología."
levels:
  - Profesional
  - Clínico
audience: "Dietistas-nutricionistas y médicos que individualizan metas en consulta"
order: 35
readingMinutes: 6
prerequisites:
  - fundamentos/guia-curricular-maestra
  - fundamentos/valores-referencia-dri-oms-efsa
objectives:
  - "Diferenciar la carga automática poblacional sana de las metas clínicas modificadas manualmente."
  - "Aplicar un protocolo reproducible en 4 pasos dentro de Personalizar VDR% y Distribución VDR%."
  - "Identificar qué nutrientes se ajustan prioritariamente en patología metabólica, tiroidea, infecciosa y renal."
clinicalSummary:
  poblacionSana: "El selector NASEM/OMS/EFSA de Personalizar VDR% cubre exclusivamente adultos, niños y lactantes sanos."
  limiteSuperior: "En clínica los topes pueden ser más estrictos (ej. Na <2000 mg, K/P restringidos en ERC, azúcares <5% kcal)."
  senalesAlerta: "Usar valores sanos sin ajuste en ERC G3b–G5 o insuficiencia cardíaca descompensada implica riesgo clínico directo."
  ajusteCalculadora: "1) Carga referencia sana por edad/sexo; 2) Edita nutrientes críticos; 3) Ajusta Distribución VDR% por tomas; 4) Guarda perfil."
sourceIds:
  - espen-clinical-nutrition
  - ada-standards-care
  - kdigo-ckd-2024
  - aha-diet-guidance-2021
tags:
  - metodologia-clinica
  - ajuste-manual
  - personalizacion-vdr
related:
  - patologias/diabetes-tipo-2
  - patologias/enfermedad-renal-cronica
  - patologias/interacciones-farmaco-nutriente
nutrientAnchors: []
updated: "2026-12-05"
---

# Guía de Ajuste Manual Terapéutico en Calculadora

La calculadora mantiene las tablas automáticas estrictamente alineadas con la **población general sana** ([Guía Curricular Maestra](../fundamentos/guia-curricular-maestra.md)). Cuando existe patología diagnosticada, el profesional utiliza la referencia sana como línea base y ajusta manualmente las metas diarias en **Personalizar VDR%** y su reparto en **Distribución VDR%**.

## Protocolo operativo en 4 pasos

1. **Carga base oficial**: abre **Personalizar VDR%**, ajusta edad, sexo biológico, peso/talla y actividad física (PAL) en la tarjeta superior y pulsa **Cargar recomendación oficial**.
2. **Sobrescritura terapéutica**: edita las celdas numéricas de los nutrientes modificados por la guía clínica específica y vigila el indicador lateral de `UL`.
3. **Reparto crononutricional**: abre **Distribución VDR%** si el paciente requiere repartir carbohidratos o energía en 4 tomas equilibradas o concentrar proteína según tolerancia.
4. **Seguimiento por fecha**: registra comidas por calendario diario para evaluar adherencia real y cocientes diarios.

## Matriz rápida de ajuste manual por patología

| Patología | Energía y macros a editar manualmente | Micronutrientes y límites clave | Ficha clínica |
| --- | --- | --- | --- |
| **Prediabetes / DM2** | Energía (déficit 500–750 kcal si exceso ponderal), Fibra (≥14 g/1000 kcal) | Grasas sat (<10% kcal), Azúcares añadidos (<5–10% kcal), Na ≤2300 mg | [Diabetes Tipo 2](diabetes-tipo-2.md) |
| **Diabetes Tipo 1** | Carbohidratos consistentes por toma (`Distribución VDR%`), Proteína estándar | Fibra alta, Na CDRR ≤2300 mg, vigilar hipoglucemia nocturna si alcohol | [Diabetes Tipo 1](diabetes-tipo-1.md) |
| **Hipotiroidismo** | Energía ajustada al gasto real tras eutiroide | Yodo en banda segura (150 µg; evitar exceso), Se 55 µg, Fe/Ca separados de LT4 | [Hipotiroidismo](hipotiroidismo.md) |
| **Hipertiroidismo** | Energía (+10–30% si hipercatabolismo), Proteína (1.2–1.5 g/kg) | Limitar exceso de Yodo si indicado, asegurar Ca (1000–1200 mg) y Vit D | [Hipertiroidismo](hipertiroidismo.md) |
| **VIH / SIDA** | Energía (+10% asintomático; +20–30% sintomático), Proteína 1.2–1.5 g/kg | Cobertura ≥100% RDA de Fe, Zn, Se, Vit A/C/E/B; higiene alimentaria | [VIH / SIDA](vih-sida.md) |
| **HTA y Dislipidemias** | Grasas sat (<6–7% kcal AHA), Grasas trans (0 g), Fibra ≥30 g | Sodio (<1500–2000 mg HTA), Potasio (3500–4700 mg si función renal normal) | [HTA y Dislipidemias](hipertension-y-dislipidemias.md) |
| **ERC (sin diálisis / diálisis)** | Proteína G3–G5 ND (0.6–0.8 g/kg) o HD (1.0–1.2 g/kg); Energía 25–35 kcal/kg | Sodio <2000 mg, ajustar Fósforo (aditivos 0) y Potasio según K sérico | [ERC](enfermedad-renal-cronica.md) |
