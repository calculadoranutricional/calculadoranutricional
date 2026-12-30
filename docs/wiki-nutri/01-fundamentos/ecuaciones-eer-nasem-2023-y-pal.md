---
id: fundamentos/ecuaciones-eer-nasem-2023-y-pal
title: "Ecuaciones EER NASEM 2023 y Factores PAL"
domain: fundamentos
nodeType: Tabla Oficial
description: "Cálculo del Requerimiento Energético Estimado (EER) por edad, sexo, antropometría, gasto de crecimiento y nivel de actividad física."
levels:
  - Estudiante
  - Intermedio
  - Profesional
  - Clínico
audience: "Estudiantes clínicos, nutricionistas y médicos"
order: 3
readingMinutes: 6
prerequisites:
  - fundamentos/valores-referencia-dri-oms-efsa
objectives:
  - "Explicar por qué las ecuaciones NASEM 2023 reemplazan a las antiguas DRI 2002/2005 de energía."
  - "Diferenciar cuándo aplica el gasto de depósito tisular de crecimiento frente al factor PAL."
  - "Interpretar los 4 estratos de actividad física (PAL) usados en Personalizar VDR%."
clinicalSummary:
  poblacionSana: "EER estima las kcal/día necesarias para sostener balance energético, crecimiento infantil y actividad física habitual."
  limiteSuperior: "El exceso sostenido por encima del EER real genera ganancia ponderal; en la calculadora el 100% depende del perfil elegido."
  senalesAlerta: "Las fórmulas EER aplican a población sana general; situaciones catabólicas (VIH avanzado, hipertiroidismo, sepsis) exigen ajuste."
  ajusteCalculadora: "Modifica edad, sexo, peso, talla y PAL en Personalizar VDR% para recalcular automáticamente Energía, Sodio CDRR y topes OMS."
sourceIds:
  - nasem-2023-eer
  - nih-ods-dri
  - fao-protein-2013
tags:
  - eer
  - nasem-2023
  - pal
  - gasto-energetico
related:
  - macronutrientes/bioenergetica-y-atwater
  - ciclos-vida/lactantes-0-a-12-meses
  - patologias/hipertiroidismo
  - patologias/vih-sida
nutrientAnchors: []
updated: "2026-12-05"
---

# Ecuaciones EER NASEM 2023 y Factores PAL

En 2023 las **National Academies (NASEM)** actualizaron los Requerimientos Energéticos Estimados (**EER**) usando una base ampliada de mediciones con **agua doblemente marcada (DLW)** en población libre y sana de todas las edades.

## Estructura por tramos de edad

| Tramo etario | Variables usadas | ¿Usa categoría PAL? | Particularidad fisiológica |
| --- | --- | --- | --- |
| Lactantes y menores de 3 años (`0–6 m`, `7–12 m`, `1–3 años`) | Edad, talla (cm), peso (kg), sexo y energía de crecimiento | No | Incluye gasto de depósito tisular (`15–60 kcal/día` según edad y sexo) |
| Pediatría y adolescencia (`3–18 años`) | Edad, talla (cm), peso (kg), sexo y estrato PAL | Sí (4 niveles) | Suma costo de crecimiento (`15–25 kcal/día` según tramo puberal) |
| Adultos (`≥ 19 años`) | Edad, talla (cm), peso (kg), sexo y estrato PAL | Sí (4 niveles) | Ecuaciones específicas por sexo para mantenimiento ponderal estable |

## Los 4 niveles de actividad física (PAL)

| Nivel PAL | Descripción operativa | Perfil típico |
| --- | --- | --- |
| **Inactivo** | Movimiento cotidiano mínimo sin ejercicio programado | Trabajo de escritorio y desplazamiento motorizado |
| **Poco activo** | Caminatas o actividad ligera equivalente a 30–60 min diarios | Desplazamiento activo moderado y tareas domésticas |
| **Activo** | Ejercicio moderado diario (~60 min) u oficio físico activo | Entrenamiento recreativo regular o trabajo de pie continuo |
| **Muy activo** | Entrenamiento intenso o carga física vigorosa prolongada | Deporte de resistencia, doble sesión o trabajo manual pesado |

## Por qué el EER impacta otros nutrientes de la calculadora

En **Personalizar VDR%**, calcular el EER exacto no solo fija la meta de [Energía](../macronutrientes/bioenergetica-y-atwater.md): también escala proporcionalmente los topes OMS basados en densidad energética:
- **Fibra total**: `14 g` por cada `1,000 kcal` (a partir de 1 año).
- **Grasas saturadas**: `<10%` de la energía total (`(EER × 0.10) / 9` en gramos).
- **Grasas trans**: `<1%` de la energía total (`(EER × 0.01) / 9` en gramos).
- **Azúcares añadidos**: `<10%` de la energía total (`(EER × 0.10) / 4` en gramos).

## Limitaciones clínicas importantes

Las ecuaciones NASEM 2023 asumen ausencia de fiebre, hipertiroidismo no tratado, infección crónica con síndrome consuntivo, quemaduras o embarazo/lactancia (que requieren adiciones energéticas específicas). Consulta [Hipertiroidismo](../patologias/hipertiroidismo.md) y [VIH / SIDA](../patologias/vih-sida.md) para ajustes en estados hipermetabólicos.
