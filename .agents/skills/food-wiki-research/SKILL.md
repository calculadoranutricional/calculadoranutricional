---
name: food-wiki-research
description: Copyright-safe, evidence-based workflow for researching and authoring FoodWiki monographs (documentation/foodwiki/alimentos/<food_id>.md) covering origins, evidence-backed benefits, active compounds, preparation/bioavailability, warnings, allergens, drug interactions, and official government/scientific HTTPS sources. Automatically paired with food-composition-research whenever adding or auditing foods in public/assets/data/foods.json.
metadata:
  author: calculadora-nutricional
  version: "1.0"
  domain: nutrition-food-wiki
---

# Food Wiki Research Skill (`documentation/foodwiki/`)

Use this skill whenever adding a new food to `public/assets/data/foods.json`, auditing an existing food monograph under `documentation/foodwiki/alimentos/`, or expanding the **Wiki de Alimentos** with new official health/safety findings.

## Core Rules (Non-Negotiable)

1. **Zero Plagiarism / Original Spanish Synthesis:** Commercial reference sites (e.g., encyclopedic herb blogs) may only inform *section structure* (overview, benefits, active compounds, preparation, warnings, interactions). **Never** copy sentences, claims, or commercial URLs. Write 100% original, concise Spanish prose synthesized from verified official agencies.
2. **Official HTTPS Allowlist Only:** Every `sourceIds` entry and inline external Markdown link MUST use `https:` on an institution listed in `documentation/foodwiki/sources-registry.json` (`allowedDomains`): OMS/WHO, FAO, USDA/FSIS, FDA, EPA, CDC, NIH ODS, NCCIH, MedlinePlus (NLM), EFSA, EMA (HMPC), AESAN, NHS/GOV.UK, Harvard Nutrition Source, LPI OSU, AHA, ADA, ATA, or WCRF/AICR.
3. **Strict Evidence Grading (No Miracle Claims):**
   - Separate established nutritional effects (e.g., beta-glucans and LDL, folate/iron, EPA+DHA) from preliminary or traditional botanical uses (e.g., chamomile, hibiscus, fucoxanthin).
   - Never claim a food *cures*, *replaces medication*, or treats disease without clinical oversight.
4. **Safety First (Allergens, Pathogens, Contaminants & Interactions):**
   - Classify `cautionLevel` accurately:
     - `alerta`: High acute/chronic safety risk (raw egg *Salmonella*, non-pasteurized fresh cheese *Listeria*, infant formula *Cronobacter*, *king mackerel*/raw fish hazards, lupin/peanut cross-allergy, dry chia choking, seaweed iodine UL toxicity, *Hibiscus* pregnancy/BP drug caution, salt/sugar WHO excess limits).
     - `precaucion`: Important allergen, contaminant, or drug/cooking nuance (cooked egg, dairy lactose/APLV, wheat/gluten, rice inorganic arsenic, poultry cooking temp, soy/levothyroxine, flaxseed cyanogenic/oxidation, chamomile Asteraceae/warfarin, parsley vitamin K/warfarin).
     - `info`: Low-risk whole foods with only standard culinary hygiene/moderation notes.
   - Always list applicable major allergens (FDA 9 + EU lupin where applicable) in `allergens` (`[]` when none).
5. **Biochemical Separation:** Never add descriptive prose, health claims, or medicinal notes into `public/assets/data/foods.json`. Keep composition data strictly numeric and monographs strictly under `documentation/foodwiki/alimentos/<food_id>.md`.
6. **100% Coverage & NutriWiki Cross-Linking:** Every `id` in `public/assets/data/foods.json` must have a matching `documentation/foodwiki/alimentos/<id>.md` whose `domain` matches the slugified `categoria`, and whose `nutrientLinks` resolve in `NUTRIENTE_A_FICHA` (`src/app/utils/nutriwiki.utils.ts`).

## Execution Workflow

### Step 1: Verify Official Health & Safety Sources
Search official domains listed in `references/official-health-sources.md` for:
- Food-safety hazards (pathogens, safe internal temperatures, choking, toxicants such as solanine/alkaloids/cyanogenic glycosides/inorganic arsenic/methylmercury/excess iodine).
- Allergens & cross-reactivity (milk, egg, fish, crustacean shellfish, tree nuts, peanuts, wheat/gluten, soy, sesame, lupin).
- Botanical/herbal evidence & drug interactions (MedlinePlus, NIH NCCIH, EMA HMPC, NIH ODS).
- Add any new verified official source entry to `documentation/foodwiki/sources-registry.json` (HTTPS only, exact domain in `allowedDomains`).

### Step 2: Author `documentation/foodwiki/alimentos/<food_id>.md`
Copy the exact schema from `references/monograph-template.md`:
- Complete YAML frontmatter (`id`, `title`, `domain`, `subcategory`, `scientificName`, `state`, `description`, `shortSummary`, `benefitHighlight`, `cautionHighlight`, `cautionLevel`, `allergens`, `tags`, `updated`, `related`, `nutrientLinks`, `sourceIds`, `quickCard`).
- Include all 6 required `## ` sections in exact spelling:
  1. `## Resumen y origen`
  2. `## Propiedades y beneficios respaldados por evidencia`
  3. `## Compuestos activos y nutrientes destacados`
  4. `## Preparación, consumo y biodisponibilidad`
  5. `## Advertencias, precauciones y contraindicaciones`
  6. `## Interacciones y poblaciones sensibles`

### Step 3: Compile & Verify
Run the validator/compiler and pure-logic test suite:
```bash
node scripts/build-and-verify-foodwiki.mjs
node scripts/build-and-verify-foodwiki.mjs --check
npx --yes tsx --test tests/foodwiki.test.ts
```
This regenerates both `public/assets/data/foodwiki-graph.json` (for the Wiki de Alimentos modal) and `public/assets/data/foodwiki-summaries.json` (for instant inline previews inside the `"Nutrientes y Alimentos"` meal table).
