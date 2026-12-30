---
id: fundamentos/guia-curricular-maestra
title: "Guía Curricular Maestra de NutriWiki"
domain: fundamentos
nodeType: Currículum
description: "Mapa formativo progresivo por niveles y puente clínico hacia las tablas oficiales y ajustes manuales de la calculadora."
levels:
  - Estudiante
  - Básico
  - Intermedio
  - Profesional
  - Clínico
audience: "Estudiantes de nutrición, dietistas-nutricionistas, médicos y usuarios avanzados"
order: 1
readingMinutes: 5
prerequisites: []
objectives:
  - "Comprender la estructura curricular en 7 dominios temáticos y 5 niveles de profundidad."
  - "Diferenciar las referencias poblacionales sanas automáticas (Personalizar VDR%) de los ajustes terapéuticos manuales."
  - "Navegar entre fundamentos DRI, nutrientes individuales, fisiología por sistemas y guías clínicas verificadas."
clinicalSummary:
  poblacionSana: "Tablas NASEM (2005–2023), OMS (2023) y EFSA (2024) cargadas automáticamente para 10 etapas vitales sanas."
  limiteSuperior: "Los topes UL/CDRR protegen frente a toxicidad o exceso crónico sin penalizar la ingesta adecuada."
  senalesAlerta: "No apliques metas de población sana sin ajuste en ERC, hiperpotasemia, TAR activo o embarazo."
  ajusteCalculadora: "Usa Cargar recomendación oficial para la base sana y modifica manualmente en Personalizar VDR% según patología."
sourceIds:
  - nih-ods-dri
  - nasem-2023-eer
  - efsa-drv-finder
  - harvard-nutrition-source
tags:
  - curriculum
  - fundamentos
  - dri
  - metodologia
related:
  - fundamentos/valores-referencia-dri-oms-efsa
  - fundamentos/colesterol-dietetico
  - patologias/guia-ajuste-manual-en-calculadora
nutrientAnchors: []
updated: "2026-12-05"
---

# Guía Curricular Maestra de NutriWiki

La **Wiki de Nutrición (`NutriWiki`)** organiza el conocimiento nutricional en una ruta curricular progresiva de **7 dominios**, completamente separada de la documentación técnica del software y respaldada exclusivamente por instituciones sanitarias y científicas verificadas.

```mermaid
flowchart LR
  D1["1. Fundamentos VDR"] --> D2["2. Macronutrientes"]
  D2 --> D3["3. Micronutrientes"]
  D3 --> D4["4. Bioactivos y Límites"]
  D4 --> D5["5. Sistemas Anatómicos"]
  D5 --> D6["6. Ciclos de Vida"]
  D6 --> D7["7. Patologías y Clínica"]
```

## Cómo estudiar o consultar según tu nivel

| Nivel en NutriWiki | Perfil recomendado | Qué priorizar | Acceso rápido |
| --- | --- | --- | --- |
| Estudiante · Básico | Alumnado inicial y formación general | Conceptos de EAR/RDA/AI, energía Atwater y roles básicos | [Valores DRI, OMS y EFSA](valores-referencia-dri-oms-efsa.md) |
| Intermedio | Estudiantes avanzados de nutrición y salud | Pares aminoacídicos, biodisponibilidad, absorción y sistemas | [Aminoácidos y pares DRI](../macronutrientes/aminoacidos-esenciales-y-pares-dri.md) |
| Profesional | Nutricionistas en consulta preventiva | Ecuaciones EER 2023, banda dual sodio AI–CDRR y ciclos vitales | [Ecuaciones EER y PAL](ecuaciones-eer-nasem-2023-y-pal.md) |
| Clínico | Entorno hospitalario y patologías | Metas terapéuticas manuales e interacciones fármaco-nutriente | [Guía de ajuste manual](../patologias/guia-ajuste-manual-en-calculadora.md) |

## Recorrido por los 7 dominios del programa

1. **Fundamentos VDR y Metodología**: lecturas estadísticas de EAR, RDA, AI, UL y CDRR ([Valores DRI/OMS/EFSA](valores-referencia-dri-oms-efsa.md)), ecuaciones de gasto energético ([EER NASEM 2023](ecuaciones-eer-nasem-2023-y-pal.md)), evaluación dual del sodio ([Sodio AI–CDRR](evaluacion-dual-del-sodio-ai-cdrr.md)) y [Colesterol dietético](colesterol-dietetico.md).
2. **Bioenergética y Macronutrientes**: [Agua y sólidos totales](../macronutrientes/agua-e-hidratacion.md), [Bioenergética Atwater](../macronutrientes/bioenergetica-y-atwater.md), [Proteínas](../macronutrientes/proteinas-y-calidad-proteica.md), [Aminoácidos](../macronutrientes/aminoacidos-esenciales-y-pares-dri.md), [Carbohidratos y fibra](../macronutrientes/carbohidratos-y-fibra-dietetica.md) y [Lípidos esenciales](../macronutrientes/lipidos-y-acidos-grasos-esenciales.md).
3. **Micronutrientes y Tablas Oficiales**: 8 fichas troncales que cubren vitaminas liposolubles ([A y D](../micronutrientes/vitaminas-a-y-d.md), [E y K](../micronutrientes/vitaminas-e-y-k.md)), hidrosolubles ([Vitamina C y B1–B7](../micronutrientes/vitamina-c-y-complejo-b-energetico.md)), [Eje metilación](../micronutrientes/eje-metilacion-folato-b12-colina.md) y los 13 minerales esenciales.
4. **Condicionalmente Esenciales, No Esenciales y Bioactivos**: [Aminoácidos condicionalmente esenciales](../bioactivos/aminoacidos-y-compuestos-condicionalmente-esenciales.md), [Grasas saturadas y trans](../bioactivos/grasas-saturadas-y-trans.md), [Azúcares, alcohol y cafeína](../bioactivos/azucares-anadidos-alcohol-y-cafeina.md) y [Fitoquímicos vegetales](../bioactivos/fitoquimicos-y-bioactivos-vegetales.md).
5. **Sistemas Anatómicos y Metabolismo**: [Digestivo](../sistemas/sistema-digestivo-y-absorcion.md), [Hepático y lipoproteico](../sistemas/metabolismo-hepatico-y-transporte-lipoproteico.md), [Endocrino](../sistemas/sistema-endocrino-glucemia-y-tiroides.md), [Cardiovascular](../sistemas/sistema-cardiovascular-y-vascularizacion.md), [Renal](../sistemas/funcion-renal-y-equilibrio-hidroelectrolitico.md) e [Inmune, óseo y neuromuscular](../sistemas/sistema-inmune-oseo-y-neuromuscular.md).
6. **Ciclos de Vida (Población Sana)**: [Lactantes](../ciclos-vida/lactantes-0-a-12-meses.md), [Infancia](../ciclos-vida/infancia-1-a-8-anos.md), [Adolescencia](../ciclos-vida/preadolescencia-y-adolescencia-9-a-18-anos.md), [Adultez](../ciclos-vida/adultez-19-a-50-anos.md) y [Adulto mayor](../ciclos-vida/adulto-mayor-51-y-70-mas.md).
7. **Patologías y Ajustes Clínicos**: [Prediabetes](../patologias/prediabetes.md), [Diabetes Tipo 1](../patologias/diabetes-tipo-1.md), [Diabetes Tipo 2](../patologias/diabetes-tipo-2.md), [Hipotiroidismo](../patologias/hipotiroidismo.md), [Hipertiroidismo](../patologias/hipertiroidismo.md), [VIH/SIDA](../patologias/vih-sida.md), [HTA y Dislipidemias](../patologias/hipertension-y-dislipidemias.md), [Enfermedad Renal Crónica](../patologias/enfermedad-renal-cronica.md) e [Interacciones fármaco-nutriente](../patologias/interacciones-farmaco-nutriente.md).

## Separación entre población sana y clínica en la calculadora

La carga automática disponible en **Personalizar VDR%** corresponde exclusivamente a **población general sana** según grupo etario, sexo biológico y nivel de actividad física. Cuando el paciente presenta una condición aguda o crónica, la referencia automática sirve únicamente como punto de partida teórico y debe ajustarse de forma manual siguiendo los criterios del dominio **Patologías y Clínica**.
