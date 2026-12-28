---
name: food-composition-research
description: Exhaustive, evidence-based food composition research and validation workflow for populating public/assets/data/foods.json across all 51 official DRI/WHO/EFSA project nutrients (50 food keys + auto-computed solidos_totales) per 100 g edible portion. Use when asked to research, complete, verify, or add nutritional profiles for foods (e.g., huevo entero crudo, manzana, papa) using the food skill or official databases.
metadata:
  author: calculadora-nutricional
  version: "3.1"
  domain: nutrition-food-composition
---

# Food Composition Research Skill (100 g Edible Portion)

Use this skill whenever populating, completing, or auditing food entries in `public/assets/data/foods.json` against the **51 official DRI/WHO/EFSA nutrients** (`50` editable food keys + auto-computed `solidos_totales`) defined in `src/app/data/nutrients.json`—comprising the **46 essential & energy/hydration nutrients** (`Peso Total`, `Macronutrientes` including the 9 essential amino acid targets with `metionina_cisteina` & `fenilalanina_tirosina` pairs plus `epa_dha`, and `Micronutrientes`) and the **5 `Nutrientes no esenciales` with official ceilings** (`grasas_saturadas`, `grasas_trans`, `azucares_anadidos`, `alcohol`, `cafeina`)—and the category tree in `CATEGORIAS` / `CATEGORIAS_ESTRUCTURA` (`src/app/data/nutrients.data.ts`).

## Core Rules (Non-Negotiable)

1. **Zero Fabrication Policy:** Never guess, interpolate casually, or invent numbers.
   - **True `0`:** Write `0` ONLY when biochemical absence is established (`fibra_total: 0` in meat, eggs, or oils; `vitamina_b12: 0` in unfortified plant foods; `alcohol: 0` in unfermented whole foods; `cafeina: 0` in non-caffeine whole foods like eggs, meats, plain cereals, fruits, and legumes other than cacao/tea/coffee/mate/guarana) OR validated across official datasets.
   - **Suspicious `0` Tie-Breaker (Foundation vs. SR Legacy):** USDA Foundation Foods sometimes reports `0` when an individual lab assay fell below LOQ or was incomplete (e.g. `cobre`/`manganeso`/`niacina` in egg `748967`, or `vitamina_b7` in raw white rice `2512381`). NEVER accept `0` from Foundation Foods blindly if SR Legacy or Tier 2 reports a positive measurement—cross-check before writing `0`.
   - **Unmeasured / Missing (`Sin dato` Contract):** If no reliable analytical source measures a nutrient directly for that exact whole food (e.g., `molibdeno`, `cloruro`, or `yodo` untracked, or `azucares_anadidos` absent in unverified multi-ingredient items), **omit the key** from `composicion`. The UI and shared report rely on omitted keys (`calcularCoberturaNutrientes`) to display `Sin dato` / `sin datos medidos` instead of misleading red `0.0%` deficits.
2. **Exact Food State, Salt & Edible Portion (`100 g`):** Match raw vs. cooked state strictly (`huevo entero crudo` ≠ `huevo cocido`; `arroz blanco cocido` ≠ `arroz crudo`). Boiling/soaking alters water-soluble compounds (`potasio`, `cloruro`, `vitamina_c`). For cooked/boiled/roasted staples (`pollo_cocido`, `arroz_blanco_cocido`, `papa_hervida`), anchor to **"sin sal agregada / sin grasa agregada"** across BOTH Tier 1 and Tier 2 so `sodio`, `cloruro`, and lipid fractions are never distorted.
3. **No Blind Multi-Database Averaging:** Do **not** average numbers across USDA, Frida, CoFID, and NEVO. Different tables use different moisture baselines, nitrogen conversion factors, carbohydrate definitions (total vs. available), and vitamin metrics (`RAE` vs. `RE`). Always anchor to **one primary Tier 1 profile** (`USDA`), use Tier 2/3 strictly to fill unmeasured gaps after verifying moisture/protein alignment (`±5%`), and use other databases as **cross-checks to catch errors** (portion scaling, LOQ zeros).
4. **Macro, Sub-Fraction & Non-Essential Consistency (No Double-Counting):**
   - `carbohidratos` MUST represent **total carbohydrates (by difference = available carbohydrates + dietary fiber)**, so `carbohidratos >= fibra_total` ALWAYS holds.
   - If filling gaps from EU/UK/LatAm tables that report **available carbohydrates**, compute `carbohidratos = carbohidratos_disponibles + fibra_total`, or retain Tier 1 USDA `carbohidratos`.
   - **Amino acid & EPA+DHA pairs:** `metionina_cisteina = metionina + cisteina`; `fenilalanina_tirosina = fenilalanina + tirosina`; `epa_dha = epa + dha`. Store ONLY the combined keys in `foods.json`.
   - **Lipid fractions:** `grasas_saturadas + omega_3_ala + omega_6_la + epa_dha/1000 <= grasas_totales` and `grasas_trans <= grasas_totales`.
   - **Sugar partition:** `azucares_anadidos <= carbohidratos` and `fibra_total + azucares_anadidos <= carbohidratos`.
   - **Alcohol energy:** `alcohol` (`g`) contributes **`7 kcal/g`** to `energia`.
5. **Standardized Nutrient Conventions:**
   - `vitamina_b3`: **preformed niacin (`mg`)** as reported by standard food tables (tryptophan is tracked separately).
   - `vitamina_k`: **phylloquinone (`K1`, `µg`)** baseline unless a validated dataset specifically documents `K1 + K2` in `references/foods-provenance.md`.
   - `solidos_totales`: NEVER include in `foods.json` (computed automatically as `peso - agua`).
6. **Single Source of Truth for IDs, Units & Categories:** Check `references/nutrient-ids-and-units.md`, `src/app/data/nutrients.json`, and `CATEGORIAS` / `CATEGORIAS_ESTRUCTURA` in `src/app/data/nutrients.data.ts`. Assign both a valid `categoria` and a matching `subcategoria`.

## Execution Workflow

### Step 1: Fetch Primary Profile Directly via USDA API (No Web-Summary Guessing)
Use the skill's direct USDA FoodData Central script (which dynamically converts units against `nutrients.json`, computes the `metionina_cisteina`, `fenilalanina_tirosina`, and `epa_dha` pairs automatically, fails over from `api.nal.usda.gov/fdc/v1` to `fdc.nal.usda.gov/portal-data/external` on HTTP `429` rate limits, prints a pre-flight biochemical audit, and flags suspicious zeros):
```bash
node .agents/skills/food-composition-research/scripts/fetch-usda-fdc.mjs search "<food name in English>"
node .agents/skills/food-composition-research/scripts/fetch-usda-fdc.mjs fetch <primaryFdcId> [fallbackSrFdcId]
```
Review any `SUSPICIOUS ZEROS` reported between Foundation Foods and SR Legacy, and record the exact FDC IDs.

### Step 2: Fill Remaining Gaps via Tier 2 Sources (Including FDA TDSi)
Read `references/official-sources-protocol.md` and target ONLY the missing keys printed by `fetch-usda-fdc.mjs`:
- **Tier 2 (Official National / Specialized Tables):** USDA-FDA-ODS Iodine Database (`yodo`), **FDA Total Diet Study Interface (TDS / TDSi, `EAM 4.7` ICP-MS)** for `molibdeno`/`yodo`/`selenio`/`manganeso`/`cobre` (converting `mg/kg × 100 → µg/100 g` or `µg/kg ÷ 10 → µg/100 g` and respecting `< LOQ` non-detect rules), UK CoFID / Danish Frida / Dutch NEVO (`cloruro`, `vitamina_b7`, `yodo`), and FDA/USDA Added Sugars rules (`azucares_anadidos`: `0` for unprocessed single-ingredient whole foods when confirmed; otherwise omit if unverified), verifying moisture/protein match (`±5%`) and unsalted/unfat preparation match.

### Step 3: Cross-Check Mass, Energy, Plausibility & Scale Sanity
Before editing `public/assets/data/foods.json`, check:
- **Conservation of mass (including minerals):** `agua + proteinas + carbohidratos + grasas_totales + alcohol + minerales(g)` must close within `90–103 g` (hard error `> 106 g`; warn `< 90 g` on complete `>= 20`-key profiles).
- **Carbohydrate partition:** `fibra_total <= carbohidratos`, `azucares_anadidos <= carbohidratos`, `fibra_total + azucares_anadidos <= carbohidratos`.
- **Lipid fractions:** `grasas_saturadas <= grasas_totales`, `grasas_trans <= grasas_totales`, `omega_3_ala + omega_6_la + epa_dha/1000 <= grasas_totales`, `grasas_saturadas + omega_3_ala + omega_6_la + epa_dha/1000 <= grasas_totales`.
- **Fiber- and alcohol-adjusted Atwater:** `proteinas*4 + (carbohidratos - fibra)*4 + fibra*2 + grasas*9 + alcohol*7` matches `energia` within `±10%` (hard error `> ±25%` when `fibra_total` is present).
- **9 essential AA target sum:** Since non-essential amino acids are omitted (~45–58% of protein), the 9 stored essential/pair AA targets sum well below `proteinas` (warn `> 90%`, hard error `> 105%`, error `< 10%` on full panels).
- **Biological plausibility & 1000x slippage:** Unprocessed `Carnes`/`Huevos`/`Pescados y mariscos` cannot have `fibra_total > 0.5`; unfortified plant categories warn if `vitamina_b12 > 0`; trace vitamins/minerals warn above realistic whole-food ceilings.

### Step 4: Update `foods.json`, Provenance Log & Run Automated Checks
1. Update or insert the entry in `public/assets/data/foods.json` keeping `composicion` ordered consistently with `nutrients.json` and assigning valid `categoria` + `subcategoria` from `CATEGORIAS_ESTRUCTURA`.
2. Record full provenance (`fdcId`, Tier 2 citations, omitted keys & reasons, clinical bioavailability notes) in `references/foods-provenance.md`.
3. Run the automated validator and unit tests:
   ```bash
   node .agents/skills/food-composition-research/scripts/validate-food-entry.mjs <food_id>
   npm test -- --watch=false
   ```

### Step 5: Author & Verify the FoodWiki Monograph (`food-wiki-research`)
Every food added to `public/assets/data/foods.json` **must** also have an evidence-based monograph in `documentation/foodwiki/alimentos/<food_id>.md` (kept strictly separate from numeric composition data). Read `/.agents/skills/food-wiki-research/SKILL.md`, create or update the food monograph using only official HTTPS sources in `documentation/foodwiki/sources-registry.json`, and run:
```bash
node scripts/build-and-verify-foodwiki.mjs
node scripts/build-and-verify-foodwiki.mjs --check
```
This regenerates `public/assets/data/foodwiki-graph.json` and `public/assets/data/foodwiki-summaries.json` so the `"Nutrientes y Alimentos"` meal table and **Wiki de Alimentos** stay 100% synchronized.
