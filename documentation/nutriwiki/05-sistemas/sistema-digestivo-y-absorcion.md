---
id: sistemas/sistema-digestivo-y-absorcion
title: "Sistema Digestivo, Absorción y Microbiota"
domain: sistemas
nodeType: Sistema
description: "Fisiología digestiva de boca a colon: pH gástrico, sales biliares, transportadores de micronutrientes, barrera mucosa y fermentación microbiana."
levels:
  - Estudiante
  - Básico
  - Intermedio
  - Profesional
audience: "Estudiantes de fisiología y nutrición digestiva"
order: 24
readingMinutes: 6
prerequisites:
  - macronutrientes/carbohidratos-y-fibra-dietetica
objectives:
  - "Ubicar los segmentos digestivos donde se absorben macronutrientes, hierro, calcio, folato y B12."
  - "Explicar el impacto de la aclorhidria o IBP sobre calcio, hierro y vitamina B12."
  - "Relacionar la fermentación de fibra con la producción colónica de butirato."
clinicalSummary:
  poblacionSana: "Digestibilidad proteica ~90–95% en dieta mixta; absorción de micronutrientes modulada por estado de reserva y matriz."
  limiteSuperior: "Exceso agudo de fructosa libre, polioles o suplementos osmóticos (Mg, Vit C >2 g) provoca diarrea fermentativa u osmótica."
  senalesAlerta: "Celiaquía activa, resección ileal (>100 cm) o gastritis atrófica alteran críticamente B12, folato, hierro y vitaminas liposolubles."
  ajusteCalculadora: "En malabsorción o cirugía bariátrica, las metas DRI estándar pueden ser insuficientes y exigen seguimiento clínico."
sourceIds:
  - harvard-nutrition-source
  - nih-ods-professionals
  - espen-clinical-nutrition
tags:
  - digestion
  - absorcion
  - microbiota
  - butirato
related:
  - macronutrientes/carbohidratos-y-fibra-dietetica
  - micronutrientes/eje-metilacion-folato-b12-colina
  - micronutrientes/oligoelementos-hematopoyeticos-fe-zn-cu
nutrientAnchors: []
updated: "2026-12-05"
---

# Sistema Digestivo, Absorción y Microbiota

```mermaid
flowchart LR
  Estomago["Estómago (HCl · Pepsina · FI)"] --> Duodeno["Duodeno (Fe · Ca · Folato · Bilis)"]
  Duodeno --> Yeyuno["Yeyuno (AA · Glucosa · Lípidos · Hidrosolubles)"]
  Yeyuno --> Ileon["Íleon Terminal (B12 + FI · Sales biliares)"]
  Ileon --> Colon["Colon (Agua · Na/Cl · Fibra -> AGCC)"]
```

| Segmento digestivo | Proceso bioquímico clave | Nutrientes críticos dependientes |
| --- | --- | --- |
| **Estómago** | Secreción de $\text{HCl}$ (`pH ~1.5–2`) y **factor intrínseco (FI)** | Liberación de [Vitamina B12](../micronutrientes/eje-metilacion-folato-b12-colina.md), ionización de calcio carbonato y reducción de hierro férrico |
| **Duodeno y yeyuno proximal** | Neutralización con $\text{HCO}_3^-$, micelización biliar y lipasa pancreática | [Hierro](../micronutrientes/oligoelementos-hematopoyeticos-fe-zn-cu.md), [Calcio](../micronutrientes/macrominerales-oseos-ca-p-mg.md), Folato y vitaminas liposolubles ([A, D](../micronutrientes/vitaminas-a-y-d.md), [E, K](../micronutrientes/vitaminas-e-y-k.md)) |
| **Íleon terminal** | Endocitosis vía receptor cubilina y circulación enterohepática biliar | Complejo **B12–FI** y reabsorción de 95% de sales biliares |
| **Colon** | Recuperación hidroelectrolítica y fermentación anaerobia de fibra | Agua, sodio/cloruro, vitamina K2 bacteriana y **ácidos grasos de cadena corta** (butirato para colonocitos) |

El uso crónico de inhibidores de la bomba de protones (IBP) o la resección del íleon terminal cambian radicalmente la biodisponibilidad real respecto a la ingesta estimada en tablas ([Interacciones fármaco-nutriente](../patologias/interacciones-farmaco-nutriente.md)).
