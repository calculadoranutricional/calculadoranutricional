# Template de Monografía FoodWiki (`documentation/foodwiki/alimentos/<food_id>.md`)

Reemplazar los campos entre `<...>` con datos verificados en fuentes oficiales del registro `documentation/foodwiki/sources-registry.json`.

```markdown
---
id: <exact_id_from_foods_json>
title: "<Nombre legible igual o coherente con foods.json>"
domain: <slug_de_categoria_en_foods_json>
subcategory: "<Subcategoría exacta de foods.json>"
scientificName: "<Género especie (estado si aplica)>"
state: "<Crudo | Cocido | Deshidratado | Líquido | ...>"
description: "<Resumen de 1 frase para la tarjeta y encabezado de la Wiki.>"
shortSummary: "<1 línea concisa para la fila expandida en la tabla de comida.>"
benefitHighlight: "<Principal beneficio respaldado por evidencia oficial.>"
cautionHighlight: "<Principal advertencia, alérgeno o precaución clave.>"
cautionLevel: <info | precaucion | alerta>
allergens: []
tags:
  - "<tag-1>"
  - "<tag-2>"
updated: "YYYY-MM-DD"
related:
  - <id_alimento_relacionado>
nutrientLinks:
  - <clave_valida_en_NUTRIENTE_A_FICHA>
sourceIds:
  - usda-fdc
  - <otro_id_en_sources_registry>
quickCard:
  origen: "<Origen botánico/animal/proceso tecnológico breve.>"
  beneficios: "<Beneficios clave con respaldo oficial.>"
  precauciones: "<Riesgos, alérgenos, límites UL o contaminantes.>"
  preparacion: "<Manejo seguro, temperatura, hidratación o conservación.>"
---

## Resumen y origen

<Descripción original en español del alimento, su origen y estado registrado.>

## Propiedades y beneficios respaldados por evidencia

<Explicación equilibrada distinguiendo evidencia sólida (DRI/OMS/EFSA/FDA) de usos tradicionales o preliminares.>

## Compuestos activos y nutrientes destacados

- **<Compuesto/Nutriente 1>:** <Función o relevancia.>
- **<Compuesto/Nutriente 2>:** <Función o relevancia.>

## Preparación, consumo y biodisponibilidad

<Almacenamiento, higiene, cocción segura, remojo/molienda o sinergias (ej. vitamina C + hierro, grasa + carotenoides).>

## Advertencias, precauciones y contraindicaciones

- **<Riesgo principal>:** <Detalle fundamentado en fuente oficial.>

## Interacciones y poblaciones sensibles

- **<Interacción / grupo de riesgo>:** <Embarazo, lactantes, celiaquía, tiroides, renal, anticoagulantes, levotiroxina, etc.>
```
