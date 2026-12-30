---
id: patologias/enfermedad-renal-cronica
title: "Enfermedad Renal Crónica (ERC): Proteína, Fósforo, Potasio y Sodio"
domain: patologias
nodeType: Patología
description: "Guía KDIGO 2024 por estadios de ERC (no diálisis G3–G5 vs hemodiálisis/diálisis peritoneal): ajuste estricto de proteína, control de fosfatos inorgánicos, potasio sérico y sodio."
levels:
  - Intermedio
  - Profesional
  - Clínico
audience: "Nefrología, dietistas-nutricionistas renales y medicina hospitalaria"
order: 43
readingMinutes: 8
prerequisites:
  - sistemas/funcion-renal-y-equilibrio-hidroelectrolitico
  - micronutrientes/macrominerales-oseos-ca-p-mg
  - micronutrientes/electrolitos-na-k-cl
objectives:
  - "Diferenciar el aporte proteico de ERC G3–G5 sin diálisis (0.8 g/kg KDIGO; 0.6 g/kg solo con seguimiento especializado) del requerimiento elevado en diálisis (1.0–1.2 g/kg)."
  - "Distinguir la biodisponibilidad del fósforo orgánico vegetal (~30–40%) y animal (~40–60%) frente a los aditivos fosfato inorgánicos (~90–100%)."
  - "Personalizar manualmente Sodio, Potasio y Fósforo en Personalizar VDR% según analítica sérica sin provocar desnutrición energético-proteica."
clinicalSummary:
  poblacionSana: "Población sana: Proteína 0.8 g/kg, Fósforo 700 mg/d, Potasio 2600–3400 mg/d, Sodio ≤2300 mg/d."
  limiteSuperior: "ERC: Sodio <2000 mg/d KDIGO 2024; eliminar aditivos de fósforo; restringir K solo si hiperpotasemia confirmada."
  senalesAlerta: "Hiperpotasemia >5.5 mEq/L, sobrecarga hídrica/edema agudo, acidosis metabólica o desgaste proteico-energético (PEW)."
  ajusteCalculadora: "Ajusta Proteína según estadio (ver tabla KDIGO), baja Sodio a <2000 mg, personaliza Potasio y Fósforo según laboratorio y cubre Energía 25–35 kcal/kg."
sourceIds:
  - kdigo-ckd-2024
  - espen-clinical-nutrition
  - nasem-2019-na-k
tags:
  - enfermedad-renal-cronica
  - kdigo
  - fosforo
  - potasio
  - dialisis
related:
  - sistemas/funcion-renal-y-equilibrio-hidroelectrolitico
  - patologias/hipertension-y-dislipidemias
  - patologias/guia-ajuste-manual-en-calculadora
nutrientAnchors: []
updated: "2026-12-05"
---

# Enfermedad Renal Crónica (ERC): Proteína, Fósforo, Potasio y Sodio

La **Enfermedad Renal Crónica (ERC)** requiere los ajustes manuales más precisos de toda la calculadora, ya que las metas invierten por completo las recomendaciones estándar conforme cambia la tasa de filtrado glomerular o se inicia terapia renal sustitutiva (hemodiálisis o diálisis peritoneal).

## Metas por estadio según KDIGO 2024 y ESPEN

| Parámetro | ERC G3–G5 sin diálisis (estable) | Hemodiálisis / Diálisis peritoneal | Criterio en la calculadora |
| --- | --- | --- | --- |
| **Energía** | **25–35 kcal/kg/d** (prevenir catabolismo) | **30–35 kcal/kg/d** (descontar kcal de dextrosa en DP) | Mantener cobertura energética completa |
| **Proteínas** | **0.8 g/kg/d** KDIGO 2024 (evitar >1.3 g/kg); 0.6 g/kg solo bajo control metabólico estrecho | **1.0–1.2 g/kg/d** (compensar pérdidas de aminoácidos en dializado) | Editar `Proteínas` y aminoácidos proporcionales |
| **Sodio (Na)** | **<2000 mg/d** (5 g sal) | **<2000 mg/d** (controlar sed y ganancia interdialítica) | Fijar tope `Sodio (Na)` en `2000` o menos |
| **Fósforo (P)** | Mantener en rango normal evitando aditivos (`P` inorgánico 90–100% absorc.) | **800–1000 mg/d** combinados con quelantes si hiperfosfatemia | Usar ficha de alimentos para revisar `Fósforo (P)` total y suprimir ultraprocesados con fosfatos |
| **Potasio (K)** | **Individualizado**: no restringir profilácticamente si normopotasemia | Restringir (~2000–2500 mg/d) y aplicar remojo/doble cocción si K+ elevado | Ajustar meta de `Potasio (K)` solo según analítica |
| **Agua** | Libre salvo oliguria/edema | Según diuresis residual + 500–1000 ml | Vigilar columna `Agua` en Resumen total |

## Errores frecuentes a evitar en consulta

- **Sobre-restringir proteínas en adultos mayores frágiles**: KDIGO 2024 desaconseja dietas muy bajas en proteínas en pacientes con sarcopenia, fragilidad o desnutrición activa.
- **Suprimir frutas/verduras sin hiperpotasemia**: las verduras contienen fibra alcalinizante que combate la acidosis metabólica y reduce absorción colónica de potasio. La hiperpotasemia suele responder mejor al eliminar aditivos de potasio, estreñimiento y exceso cárnico.
- **Ignorar la fuente de fósforo**: 100 mg de fósforo procedente de refrescos de cola o embutidos (`H3PO4` / polifosfatos) eleva mucho más el fósforo sérico que 100 mg en legumbres unidas a fitato.

Ver también [Función Renal y Equilibrio Hidroelectrolítico](../sistemas/funcion-renal-y-equilibrio-hidroelectrolitico.md) y [Guía de Ajuste Manual en Calculadora](guia-ajuste-manual-en-calculadora.md).
