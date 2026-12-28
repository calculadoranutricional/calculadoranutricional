---
id: fundamentos/valores-referencia-dri-oms-efsa
title: "Valores de Referencia: DRI, OMS y EFSA"
domain: fundamentos
nodeType: Tabla Oficial
description: "Definición bioestadística y práctica clínica de EAR, RDA, AI, UL, CDRR y AMDR entre NASEM, OMS y EFSA."
levels:
  - Estudiante
  - Básico
  - Intermedio
  - Profesional
  - Clínico
audience: "Estudiantes desde primer año y profesionales clínicos"
order: 2
readingMinutes: 6
prerequisites:
  - fundamentos/guia-curricular-maestra
objectives:
  - "Distinguir entre Requerimiento Promedio Estimado (EAR), RDA e Ingesta Adecuada (AI)."
  - "Aplicar correctamente los límites UL y CDRR sin confundir insuficiencia con toxicidad."
  - "Interpretar equivalencias entre nomenclatura norteamericana (NASEM), europea (EFSA) y mundial (OMS)."
clinicalSummary:
  poblacionSana: "RDA cubre al 97.5% de la población sana; AI se usa cuando falta evidencia para calcular un EAR."
  limiteSuperior: "UL es la ingesta diaria máxima sin riesgo probable de efectos adversos; CDRR aplica a sodio para riesgo crónico."
  senalesAlerta: "Usar el UL como meta diaria o diagnosticar déficit solo por estar bajo la RDA en un día aislado es un error frecuente."
  ajusteCalculadora: "En Personalizar VDR%, los campos de nutrientes esenciales muestran VDR% y los límites OMS/EFSA muestran Límite%."
sourceIds:
  - nih-ods-dri
  - efsa-drv-finder
  - efsa-ul-summary
  - codex-nrv
tags:
  - dri
  - rda
  - ear
  - ai
  - ul
  - efsa
related:
  - fundamentos/ecuaciones-eer-nasem-2023-y-pal
  - fundamentos/evaluacion-dual-del-sodio-ai-cdrr
  - fundamentos/colesterol-dietetico
nutrientAnchors: []
updated: "2026-12-05"
---

# Valores de Referencia: DRI, OMS y EFSA

Los valores nutricionales de referencia no son cifras arbitrarias ni equivalen a objetivos idénticos para cada persona: representan distribuciones de probabilidad diseñadas para evaluar o planificar ingestas en individuos y poblaciones sanas.

## Arquitectura estadística de los DRI / DRV

| Indicador NASEM | Equivalente EFSA | Significado estadístico y clínico | Uso en la calculadora |
| --- | --- | --- | --- |
| EAR (Estimated Average Requirement) | AR (Average Requirement) | Cubre el requerimiento del 50% de individuos sanos del grupo etario y sexo | Base estadística de poblaciones; no es meta individual |
| RDA (Recommended Dietary Allowance) | PRI (Population Reference Intake) | Media más 2 desviaciones estándar (`EAR + 2 DE`), cubre al 97–98% | Meta diaria principal en **Personalizar VDR%** |
| AI (Adequate Intake) | AI (Adequate Intake) | Observación experimental cuando no hay datos suficientes para EAR/RDA | Meta diaria usada en fibra, potasio, manganeso, colina, ALA, LA y vitamina K |
| UL (Tolerable Upper Intake Level) | UL (Tolerable Upper Intake Level) | Nivel máximo crónico sin riesgo probable de toxicidad | Alerta amarilla `> UL` en **Personalizar VDR%** |
| CDRR (Chronic Disease Risk Reduction) | N/A (metas OMS `<2 g Na`) | Umbral cuya superación aumenta riesgo de enfermedad crónica | Techo superior de la banda dual en [Sodio AI–CDRR](evaluacion-dual-del-sodio-ai-cdrr.md) |
| AMDR (Acceptable Macronutrient Distribution Range) | RI (Reference Intake Range) | Porcentaje saludable de energía para carbohidratos, proteínas y grasas | Distribución orientativa según EER |

## Diferencias clave entre NASEM, OMS y EFSA

1. **Pares y unidades unificadas**: tanto NASEM como la OMS agrupan los aminoácidos azufrados como **Metionina + Cisteína** y los aromáticos como **Fenilalanina + Tirosina**, mientras que EFSA establece valores de **250 mg/día de EPA + DHA** para prevención cardiovascular en adultos.
2. **Límites conservadores**: cuando la EFSA (revisiones 2023–2024) y NASEM difieren en un límite superior tolerable —por ejemplo en vitamina A preformada, vitamina B6 o zinc—, la calculadora adopta el **UL más conservador** para proteger frente a suplementación excesiva.
3. **Compuestos no esenciales con límite**: grasas saturadas (`<10% E`), grasas trans (`<1% E`) y azúcares añadidos (`<10% E`) siguen directrices recientes de la OMS (2023), mientras que la cafeína (`400 mg/día` en adultos, `3 mg/kg` en menores) procede de la opinión científica de EFSA.

## Regla práctica para estudiantes y clínicos

- Un consumo habitual por debajo de la **RDA** no confirma deficiencia clínica bioquímica por sí solo, pero sí aumenta la probabilidad de ingesta inadecuada cuando se sostiene por debajo del **EAR**.
- Para el **AI** (por ejemplo, agua o fibra), alcanzar o superar el valor garantiza baja probabilidad de insuficiencia; estar levemente por debajo no permite cuantificar el riesgo exacto.
- Consulta cómo se calcula la energía basal en [Ecuaciones EER NASEM 2023 y PAL](ecuaciones-eer-nasem-2023-y-pal.md).
