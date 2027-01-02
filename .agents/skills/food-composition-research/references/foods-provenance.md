# Foods Composition Provenance Log (`public/assets/data/foods.json`)

Every food entry researched and completed via `food-composition-research` MUST be logged here with exact database IDs, primary/secondary sources, omitted keys, and clinical/analytical notes.

---

## `huevo_entero_crudo` — Huevo entero crudo (`Huevos` / `Huevo entero`, 100 g edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `67 / 69` food keys (`58` non-zero + `9` verified zeros + `2` omitted; `solidos_totales` computed as `23.85 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 171287` / NDB `01123` (*"Egg, whole, raw, fresh"*):
  - Proximates (`agua`, `energia`, `proteinas`, `carbohidratos`, `grasas_totales`, `fibra_total: 0`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx`).
  - Fatty acid isomers (`851` ALA, `675` LA, `620` ARA, `629` EPA `0`, `621` DHA).
  - Non-essential lipids, sugars & stimulants (`606` `grasas_saturadas`, `605` `grasas_trans`, `601` `colesterol: 372 mg`, `645` `grasas_monoinsaturadas`, `646` `grasas_poliinsaturadas`, `269` `azucares_totales`, `azucares_anadidos: 0` single-ingredient commodity per FNDDS/FDA, `212` `fructosa: 0`, `221` `alcohol: 0`, `262` `cafeina: 0`).
  - Vitamins (`vitamina_a` RAE, `vitamina_d`, `vitamina_e`, `vitamina_k` K1, `vitamina_c: 0`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b5`, `vitamina_b6`, `vitamina_b9` DFE, `vitamina_b12`), `colina`, and minerals (`calcio`, `fosforo`, `magnesio`, `sodio`, `potasio`, `hierro`, `zinc`, `cobre`, `manganeso`, `selenio`).
  - *Foundation Foods cross-check (`FDC 748967`):* Confirmed `cobre`, `manganeso`, and `vitamina_b3` reported as `0` in `748967` were analytical LOQ/incomplete-batch zeros rather than true absence; SR Legacy `171287` values retained.
- **Tier 2 (Gap Filling):**
  - `yodo` (`49.2 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods (`DB_ID 353`, NDB `01123`; consistent with `FDC 748967` = `49.1 µg`).
  - `cloruro` (`180 mg`) & `vitamina_b7` (`19.5 µg`): UK CoFID / McCance & Widdowson (`12-937`, *"Eggs, chicken, whole, raw"* — UK DH *Nutrient Analysis of Eggs*).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`553 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (`4.4%` of total egg protein derived from gene sequencing data: `0.044 × 12.56 g = 553 mg`).
  - `taurina` (`1.26 mg`): Saito et al. (1997), HPLC with on-column fluorescence derivatization in whole chicken egg (`1.26 ± 0.15 mg/100 g`).
  - `mioinositol` (`9 mg`): Clements & Darnell (1980), *AJCN* Table 1, raw whole eggs (`0.09 mg/g`).
  - `purinas` (`0 mg`): Kaneko et al. (2014), *Biol. Pharm. Bull.* `37(5):709–721`, Table 1 HPLC purine bases in chicken egg (`0.0 mg/100 g`; adenine/guanine/hypoxanthine/xanthine ND).
  - `oxalatos` (`0 mg`): Harvard T.H. Chan / Holmes & Massey clinical oxalate compendiums confirming `0 mg/100 g` oxalic acid in animal eggs.
- **Omitted Keys (2):**
  - `molibdeno`: Not quantified in USDA (`171287`/`748967`), FDA TDS, CoFID, NEVO, or Frida for raw whole chicken egg.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry*) assayed yolk (`0.8 mg/100 g`) and white (`0.3 mg/100 g`) separately without a direct whole-egg homogenate measurement; omitted per no-interpolation rule.
- **Bioavailability / Clinical Notes:**
  - Raw egg white contains active **avidin**, which binds biotin (`19.5 µg`) and reduces intestinal absorption unless cooked.
  - USDA `171287` reports phylloquinone (`K1: 0.3 µg`); egg yolk also contains unquantified menaquinone-4 (`K2`), omitted under the `K1` baseline rule until paired with a validated `K1+K2` assay.

---

## `huevo_entero_cocido` — Huevo entero cocido (`Huevos` / `Huevo entero`, 100 g edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `65 / 69` food keys (`57` non-zero + `8` verified zeros + `4` omitted; `solidos_totales` computed as `25.38 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 173424` / NDB `01129` (*"Egg, whole, cooked, hard-boiled"*, unsalted):
  - Proximates (`agua: 74.62 g`, `energia: 155 kcal`, `proteinas: 12.58 g`, `carbohidratos: 1.12 g`, `grasas_totales: 10.61 g`, `fibra_total: 0 g`).
  - Essential & conditionally essential amino acids (`histidina`–`tirosina` from USDA `01129`, excluding `515` Glutamic acid `Glx`).
  - Fatty acid isomers (`omega_3_ala: 0.035 g`, `omega_6_la: 1.188 g`, `ara: 149 mg`, `epa: 5 mg`, `dha: 38 mg`).
  - Non-essential lipids, sugars & stimulants (`grasas_saturadas: 3.267 g`, `grasas_trans: 0 g`, `colesterol: 373 mg`, `grasas_monoinsaturadas: 4.077 g`, `grasas_poliinsaturadas: 1.414 g`, `azucares_totales: 1.12 g`, `azucares_anadidos: 0 g` single-ingredient whole commodity per FNDDS/FDA, `fructosa: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
  - Vitamins (`vitamina_a: 149 µg` RAE, `vitamina_d: 2.2 µg`, `vitamina_e: 1.03 mg`, `vitamina_k: 0.3 µg` K1, `vitamina_c: 0 mg`, `vitamina_b1: 0.066 mg`, `vitamina_b2: 0.513 mg`, `vitamina_b3: 0.064 mg` preformed, `vitamina_b5: 1.398 mg`, `vitamina_b6: 0.121 mg`, `vitamina_b9: 44 µg` DFE, `vitamina_b12: 1.11 µg`), `colina` (`293.8 mg`), and minerals (`calcio: 50 mg`, `fosforo: 172 mg`, `magnesio: 10 mg`, `sodio: 124 mg`, `potasio: 126 mg`, `hierro: 1.19 mg`, `zinc: 1.05 mg`, `cobre: 0.013 mg`, `manganeso: 0.026 mg`, `selenio: 30.8 µg`).
- **Tier 2 (Gap Filling):**
  - `yodo` (`51.4 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 336`, NDB `01129`, *"Eggs, hard-boiled"*).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `vitamina_b7` (`21.4 µg`): Staggs et al. (2004), *Journal of Food Composition and Analysis* `17(6):767–776`, Table 1 HPLC/avidin-binding assay on cooked whole egg (`214 ng/g` = `21.4 µg/100 g`).
  - `glutamina` (`554 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (`4.4%` of egg protein derived from gene sequencing data: `0.044 × 12.58 g = 553.52 → 554 mg`).
  - `mioinositol` (`18 mg`): Clements & Darnell (1980), *AJCN* Appendix Table 1, *"Egg, cooked"* (`0.18 mg/g` = `18.0 mg/100 g`).
  - `purinas` (`0 mg`): Kaneko et al. (2014), *Biol. Pharm. Bull.* `37(5):709–721`, Table 1 HPLC purine bases in chicken egg (`0.0 mg/100 g`).
  - `oxalatos` (`0 mg`): Harvard T.H. Chan / Holmes & Massey clinical oxalate compendiums (`0 mg/100 g` in animal eggs).
- **Omitted Keys (4):**
  - `cloruro`: UK CoFID `12-940` (*"Eggs, chicken, whole, boiled"*, `179 mg`) reports `Protein = 14.1 g` vs USDA `173424` `12.58 g` (`+12.1%`, failing the `±5%` protein alignment threshold), and NEVO `84` (`Protein = 12.3 g`) does not expose a direct quantitative chloride value; omitted per Zero Fabrication Policy.
  - `taurina`: Saito et al. (1997) measured raw whole chicken egg (`1.26 mg/100 g`) and Pasantes-Morales et al. (1989) measured uncooked eggs, with no direct HPLC assay published specifically on hard-boiled whole egg; omitted per cooking-state specificity rule.
  - `molibdeno`: Untracked quantitatively per 100 g in USDA `173424`, UK CoFID `12-940`, Danish Frida, and accessible FDA TDS summaries.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry*) assayed raw yolk and white separately without a direct cooked whole-egg homogenate measurement.
- **Bioavailability & Cross-Check Notes:**
  - Cooking denatures raw egg-white **avidin**, making the `21.4 µg` of biotin bioavailable upon digestion.
  - Mass balance: `74.62 + 12.58 + 1.12 + 10.61 = 98.93 g` (+ ~1.08 g ash = `100.01 g`); `carbohidratos (1.12) >= fibra_total (0)`; `SFA (3.267) + MUFA (4.077) + PUFA (1.414) = 8.758 g <= grasas_totales (10.61 g)`; `ALA + LA + LCPUFA = 1.415 g` vs `PUFA 1.414 g`; Atwater = `150.3 kcal` (within `3.0%` of `155 kcal`).

---

## `arroz_blanco_cocido` — Arroz blanco cocido (`Cereales`, 100 g edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `61 / 69` food keys (`48` non-zero + `13` verified zeros + `8` omitted; `solidos_totales` computed as `31.56 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 169757` / NDB `20445` (*"Rice, white, long-grain, regular, unenriched, cooked without salt"*):
  - Proximates (`agua`, `energia`, `proteinas`, `carbohidratos` total by difference, `grasas_totales`, `fibra_total`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx`).
  - Fatty acids (`619` `omega_3_ala` with GLA absent, `618` `omega_6_la`, `ara: 0`, `epa: 0`, `dha: 0`).
  - Non-essential lipids, sugars & stimulants (`606` `grasas_saturadas: 0.077`, `601` `colesterol: 0`, `645` `grasas_monoinsaturadas: 0.088`, `646` `grasas_poliinsaturadas: 0.076`, `269` `azucares_totales: 0.05`, `221` `alcohol: 0`, `262` `cafeina: 0`).
  - Unenriched/unsalted vitamins (`vitamina_a: 0`, `vitamina_d: 0`, `vitamina_e`, `vitamina_k: 0`, `vitamina_c: 0`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b5`, `vitamina_b6`, `vitamina_b9` DFE, `vitamina_b12: 0`), `colina`, and minerals (`calcio`, `fosforo`, `magnesio`, `sodio`, `potasio`, `hierro`, `zinc`, `cobre`, `manganeso`, `selenio`).
  - *Enrichment note:* Unenriched USDA `169757` was chosen over enriched `168878` to reflect natural polished white rice without US synthetic fortification (`vitamina_b1`, `vitamina_b3`, `vitamina_b9` folic acid, `hierro`) and explicitly cooked without salt (`sodio: 1 mg`).
- **Tier 2 (Gap Filling):**
  - `yodo` (`0.2 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 40`, NDB `20051`, *"Rice, white, enriched, cooked"*, `n = 34`, FDA TDS 2016–2020; consistent with UK CoFID `11-862` `Tr`).
  - `cloruro` (`84 mg`) & `vitamina_b7` (`0.4 µg`): UK CoFID 2021 / McCance & Widdowson (`11-862`, *"Rice, white, long grain, boiled in unsalted water"*, 10 samples, LGC *Nutrient survey of flours and grains, 2005*; `Water = 68.2 g` and `Protein = 2.8 g` align within `±5%` with USDA `169757`). Note that cooking water contributes to `cloruro` (`84 mg` boiled vs `46 mg` raw `11-861`).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`299 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (PMC3249386 — `11.1%` of total white rice protein derived from gene sequencing data: `0.111 × 2.69 g = 299 mg`; Table 2 raw at `2.7 g` protein = `301 mg`).
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` (*"The taurine content of common foodstuffs"*), confirmed undetectable (`0`) across all 48 tested plant foods including cereal grains/rice.
- **Omitted Keys (8):**
  - `molibdeno`: Untracked in USDA `169757`, UK CoFID `11-862`, and Danish Frida. While NIH ODS cites `13 µg` per ½-cup serving from FDA TDS, a direct per-100 g unenriched TDS mean was not accessible for verification; omitted per Zero Fabrication Policy.
  - `l_carnitina`: No direct analytical assay on cooked white rice homogenate; Demarquoy et al. (2004, *Food Chemistry*) and Seline & Johein (2007, *Food Chemistry*) report raw rice at undetectable/trace (`0–0.1 mg/kg`) levels.
  - `mioinositol`: Clements & Darnell (1980, *AJCN*) reported `15–17 mg/100 g` for cooked white rice using `6 N HCl` acid hydrolysis, which cleaves phytate-bound `IP6` (`~100–300 mg/100 g` dry polished rice) into myo-inositol; omitted per strict free/bioavailable myo-inositol rule.
  - `grasas_trans`, `azucares_anadidos`, `fructosa`: Not reported in USDA SR Legacy `169757`; omitted per Zero Fabrication Policy.
  - `purinas`, `oxalatos`: Pending Tier 3 peer-reviewed HPLC/IC analytical verification for cooked white rice.
- **Bioavailability / Analytical Notes:**
  - Unfortified polished white rice has minimal phytic acid (`0.1–0.3%` dry weight) compared with brown rice, and naturally contains `0 µg` vitamin B12, `0 mg` vitamin C, `0 µg` vitamin D, and `0 mg` long-chain PUFAs (`ara`, `epa`, `dha`).

---

## `arroz_blanco_crudo` — Arroz blanco crudo (`Cereales`, 100 g edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `61 / 69` food keys (`50` non-zero + `11` verified zeros + `8` omitted; `solidos_totales` computed as `88.81 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central Foundation Foods `FDC 2512381` (*"Rice, white, long grain, unenriched, raw"*, published 2023-04-20, `n = 8` analytical samples) + SR Legacy `FDC 169756` / NDB `20444` (*"Rice, white, long-grain, regular, raw, unenriched"*) for gaps:
  - From Foundation `2512381`: `agua` (`11.19 g`), `proteinas` (`7.04 g`), `carbohidratos` (`80.31 g` total by difference), `grasas_totales` (`1.03 g`), `fibra_total` (`0.15 g`, AOAC 991.43 nutrient `291`; note `2512381` also lists `2.771 g` under AOAC 2011.25 resistant-starch-inclusive method `293`), unenriched vitamins (`vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b6`), and minerals (`calcio`, `fosforo`, `magnesio`, `sodio: 0.46 mg`, `potasio`, `hierro: 0.141 mg`, `zinc`, `cobre`, `manganeso`, `selenio`, `molibdeno: 64.18 µg`).
  - From SR Legacy `169756` (`agua = 11.62 g`, `proteinas = 7.13 g`, moisture/protein within `0.43 g` / `1.3%` of `2512381`): `energia` (`365 kcal`, matching `2512381` between Atwater General `358.7` and Specific `369.6 kcal`), all 15 standard proteinogenic amino acids (`501–518` excluding `515` Glutamic acid `Glx`), fatty acids (`851` ALA `0.031 g`, `675` LA `0.146 g`, `ara: 0`, `epa: 0`, `dha: 0`), non-essential components (`606` `grasas_saturadas: 0.18`, `601` `colesterol: 0`, `645` `grasas_monoinsaturadas: 0.206`, `646` `grasas_poliinsaturadas: 0.177`, `269` `azucares_totales: 0.12`, `221` `alcohol: 0`, `262` `cafeina: 0`), vitamins (`vitamina_a: 0`, `vitamina_d: 0`, `vitamina_e: 0.11`, `vitamina_k: 0.1` phylloquinone K1, `vitamina_c: 0`, `vitamina_b5: 1.014`, `vitamina_b9: 8` DFE, `vitamina_b12: 0`), and `colina` (`5.8 mg`).
  - *Enrichment note:* Unenriched `2512381`/`169756` selected so `hierro`, `vitamina_b1`, `vitamina_b3`, and `vitamina_b9` reflect unfortified polished dry white rice without added salt (`sodio: 0.46 mg`).
- **Tier 2 (Gap Filling & LOQ Verification):**
  - `cloruro` (`46 mg`) & `vitamina_b7` (`1.6 µg`): UK CoFID 2021 / McCance & Widdowson (`11-861`, *"Rice, white, long grain, raw"*, 10 samples, 9 products, LGC *Nutrient survey of flours and grains, 2005*; `Water = 11.3 g`, `Protein = 6.7 g`, `Sodium = 1 mg` — matches `2512381` within `0.11 g` moisture and `-4.8%` protein).
  - *Biotin suspicious-zero check:* Foundation `2512381` reported `Biotin = 0 µg` (`n = 8`), whereas CoFID `11-861` measured `1.6 µg` (consistent with `arroz_blanco_cocido` `11-862` = `0.4 µg`) and Danish Frida `1252` (*"Ris, polerede, rå"*) measured `3 µg`. Following the Foundation LOQ `0` rule and internal raw-vs-cooked consistency, UK CoFID `11-861` (`1.6 µg`) was retained.
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`781 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (PMC3249386 — white rice protein contains `11.1%` glutamine from gene-sequencing data: `0.111 × 7.0389 g = 781 mg`).
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` (*"The taurine content of common foodstuffs"*), confirmed undetectable (`0`) across all 48 tested plant foods including cereal grains/rice.
- **Omitted Keys (8):**
  - `yodo`: Absent in USDA `2512381`/`169756` and USDA-FDA-ODS Iodine Database Release 4 (Oct 2024 has cooked `20051 = 0.2 µg` and dry rice baby cereal `= 0 µg`, no raw polished white rice grain entry); UK CoFID `11-861` reports unquantified `Tr`; DTU Frida `1252` (`2.2 µg`) fails the `±5%` protein alignment threshold (`8.4 g` vs `7.04 g`, `+19.3%`) and diverges sharply on `calcio`/`hierro`. Omitted per Zero Fabrication Policy.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry* 86:137–142) and Knüttel-Gustavsen & Harmeyer (2007, *Food Chemistry* 105:793–804) show cereal grains/rice at negligible/undetectable trace levels without an explicit validated quantitative per-100 g raw polished white rice value in the consulted primary records; omitted per Zero Fabrication Policy.
  - `mioinositol`: Clements & Darnell (1980, *AJCN*) used `6 N HCl` acid hydrolysis, which cleaves phytate-bound `IP6` in raw rice into free myo-inositol; omitted per strict free/bioavailable myo-inositol rule.
  - `grasas_trans`, `azucares_anadidos`, `fructosa`: Not reported in USDA `2512381`/`169756`; omitted per Zero Fabrication Policy.
  - `purinas`, `oxalatos`: Pending Tier 3 peer-reviewed HPLC/IC analytical verification for raw white rice.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `11.19 + 7.04 + 80.31 + 1.03 = 99.57 g` (+ `0.425 g` ash = `100.0 g`); `carbohidratos (80.31) >= fibra_total (0.15)`.
  - Fiber-adjusted Atwater = `358.4 kcal` (within `1.8%` of `365 kcal`).

---

## `soja_texturizada` — Soja texturizada (`Legumbres`, 100 g edible dry portion)
- **Last verified:** 2026-12-02
- **Coverage:** `59 / 69` food keys (`48` non-zero + `11` verified zeros + `10` omitted; `solidos_totales` computed as `92.75 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 174275` / NDB `16117` (*"Soy flour, defatted"*):
  - *Selection rationale:* Commercial unfortified *soja texturizada* (dry textured vegetable protein / TVP) is extruded 100% defatted soy flour (`agua = 7.25 g`, `proteinas = 51.5 g`, `carbohidratos = 33.9 g`, `fibra_total = 17.5 g`, `grasas_totales = 1.22 g`, `ash = 6.15 g`), and FSANZ AFCD Release 3 (`F009147 Textured vegetable protein/soy granules`) defines dry TVP as a defatted soy flour product with identical proximates (`7.2 g` moisture, `51.5 g` protein, `1.2 g` fat). In contrast, USDA `FDC 174268` / NDB `16106` (*"Meat extender"*, `41.7 g` protein, `13.1 g` ash) is a synthetically fortified blend (`vitamina_b12 = 6.0 µg`, `vitamina_b3 = 22.0 mg`) with fewer measured micronutrients (`43` vs `49` mapped keys).
  - Proximates (`agua`, `energia`, `proteinas`, `carbohidratos` total by difference, `grasas_totales`, `fibra_total`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx = 9110 mg`).
  - Fatty acids (`619` `omega_3_ala = 0.063 g` with GLA `685` absent, `618` `omega_6_la = 0.47 g`, `ara: 0`, `epa: 0`, `dha: 0`).
  - Non-essential lipids, sugars & stimulants (`606` `grasas_saturadas: 0.136`, `605` `grasas_trans: 0`, `601` `colesterol: 0`, `645` `grasas_monoinsaturadas: 0.208`, `646` `grasas_poliinsaturadas: 0.533`, `269` `azucares_totales: 16.42`, `221` `alcohol: 0`, `262` `cafeina: 0`).
  - Unfortified vitamins (`vitamina_a = 2 µg RAE`, `vitamina_d: 0`, `vitamina_e = 0.12 mg`, `vitamina_k = 4.1 µg` phylloquinone K1, `vitamina_c: 0`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b5`, `vitamina_b6`, `vitamina_b9 = 305 µg` DFE, `vitamina_b12: 0`), `colina = 11.3 mg`, and minerals (`calcio`, `fosforo`, `magnesio`, `sodio = 20 mg`, `potasio = 2380 mg`, `hierro`, `zinc`, `cobre`, `manganeso`, `selenio`).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`4687 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* `63(12):1433–1439` (`PMC3249386` — gene-sequencing soy protein data reports `9.1%` glutamine of total soy protein: `0.091 × 51.5 g = 4686.5 mg → 4687 mg`).
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` (*"The taurine content of common foodstuffs"*), confirmed undetectable (`0`) across all 48 tested plant foods including soy/legumes.
- **Omitted Keys (10 — Zero Fabrication Policy):**
  - `vitamina_b7`: Untracked in USDA `174275`/`174268` and AFCD `F009147`. UK CoFID `11-898` (*Flour, soya*, `14.0 µg`, `Protein 34.3 g, Fat 22.4 g`), `13-115` (*Beans, soya, dried, raw*, `65.0 µg`), AFCD `F000458` (`3.8 µg`), and Staggs et al. (2004, *J. Food Comp. Anal.* `17:767–776`, whole soybeans `19.3 µg`) correspond to full-fat soy flour or whole soybeans (`Protein 31.3–36.5 g, Fat 18.6–22.4 g`), failing the `±5%` composition alignment rule against dry defatted soy flour (`Protein 51.5 g, Fat 1.22 g`).
  - `cloruro`: Untracked in USDA `174275`/`174268` and AFCD `F009147`; UK CoFID `11-898` (`81 mg`) is full-fat soya flour (`Protein 34.3 g, Fat 22.4 g`), and manufacturer TVP datasheets only list `< 100 mg/100 g` bounds without a direct quantitative assay.
  - `yodo`: Absent in USDA `174275`/`174268` and USDA-FDA-ODS Iodine Database Release 4 (Oct 2024 has soy sauce, tofu `0 µg`, soy milk, veggie burger, and infant formula, with no dry soy flour or TVP entry); UK CoFID `11-898` lists `Tr`; AFCD `F009147` (`2.3 µg`) explicitly states it imputed iodine from hydrated firm tofu (`F009176`, `74.5 g` water), failing dry-state alignment.
  - `molibdeno`: Untracked in USDA `174275`/`174268`, UK CoFID, and DTU Frida. Although AFCD `F009147` lists `68 µg`, its Food Details metadata states remaining unanalyzed nutrients (including `Mo`) were imputed from hydrated firm tofu (`F009176`, `74.5 g` moisture, `12.8 g` protein) rather than measured on dry TVP/defatted soy flour (`7.25 g` moisture, `51.5 g` protein). Omitted per Zero Fabrication Policy.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry* `86:137–142`) and Seline & Johein (2007, *Food Chemistry* `105:793–804`) confirm plant legumes contain negligible/undetectable carnitine, without a validated quantitative per-100 g assay for dry defatted soy flour / TVP.
  - `mioinositol`: Soybeans and defatted soy flour contain abundant phytic acid (`IP6`, ~1–2% dry weight), and acid-hydrolysis protocols cleave `IP6` into free myo-inositol; no validated free/bioavailable-only myo-inositol dataset per `100 g` dry defatted soy flour / TVP was available.
  - `azucares_anadidos`, `fructosa`: Not reported in USDA `174275`; omitted per Zero Fabrication Policy.
  - `purinas`, `oxalatos`: Pending Tier 3 peer-reviewed HPLC/IC analytical verification specifically on dry defatted soy flour / TVP.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `7.25 + 51.5 + 33.9 + 1.22 = 93.87 g` (+ `6.15 g` ash = `100.02 g`); `carbohidratos (33.9) >= fibra_total (17.5)`.
  - Fiber-adjusted Atwater = `317.6 kcal` (within `2.9%` of USDA `327 kcal`; USDA soybean-specific Atwater factors yield `326.9 kcal`).

---

## `cereal_infantil_arroz_fortificado_seco` — Cereal infantil de arroz fortificado (seco) (`Alimentos infantiles y fórmulas` / `Cereales infantiles`, 100 g dry edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `60 / 69` food keys (`47` non-zero + `13` verified zeros + `9` omitted; `solidos_totales` computed as `94.87 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 170969` / NDB `03194` (*"Babyfood, cereal, rice, dry fortified"*):
  - Proximates (`agua: 5.13 g`, `energia: 390 kcal`, `proteinas: 6.65 g`, `carbohidratos: 83.1 g`, `grasas_totales: 2.19 g`, `fibra_total: 1.3 g`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx = 1290 mg`).
  - Fatty acids (`851` ALA `0.029 g`, `675` LA `0.363 g`, `ara: 0`, `epa: 0`, `dha: 0`).
  - Non-essential lipids, sugars & stimulants (`606` `grasas_saturadas: 0.234`, `605` `grasas_trans: 0`, `601` `colesterol: 0`, `645` `grasas_monoinsaturadas: 0.42`, `646` `grasas_poliinsaturadas: 0.784`, `269` `azucares_totales: 4.85`, `212` `fructosa: 0.1`, `221` `alcohol: 0`, `262` `cafeina: 0`).
  - Fortified vitamins (`vitamina_a: 0`, `vitamina_d: 8.5 µg`, `vitamina_e: 5 mg`, `vitamina_k: 0.5 µg`, `vitamina_c: 2.4 mg`, `vitamina_b1: 1.2 mg`, `vitamina_b2: 1.46 mg`, `vitamina_b3: 23 mg` preformed, `vitamina_b5: 1.6 mg`, `vitamina_b6: 0.885 mg`, `vitamina_b9: 230 µg` DFE, `vitamina_b12: 4.6 µg`), `colina` (`18 mg`), and minerals (`calcio: 860 mg`, `fosforo: 273 mg`, `magnesio: 37 mg`, `sodio: 32 mg`, `potasio: 281 mg`, `hierro: 53 mg`, `zinc: 10.9 mg`, `cobre: 0.231 mg`, `manganeso: 1.4 mg`, `selenio: 5 µg`).
- **Tier 2 (Gap Filling):**
  - `yodo` (`0 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 483`, `TDS 765`, *"Baby food, cereal, rice, dry"*, `n = 9`, FDA 2019–2020; `Mean = 0 µg/100 g`, `Min = 0, Max = 0`).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` confirmed undetectable (`0`) across cereal grains/rice and plant foods (`170969` contains `0 g` lactose and `0 mg` cholesterol, no dairy/animal protein).
- **Omitted Keys (9 — Zero Fabrication Policy):**
  - `glutamina`: Multi-ingredient fortified rice cereal (`Lys/Prot` higher than pure white rice, trace `0.21 g` sucrose); omitted rather than extrapolating pure white rice sequencing percentage.
  - `vitamina_b7`, `cloruro`: UK CoFID `11-158` (*"Baby cereals, rice-based"*, `Protein = 10.9 g`) fails the `±5%` protein alignment rule against `170969` (`Protein = 6.65 g`, `+63.9%`, likely dairy-containing UK formula); omitted.
  - `molibdeno`, `l_carnitina`, `mioinositol`, `purinas`, `oxalatos`: No direct validated assay on fortified dry infant rice cereal (and rice grains contain phytate `IP6`).
  - `azucares_anadidos`: `170969` reports `Sucrose: 0.21 g`, `Glucose: 2.38 g`, `Maltose: 2.16 g`, `Fructose: 0.1 g` (`4.85 g` total sugars from hydrolyzed rice flour/trace sucrose) without explicit `539` added-sugar separation.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `5.13 + 6.65 + 83.1 + 2.19 = 97.07 g` (+ `2.89 g` ash = `99.96 g`); `carbohidratos (83.1) >= fibra_total (1.3)`.
  - Fiber-adjusted Atwater = `376.1 kcal` (within `3.6%` of `390 kcal`).

---

## `formula_lactea_infantil_polvo_etapa_1` — Fórmula láctea infantil en polvo (etapa 1) (`Alimentos infantiles y fórmulas` / `Fórmulas lácteas infantiles`, 100 g dry powder)
- **Last verified:** 2026-12-02
- **Coverage:** `46 / 69` food keys (`42` non-zero + `4` verified zeros + `23` omitted; `solidos_totales` computed as `97.75 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 173561` / NDB `03950` (*"Infant formula, ABBOTT NUTRITION, SIMILAC, ADVANCE, with iron, powder, not reconstituted"*):
  - Proximates (`agua: 2.25 g`, `energia: 522 kcal`, `proteinas: 10.9 g`, `carbohidratos: 54.7 g`, `grasas_totales: 28.9 g`, `fibra_total: 0 g`).
  - Fatty acids (`619` `omega_3_ala: 0.618 g` with GLA absent and `627 = 0`, `618` `omega_6_la: 5.78 g`, `ara: 187 mg`, `epa: 0 mg`, `dha: 96 mg`). *Note:* `ALA + LA + ARA + DHA = 6.681 g` vs reported `646` `6.4 g` (`+0.28 g` minor USDA label rounding/unreconciled total PUFA).
  - Non-essential lipids, sugars & stimulants (`606` `grasas_saturadas: 9.87 g`, `601` `colesterol: 14 mg`, `645` `grasas_monoinsaturadas: 10.5 g`, `646` `grasas_poliinsaturadas: 6.4 g`, `269` `azucares_totales: 54.7 g`, `fructosa: 0 g` since `173561` carbohydrates are 100% lactose `[213] 55.5 g`, `221` `alcohol: 0 g`, `262` `cafeina: 0 mg`).
  - Vitamins (`vitamina_a: 473 µg` RAE, `vitamina_d: 7.9 µg`, `vitamina_e: 5.29 mg`, `vitamina_k: 42.1 µg`, `vitamina_c: 47.3 mg`, `vitamina_b1: 0.526 mg`, `vitamina_b2: 0.789 mg`, `vitamina_b3: 5.52 mg`, `vitamina_b5: 2.37 mg`, `vitamina_b6: 0.316 mg`, `vitamina_b9: 134 µg` DFE, `vitamina_b12: 1.32 µg`), `colina` (`64 mg`), and minerals (`calcio: 410 mg`, `fosforo: 221 mg`, `magnesio: 32 mg`, `sodio: 126 mg`, `potasio: 552 mg`, `hierro: 9.47 mg`, `zinc: 3.94 mg`, `cobre: 0.473 mg`, `manganeso: 0.026 mg`, `selenio: 11.6 µg`).
- **Tier 2 (Gap Filling):**
  - `yodo` (`115 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 485`, `TDS 767`, *"Baby food, infant formula, milk-based, powdered"*, `n = 2`, FDA 2019–2020, range `100–130 µg`; Canadian Similac Advance spec lists `76.8 µg/100 g`).
  - `cloruro` (`333 mg`), `vitamina_b7` (`22.5 µg`), `mioinositol` (`122.8 mg`): Official Health Canada regulatory nutrition panel for **Similac® Advance® Powder** (`10.59 g` protein, `511 kcal`, `54.8 g` carbohydrate, `28.66 g` fat — aligns within `-2.8%` protein and `-2.1%` energy of USDA `173561`).
- **Omitted Keys (23 — Zero Fabrication Policy):**
  - `histidina`–`tirosina` (16 amino acids), `taurina`, `l_carnitina`: Absent from USDA `173561` (and other SR Legacy powdered Stage 1 infant formulas); not directly published per 100 g on the matched Health Canada Similac Advance Powder label.
  - `molibdeno`: Untracked in USDA `173561` and manufacturer label.
  - `grasas_trans`: Trace ruminant milkfat trans isomers possible (`colesterol: 14 mg`), unquantified in `173561`.
  - `azucares_anadidos`: Infant formulas are exempt from FDA Added Sugars labeling and pharmaceutical vs intrinsic dairy lactose classification varies.
  - `purinas`, `oxalatos`: Milk-based Stage 1 formulas contain fortified nucleotides (Fukuuchi et al., 2022/2023) without a direct quantitative assay on powdered `173561`, and `oxalatos` lack a direct powdered-formula IC assay.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `2.25 + 10.9 + 54.7 + 28.9 = 96.75 g` (+ `3.26 g` ash = `100.01 g`); `carbohidratos (54.7) >= fibra_total (0)`.
  - Atwater = `522.5 kcal` (matches `522 kcal`).

---

## `pure_infantil_manzana_sin_azucar` — Puré infantil de manzana (envasado, sin azúcar añadido) (`Alimentos infantiles y fórmulas` / `Papillas y purés infantiles`, 100 g edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `48 / 69` food keys (`37` non-zero + `11` verified zeros + `21` omitted; `solidos_totales` computed as `11.40 g`).
- **Tier 1 (Primary Base & Foundation Cross-Fill):**
  - Primary base: USDA FoodData Central SR Legacy `FDC 173512` / NDB `03116` (*"Babyfood, fruit, applesauce, strained"*): proximates (`agua: 88.6 g`, `energia: 41 kcal`, `proteinas: 0.2 g`, `carbohidratos: 10.8 g`, `grasas_totales: 0.2 g`, `fibra_total: 1.7 g`), fatty acids (`619` `omega_3_ala: 0.012 g`, `618` `omega_6_la: 0.048 g`, `ara: 0`, `epa: 0`, `dha: 0`), vitamins (`vitamina_a: 1 µg` RAE, `vitamina_d: 0`, `vitamina_e: 0.6 mg`, `vitamina_k: 0.5 µg`, `vitamina_c: 38.3 mg`, `vitamina_b1: 0.012 mg`, `vitamina_b2: 0.028 mg`, `vitamina_b3: 0.061 mg`, `vitamina_b5: 0.11 mg`, `vitamina_b6: 0.031 mg`, `vitamina_b9: 2 µg` DFE, `vitamina_b12: 0`), `colina` (`3.4 mg`), minerals (`calcio: 4 mg`, `fosforo: 7 mg`, `magnesio: 3 mg`, `sodio: 0 mg`, `potasio: 71 mg`, `hierro: 0.22 mg`, `zinc: 0.02 mg`, `cobre: 0.038 mg`, `selenio: 0.3 µg`), and non-essentials (`grasas_saturadas: 0.032 g`, `colesterol: 0 mg`, `grasas_monoinsaturadas: 0.008 g`, `grasas_poliinsaturadas: 0.056 g`, `azucares_totales: 9.87 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
  - Foundation Foods `FDC 2346414` (*"Applesauce, unsweetened, with added vitamin C"*, `n = 8` analytical samples; `agua = 87.1 g` within `1.5 g` / `1.7%` and `Sugars = 9.66 g` within `2.1%` of `173512`): `fructosa` (`5.86 g`), `manganeso` (`0.037 mg`), `vitamina_b7` (`0 µg`, `8/8` samples `0`, consistent with UK CoFID `14-320` `Tr`), and `oxalatos` (`0 mg`, `[245] Oxalic acid = 0 mg` across all `8` analytical samples; clinical Holmes/Harvard lists ~`0.8 mg/100 g`).
  - SR Legacy `FDC 167772` & unsweetened product definition: `grasas_trans: 0 g` (unhydrogenated fruit puree) and `azucares_anadidos: 0 g` (no added sugar).
- **Tier 2 (Gap Filling):**
  - `yodo` (`0 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 122`, NDB `03117` / `TDS 225`, *"Baby food, applesauce"*, `n = 15`, `Mean = 0 µg/100 g`, `Min = 0, Max = 0.2 µg`).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` confirmed undetectable (`0`) across all 48 tested plant foods.
- **Omitted Keys (21 — Zero Fabrication Policy):**
  - `histidina`–`tirosina` (16 amino acids): Absent in `173512` and `2346414`; SR Legacy `167772` (`proteinas = 0.17 g`) differs by `-15%` from `173512` (`0.2 g`).
  - `cloruro`, `molibdeno`, `l_carnitina`, `mioinositol`: No validated quantitative assay for commercial baby applesauce puree.
  - `purinas`: Apples/applesauce were not assayed in Kaneko et al. (2014) primary HPLC tables.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `88.6 + 0.2 + 10.8 + 0.2 = 99.8 g` (+ `0.2 g` ash = `100.0 g`); `carbohidratos (10.8) >= fibra_total (1.7)`.
  - Fiber-adjusted Atwater = `42.4 kcal` (within `3.4%` of `41 kcal`).

---

## `leche_en_polvo_la_lechera` — Leche en polvo La Lechera (`Lácteos` / `Leches`, 100 g dry powder)
- **Last verified:** 2026-12-13
- **Coverage:** `25 / 50` food keys (`21` non-zero + `4` verified zeros + `25` omitted; `solidos_totales` computed at runtime).
- **Tier 1 (Primary Label Source):** Official Nestlé Argentina nutrition facts panel for **La Lechera** (*Alimento lácteo en polvo fortificado*, *"Por 100g"* column, cross-checked against *"Por 100 kcal"* and *"Por vaso 200cm³ con 25g"*):
  - Proximates & non-essentials: `energia: 491 kcal` (`2052 kJ`), `proteinas: 16 g`, `carbohidratos: 46 g`, `grasas_totales: 27 g`, `grasas_saturadas: 8.1 g`, `grasas_trans: 0 g`, `azucares_anadidos: 4.7 g`, `fibra_total: 0 g` (panel explicitly declares *"No contiene cantidades significativas de fibra alimentaria"*), `alcohol: 0 g`, `cafeina: 0 mg`.
  - Vitamins: `vitamina_a: 380 µg` (`380 µg RE` preformed fortification retinol, `1 µg RE = 1 µg RAE`), `vitamina_d: 5 µg`, `vitamina_e: 4 mg` (`4,0 mgTE`), `vitamina_k: 20 µg` (`Vitamina K1`), `vitamina_c: 44 mg`, `vitamina_b1: 0.408 mg` (converted from label `408 µg`), `vitamina_b3: 6.4 mg` (`Niacina`), `vitamina_b5: 2.4 mg` (`Ácido pantoténico`), `vitamina_b6: 0.4 mg` (`0,40 mg`), `vitamina_b9: 112 µg` (`Ácido fólico (B9)` as declared without extrapolating natural vs synthetic split).
  - Minerals: `calcio: 872 mg`, `fosforo: 500 mg`, `sodio: 330 mg`, `hierro: 7.2 mg`, `zinc: 4.4 mg`.
  - *Pruned non-DRI label entries (not stored in 51-nutrient model):* `Azúcares totales` (`40 g/100 g`), `Taurina` (`45 mg/100 g`).
- **Omitted Keys (25 — Zero Fabrication Policy):**
  - `agua`: Not stated on the package nutrition panel; omitted rather than estimating moisture.
  - `histidina`–`valina` (9 essential AA targets), `omega_3_ala`, `omega_6_la`, `epa_dha`, `vitamina_b2`, `vitamina_b7`, `vitamina_b12`, `magnesio`, `potasio`, `cloruro`, `cobre`, `manganeso`, `selenio`, `yodo`, `molibdeno`, `colina`: Product is a fortified commercial blend containing whole milk, glucose syrup, milk solids, vegetable oil blend, and soy lecithin; pure whole-milk powder (USDA) values cannot be extrapolated safely and are omitted per Zero Fabrication Policy.
- **Mass & Energy Cross-Checks:**
  - Mass balance (declared macros + minerals): `16 + 46 + 27 + 1.71 = 90.71 g` (within `90–103 g`).
  - Atwater = `16*4 + 46*4 + 27*9 = 64 + 184 + 243 = 491.0 kcal` (exact match to declared `491 kcal`).

---

## `granola` — Granola (`Cereales` / `Cereales de desayuno y copos`, 100 g dry portion)
- **Last verified:** 2026-12-13
- **Coverage:** `8 / 50` food keys (`6` non-zero + `2` verified zeros + `42` omitted; `solidos_totales` computed at runtime).
- **Tier 1 (Primary Label Source):** Mercosur nutrition facts label (`Porción 40 g (1/2 taza)`, scaled by `× 2.5` to `100 g`, `%VD (*)` anchored to `300 g` carbs / `75 g` protein / `55 g` fat / `25 g` fiber / `2400 mg` sodium):
  - `energia: 412.5 kcal` (`165 kcal / 40 g × 2.5`).
  - `proteinas: 15 g` (`6 g / 40 g × 2.5`).
  - `carbohidratos: 60.175 g` (Mercosur available carbohydrates `23 g / 40 g = 57.5 g/100 g` + `fibra_total: 2.675 g/100 g` = `60.175 g/100 g` total carbohydrates per Rule 4).
  - `grasas_totales: 12.5 g` (`5 g / 40 g × 2.5`).
  - `fibra_total: 2.675 g` (`1.07 g / 40 g × 2.5`).
  - `sodio: 7 mg` (`2.8 mg / 40 g × 2.5`).
  - `grasas_trans: 0 g` (label explicitly states *"NO CONTIENE GRASAS TRANS"*).
  - `alcohol: 0 g` (dry baked cereal product).
- **Omitted Keys (42 — Zero Fabrication Policy):**
  - `agua`, `grasas_saturadas`, `azucares_anadidos`, `cafeina`, amino acids, fatty acids, vitamins, and remaining minerals: Not reported on the package panel and product ingredient mix (nuts/seeds/sweeteners/cacao presence) is unconfirmed; omitted per Zero Fabrication Policy.
- **Mass & Energy Cross-Checks:**
  - Mass balance (declared macros + sodium): `15 + 60.175 + 12.5 + 0.007 = 87.68 g`.
  - Fiber-adjusted Atwater = `15*4 + 57.5*4 + 2.675*2 + 12.5*9 = 60 + 230 + 5.35 + 112.5 = 407.85 kcal` (within `1.1%` of declared `412.5 kcal`).

---

## `semillas_de_chia_crudas` — Semillas de chía crudas (`Frutos secos y semillas` / `Semillas oleaginosas`, 100 g dry raw seeds)
- **Last verified:** 2026-12-13
- **Coverage:** `43 / 50` food keys (`38` non-zero + `5` verified zeros + `7` omitted; `solidos_totales` computed at runtime).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `170554` (*Seeds, chia seeds, dried*; `agua: 5.8 g`, `energia: 486 kcal`, `proteinas: 16.54 g`, `carbohidratos: 42.12 g`, `grasas_totales: 30.74 g`, `fibra_total: 34.4 g`, `omega_3_ala: 17.83 g`, `omega_6_la: 5.835 g`, all 9 essential AA targets, `vitamina_e`, `vitamina_c`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3`, `vitamina_b9: 49 µg` [USDA `417`], `vitamina_b12: 0`, minerals `calcio`–`selenio` including `sodio: 16 mg`, `grasas_saturadas: 3.33 g`, `grasas_trans: 0.14 g`).
  - `vitamina_a: 2.7 µg RAE`: Converted from USDA `170554` nutrient `[318] Vitamin A, IU: 54 IU` (`54 / 20 = 2.7 µg RAE` per plant carotenoid rule).
- **Tier 1 Gap-Fill:** USDA Foundation Foods `2710819` (*Chia seeds, dry, raw*; moisture `7.45%`, protein `17.01%` within `2.8%` of `170554`):
  - `vitamina_b6: 0.2024 mg` (`[415]`), `vitamina_b7: 14.51 µg` (`[416]`).
  - *Suspicious zero guard:* `2710819` reports `sodio: 0 mg`, rejected in favor of `170554`'s `16 mg`.
- **Biochemical Zeros:** `epa_dha: 0 mg` (terrestrial seeds do not synthesize marine EPA/DHA), `vitamina_b12: 0 µg`, `azucares_anadidos: 0 g` (unprocessed single-ingredient raw seed), `alcohol: 0 g`, `cafeina: 0 mg`.
- **Omitted Keys (7 — Zero Fabrication Policy):**
  - `vitamina_d`, `vitamina_k`, `vitamina_b5`, `cloruro`, `yodo`, `molibdeno`, `colina`: Not measured in `170554` or `2710819` and absent in Tier 2 national databases (CoFID/NEVO/Frida/FDA TDS).
- **Clinical Bioavailability Note (Omega-3 ALA):** Whole dry chia hulls resist full enzymatic disruption if swallowed unchewed; milling/grinding maximizes systemic ALA absorption.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `5.8 + 16.54 + 42.12 + 30.74 + 2.27 = 97.47 g` (`carbohidratos 42.12 >= fibra_total 34.4`).
  - Fiber-adjusted Atwater = `16.54*4 + (42.12 - 34.4)*4 + 34.4*2 + 30.74*9 = 442.5 kcal` (within `9.8%` of `486 kcal`).

---

## `semillas_de_chia_hidratadas` — Semillas de chía hidratadas (gel 1:9) (`Frutos secos y semillas` / `Semillas oleaginosas`, 100 g hydrated gel)
- **Last verified:** 2026-12-13
- **Coverage:** `43 / 50` food keys (`38` non-zero + `5` verified zeros + `7` omitted; `solidos_totales` computed at runtime).
- **Hydration Basis & Water-Dilution Proof:** Standard culinary/literature **1:9 gel ratio** (`10 g` dry raw chia seeds anchored to `170554`/`2710819` soaked in `90 g` pure water = `100 g` spoonable chia gel; aligns with published mucilage water-binding capacity of 9–12× dry seed weight).
  - `agua: 90.58 g` (`90 g` added water + `0.58 g` intrinsic moisture from `10 g` dry seed).
  - All other 42 keys scale exactly by `× 0.10` (`energia: 48.6 kcal`, `proteinas: 1.654 g`, `carbohidratos: 4.212 g`, `grasas_totales: 3.074 g`, `omega_3_ala: 1.783 g`, `omega_6_la: 0.5835 g`, `fibra_total: 3.44 g`).
- **Clinical Bioavailability Note (Soaking vs. Omega-3 ALA):** Pure-water soaking does **not** chemically destroy or degrade ALA; per `100 g` wet weight it appears lower solely due to 90% water dilution (total ALA in a fixed dry scoop remains identical). Soaking swells the soluble mucilage (preventing dry-ingestion esophageal clumping/GI discomfort) and mildly softens the outer coat, though grinding/milling remains the main lever to maximize intracellular ALA release.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `90.58 + 1.654 + 4.212 + 3.074 + 0.227 = 99.75 g`.
  - Fiber-adjusted Atwater = `44.25 kcal` (within `4.35 kcal` of `48.6 kcal`).

---

## `semillas_de_girasol` — Semillas de girasol (`Frutos secos y semillas` / `Semillas oleaginosas`, 100 g dried kernels)
- **Last verified:** 2026-12-13
- **Coverage:** `45 / 50` food keys (`39` non-zero + `6` verified zeros + `5` omitted; `solidos_totales` computed at runtime).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `170562` (*Seeds, sunflower seed kernels, dried*; `agua: 4.73 g`, `energia: 584 kcal`, `proteinas: 20.78 g`, `carbohidratos: 20 g`, `grasas_totales: 51.46 g`, `fibra_total: 8.6 g`, all 9 essential AA targets, `omega_3_ala: 0.06 g`, `omega_6_la: 23.05 g`, `vitamina_a: 3 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 35.17 mg`, `vitamina_k: 0 µg`, `vitamina_c: 1.4 mg`, `vitamina_b1: 1.48 mg`, `vitamina_b2: 0.355 mg`, `vitamina_b3: 8.335 mg`, `vitamina_b5: 1.13 mg`, `vitamina_b6: 1.345 mg`, `vitamina_b9: 227 µg DFE`, `vitamina_b12: 0 µg`, minerals `calcio: 78 mg` through `selenio: 53 µg`, `colina: 55.1 mg`, `grasas_saturadas: 4.455 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
  - *Note vs. Foundation `2515381`:* `2515381` (*Seeds, sunflower seed, kernel, raw*) has `18.87 g` protein (`-9.2%`, outside `±5%`), suspicious `sodio: 0 mg`, and omits vitamins/amino acids/fatty acids; therefore `170562` is retained as the single coherent Tier 1 anchor.
- **Biochemical Overrides & Zeros:**
  - `epa_dha: 0 mg`: SR Legacy `170562` reports a legacy `0.014 g` peak for `[629] PUFA 20:5 n-3 (EPA)` (`DHA = 0`); overridden to `0` because terrestrial oilseeds (*Helianthus annuus*) lack EPA/DHA biosynthetic pathways.
  - `azucares_anadidos: 0 g`: Unprocessed single-ingredient kernel.
- **Omitted Keys (5 — Zero Fabrication Policy):**
  - `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`, `grasas_trans`: Absent in `170562` and `2515381`, and unquantified in CoFID/Frida/NEVO/FDA TDS.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `4.73 + 20.78 + 20 + 51.46 + 1.73 = 98.70 g`.
  - Fiber-adjusted Atwater = `20.78*4 + (20 - 8.6)*4 + 8.6*2 + 51.46*9 = 609.06 kcal` (within `4.1%` of `584 kcal`).

---

## `naranja_cruda` — Naranja cruda (`Frutas` / `Cítricos`, 100 g peeled raw fruit)
- **Last verified:** 2026-12-13
- **Coverage:** `46 / 50` food keys (`38` non-zero + `8` verified zeros + `4` omitted; `solidos_totales` computed at runtime).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `169097` (*Oranges, raw, all commercial varieties*; `agua: 86.75 g`, `energia: 47 kcal`, `proteinas: 0.94 g`, `carbohidratos: 11.75 g`, `grasas_totales: 0.12 g`, `fibra_total: 2.4 g`, all 9 essential AA targets, `omega_3_ala: 0.007 g` [619, no GLA], `omega_6_la: 0.018 g` [618], `epa_dha: 0 mg`, `vitamina_a: 11 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 0.18 mg`, `vitamina_k: 0 µg`, `vitamina_c: 53.2 mg`, `vitamina_b1: 0.087 mg`, `vitamina_b2: 0.04 mg`, `vitamina_b3: 0.282 mg`, `vitamina_b5: 0.25 mg`, `vitamina_b6: 0.06 mg`, `vitamina_b9: 30 µg DFE`, `vitamina_b12: 0 µg`, `calcio: 40 mg`, `fosforo: 14 mg`, `magnesio: 10 mg`, `sodio: 0 mg`, `potasio: 181 mg`, `hierro: 0.1 mg`, `zinc: 0.07 mg`, `cobre: 0.045 mg`, `manganeso: 0.025 mg`, `selenio: 0.5 µg`, `colina: 8.4 mg`, `grasas_saturadas: 0.015 g`, `grasas_trans: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
  - *Cross-check vs Foundation `746771` (`Oranges, raw, navels`):* Protein aligns within `3.2%` (`0.91 g` vs `0.94 g`) and water within `0.05 g`; `169097` provides full coverage across all commercial orange varieties without Foundation's suspicious `selenio: 0` or missing fatty acids/choline/liposolubles.
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (unprocessed single-ingredient raw whole fruit; intrinsic fructose/sucrose/glucose are not added sugars).
- **Omitted Keys (4 — Zero Fabrication Policy):**
  - `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`: Absent in USDA `169097` and `746771`, and unquantified in CoFID/Frida/NEVO/FDA TDS.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `86.75 + 0.94 + 11.75 + 0.12 + 0.25 = 99.81 g` (`carbohidratos 11.75 >= fibra_total 2.4`).
  - Fiber-adjusted Atwater = `0.94*4 + (11.75 - 2.4)*4 + 2.4*2 + 0.12*9 = 47.04 kcal` (within `0.1%` of `47 kcal`).

---

## `mandarina_cruda` — Mandarina cruda (`Frutas` / `Cítricos`, 100 g peeled raw fruit)
- **Last verified:** 2026-12-13
- **Coverage:** `46 / 50` food keys (`39` non-zero + `7` verified zeros + `4` omitted; `solidos_totales` computed at runtime).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `169105` (*Tangerines, (mandarin oranges), raw*; `agua: 85.17 g`, `energia: 53 kcal`, `proteinas: 0.81 g`, `carbohidratos: 13.34 g`, `grasas_totales: 0.31 g`, `fibra_total: 1.8 g`, all 9 essential AA targets, `omega_3_ala: 0.018 g` [619, no GLA], `omega_6_la: 0.048 g` [618], `epa_dha: 0 mg`, `vitamina_a: 34 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 0.2 mg`, `vitamina_k: 0 µg`, `vitamina_c: 26.7 mg`, `vitamina_b1: 0.058 mg`, `vitamina_b2: 0.036 mg`, `vitamina_b3: 0.376 mg`, `vitamina_b5: 0.216 mg`, `vitamina_b6: 0.078 mg`, `vitamina_b9: 16 µg DFE`, `vitamina_b12: 0 µg`, `calcio: 37 mg`, `fosforo: 20 mg`, `magnesio: 12 mg`, `sodio: 2 mg`, `potasio: 166 mg`, `hierro: 0.15 mg`, `zinc: 0.07 mg`, `cobre: 0.042 mg`, `manganeso: 0.039 mg`, `selenio: 0.1 µg`, `colina: 10.2 mg`, `grasas_saturadas: 0.039 g`, `grasas_trans: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
  - *Cross-check vs Foundation `2710832` (`Mandarin, seedless, peeled, raw`):* `2710832` reports `1.04 g` protein (`+28%`, outside `±5%`), suspicious zeros (`hierro: 0`, `sodio: 0`), and omits 28 keys; `169105` is retained as the unified single Tier 1 anchor.
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (unprocessed single-ingredient raw whole fruit).
- **Omitted Keys (4 — Zero Fabrication Policy):**
  - `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`: Absent in USDA `169105` and `2710832`, and unquantified in CoFID/Frida/NEVO/FDA TDS.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `85.17 + 0.81 + 13.34 + 0.31 + 0.24 = 99.87 g` (`carbohidratos 13.34 >= fibra_total 1.8`).
  - Fiber-adjusted Atwater = `0.81*4 + (13.34 - 1.8)*4 + 1.8*2 + 0.31*9 = 55.79 kcal` (within `5.0%` of `53 kcal`).




---

## `caballa_fresca` — Caballa fresca (cruda) (`Pescados y mariscos` / `Pescados azules o grasos`, 100 g edible raw portion)
- **Last verified:** 2026-12-14
- **Coverage:** `45 / 50` food keys (`40` non-zero + `5` verified zeros + `5` omitted; `solidos_totales` computed at runtime).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `175119` (*Fish, mackerel, Atlantic, raw*; `agua: 63.55 g`, `energia: 205 kcal`, `proteinas: 18.6 g`, `carbohidratos: 0 g`, `grasas_totales: 13.89 g`, `fibra_total: 0 g`, all 9 essential AA targets, `omega_3_ala: 0.159 g` [619, no GLA], `omega_6_la: 0.219 g` [618], `epa_dha: 2299 mg` [`629` EPA `898 mg` + `621` DHA `1401 mg`], `vitamina_a: 50 µg RAE`, `vitamina_d: 16.1 µg`, `vitamina_e: 1.52 mg`, `vitamina_k: 5 µg`, `vitamina_c: 0.4 mg`, `vitamina_b1`–`vitamina_b12: 8.71 µg`, `calcio`–`selenio: 44.1 µg`, `colina: 65 mg`, `grasas_saturadas: 3.257 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (unprocessed single-ingredient raw fish; `carbohidratos: 0 g`).
- **Omitted Keys (5 — Zero Fabrication Policy):**
  - `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`, `grasas_trans`: Absent in USDA `175119` and unquantified with matched raw Atlantic mackerel (`Scomber scombrus`) moisture/protein baseline in consulted Tier 2 datasets.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `63.55 + 18.6 + 0 + 13.89 + 0.71 = 96.75 g`.
  - Fiber-adjusted Atwater = `18.6*4 + 13.89*9 = 199.4 kcal` (within `2.8%` of `205 kcal`).

---

## `alga_wakame_cruda` — Alga marina wakame cruda (`Hongos y algas` / `Algas marinas`, 100 g edible raw portion)
- **Last verified:** 2026-12-14
- **Coverage:** `46 / 50` food keys (`39` non-zero + `7` verified zeros + `4` omitted; `solidos_totales` computed at runtime).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `170496` (*Seaweed, wakame, raw*; `agua: 79.99 g`, `energia: 45 kcal`, `proteinas: 3.03 g`, `carbohidratos: 9.14 g`, `grasas_totales: 0.64 g`, `fibra_total: 0.5 g`, all 9 essential AA targets, `omega_3_ala: 0.002 g` [619, no GLA], `omega_6_la: 0.01 g` [618], `epa_dha: 186 mg` [`629` EPA `186 mg` + `621` DHA `0 mg`], `vitamina_a: 18 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 1 mg`, `vitamina_k: 5.3 µg`, `vitamina_c: 3 mg`, `vitamina_b1`–`vitamina_b9: 196 µg`, `vitamina_b12: 0 µg`, `calcio: 150 mg`, `fosforo: 80 mg`, `magnesio: 107 mg`, `sodio: 872 mg`, `potasio: 50 mg`, `hierro: 2.18 mg`, `zinc: 0.38 mg`, `cobre: 0.284 mg`, `manganeso: 1.4 mg`, `selenio: 0.7 µg`, `colina: 13.9 mg`, `grasas_saturadas: 0.13 g`, `grasas_trans: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (unprocessed single-ingredient raw seaweed; `0.65 g` total sugars are intrinsic).
- **Omitted Keys (4 — Zero Fabrication Policy):**
  - `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`: Absent in USDA `170496` (seaweed iodine varies widely by harvest region and hydration state without a single standardized USDA/ODS raw value for `170496`).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `79.99 + 3.03 + 9.14 + 0.64 + 1.26 = 94.06 g` (`carbohidratos 9.14 >= fibra_total 0.5`).
  - Fiber-adjusted Atwater = `3.03*4 + (9.14 - 0.5)*4 + 0.5*2 + 0.64*9 = 53.4 kcal` (within `-15.8%` of `45 kcal`).

---

## `semillas_de_lino_molidas` — Semillas de lino molidas (`Frutos secos y semillas` / `Semillas oleaginosas`, 100 g dry ground seeds)
- **Last verified:** 2026-12-14
- **Coverage:** `46 / 50` food keys (`40` non-zero + `6` verified zeros + `4` omitted; `solidos_totales` computed at runtime).
- **Tier 1 (Primary Anchor):** USDA FoodData Central Foundation Foods `2262075` (*Flaxseed, ground*; `agua: 6.804 g`, `proteinas: 18.0359 g`, `carbohidratos: 34.3551 g`, `grasas_totales: 37.28 g`, `fibra_total: 23.13 g`, all 9 essential AA targets, `omega_3_ala: 19.42 g`, `omega_6_la: 5.265 g`, `vitamina_k: 3.675 µg`, `vitamina_b1`, `vitamina_b3`, `vitamina_b6`, `vitamina_b7: 33.8 µg`, `vitamina_b9: 41.45 µg` [USDA `417`], `calcio`–`selenio: 135.9 µg`, `grasas_saturadas: 3.281 g`) + SR Legacy `169414` (*Seeds, flaxseed*; moisture `6.96 g`, protein `18.29 g` within `1.4%` of `2262075`) for unmeasured gaps (`energia: 534 kcal`, `epa_dha: 0 mg`, `vitamina_a: 0 µg`, `vitamina_d: 0 µg`, `vitamina_c: 0.6 mg`, `vitamina_b2: 0.161 mg`, `vitamina_b5: 0.985 mg`, `vitamina_b12: 0 µg`, `colina: 78.7 mg`, `alcohol: 0 g`, `cafeina: 0 mg`).
  - *Suspicious zero tie-breaker (`vitamina_e`):* Foundation `2262075` reports `0 mg` for alpha-tocopherol, whereas SR Legacy `169414` measures `0.31 mg`; retained `vitamina_e: 0.31 mg` from `169414` per Zero Fabrication & LOQ tie-breaker rule.
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (unprocessed single-ingredient milled flaxseed).
- **Omitted Keys (4 — Zero Fabrication Policy):**
  - `cloruro`, `yodo`, `molibdeno`, `grasas_trans`: Absent in `2262075` and `169414`, and unquantified in CoFID/Frida/NEVO/FDA TDS.
- **Clinical Bioavailability Note (Omega-3 ALA):** Milling/grinding flaxseeds disrupts the hard outer seed coat, allowing digestive lipases to access intracellular ALA (`19.42 g/100 g`) and lignans that otherwise pass largely unabsorbed in whole intact seeds.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `6.804 + 18.0359 + 34.3551 + 37.28 + 2.00 = 98.48 g` (`carbohidratos 34.3551 >= fibra_total 23.13`).
  - Fiber-adjusted Atwater = `18.0359*4 + (34.3551 - 23.13)*4 + 23.13*2 + 37.28*9 = 498.8 kcal` (within `+7.1%` of `534 kcal`).

---

## `poroto_lupin_cocido` — Poroto lupín cocido (`Legumbres` / `Legumbres secas y cocidas`, 100 g edible boiled unsalted portion)
- **Last verified:** 2026-12-14
- **Coverage:** `43 / 50` food keys (`35` non-zero + `8` verified zeros + `7` omitted; `solidos_totales` computed at runtime as `28.92 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `172424` / NDB `16077` (*Lupins, mature seeds, cooked, boiled, without salt*; `agua: 71.08 g`, `energia: 119 kcal`, `proteinas: 15.57 g`, `carbohidratos: 9.88 g`, `grasas_totales: 2.92 g`, `fibra_total: 2.8 g`, all 9 essential AA targets, `omega_3_ala: 0.134 g` [`619`, no GLA], `omega_6_la: 0.597 g` [`618`], `vitamina_a: 0 µg RAE`, `vitamina_d: 0 µg`, `vitamina_c: 1.1 mg`, `vitamina_b1: 0.134 mg`, `vitamina_b2: 0.053 mg`, `vitamina_b3: 0.495 mg`, `vitamina_b5: 0.188 mg`, `vitamina_b6: 0.009 mg`, `vitamina_b9: 59 µg` DFE, `vitamina_b12: 0 µg`, minerals `calcio: 51 mg` through `selenio: 2.6 µg` with unsalted `sodio: 4 mg`, `grasas_saturadas: 0.346 g`, `grasas_trans: 0 g`).
  - *State selection rationale:* Lupin seeds (*Lupinus* spp.) are inedible raw due to bitter quinolizidine alkaloids and require debittering/boiling before consumption. Anchored to `172424` (*without salt*) rather than `173804` (*with salt*, `240 mg` sodium) per Core Rule 2; if commercial brined lupins are consumed, rinsing/salinity differs by brand.
- **Biochemical Zeros:** `epa_dha: 0 mg` (terrestrial *Lupinus* legume lacks marine EPA/DHA pathways), `azucares_anadidos: 0 g` (unprocessed single-ingredient boiled legume), `alcohol: 0 g`, `cafeina: 0 mg` (roasted lupin is naturally caffeine-free).
- **Omitted Keys (7 — Zero Fabrication Policy):**
  - `vitamina_e`, `vitamina_k`, `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`, `colina`: Untracked in USDA `172424` and absent with a matched boiled unsalted lupin moisture/protein baseline in consulted Tier 2 datasets (FSANZ AFCD, CoFID, Frida, NEVO, USDA-FDA-ODS Iodine DB).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `71.08 + 15.57 + 9.88 + 2.92 + 0.49 = 99.94 g` (`carbohidratos 9.88 >= fibra_total 2.8`).
  - Fiber-adjusted Atwater = `15.57*4 + (9.88 - 2.8)*4 + 2.8*2 + 2.92*9 = 122.48 kcal` (within `-2.8%` of `119 kcal`).

---

## `avena_arrollada` — Avena arrollada (tradicional o instantánea seca) (`Cereales` / `Cereales de desayuno y copos`, 100 g dry edible portion)
- **Last verified:** 2026-12-15
- **Coverage:** `47 / 50` food keys (`39` non-zero + `8` verified zeros + `3` omitted; `solidos_totales` computed at runtime as `89.75 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central Foundation Foods `2346396` (*Oats, whole grain, rolled, old fashioned*; `agua: 10.25 g`, `proteinas: 13.4965 g`, `carbohidratos: 68.6576 g`, `grasas_totales: 5.89 g`, `vitamina_b1: 0.4063 mg`, `vitamina_b3: 0.9931 mg`, `vitamina_b6: 0.1346 mg`, `vitamina_b7: 21.9 µg`, `vitamina_b9: 32.03 µg` [USDA `417` = DFE for unfortified grain], minerals `calcio: 45.53 mg` through `selenio: 25.35 µg` and `molibdeno: 160.4 µg`) + SR Legacy `173904` (*Cereals, oats, regular and quick, not fortified, dry*; moisture `10.8 g`, protein `13.2 g` within `2.2%` of `2346396`) for unmeasured gaps (`energia: 379 kcal`, all 9 essential AA targets, `omega_3_ala: 0.1 g`, `omega_6_la: 2.2 g`, `epa_dha: 0 mg`, `fibra_total: 10.1 g`, `vitamina_a: 0 µg`, `vitamina_d: 0 µg`, `vitamina_e: 0.42 mg`, `vitamina_k: 2 µg`, `vitamina_c: 0 mg`, `vitamina_b2: 0.155 mg`, `vitamina_b5: 1.12 mg`, `vitamina_b12: 0 µg`, `colina: 40.4 mg`, `grasas_saturadas: 1.11 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
  - *Processing note:* Regular rolled (*tradicional*) and quick/instant unfortified rolled oats share essentially identical dry 100 g nutrient totals (both are whole groats briefly steamed and rolled to different flake thicknesses); quick flakes hydrate faster and elicit a higher glycemic response than thick rolled oats.
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (unprocessed single-ingredient plain rolled oats).
- **Omitted Keys (3 — Zero Fabrication Policy):** `cloruro`, `yodo`, `grasas_trans` (absent in `2346396` and `173904`; CoFID `porridge oats` omits unfortified chloride/iodine and USDA-FDA-ODS Iodine Release 4 reports only water-cooked oatmeal ranges).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `10.25 + 13.4965 + 68.6576 + 5.89 + 0.92 = 99.21 g` (`carbohidratos 68.6576 >= fibra_total 10.1`).
  - Fiber-adjusted Atwater = `361.4 kcal` (within `4.9%` of `379 kcal`).

---

## `avena_cortada_entera` — Avena cortada / grano entero (steel-cut) (`Cereales` / `Granos y arroces`, 100 g dry edible portion)
- **Last verified:** 2026-12-15
- **Coverage:** `47 / 50` food keys (`39` non-zero + `8` verified zeros + `3` omitted; `solidos_totales` computed at runtime as `89.86 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central Foundation Foods `2346397` (*Oats, whole grain, steel cut*; `agua: 10.14 g`, `proteinas: 12.5112 g`, `carbohidratos: 69.7508 g`, `grasas_totales: 5.8 g`, `vitamina_b1: 0.3338 mg`, `vitamina_b3: 0.9263 mg`, `vitamina_b6: 0.1189 mg`, `vitamina_b7: 22 µg`, `vitamina_b9: 29.99 µg` [USDA `417`], minerals `calcio: 51.34 mg` through `molibdeno: 163.5 µg`) + SR Legacy `173904` gaps (`energia: 379 kcal`, 9 essential AA targets, `omega_3_ala`, `omega_6_la`, `fibra_total: 10.1 g`, vitamins `A`/`D`/`E`/`K`/`C`/`B2`/`B5`/`B12`, `colina`, `grasas_saturadas`, `alcohol`, `cafeina`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (unprocessed whole oat groats cut cleanly into coarse pieces).
- **Omitted Keys (3 — Zero Fabrication Policy):** `cloruro`, `yodo`, `grasas_trans`.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `10.14 + 12.5112 + 69.7508 + 5.8 + 0.98 = 99.19 g` (`carbohidratos 69.7508 >= fibra_total 10.1`).
  - Fiber-adjusted Atwater = `361.0 kcal` (within `5.0%` of `379 kcal`).

---

## `harina_de_avena_integral` — Harina de avena integral (`Cereales` / `Harinas y sémolas`, 100 g dry edible portion)
- **Last verified:** 2026-12-15
- **Coverage:** `47 / 50` food keys (`39` non-zero + `8` verified zeros + `3` omitted; `solidos_totales` computed at runtime as `91.141 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central Foundation Foods `2261421` (*Flour, oat, whole grain*; `agua: 8.859 g`, `proteinas: 13.1688 g`, `carbohidratos: 69.9173 g`, `grasas_totales: 6.309 g`, `fibra_total: 10.5 g`, `vitamina_b1: 0.39 mg`, `vitamina_b2: 0.1613 mg`, `vitamina_b3: 1.945 mg`, `vitamina_b6: 0.1476 mg`, `vitamina_b7: 20.15 µg`, `vitamina_b9: 34.69 µg` [USDA `417`], minerals `calcio: 42.81 mg` through `molibdeno: 125.4 µg`) + SR Legacy `173904` gaps (`energia: 379 kcal`, 9 essential AA targets, `omega_3_ala`, `omega_6_la`, vitamins `A`/`D`/`E`/`K`/`C`/`B5`/`B12`, `colina`, `grasas_saturadas`, `alcohol`, `cafeina`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (100% milled whole-grain oats without added sweeteners).
- **Omitted Keys (3 — Zero Fabrication Policy):** `cloruro`, `yodo`, `grasas_trans`.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `8.859 + 13.1688 + 69.9173 + 6.309 + 0.93 = 99.18 g` (`carbohidratos 69.9173 >= fibra_total 10.5`).
  - Fiber-adjusted Atwater = `368.1 kcal` (within `3.0%` of `379 kcal`).

---

## `avena_cocida_con_agua` — Avena cocida con agua (sin sal) (`Cereales` / `Cereales de desayuno y copos`, 100 g boiled edible portion)
- **Last verified:** 2026-12-15
- **Coverage:** `46 / 50` food keys (`38` non-zero + `8` verified zeros + `4` omitted; `solidos_totales` computed at runtime as `16.39 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `173905` (*Cereals, oats, regular and quick, unenriched, cooked with water (includes boiling and microwaving), without salt*; `agua: 83.61 g`, `energia: 71 kcal`, `proteinas: 2.54 g`, `carbohidratos: 12 g`, `grasas_totales: 1.52 g`, `fibra_total: 1.7 g`, all 9 essential AA targets, `omega_3_ala: 0.018 g`, `omega_6_la: 0.54 g`, `epa_dha: 0 mg`, `vitamina_a: 0 µg`, `vitamina_d: 0 µg`, `vitamina_e: 0.08 mg`, `vitamina_k: 0.3 µg`, `vitamina_c: 0 mg`, `vitamina_b1: 0.076 mg`, `vitamina_b2: 0.016 mg`, `vitamina_b3: 0.225 mg`, `vitamina_b5: 0.311 mg`, `vitamina_b6: 0.005 mg`, `vitamina_b9: 6 µg` DFE, `vitamina_b12: 0 µg`, minerals `calcio: 9 mg` through `selenio: 5.4 µg` with unsalted `sodio: 4 mg`, `colina: 7.4 mg`, `grasas_saturadas: 0.31 g`, `grasas_trans: 0.001 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (plain rolled/quick oats boiled in pure water without added sugar or salt).
- **Omitted Keys (4 — Zero Fabrication Policy):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno` (absent in `173905` and unquantified as exact standardized boiled values without cooking-water dilution assumptions).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `83.61 + 2.54 + 12 + 1.52 + 0.19 = 99.86 g` (`carbohidratos 12 >= fibra_total 1.7`).
  - Fiber-adjusted Atwater = `68.4 kcal` (within `3.7%` of `71 kcal`).

---

## `avena_arrollada_hidratada` — Avena arrollada hidratada (1:3 en agua) (`Cereales` / `Cereales de desayuno y copos`, 100 g cold-soaked edible portion)
- **Last verified:** 2026-12-15
- **Coverage:** `47 / 50` food keys (`39` non-zero + `8` verified zeros + `3` omitted; `solidos_totales` computed at runtime as `22.4375 g`).
- **Hydration Basis & Water-Dilution Proof:** Standard **1:3 cold-soaking ("overnight oats") ratio** (`25 g` dry `avena_arrollada` anchored to Foundation `2346396` + SR Legacy `173904` soaked in `75 g` pure water without heating or discarding soaking water = `100 g` spoonable hydrated oats):
  - `agua: 77.5625 g` (`75 g` added water + `2.5625 g` intrinsic moisture from `25 g` dry rolled oats).
  - All other 46 keys scale strictly by `× 0.25` (`energia: 94.75 kcal`, `proteinas: 3.3741 g`, `carbohidratos: 17.1644 g`, `grasas_totales: 1.4725 g`, `fibra_total: 2.525 g`).
- **Clinical Bioavailability Note (Soaking vs. Cooking):** Unheated soaking avoids thermal degradation of heat-labile thiamine (`B1`) and folate (`B9`), gently swells soluble beta-glucan fiber (improving gastric tolerance), and partially activates endogenous phytase (more effectively when soaked 8–12 h or paired with an acidic medium like yogurt/citrus) without losing water-soluble minerals when all liquid is consumed.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `77.5625 + 3.3741 + 17.1644 + 1.4725 + 0.23 = 99.80 g` (`carbohidratos 17.1644 >= fibra_total 2.525`).
  - Fiber-adjusted Atwater = `90.35 kcal` (within `4.9%` of `94.75 kcal`).

---

## `manzana_cruda` — Manzana cruda (`Frutas` / `Frutas de hueso y pepita`, 100 g edible portion)
- **Last verified:** 2026-12-16
- **Coverage:** `47 / 50` food keys (`36` non-zero + `11` verified zeros + `3` omitted; `solidos_totales` computed at runtime as `14.44 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `171688` (*Apples, raw, with skin*; `agua: 85.56 g`, `energia: 52 kcal`, `proteinas: 0.26 g`, `carbohidratos: 13.81 g`, `grasas_totales: 0.17 g`, all 9 essential AA targets, `omega_3_ala: 0.009 g`, `omega_6_la: 0.043 g`, `epa_dha: 0 mg`, `fibra_total: 2.4 g`, `vitamina_a: 3 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 0.18 mg`, `vitamina_k: 2.2 µg`, `vitamina_c: 4.6 mg`, `vitamina_b1: 0.017 mg`, `vitamina_b2: 0.026 mg`, `vitamina_b3: 0.091 mg`, `vitamina_b5: 0.061 mg`, `vitamina_b6: 0.041 mg`, `vitamina_b9: 3 µg`, `vitamina_b12: 0 µg`, minerals `calcio: 6 mg` through `selenio: 0 µg`, `colina: 3.4 mg`, `grasas_saturadas: 0.028 g`, `grasas_trans: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
- **Tier 2 (Gap Filling):**
  - `yodo` (`0.1 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods (*Apple, red, with peel, raw*, mean `0.1 µg/100 g`, range `0.0–0.6`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (unprocessed single-ingredient raw fruit; intrinsic sugars only).
- **Omitted Keys (3 — Zero Fabrication Policy):** `vitamina_b7`, `cloruro`, `molibdeno` (absent in USDA `171688`/`1750341` and unmeasured in CoFID core tables).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `85.56 + 0.26 + 13.81 + 0.17 + 0.13 = 99.93 g`.
  - Fiber-adjusted Atwater = `53.0 kcal` (within `1.9%` of `52 kcal`).

---

## `leche_entera` — Leche entera (`Lácteos` / `Leches`, 100 g edible portion)
- **Last verified:** 2026-12-16
- **Coverage:** `48 / 50` food keys (`41` non-zero + `7` verified zeros + `2` omitted; `solidos_totales` computed at runtime as `11.9 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central Foundation Foods `746782` (*Milk, whole, 3.25% milkfat, with added vitamin D*; `agua: 88.1 g`, `proteinas: 3.27 g`, `carbohidratos: 4.63 g`, `grasas_totales: 3.2 g`, all 9 essential AA targets, `omega_3_ala: 0.012 g`, `omega_6_la: 0.084 g`, `epa_dha: 1 mg` [`629` EPA `1 mg` + `621` DHA `0 mg`], `vitamina_a: 32 µg RAE`, `vitamina_d: 0.96 µg`, `vitamina_e: 0.05 mg`, `vitamina_b1: 0.056 mg`, `vitamina_b2: 0.138 mg`, `vitamina_b3: 0.105 mg`, `vitamina_b5: 0.362 mg`, `vitamina_b6: 0.061 mg`, `vitamina_b12: 0.54 µg`, `calcio: 123 mg`, `fosforo: 101 mg`, `magnesio: 11.9 mg`, `sodio: 38 mg`, `potasio: 150 mg`, `zinc: 0.42 mg`, `cobre: 0.001 mg`, `selenio: 1.9 µg`, `yodo: 37.9 µg`, `colina: 17.8 mg`, `grasas_saturadas: 1.86 g`, `grasas_trans: 0.112 g` natural ruminant vaccenic acid) + SR Legacy `171265` fallback & suspicious-zero tie-breaker (`energia: 61 kcal`, `fibra_total: 0 g`, `vitamina_k: 0.3 µg`, `vitamina_c: 0 mg`, `vitamina_b9: 5 µg`, `hierro: 0.03 mg`, `manganeso: 0.004 mg`, `alcohol: 0 g`, `cafeina: 0 mg`; moisture `88.13 g` and protein `3.15 g` align within `3.7%`).
- **Tier 2 (Gap Filling):**
  - `molibdeno` (`4 µg`): FDA Total Diet Study (FY2018–2020) whole fluid milk mean (`40 ppb = 4.0 µg/100 g`, range `28–61 ppb`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (plain whole fluid cow milk, intrinsic lactose only).
- **Omitted Keys (2 — Zero Fabrication Policy):** `vitamina_b7`, `cloruro` (absent in USDA `746782`/`171265`).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `88.1 + 3.27 + 4.63 + 3.2 + 0.42 = 99.62 g`.
  - Fiber-adjusted Atwater = `60.4 kcal` (within `1.0%` of `61 kcal`).

---

## `pan_blanco` — Pan blanco (`Cereales` / `Panes y panificados`, 100 g edible portion)
- **Last verified:** 2026-12-16
- **Coverage:** `47 / 50` food keys (`39` non-zero + `8` verified zeros + `3` omitted; `solidos_totales` computed at runtime as `63.58 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `174924` (*Bread, white, commercially prepared (includes soft bread crumbs)*; `agua: 36.42 g`, `energia: 266 kcal`, `proteinas: 8.85 g`, `carbohidratos: 49.42 g`, `grasas_totales: 3.33 g`, `omega_3_ala: 0.166 g`, `omega_6_la: 1.425 g`, `epa_dha: 1 mg` [`629` EPA `1 mg` + `621` DHA `0 mg`], `fibra_total: 2.7 g`, `vitamina_a: 0 µg`, `vitamina_d: 0 µg`, `vitamina_e: 0.22 mg`, `vitamina_k: 0.2 µg`, `vitamina_c: 0 mg`, `vitamina_b1: 0.533 mg`, `vitamina_b2: 0.243 mg`, `vitamina_b3: 4.78 mg`, `vitamina_b5: 0.536 mg`, `vitamina_b6: 0.087 mg`, `vitamina_b9: 171 µg`, `vitamina_b12: 0 µg`, minerals `calcio: 144 mg` through `selenio: 22 µg`, `colina: 14.6 mg`, `grasas_saturadas: 0.698 g`, `grasas_trans: 0.027 g`, `alcohol: 0 g`, `cafeina: 0 mg`) + Foundation `2758993` (*Bread, white, commercial*) fallback for all 9 essential AA targets and `vitamina_b7: 2.483 µg`.
- **Tier 2 (Gap Filling):**
  - `yodo` (`1.8 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods (*Bread, white, enriched, pre-sliced*, standard without iodate dough conditioner, mean `1.8 µg/100 g`).
- **Omitted Keys (3 — Zero Fabrication Policy):** `cloruro`, `molibdeno`, `azucares_anadidos` (added sugar varies widely between bakery French bread and commercial sliced sandwich bread; omitted rather than guessed).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `36.42 + 8.85 + 49.42 + 3.33 + 0.89 = 98.91 g`.
  - Fiber-adjusted Atwater = `257.6 kcal` (within `3.2%` of `266 kcal`).

---

## `pollo_cocido` — Pollo cocido (`Carnes` / `Aves`, 100 g edible portion)
- **Last verified:** 2026-12-16
- **Coverage:** `45 / 50` food keys (`37` non-zero + `8` verified zeros + `5` omitted; `solidos_totales` computed at runtime as `40.55 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `171450` (*Chicken, broilers or fryers, meat and skin, cooked, roasted*, unsalted; `agua: 59.45 g`, `energia: 239 kcal`, `proteinas: 27.3 g`, `carbohidratos: 0 g`, `grasas_totales: 13.6 g`, all 9 essential AA targets, `omega_3_ala: 0.11 g`, `omega_6_la: 2.57 g`, `epa_dha: 50 mg` [`629` EPA `10 mg` + `621` DHA `40 mg`], `fibra_total: 0 g`, `vitamina_a: 48 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 0.27 mg`, `vitamina_k: 2.4 µg`, `vitamina_c: 0 mg`, `vitamina_b1: 0.063 mg`, `vitamina_b2: 0.168 mg`, `vitamina_b3: 8.487 mg`, `vitamina_b5: 1.03 mg`, `vitamina_b6: 0.4 mg`, `vitamina_b9: 5 µg`, `vitamina_b12: 0.3 µg`, minerals `calcio: 15 mg` through `selenio: 23.9 µg`, `colina: 65.9 mg`, `grasas_saturadas: 3.79 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (plain roasted chicken without glaze or marinade).
- **Omitted Keys (5 — Zero Fabrication Policy):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`, `grasas_trans` (absent in USDA `171450`; plain chicken iodine falls below LOQ in USDA-FDA-ODS).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `59.45 + 27.3 + 0 + 13.6 + 0.53 = 100.88 g`.
  - Fiber-adjusted Atwater = `231.6 kcal` (within `3.2%` of `239 kcal`).

---

## `queso_fresco` — Queso fresco (`Lácteos` / `Quesos`, 100 g edible portion)
- **Last verified:** 2026-12-16
- **Coverage:** `38 / 50` food keys (`31` non-zero + `7` verified zeros + `12` omitted; `solidos_totales` computed at runtime as `48.6 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `172223` (*Cheese, fresh, queso fresco*; `agua: 51.4 g`, `energia: 299 kcal`, `proteinas: 18.1 g`, `carbohidratos: 2.98 g`, `grasas_totales: 23.8 g`, `omega_3_ala: 0.099 g`, `omega_6_la: 0.591 g`, `epa_dha: 11 mg` [`629` EPA `8 mg` + `621` DHA `3 mg`], `fibra_total: 0 g`, `vitamina_a: 224 µg RAE`, `vitamina_d: 2.7 µg`, `vitamina_e: 0.37 mg`, `vitamina_k: 1 µg`, `vitamina_c: 0 mg`, `vitamina_b1: 0.042 mg`, `vitamina_b2: 0.173 mg`, `vitamina_b3: 0.027 mg`, `vitamina_b5: 0.358 mg`, `vitamina_b6: 0.076 mg`, `vitamina_b9: 7 µg`, `vitamina_b12: 1.68 µg`, minerals `calcio: 566 mg` through `selenio: 19.3 µg`, `colina: 12.5 mg`, `grasas_saturadas: 12.9 g`, `grasas_trans: 0.834 g`, `alcohol: 0 g`, `cafeina: 0 mg`) + Foundation `2647442` (*Cheese, queso fresco, solid*) fallback for `yodo: 79.9 µg`.
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (traditional fresh unflavored cheese, intrinsic lactose only).
- **Omitted Keys (12 — Zero Fabrication Policy):** 9 essential amino acids (`histidina` through `valina`), `vitamina_b7`, `cloruro`, and `molibdeno` were not directly assayed in `172223`/`2647442` and are omitted per Zero Fabrication Policy (no `Na * 1.54` estimation).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `51.4 + 18.1 + 2.98 + 23.8 + 1.86 = 98.14 g`.
  - Fiber-adjusted Atwater = `298.5 kcal` (within `0.2%` of `299 kcal`).

---

## `tomate_crudo` — Tomate crudo (`Verduras` / `Hortalizas de fruto`, 100 g edible portion)
- **Last verified:** 2026-12-16
- **Coverage:** `46 / 50` food keys (`35` non-zero + `11` verified zeros + `4` omitted; `solidos_totales` computed at runtime as `5.5 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `170457` (*Tomatoes, red, ripe, raw, year round average*; `agua: 94.5 g`, `energia: 18 kcal`, `proteinas: 0.88 g`, `carbohidratos: 3.89 g`, `grasas_totales: 0.2 g`, all 9 essential AA targets, `omega_3_ala: 0.003 g`, `omega_6_la: 0.08 g`, `epa_dha: 0 mg`, `fibra_total: 1.2 g`, `vitamina_a: 42 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 0.54 mg`, `vitamina_k: 7.9 µg`, `vitamina_c: 13.7 mg`, `vitamina_b1: 0.037 mg`, `vitamina_b2: 0.019 mg`, `vitamina_b3: 0.594 mg`, `vitamina_b5: 0.089 mg`, `vitamina_b6: 0.08 mg`, `vitamina_b9: 15 µg`, `vitamina_b12: 0 µg`, minerals `calcio: 10 mg` through `selenio: 0 µg`, `colina: 6.7 mg`, `grasas_saturadas: 0.028 g`, `grasas_trans: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (fresh raw unprocessed tomato).
- **Omitted Keys (4 — Zero Fabrication Policy):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno` (absent in USDA `170457` and unmeasured in CoFID/USDA-FDA-ODS for raw fresh tomato).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `94.5 + 0.88 + 3.89 + 0.2 + 0.29 = 99.76 g`.
  - Fiber-adjusted Atwater = `18.5 kcal` (within `2.6%` of `18 kcal`).

---

## `papa_hervida` — Papa hervida (`Tubérculos y raíces` / `Tubérculos`, 100 g boiled edible portion)
- **Last verified:** 2026-12-16
- **Coverage:** `46 / 50` food keys (`36` non-zero + `10` verified zeros + `4` omitted; `solidos_totales` computed at runtime as `23.0 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `170438` (*Potatoes, boiled, cooked in skin, flesh, without salt*; `agua: 77 g`, `energia: 87 kcal`, `proteinas: 1.87 g`, `carbohidratos: 20.1 g`, `grasas_totales: 0.1 g`, all 9 essential AA targets, `omega_3_ala: 0.01 g`, `omega_6_la: 0.032 g`, `epa_dha: 0 mg`, `fibra_total: 1.8 g`, `vitamina_a: 0 µg`, `vitamina_d: 0 µg`, `vitamina_e: 0.01 mg`, `vitamina_k: 2.2 µg`, `vitamina_c: 13 mg`, `vitamina_b1: 0.106 mg`, `vitamina_b2: 0.02 mg`, `vitamina_b3: 1.44 mg`, `vitamina_b5: 0.52 mg`, `vitamina_b6: 0.299 mg`, `vitamina_b9: 10 µg`, `vitamina_b12: 0 µg`, minerals `calcio: 5 mg` through `selenio: 0.3 µg`, `colina: 13.5 mg`, `grasas_saturadas: 0.026 g`, `grasas_trans: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (plain unsalted boiled potato).
- **Omitted Keys (4 — Zero Fabrication Policy):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno` (absent in USDA `170438` and unmeasured for unsalted boiled potato in consulted Tier 2 datasets).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `77 + 1.87 + 20.1 + 0.1 + 0.45 = 99.52 g`.
  - Fiber-adjusted Atwater = `85.2 kcal` (within `2.1%` of `87 kcal`).

---

## `aceite_de_oliva` — Aceite de oliva (`Grasas y aceites` / `Aceites vegetales`, 100 g edible portion)
- **Last verified:** 2026-12-16
- **Coverage:** `47 / 50` food keys (`12` non-zero + `35` verified zeros + `3` omitted; `solidos_totales` computed at runtime as `100.0 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy `171413` (*Oil, olive, salad or cooking*; `agua: 0 g`, `energia: 884 kcal`, `proteinas: 0 g`, `carbohidratos: 0 g`, `grasas_totales: 100 g`, all 9 essential AA targets: `0 mg`, `omega_3_ala: 0.761 g`, `omega_6_la: 9.76 g`, `epa_dha: 0 mg`, `fibra_total: 0 g`, `vitamina_a: 0 µg`, `vitamina_d: 0 µg`, `vitamina_e: 14.4 mg`, `vitamina_k: 60.2 µg`, `vitamina_c: 0 mg`, B vitamins `B1–B6, B9, B12: 0`, minerals `calcio: 1 mg`, `hierro: 0.56 mg`, `sodio: 2 mg`, `potasio: 1 mg`, others `0`, `colina: 0.3 mg`, `grasas_saturadas: 13.8 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
- **Tier 2 (Gap Filling) & Biochemical Zeros:**
  - `yodo` (`0.3 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods (*Oil, olive*, mean `0.3 µg/100 g`, range `0.1–0.5`).
  - `vitamina_b7: 0 µg` (water-soluble B vitamin, absent in pure 100% lipid oil), `azucares_anadidos: 0 g` (pure single-ingredient vegetable oil).
- **Omitted Keys (3 — Zero Fabrication Policy):** `cloruro`, `molibdeno`, `grasas_trans` (absent in USDA `171413`).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `0 + 0 + 0 + 100 + 0.004 = 100.00 g`.
  - Atwater = `900.0 kcal` (within `1.8%` of `884 kcal`).

---

## `alga_nori_deshidratada` — Alga marina nori deshidratada (`Hongos y algas` / `Algas marinas`, 100 g dried/toasted edible portion)
- **Last verified:** 2026-12-16
- **Coverage:** `47 / 50` food keys (`43` non-zero + `4` verified zeros + `3` omitted; `solidos_totales` computed at runtime as `97.7 g`).
- **Tier 1 / Official National Primary Anchor:** Japanese Ministry of Education, Culture, Sports, Science and Technology (MEXT) *Standard Tables of Food Composition in Japan (2020 / 8th Revised Edition & 2023 Supplement)*, Food No. **`09004`** (*Amanori, yakinori* — dried toasted purple laver sheets, *Pyropia/Porphyra* spp.; chosen over USDA FNDDS `2709988` generic composite seaweed and SR Legacy `168458` raw wet laver because `09004` directly assays commercial ready-to-eat dehydrated nori sheets):
  - Proximates: `agua: 2.3 g`, `energia: 297 kcal`, `proteinas: 41.4 g`, `carbohidratos: 44.3 g`, `grasas_totales: 3.7 g`, `fibra_total: 36 g`.
  - Essential amino acids (MEXT `09004` Amino Acid Table, mg/100 g): `histidina: 620`, `isoleucina: 1500`, `leucina: 2800`, `lisina: 2000`, `metionina_cisteina: 1460` (`Met 840 + Cys 620`), `fenilalanina_tirosina: 2800` (`Phe 1500 + Tyr 1300`), `treonina: 2100`, `triptofano: 520`, `valina: 2400` (9-AA sum `16.20 g / 41.4 g = 39.1%`).
  - Fatty acids (MEXT `09004` Fatty Acid Table): `grasas_saturadas: 0.55 g`, `omega_3_ala: 0.004 g` (`4 mg`), `omega_6_la: 0.039 g` (`39 mg`), `epa_dha: 1200 mg` (`1,200 mg` EPA; DHA not detected).
  - Vitamins: `vitamina_a: 2300 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 4.6 mg` (α-tocopherol), `vitamina_k: 390 µg`, `vitamina_c: 210 mg`, `vitamina_b1: 0.69 mg`, `vitamina_b2: 2.33 mg`, `vitamina_b3: 12 mg` (preformed niacin), `vitamina_b5: 1.18 mg`, `vitamina_b6: 0.59 mg`, `vitamina_b7: 47 µg`, `vitamina_b9: 1900 µg`, `vitamina_b12: 56.7 µg`.
  - Minerals: `calcio: 280 mg`, `fosforo: 700 mg`, `magnesio: 300 mg`, `sodio: 530 mg`, `potasio: 2400 mg`, `hierro: 11 mg`, `zinc: 3.6 mg`, `cobre: 0.55 mg`, `manganeso: 3.72 mg`, `selenio: 9 µg`, `yodo: 2100 µg` (aligned with USDA-FDA-ODS Iodine Database dried nori ~`2,317 µg/100 g`), `molibdeno: 220 µg`.
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (plain unseasoned dried/toasted nori sheets — *yakinori*, not sweetened *ajitsuke-nori*), `alcohol: 0 g`, `cafeina: 0 mg`.
- **Omitted Keys (3 — Zero Fabrication Policy):** `cloruro`, `colina`, `grasas_trans` (not directly assayed in MEXT `09004`).
- **Clinical & Bioavailability Notes:**
  - Unlike spirulina (predominantly inactive pseudovitamin B12), dried purple laver (*Porphyra/Pyropia* nori) contains predominantly **biologically active vitamin B12** (Watanabe et al. 2014, *Nutrients* `6(5):1861–1873`).
  - Typical serving weight is `2.5–3 g` (1 standard nori sheet ≈ `63 µg` iodine, `1.7 µg` B12, `36 mg` EPA, `6.6 µg` molybdenum). Because `100 g` provides `2,100 µg` iodine (exceeding the adult UL of `1,100 µg/día`), practical portions of 1–3 sheets (`3–9 g`) keep iodine safely within DRI ranges.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `2.3 + 41.4 + 44.3 + 3.7 + 4.23 = 95.93 g` (`carbohidratos 44.3 >= fibra_total 36`).
  - Fiber-adjusted Atwater = `41.4*4 + (44.3 - 36)*4 + 36*2 + 3.7*9 = 304.1 kcal` (within `-2.3%` of `297 kcal`).

---

## `leche_en_polvo_franz` — Leche en polvo Franz (`Lácteos` / `Leches`, 100 g dry powder)
- **Last verified:** 2026-12-17
- **Coverage:** `14 / 50` food keys (`9` non-zero + `5` verified zeros + `36` omitted; `solidos_totales` computed at runtime when `agua` is present).
- **Tier 1 (Primary Label Source):** Official package nutrition facts panel for **Leche en polvo Franz** (Argentina, fortificada con Vitamina C, Hierro y Zinc según **Artículo 1387 del C.A.A.**; `Porción: 25 g (4 cucharas de sopa)` = `200 ml` reconstituida; `32 porciones` / envase `800 g`; `"Por 100 g"` column cross-checked against `"Por porción de 200 ml"` `× 4` and `% VD`):
  - Proximates & non-essentials: `energia: 508 kcal` (`2120 kJ`; `127 kcal × 4`), `proteinas: 26 g` (`6.5 g × 4`), `carbohidratos: 40 g` (`10 g × 4`, with `Azúcares totales: 40 g` and `azucares_anadidos: 0 g`), `grasas_totales: 27 g` (`6.7 g × 4 ≈ 27 g`), `grasas_saturadas: 12 g` (`3 g × 4`), `grasas_trans: 0 g` (Mercosur Res. GMC 46/03 `-` = no aporta cantidades significativas, `< 0.2 g`/porción), `fibra_total: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`.
  - Fortified micronutrients & minerals declared: `vitamina_c: 100 mg` (`25 mg × 4`, `55%` VD sobre IDR `45 mg`), `sodio: 376 mg` (`94 mg × 4`, `4%` VD sobre `2400 mg`), `hierro: 12 mg` (`3 mg × 4`, `21%` VD sobre IDR `14 mg`), `zinc: 9 mg` (`2.3 mg × 4 ≈ 9 mg`, `33%` VD sobre IDR `7 mg`).
  - *Pruned non-DRI label entry (not stored in 51-nutrient model):* `Azúcares totales` (`40 g/100 g`).
- **Omitted Keys (36 — Zero Fabrication Policy):**
  - `agua`: Not declared on the nutrition panel; omitted rather than estimating moisture.
  - `histidina`–`valina` (9 essential AA targets), `omega_3_ala`, `omega_6_la`, `epa_dha`, `vitamina_a`, `vitamina_d`, `vitamina_e`, `vitamina_k`, `vitamina_b1`–`vitamina_b12`, `calcio`, `fosforo`, `magnesio`, `potasio`, `cloruro`, `cobre`, `manganeso`, `selenio`, `yodo`, `molibdeno`, `colina`: Saturated fat is `12 g / 27 g` total fat (`44.4%`, notably lower than pure bovine milk fat's ~`62.5%` / `16.7 g` in USDA `173454`), indicating a commercial/modified formulation whose unphotographed ingredient list and undeclared mineral/vitamin levels cannot be safely extrapolated from USDA plain whole milk powder. Omitted per Zero Fabrication Policy so the UI surfaces `Sin dato` transparently.
- **Mass & Energy Cross-Checks:**
  - Mass balance (declared macros + minerals): `26 + 40 + 27 + 0.397 = 93.40 g` (within `90–103 g`, leaving ~`6.6 g` for moisture + undeclared milk ash).
  - Atwater = `26*4 + 40*4 + 27*9 = 104 + 160 + 243 = 507.0 kcal` (within `0.2%` of declared `508 kcal`).

---

## `alga_kombu_deshidratada` — Alga marina kombu deshidratada (`Hongos y algas` / `Algas marinas`, 100 g dried edible portion)
- **Last verified:** 2026-12-19
- **Coverage:** `47 / 50` food keys (`42` non-zero + `5` verified zeros + `3` omitted; `solidos_totales` computed at runtime as `90.5 g`).
- **Tier 1 / Official National Primary Anchor:** Japanese Ministry of Education, Culture, Sports, Science and Technology (MEXT) *Standard Tables of Food Composition in Japan (2020 / 8th Revised Edition & 2023 Supplement)*, Food No. **`09017`** (*まこんぶ・素干し・乾 / ma-kombu, sun-dried*, *Saccharina japonica* [syn. *Laminaria japonica*]):
  - Proximates: `agua: 9.5 g`, `energia: 170 kcal` (`703 kJ`), `proteinas: 5.8 g` (N×6.25; amino-acid-sum true protein is `5.1 g`), `carbohidratos: 64.3 g` (total by difference, comprising `9.7 g` available carbohydrates, `23.4 g` sugar alcohols/mannitol, and `32.1 g` dietary fiber), `grasas_totales: 1.3 g` (TAG-equiv `1.0 g`, total fatty acids `0.96 g`), `fibra_total: 32.1 g` (AOAC 2011.25). Ash = `19.1 g`.
  - Essential amino acids (MEXT `09017` Amino Acid Table, mg/100 g edible portion): `histidina: 94`, `isoleucina: 190`, `leucina: 340`, `lisina: 240`, `metionina_cisteina: 210` (`Met 90 + Cys 120`), `fenilalanina_tirosina: 330` (`Phe 210 + Tyr 120`), `treonina: 260`, `triptofano: 63`, `valina: 270` (9-AA sum `1.997 g / 5.8 g = 34.4%`).
  - Fatty acids (MEXT `09017` Fatty Acid Table, per 100 g edible portion): `grasas_saturadas: 0.35 g`, `omega_3_ala: 0.021 g` (`21 mg`), `omega_6_la: 0.077 g` (`77 mg`), `epa_dha: 51 mg` (`EPA 51 mg`; DHA not detected).
  - Vitamins: `vitamina_a: 130 µg RAE` (`β-carotene: 1,600 µg`, retinol `0 µg`), `vitamina_d: 0 µg` (`(0)` estimated zero), `vitamina_e: 2.6 mg` (α-tocopherol), `vitamina_k: 110 µg`, `vitamina_c: 29 mg`, `vitamina_b1: 0.26 mg`, `vitamina_b2: 0.31 mg`, `vitamina_b3: 1.3 mg` (preformed niacin; niacin equiv w/ Trp = `2.3 mg`), `vitamina_b5: 0.35 mg`, `vitamina_b6: 0.03 mg`, `vitamina_b7: 9.7 µg`, `vitamina_b9: 240 µg`, `vitamina_b12: 0 µg` (`(0)` estimated zero).
  - Minerals: `calcio: 780 mg`, `fosforo: 180 mg`, `magnesio: 530 mg`, `sodio: 2600 mg` (`6.6 g` salt equiv), `potasio: 6100 mg`, `hierro: 3.2 mg`, `zinc: 0.9 mg`, `cobre: 0.11 mg`, `manganeso: 0.21 mg`, `selenio: 2 µg`, `yodo: 200000 µg` (`200 mg / 100 g`), `molibdeno: 11 µg`.
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (plain unseasoned sun-dried *ma-kombu*, not seasoned *shio-kombu*/*tsukudani*), `alcohol: 0 g`, `cafeina: 0 mg`.
- **Omitted Keys (3 — Zero Fabrication Policy):** `cloruro`, `colina`, `grasas_trans` (not directly assayed in MEXT `09017`; industrial Norwegian *Saccharina latissima* datasheets showing 34–38% ash do not align with Japanese *ma-kombu* `19.1 g` ash).
- **Clinical & Safety Notes:**
  - **Extreme Iodine Density:** `100 g` dry *ma-kombu* contains **`200,000 µg` (`200 mg`) of iodine**, meaning **just `1 g` dry supplies `~2,000 µg`** (exceeding the adult Tolerable Upper Intake Level `UL = 1,100 µg/día` NASEM / `600 µg/día` EFSA). In traditional Japanese cooking, kombu is primarily infused into *dashi* broth (and discarded or eaten in sub-gram slivers); soaking/boiling leaches a large fraction of water-soluble iodine, sodium, and potassium into the broth.
  - **Mannitol & Energy:** The white powdery coating on dried kombu is largely **mannitol** (`23.4 g/100 g`), a natural sugar alcohol (~`2 kcal/g`) responsible for kombu's subtle sweetness alongside glutamic acid (umami). `validate-food-entry.mjs` adjusts Atwater via `DOCUMENTED_POLYOLS_G` (`23.4 g`).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `9.5 + 5.8 + 64.3 + 1.3 + 10.39 = 91.29 g` (proximate + MEXT `19.1 g` ash = `100.0 g` exact).
  - Polyol- and fiber-adjusted Atwater = `5.8*4 + (64.3 - 32.1 - 23.4)*4 + (32.1 + 23.4)*2 + 1.3*9 = 23.2 + 35.2 + 111.0 + 11.7 = 181.1 kcal` (within `6.1%` of MEXT `170 kcal`).

---

## `alga_wakame_deshidratada` — Alga marina wakame deshidratada (`Hongos y algas` / `Algas marinas`, 100 g dried edible portion)
- **Last verified:** 2026-12-21
- **Coverage:** `47 / 50` food keys (`43` non-zero + `4` verified zeros + `3` omitted; `solidos_totales` computed at runtime as `88.7 g`).
- **Tier 1 / Official National Primary Anchor:** Japanese Ministry of Education, Culture, Sports, Science and Technology (MEXT) *Standard Tables of Food Composition in Japan (2020 / 8th Revised Edition & 2023 Supplement)*, Food No. **`09040`** (*わかめ・乾燥わかめ・素干し / wakame, dried, sun-dried*, *Undaria pinnatifida*):
  - *Selection rationale:* Matches plain unblanched/unseasoned sun-dried wakame consistently with `alga_nori_deshidratada` (`09004`) and `alga_kombu_deshidratada` (`09017`). By contrast, MEXT `09044` (*カットわかめ・乾* — industrially blanched, salted, and cut dried wakame) loses potassium (`6,000 → 430 mg`), vitamin C (`19 → 0 mg`), and folate (`320 → 18 µg`) while spiking sodium (`6,400 → 9,300 mg`).
  - Proximates: `agua: 11.3 g`, `energia: 172 kcal`, `proteinas: 14.4 g`, `carbohidratos: 39.6 g`, `grasas_totales: 2.6 g`, `fibra_total: 29.8 g` (AOAC 2011.25). Ash = `32.2 g`.
  - Essential amino acids (MEXT `09040` Amino Acid Table, mg/100 g edible portion; estimated values derived from wakame reference profile): `histidina: 290`, `isoleucina: 650`, `leucina: 1200`, `lisina: 820`, `metionina_cisteina: 520` (`Met 370 + Cys 150`; MEXT displays rounded SAA sum `510`), `fenilalanina_tirosina: 1100` (`Phe 720 + Tyr 380`), `treonina: 720`, `triptofano: 250`, `valina: 840` (9-AA sum `6.39 g / 14.4 g = 44.4%`).
  - Fatty acids (MEXT `09040` Fatty Acid Table, per 100 g edible portion): `grasas_saturadas: 0.16 g`, `omega_3_ala: 0.12 g` (`120 mg`), `omega_6_la: 0.074 g` (`74 mg`), `epa_dha: 150 mg` (`EPA 150 mg`; `DHA 0 mg`).
  - Vitamins: `vitamina_a: 370 µg RAE` (`β-carotene: 4,400 µg`), `vitamina_d: 0 µg` (`(0)` estimated zero), `vitamina_e: 1.2 mg` (α-tocopherol), `vitamina_k: 890 µg`, `vitamina_c: 19 mg`, `vitamina_b1: 0.36 mg`, `vitamina_b2: 1.01 mg`, `vitamina_b3: 9.1 mg` (preformed niacin; niacin equiv w/ Trp = `13.4 mg`), `vitamina_b5: 0.47 mg`, `vitamina_b6: 0.11 mg`, `vitamina_b7: 23.3 µg`, `vitamina_b9: 320 µg`, `vitamina_b12: 0.2 µg`.
  - Minerals: `calcio: 830 mg`, `fosforo: 350 mg`, `magnesio: 1000 mg`, `sodio: 6400 mg` (`16.2 g` salt equiv), `potasio: 6000 mg`, `hierro: 5.8 mg`, `zinc: 1 mg`, `cobre: 0.06 mg`, `manganeso: 0.38 mg`, `selenio: 6 µg`, `yodo: 10000 µg` (`10 mg / 100 g`), `molibdeno: 20 µg`.
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (plain unseasoned sun-dried wakame), `alcohol: 0 g`, `cafeina: 0 mg`.
- **Omitted Keys (3 — Zero Fabrication Policy):** `cloruro`, `colina`, `grasas_trans` (not directly assayed in MEXT `09040`).
- **Clinical & Practical Notes:**
  - **Iodine & Sodium:** `100 g` dry contains `10,000 µg` iodine (~`20×` less than kombu, `~4.8×` more than nori) and `6,400 mg` sodium. A realistic serving (`2–5 g` dry, which rehydrates to ~`20–40 g` in miso soup or salad) supplies **`200–500 µg` iodine** and **`128–320 mg` sodium**.
  - **Blanched Cut Commercial Wakame (`09044`):** Commercially blanched/salted cut wakame (`カットわかめ`) differs substantially on water-soluble electrolytes and vitamins (`Na 9,300 mg`, `K 430 mg`, `Vit C 0 mg`, `B9 18 µg`, `Vit K 1,600 µg`).
- **Mass & Energy Cross-Checks:**
  - Mass balance (stored keys): `11.3 + 14.4 + 39.6 + 2.6 + 14.60 = 82.50 g` (`totalMass < 90 g` warning purely reflects `~17.6 g` unstored marine ash anions — primarily chloride and sulfates — since MEXT proximates `67.9 g` + ash `32.2 g` = `100.1 g`).
  - Fiber-adjusted Atwater = `14.4*4 + (39.6 - 29.8)*4 + 29.8*2 + 2.6*9 = 179.8 kcal` (within `4.3%` of MEXT `172 kcal`).

---

## `sal_de_mesa` — Sal de mesa (`Condimentos y especias` / `Sales y vinagres`, 100 g edible portion)
- **Last verified:** 2026-12-22
- **Coverage:** `49 / 50` food keys (`8` non-zero + `41` verified zeros + `1` omitted; `solidos_totales` computed at runtime as `99.58 g`).
- **Tier 1 (Primary Multi-Sample Analytical Anchor):** USDA FoodData Central Foundation Foods **`746775`** (*"Salt, table, iodized"*, multi-brand U.S. composite, `n = 19` moisture / `n = 24` ICP mineral assays):
  - Moisture & Ash: `agua: 0.42 g` (`n = 19`, range `0–1.05 g`), Ash `99.0 g`.
  - Minerals: `calcio: 50 mg` (`n = 24`, median `45 mg`, range `0–125 mg`, primarily calcium silicate anti-caking agent), `fosforo: 0 mg`, `magnesio: 0 mg` (`24/24` samples `0`), `sodio: 38700 mg` (`n = 24`, range `37,200–40,700 mg`, ~98.4% NaCl purity), `potasio: 2 mg` (`n = 24`, range `0–53 mg`, trace / potassium iodide), `hierro: 0 mg` (`24/24` samples `0`), `zinc: 0 mg` (`24/24` samples `0`), `cobre: 0 mg` (`24/24` samples `0`), `manganeso: 0.032 mg` (`n = 24`), `yodo: 5080 µg` (`n = 24`, median `5,040 µg`, range `3,410–7,430 µg`).
  - *Suspicious-zero audit (`746775` vs. `173468`):* Older SR Legacy `173468` lists minor trace impurities (`magnesio: 1 mg`, `hierro: 0.33 mg`, `zinc: 0.1 mg`, `cobre: 0.03 mg`). Retained `746775` values (`0`) because all `n = 24` ICP assays of modern refined vacuum-pan table salt confirmed `< LOQ` (`min = 0, max = 0`), matching UK CoFID `17-367`.
- **Tier 1 (Fallback Anchor):** USDA SR Legacy **`173468`** (*"Salt, table"*):
  - Proximates & organic zeros (`agua = 0.2 g` in `173468`, aligned with `746775`): `energia: 0 kcal`, `proteinas: 0 g`, `carbohidratos: 0 g`, `grasas_totales: 0 g`, all 9 essential AA pairs (`0 mg`), `omega_3_ala: 0 g`, `omega_6_la: 0 g`, `epa_dha: 0 mg`, `fibra_total: 0 g`, `vitamina_a: 0 µg`, `vitamina_d: 0 µg`, `vitamina_e: 0 mg`, `vitamina_k: 0 µg`, `vitamina_c: 0 mg`, `vitamina_b1`–`vitamina_b6: 0 mg`, `vitamina_b9: 0 µg`, `vitamina_b12: 0 µg`, `colina: 0 mg`, `grasas_saturadas: 0 g`, `grasas_trans: 0 g`, `azucares_anadidos: 0 g` (`Total Sugars = 0 g` in pure mineral salt), `alcohol: 0 g`, `cafeina: 0 mg`, and trace `selenio: 0.1 µg`.
- **Tier 2 (Gap Filling):**
  - `cloruro` (`59900 mg`), `vitamina_b7` (`0 µg`): UK **McCance & Widdowson CoFID `17-367`** (*"Salt, table"*, sodium `39,300 mg` within `1.5%` of `746775`, chloride `59,900 mg` within `0.4%` of pure NaCl stoichiometry `38,700 × 35.453 / 22.99 = 59,677 mg`, and verified `0 µg` biotin consistent with inorganic mineral salt).
- **Omitted Keys (1 — Zero Fabrication Policy):**
  - `molibdeno`: Untracked in USDA `746775`, `173468`, CoFID `17-367`, and accessible FDA TDS salt reports; omitted rather than assuming `0`.
- **Clinical & Regional Context (Iodine & Sodium):**
  - **Iodized vs. Non-Iodized Salt:** This entry represents standard **iodized table salt** (`5,080 µg/100 g` in `746775`, ≈ `50.8 µg` per `1 g` pinch, ≈ `254 µg` per `5 g` teaspoon). Under Argentine mandatory universal salt iodization (**Ley 17.259 / CAA Art. 1272**, `1:30,000` = `~3,333 µg/100 g`), commercial table salt supplies ~`33 µg` iodine/g, whereas specialty **uniodized** coarse/*parrillera*/kosher/sea salts provide `~0 µg`.
  - **Sodium / CDRR:** `100 g` supplies `38,700 mg` sodium; practical culinary pinches (`1–5 g`) supply **`387–1,935 mg` sodium** (vs. OMS `<2,000 mg/día` and NASEM CDRR `2,300 mg/día`) and **`599–2,995 mg` chloride**.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `0.42 (agua) + 38.70 (Na) + 59.90 (Cl) + 0.05 (Ca) + 0.002 (K) + 0.005 (I) = 99.08 g` (matches `746775` Water `0.42 g` + Ash `99.0 g` = `99.42 g` within `0.34%`).
  - Atwater energy = `0.0 kcal` (exact match to `0 kcal`).

---

## `perejil_fresco` — Perejil fresco (crudo) (`Condimentos y especias` / `Especias y hierbas aromáticas`, 100 g edible raw portion)
- **Last verified:** 2026-12-23
- **Coverage:** `46 / 50` food keys (`40` non-zero + `6` verified zeros + `4` omitted; `solidos_totales` computed at runtime as `12.29 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy **`170416`** (*"Parsley, fresh"*, *Petroselinum crispum*; `agua: 87.71 g`, `energia: 36 kcal`, `proteinas: 2.97 g`, `carbohidratos: 6.33 g`, `grasas_totales: 0.79 g`, all 9 essential AA targets [`histidina: 61`, `isoleucina: 118`, `leucina: 204`, `lisina: 181`, `metionina_cisteina: 56` (`Met 42 + Cys 14`), `fenilalanina_tirosina: 227` (`Phe 145 + Tyr 82`), `treonina: 122`, `triptofano: 45`, `valina: 172`], `omega_3_ala: 0.008 g` [USDA `619`], `omega_6_la: 0.115 g` [USDA `618`], `epa_dha: 0 mg`, `fibra_total: 3.3 g`, `vitamina_a: 421 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 0.75 mg`, `vitamina_k: 1640 µg`, `vitamina_c: 133 mg`, `vitamina_b1: 0.086 mg`, `vitamina_b2: 0.098 mg`, `vitamina_b3: 1.313 mg`, `vitamina_b5: 0.4 mg`, `vitamina_b6: 0.09 mg`, `vitamina_b9: 152 µg` DFE, `vitamina_b12: 0 µg`, minerals `calcio: 138 mg`, `fosforo: 58 mg`, `magnesio: 50 mg`, `sodio: 56 mg`, `potasio: 554 mg`, `hierro: 6.2 mg`, `zinc: 1.07 mg`, `cobre: 0.149 mg`, `manganeso: 0.16 mg`, `selenio: 0.1 µg`, `colina: 12.8 mg`, `grasas_saturadas: 0.132 g`, `grasas_trans: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (single-ingredient raw fresh culinary herb; USDA `269` Total Sugars = `0.85 g` intrinsic).
- **Omitted Keys (4 — Zero Fabrication Policy):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`.
  - *Cross-check note:* Japanese MEXT (2020/2023 Supplement) **`06239`** (*パセリ / 葉 / 生*) lists `ビオチン: 4.1 µg`, `モリブデン: 39 µg`, and `ヨウ素: 7 µg`, but its baseline moisture (`84.7 g`, `15.3 g` dry solids vs. `12.29 g` in `170416`, **`+24.5%`**) and protein (`4.0 g` vs. `2.97 g`, **`+34.7%`**; AA-sum `3.2 g`) fall outside the `±5%` Tier 2 gap-fill alignment rule, so those keys are omitted rather than mixed across divergent cultivars/moisture bases.
- **Clinical & Practical Notes:** Extremely dense in **vitamin K1** (`1,640 µg/100 g`), **vitamin C** (`133 mg/100 g`), **folate** (`152 µg/100 g`), and **vitamin A** (`421 µg RAE/100 g`). A practical culinary garnish/chimichurri portion (`5–15 g`) supplies `82–246 µg` vitamin K1 and `6.7–20.0 mg` vitamin C with negligible calories (`1.8–5.4 kcal`).
- **Mass & Energy Cross-Checks:**
  - Mass balance: `87.71 + 2.97 + 6.33 + 0.79 + 0.86 = 98.66 g`.
  - Fiber-adjusted Atwater = `2.97*4 + (6.33 - 3.3)*4 + 3.3*2 + 0.79*9 = 37.7 kcal` (within `4.5%` of `36 kcal`).
  - 9-AA sum: `1.186 g / 2.97 g = 39.9%`.

---

## `tomillo_deshidratado` — Tomillo deshidratado (`Condimentos y especias` / `Especias y hierbas aromáticas`, 100 g dried edible portion)
- **Last verified:** 2026-12-23
- **Coverage:** `42 / 50` food keys (`36` non-zero + `6` verified zeros + `8` omitted; `solidos_totales` computed at runtime as `92.21 g`).
- **Tier 1 (Primary Anchor):** USDA FoodData Central SR Legacy **`170938`** (*"Spices, thyme, dried"*, *Thymus vulgaris*; `agua: 7.79 g`, `energia: 276 kcal`, `proteinas: 9.11 g`, `carbohidratos: 63.94 g`, `grasas_totales: 7.43 g`, 6 assayed essential AA targets [`isoleucina: 468`, `leucina: 430`, `lisina: 207`, `treonina: 252`, `triptofano: 186`, `valina: 502`], `omega_3_ala: 0.69 g` [USDA `619`], `omega_6_la: 0.5 g` [USDA `618`], `epa_dha: 0 mg`, `fibra_total: 37 g`, `vitamina_a: 190 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 7.48 mg`, `vitamina_k: 1714.5 µg`, `vitamina_c: 50 mg`, `vitamina_b1: 0.513 mg`, `vitamina_b2: 0.399 mg`, `vitamina_b3: 4.94 mg`, `vitamina_b6: 0.55 mg`, `vitamina_b9: 274 µg` DFE, `vitamina_b12: 0 µg`, minerals `calcio: 1890 mg`, `fosforo: 201 mg`, `magnesio: 220 mg`, `sodio: 55 mg`, `potasio: 814 mg`, `hierro: 123.6 mg`, `zinc: 6.18 mg`, `cobre: 0.86 mg`, `manganeso: 7.867 mg`, `selenio: 4.6 µg`, `colina: 43.6 mg`, `grasas_saturadas: 2.73 g`, `grasas_trans: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
- **Biochemical Zeros:** `azucares_anadidos: 0 g` (single-ingredient dried aromatic herb/spice; USDA `269` Total Sugars = `1.71 g` intrinsic).
- **Omitted Keys (8 — Zero Fabrication Policy):** `histidina`, `metionina_cisteina`, `fenilalanina_tirosina`, `vitamina_b5`, `vitamina_b7`, `cloruro`, `yodo`, `molibdeno` (unassayed directly in USDA `170938` API payload and absent in consulted CoFID/Frida/NEVO/MEXT dried thyme entries; fresh thyme `173470` `vitamina_b5: 0.409 mg` was not scaled across drying due to heat-lability and moisture mismatch `65.11 g` vs. `7.79 g`).
- **Clinical & Practical Notes:** Although `100 g` dry spice displays extreme micronutrient density (`calcio: 1,890 mg`, `hierro: 123.6 mg`, `vitamina_k: 1,714.5 µg`, `manganeso: 7.87 mg`), typical culinary portions (`0.5–2 g` dried) supply **`9.5–37.8 mg` calcium**, **`0.62–2.47 mg` non-heme iron** (low bioavailability due to polyphenols/phytates), and **`8.6–34.3 µg` vitamin K1**.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `7.79 + 9.11 + 63.94 + 7.43 + 3.32 = 91.59 g` (within `90–103 g`; remaining ~`8.4 g` corresponds to unstored ash anions/silicates).
  - Fiber-adjusted Atwater = `9.11*4 + (63.94 - 37)*4 + 37*2 + 7.43*9 = 285.1 kcal` (within `3.2%` of `276 kcal`).
  - Partial 6-AA sum: `2.045 g / 9.11 g = 22.4%`.

---

## `flor_de_jamaica_deshidratada` — Flor de Jamaica deshidratada (`Bebidas` / `Agua e infusiones`, 100 g dried calyces edible portion)
- **Last verified:** 2026-12-23
- **Coverage:** `19 / 50` food keys (`12` non-zero + `7` verified zeros + `31` omitted; `solidos_totales` computed at runtime as `90.8 g`).
- **Tier 1 / Official Regional Primary Anchor:** Instituto de Nutrición de Centro América y Panamá (**INCAP**), *Tabla de Composición de Alimentos de Centroamérica* (2ª Edición, 2012; M. T. Menchú & H. Méndez, p. 57), Código **`17053`** (*"JAMAICA ROSA, FLORES SECAS PARA BEBIDA"* / *"ROSELLE, FLOWERS DRIED"*, *Hibiscus sabdariffa*, edible fraction `1.00`):
  - *Selection rationale:* USDA FoodData Central provides only raw wet roselle (`168170`, `86.58%` water) and brewed hibiscus tea (`171946`, `99.58%` water), and lacks dried calyces; FAO/INFOODS WAFCT 2019 includes only leaves (`04_016`) and seeds (`06_030`). Per `official-sources-protocol.md`, INCAP `17053` directly documents dried roselle flowers for Latin America.
  - Proximates: `agua: 9.2 g`, `energia: 304 kcal`, `proteinas: 7.2 g`, `carbohidratos: 74.1 g` (total by difference against `6.90 g` ash: `100 - 9.20 - 7.20 - 2.60 - 6.90 = 74.10 g`), `grasas_totales: 2.6 g`.
  - Vitamins: `vitamina_c: 7 mg`, `vitamina_b1: 0.12 mg`, `vitamina_b2: 0.28 mg`, `vitamina_b3: 3.8 mg` (preformed niacin).
  - Minerals: `calcio: 659 mg`, `fosforo: 273 mg`, `hierro: 9 mg`.
  - *Column-alignment audit:* Several third-party HTML mirrors of INCAP `17053` shift `Ceniza = 6.90 g` left into `Fibra Diet. total` because `Fibra Diet. total` is blank in the source PDF (`TCA.pdf`, p. 57). Confirmed directly against the original INCAP 2ª Ed. PDF that `6.90 g` is ash and dietary fiber is unassayed (`-`).
- **Biochemical Zeros:** `epa_dha: 0 mg` (terrestrial flowering plant calyx lacking marine LCPUFA pathways; `0` in USDA `171946`), `vitamina_d: 0 µg` (unfortified vascular flowering plant; `0` in `171946`), `vitamina_b12: 0 µg` (unfortified plant food; `0` in `168170` and `171946`), `grasas_trans: 0 g` (unprocessed single-ingredient dried calyces; `0` in `168170`), `azucares_anadidos: 0 g` (plain unsweetened dried hibiscus flowers, not candied), `alcohol: 0 g` (`0` in `171946`), `cafeina: 0 mg` (naturally caffeine-free *Hibiscus sabdariffa*; `0` in `171946`).
- **Omitted Keys (31 — Zero Fabrication Policy):**
  - `histidina`–`valina` (9 essential AA targets), `omega_3_ala`, `omega_6_la`, `fibra_total`, `vitamina_a`, `vitamina_e`, `vitamina_k`, `vitamina_b5`, `vitamina_b6`, `vitamina_b7`, `vitamina_b9`, `magnesio`, `sodio`, `potasio`, `cloruro`, `zinc`, `cobre`, `manganeso`, `selenio`, `yodo`, `molibdeno`, `colina`, `grasas_saturadas`: Blank in INCAP `17053`, absent for dried calyces in USDA/MEXT/CoFID/WAFCT, and not gap-filled from raw `168170` (`86.58%` water, heat-/light-labile vitamins) or heterogeneous Nigerian/Mexican literature reports (`PMC4863543`, Sáyago-Ayerdi et al. 2007) lacking matched moisture/protein baselines. Surfaced cleanly as `Sin dato`.
- **Clinical & Practical Notes:**
  - *Dietary Fiber & Bioactives Note:* Although `fibra_total` is left omitted rather than mixed across baselines, dried *H. sabdariffa* calyces carry substantial structural dietary fiber (~`33.9 g/100 g` reported by Sáyago-Ayerdi et al. 2007, *J. Agric. Food Chem.* `55:7886–7890`), which explains why INCAP's `304 kcal` is lower than unadjusted `348.6 kcal` Atwater.
  - *Infusion vs. Whole-Calyx Consumption:* Weighing dried calyces reflects **total nutrients present in the dry flowers**; when steeped as unsweetened *agua de Jamaica* and the spent calyces are strained/discarded, only water-soluble fractions (organic acids, anthocyanins/polyphenols, ~`0.66 g/L` soluble fiber, and partial potassium/minerals) transfer into the beverage while insoluble calcium, non-heme iron, and insoluble fiber remain largely in the discarded calyces.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `9.2 + 7.2 + 74.1 + 2.6 + 0.941 = 94.04 g` (plus `5.96 g` unstored ash components matching INCAP `6.90 g` ash = `100.00 g`).
  - Unadjusted Atwater (with `fibra_total` omitted) = `7.2*4 + 74.1*4 + 2.6*9 = 348.6 kcal` (within `12.8%` of `304 kcal`; well within `validate-food-entry.mjs` threshold).

---

## `azucar_blanca` — Azúcar blanca (`Azúcares y dulces` / `Azúcares, miel y jarabes`, 100 g edible portion)
- **Last verified:** 2026-12-24
- **Coverage:** `49 / 50` food keys (`10` non-zero + `39` verified zeros + `1` omitted; `solidos_totales` computed at runtime as `99.98 g`).
- **Regional Standard Check (Argentina — CAA Art. 767–768 & Mercosur):** Standard household white cane sugar in Argentina (*azúcar común tipo A*, e.g. Ledesma / Chango) is regulated by **Código Alimentario Argentino Art. 768** at `≥ 99.7 °S` polarization (pure crystalline sucrose) and `≤ 0.10%` drying loss; Argentine nutrition labels declare rounded `400 kcal` and `100 g` carbohydrates/sugars per 100 g (`20 kcal` / `5 g` per 5 g teaspoon). USDA `169655` + `746784` (`99.8 g` sucrose, `0.02 g` water) aligns biochemically with CAA Tipo A while preserving analytical trace minerals and specific sucrose Atwater energy (`387 kcal`).
- **Tier 1 (Primary Proximate & Micronutrient Anchor):** USDA FoodData Central SR Legacy **`169655`** (*"Sugars, granulated"*, NDB `19335`) paired with USDA Foundation Foods **`746784`** (*"Sugars, granulated"*, `n = 8` analytical composites):
  - *Foundation vs. SR Legacy lipid audit:* Foundation `746784` reports an acid-hydrolysis ether-extract artifact `Total lipid (fat) = 0.32 g`, reducing `Carbohydrate, by difference` to `99.6 g` — creating an internal contradiction against its own measured `Sugars, Total / Sucrose = 99.8 g`. Retained SR Legacy `169655` lipid (`0 g`), `energia: 387 kcal` (specific Atwater factor for pure sucrose vs. `385 kcal` in `746784`), and `carbohidratos: 99.98 g` (`agua: 0.02 g`, `ash: 0.01 g`), aligned with MEXT `03005` (`0 g` lipid) and CAA Tipo A (`≥ 99.7%` sucrose).
  - Proximates & sugars (`169655` / USDA FPED `19335`): `agua: 0.02 g` (`n = 8` in both `746784` and `169655`), `energia: 387 kcal`, `proteinas: 0 g` (`Nitrogen = 0.0 g`, `n = 8` in `746784`), `carbohidratos: 99.98 g`, `grasas_totales: 0 g`, `fibra_total: 0 g`, `grasas_saturadas: 0 g`, `grasas_trans: 0 g` (biochemical zero with `0 g` total fat), `azucares_anadidos: 99.8 g` (`Sucrose / Total Sugars = 99.8 g` in `746784` & `169655`; `ADD_SUGARS = 99.8 g` in USDA FPED `19335`), `alcohol: 0 g`, `cafeina: 0 mg`.
  - Amino acids (`0 mg` across all 9 essential AA targets `histidina`–`valina`): verified from `Nitrogen = 0.0 g` (`n = 8`, `746784`) and `proteinas = 0 g`.
  - Fatty acids: `omega_3_ala: 0 g`, `omega_6_la: 0 g`, `epa_dha: 0 mg` (`169655`).
  - Vitamins (`169655`): `vitamina_a: 0 µg`, `vitamina_d: 0 µg`, `vitamina_e: 0 mg`, `vitamina_k: 0 µg`, `vitamina_c: 0 mg`, `vitamina_b1: 0 mg`, `vitamina_b2: 0.019 mg` (`n = 3`), `vitamina_b3: 0 mg`, `vitamina_b5: 0 mg`, `vitamina_b6: 0 mg`, `vitamina_b9: 0 µg`, `vitamina_b12: 0 µg`, `colina: 0 mg`.
  - Minerals (`746784`, `n = 8` ICP-OES multi-sample assays, plus `selenio` from `169655`): `calcio: 1 mg`, `fosforo: 0 mg`, `magnesio: 0.3 mg` (`n = 8` measured trace vs. rounded `0` in `169655`), `sodio: 1 mg`, `potasio: 2 mg`, `hierro: 0.05 mg`, `zinc: 0.01 mg`, `cobre: 0.007 mg`, `manganeso: 0.004 mg`, `selenio: 0.6 µg` (`169655`, `n = 2`).
- **Tier 2 (Gap Filling):** Japanese MEXT *Standard Tables of Food Composition (8th Revised Ed. / 2023 Suppl.)* Food No. **`03005`** (*グラニュー糖 / granulated sugar*, `水分: Tr [<0.05 g]`, `たんぱく質: 0 g` — exact `±5%` moisture/protein alignment): `vitamina_b7: 0.1 µg`, `yodo: 0 µg`, `molibdeno: 0 µg`.
- **Omitted Keys (1 — Zero Fabrication Policy):**
  - `cloruro`: Unquantified as an explicit `mg/100 g` number in USDA `746784`/`169655`, MEXT `03005`, Frida `77`, and CoFID `17-063` (`Tr`/unlisted); omitted rather than guessing `0` or estimating from `sodio`.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `0.02 + 0 + 99.98 + 0 + 0.004 = 100.00 g`.
  - Atwater (general `4/4/9/7` factor) = `399.9 kcal` (within `3.2%` of `387 kcal` sucrose-specific Atwater factor).
  - Carb partition: `fibra_total (0) + azucares_anadidos (99.8) = 99.8 g <= carbohidratos (99.98 g)`.

---

## `aceite_de_oliva_virgen` — Aceite de oliva virgen (`Grasas y aceites` / `Aceites vegetales`, 100 g edible portion)
- **Last verified:** 2026-12-24
- **Coverage:** `49 / 50` food keys (`12` non-zero + `37` verified zeros + `1` omitted; `solidos_totales` computed at runtime as `100.0 g`).
- **Regional Standard Check (CAA Art. 535 & IOC Trade Standard):** Under **Código Alimentario Argentino (Art. 535)** and the **International Olive Council (IOC)**, *aceite de oliva virgen* is obtained exclusively by mechanical/physical extraction without chemical refining or thermal deodorization (`≤ 2.0%` free acidity as oleic acid; *virgen extra* `≤ 0.8%`), preserving its unrefined lipid matrix free of industrial trans-fat isomerization (`C18:1t < 0.05%`, `C18:2t+C18:3t < 0.05%`), unlike refined/blended *aceite de oliva* (`171413` / `1750351` / BEDCA `2543`).
- **Tier 1 (Primary Anchor & USDA Fallback):** USDA FoodData Central Foundation Foods **`748608`** (*"Oil, olive, extra virgin"*, multi-sample analytical panel) paired with USDA SR Legacy **`171413`** (*"Oil, olive, salad or cooking"*) for unmeasured proximates, vitamins, and minerals:
  - Analytical lipid fractions (`748608`): `grasas_saturadas: 15.4 g`, `omega_3_ala: 0.651 g` (`PUFA 18:3 n-3 c,c,c`), `omega_6_la: 8.4 g` (`PUFA 18:2 n-6 c,c`); NLEA fatty-acid total = `93.7 g` (monounsaturated `69.2 g`, oleic `67.8 g`).
  - Proximates, AA targets, fat-soluble & B vitamins, minerals, and choline (`171413`): `agua: 0 g`, `energia: 884 kcal` (aligned with `BEDCA 2544` `3700 kJ = 884 kcal`), `proteinas: 0 g`, `carbohidratos: 0 g`, `grasas_totales: 100 g`, all 9 essential AA targets `0 mg`, `epa_dha: 0 mg`, `fibra_total: 0 g`, `vitamina_a: 0 µg RAE`, `vitamina_d: 0 µg`, `vitamina_e: 14.4 mg` (α-tocopherol; cf. `BEDCA 2544` `18.34 mg`, `MEXT 14001` `7.4 mg`), `vitamina_k: 60.2 µg` (`MEXT 14001` `42 µg`), `vitamina_c: 0 mg`, `vitamina_b1`–`vitamina_b6`, `vitamina_b9`, `vitamina_b12`: `0`, `calcio: 1 mg`, `fosforo: 0 mg`, `magnesio: 0 mg`, `sodio: 2 mg`, `potasio: 1 mg`, `hierro: 0.56 mg`, `zinc: 0 mg`, `cobre: 0 mg`, `manganeso: 0 mg`, `selenio: 0 µg`, `colina: 0.3 mg`, `alcohol: 0 g`, `cafeina: 0 mg`.
  - *Cross-check on provitamin A carotenoids:* Unrefined virgin/extra-virgin olive oil can retain trace olive-fruit carotenoids (`β-carotene` / `lutein`, corresponding to `15 µg RAE` in `MEXT 14001` and `34 µg RAE` in `BEDCA 2544` — `< 0.5 µg` per tablespoon), omitted from USDA `171413`/`2710186` (`0 µg RAE`); retained uniform USDA Tier 1 value (`0 µg`) rather than mixing fat-soluble vitamins across different oil samples.
- **Tier 2 (Gap Filling & Biochemical Zeros):**
  - `vitamina_b7: 0 µg` & `molibdeno: 0 µg`: Japanese **MEXT (8th Ed. / 2023 Suppl.) `14001`** (*Olive oil*, `水分: 0 g`, `たんぱく質: 0 g`, `脂質: 100.0 g` — exact moisture/protein/fat alignment).
  - `yodo: 0.3 µg`: **USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods** (*Oil, olive*, FDA Total Diet Study mean `0.3 µg/100 g`, SD `0.2`, range `0.1–0.5`; `0 µg` in `MEXT 14001` & `BEDCA 2544`).
  - `grasas_trans: 0 g`: Spain **BEDCA `2544`** (*Aceite de oliva virgen extra*: `ácidos grasos trans totales: Tr`) + IOC / CAA Art. 535 mechanical extraction rule (unrefined, non-deodorized, non-hydrogenated oil vs. refined `BEDCA 2543` `0.11 g` / `USDA 1750351` `0.116 g`).
  - `azucares_anadidos: 0 g`: Single-ingredient pure vegetable oil (`carbohidratos: 0 g`).
- **Omitted Keys (1 — Zero Fabrication Policy):**
  - `cloruro`: Unquantified as an explicit `mg/100 g` analytical value across USDA `748608`/`171413`, MEXT `14001`, BEDCA `2544`, and CoFID; omitted so `cloruro` displays `Sin dato`.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `0 + 0 + 0 + 100 + 0.0046 = 100.00 g`.
  - Atwater (`9 kcal/g`) = `900.0 kcal` (within `1.8%` of `884 kcal`).
  - Lipid partition: `grasas_saturadas (15.4) + omega_3_ala (0.651) + omega_6_la (8.4) + epa_dha/1000 (0) = 24.45 g <= grasas_totales (100 g)`.

---

## `flor_de_manzanilla_deshidratada` — Flor de manzanilla deshidratada (`Bebidas` / `Agua e infusiones`, 100 g freeze-dried flower edible portion)
- **Last verified:** 2026-12-24
- **Coverage:** `26 / 50` food keys (`19` non-zero + `7` verified zeros + `24` omitted; `solidos_totales` computed at runtime as `100.0 g`).
- **Database Gap Check (Why Tier 3 Peer-Reviewed Analytical Assay Was Used):**
  - Consulted USDA FoodData Central (**`174156`** / `2710505`: brewed aqueous tea `99.7%` water, `0 g` protein — lacks dry flowers), Spanish **BEDCA** (no chamomile entries), and Japanese **MEXT 8th Ed. / 2023 Suppl.** (no chamomile entry). Per `official-sources-protocol.md`, anchored strictly to a peer-reviewed dry-flower analytical panel rather than scaling water-extracted brewed tea.
- **Tier 3 Primary Analytical Anchor:** Hegde et al. (2023), *ACS Omega* 8(41):38181–38193 (**`PMC10620890`**, Table 1, freeze-dried *Matricaria chamomilla* L. full-bloom flowers pulverized to 50 mesh, analyzed per `100 g` lyophilized dry matter):
  - Proximates (verified sum `11.62 + 3.99 + 78.98 + 4.90 ash = 99.49 g / 100 g` dry flower): `energia: 393.05 kcal`, `proteinas: 11.62 g` (`N × 6.25`), `carbohidratos: 78.98 g` (total by difference, including `Total starch = 10.68 g` and natural intrinsic floral `Total sugars = 30 g`), `grasas_totales: 3.99 g` (`n`-hexane Soxhlet crude extract).
  - Essential amino acid targets (`RP-HPLC`, converted `g/100 g × 1000 → mg/100 g`): `histidina: 360`, `isoleucina: 660`, `leucina: 1110`, `lisina: 950`, `metionina_cisteina: 450` (`Met 300 + Cys 150`), `fenilalanina_tirosina: 1170` (`Phe 690 + Tyr 480`), `treonina: 740`, `triptofano: 90`, `valina: 790` (9-AA sum = `6.32 g / 11.62 g = 54.4%`).
  - Minerals (`AAS`, `mg/100 g`): `calcio: 759.45`, `fosforo: 342.93`, `magnesio: 192.62`, `potasio: 1864.41`, `hierro: 48.11`, `zinc: 8.29`.
- **Biochemical Zeros & USDA `174156` Confirmation:**
  - `epa_dha: 0 mg` (terrestrial Asteraceae flowering plant lacking C20–C22 LCPUFA pathways; `0` in USDA `174156`), `vitamina_d: 0 µg` (unfortified vascular plant tissue; `0` in `174156`), `vitamina_b12: 0 µg` (unfortified plant tissue; `0` in `174156`), `grasas_trans: 0 g` (whole freeze-dried/air-dried flower petals without hydrogenation or deodorization; `0` in `174156`), `azucares_anadidos: 0 g` (plain single-ingredient dried flower; `30 g` sugars in `PMC10620890` are endogenous plant sugars), `alcohol: 0 g` (unfermented dried flower; `0` in `174156`), `cafeina: 0 mg` (naturally caffeine-free *Matricaria chamomilla*; `0 mg` in `174156`).
- **Omitted Keys (24 — Zero Fabrication Policy & Analytical Audits):**
  - `agua`: Omitted (`Sin dato`) because `PMC10620890` Table 1 reports `Moisture = 80.45%` for the fresh wet flower prior to freeze-drying and did not publish residual moisture of the lyophilized powder (`~0.5%` by proximate difference); avoids fabricating `0` or misapplying fresh moisture (`80.45%`) or heterogeneous commercial air-dried storage moisture (`10–14%`).
  - `vitamina_c`: **Intentionally omitted (`Sin dato`) after direct XML audit of `PMC10620890`:** Table 1 lists `Vitamin-C = 125.08 mg` alongside `50.03`, `100.06`, and `75.05 mg` across the four flowers (exact `2×`, `4×`, `5×`, `3×` multiples of `25.015 mg`), while Materials & Methods contains zero ascorbic-acid assay protocol (and USDA `174156` brewed tea lists `0 mg`). Omitted rather than persisting a questionable assay step artifact.
  - `grasas_saturadas`, `omega_3_ala`, `omega_6_la`: Omitted (`Sin dato`) because `PMC10620890` reports fatty acids exclusively as **relative FAME area `%`** (`C12:0 0.88%`, `C16:0 30.30%`, `C18:0 5.23%` → `36.41% SFA`; `C18:2 30.05%`; `C18:3 27.60%`) without a measured TAG/FAME gram conversion factor (`g FAME/100 g`), and chamomile `n`-hexane extracts include non-triacylglycerol petal waxes (`C24–C33`) and sesquiterpene essential oils.
  - `fibra_total`, `vitamina_a`, `vitamina_e`, `vitamina_k`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3`, `vitamina_b5`, `vitamina_b6`, `vitamina_b7`, `vitamina_b9`, `sodio`, `cloruro`, `cobre`, `manganeso`, `selenio`, `yodo`, `molibdeno`, `colina`: Unreported for dried *M. chamomilla* in `PMC10620890` (Section 3.3 mentions `Na`/`Cu` in AAS setup, but Table 1 omits them) and never extrapolated from brewed water infusion `USDA 174156`.
- **Clinical & Practical Notes:**
  - *Dry Whole Flower vs. Strained Aqueous Infusion (`Té de manzanilla`):* Values reflect `100 g` of whole dried flower heads. In a standard herbal infusion (`1.5–2 g` dried flowers per `250 mL` mug strained and discarded), most structural cell-wall minerals (`calcio`, non-heme `hierro`), insoluble proteins/lipids, and solids remain in the discarded petals — brewed tea (`USDA 174156`) transfers only `~1 kcal`, `9 mg potasio`, `2 mg calcio`, `0.08 mg hierro`, and trace polyphenols/apigenin into the cup.
- **Mass & Energy Cross-Checks:**
  - Mass balance (stored dry-weight keys): `0 (agua omitted) + 11.62 + 78.98 + 3.99 + 3.216 (minerals g) = 97.81 g` (matches `PMC10620890` `99.49 g` dry matter including unstored ash anions `1.68 g`).
  - Unadjusted Atwater (`fibra_total` omitted) = `11.62*4 + 78.98*4 + 3.99*9 = 398.31 kcal` (within `1.3%` of `393.05 kcal`).

---

## `hongo_shiitake_deshidratado` — Hongo shiitake deshidratado (`Hongos y algas` / `Hongos y setas`, 100 g dried edible portion)
- **Last verified:** 2026-12-29
- **Coverage:** `46 / 50` food keys (`solidos_totales` computed at runtime as `90.5 g`).
- **Tier 1 Primary Anchor:** USDA FoodData Central SR Legacy **`168436`** (*"Mushrooms, shiitake, dried"*, `Water = 9.5 g`, `Prot = 9.58 g`).
- **Vitamin D Note:** USDA `168436` reports **`vitamina_d: 3.9 µg` (`154 IU`, all `D2`)** representing generic dried shiitake without guaranteed UV/sun exposure. By comparison, the Japanese official **MEXT** table reports `17 µg` (`680 IU`) per `100 g` for sun/UV-dried *hoshi-shiitake*; kept unmixed per Rule 3 (no cross-database mixing) and explained in FoodWiki.
- **Biochemical Zeros & Tier 2:** `azucares_anadidos: 0` (single-ingredient unprocessed dried fungus), `epa_dha: 0`, `alcohol: 0`, `cafeina: 0`.
- **Omitted Keys (4):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno` (unreported in USDA `168436`).
- **Cross-Checks:** `totalMass = 97.44 g`; Atwater fiber-adj = `325.7 kcal` vs reported `296 kcal` (`-9.1%`); 9-AA sum = `39.5%`. `validate-food-entry.mjs`: `0 error(s), 0 warning(s)`.

---

## `hongo_portabella_uv_crudo` — Hongo portabella UV crudo (`Hongos y algas` / `Hongos y setas`, 100 g raw edible portion)
- **Last verified:** 2026-12-29
- **Coverage:** `46 / 50` food keys (`solidos_totales` computed at runtime as `7.2 g`).
- **Tier 1 Primary Anchor:** USDA FoodData Central SR Legacy **`170143`** (*"Mushrooms, portabella, exposed to ultraviolet light, raw"*, `Water = 92.8 g`, `Prot = 2.11 g`).
- **Key Micronutrients:** `vitamina_d: 28.4 µg` (`1,140 IU`, all `D2` from UV-B conversion of ergosterol), `vitamina_b12: 0.05 µg` (USDA measured trace), `grasas_trans: 0.004 g` (USDA measured trace).
- **Biochemical Zeros & Tier 2:** `epa_dha: 0`, `azucares_anadidos: 0`, `alcohol: 0`, `cafeina: 0` (unprocessed raw single-ingredient fungus).
- **Omitted Keys (4):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno` (unreported in USDA `170143`).
- **Cross-Checks:** `totalMass = 99.63 g`; Atwater fiber-adj = `24.5 kcal` vs reported `22 kcal` (`-10.1%`); 9-AA sum = `50.2%`. `validate-food-entry.mjs`: `0 error(s), 0 warning(s)`.

---

## `hongo_maitake_crudo` — Hongo maitake crudo (`Hongos y algas` / `Hongos y setas`, 100 g raw edible portion)
- **Last verified:** 2026-12-29
- **Coverage:** `46 / 50` food keys (`solidos_totales` computed at runtime as `9.6 g`).
- **Tier 1 Primary Anchor:** USDA FoodData Central SR Legacy **`169403`** (*"Mushrooms, maitake, raw"*, `Water = 90.4 g`, `Prot = 1.94 g`).
- **Key Micronutrients:** `vitamina_d: 28.1 µg` (`1,120 IU`, all `D2`), `vitamina_b3: 6.58 mg`, `colina: 51.1 mg`.
- **Biochemical Zeros & Tier 2:** `azucares_anadidos: 0`, `epa_dha: 0`, `alcohol: 0`, `cafeina: 0`.
- **Omitted Keys (4):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno` (unreported in USDA `169403`).
- **Cross-Checks:** `totalMass = 99.79 g`; Atwater fiber-adj = `31.9 kcal` vs reported `31 kcal` (`-3.0%`); 9-AA sum = `34.5%`. `validate-food-entry.mjs`: `0 error(s), 0 warning(s)`.

---

## `zanahoria_deshidratada` — Zanahoria deshidratada (`Verduras` / `Bulbos, raíces y tallos`, 100 g dehydrated edible portion)
- **Last verified:** 2026-12-29
- **Coverage:** `46 / 50` food keys (`solidos_totales` computed at runtime as `96.0 g`).
- **Tier 1 Primary Anchor:** USDA FoodData Central SR Legacy **`170500`** (*"Carrot, dehydrated"*, `Water = 4.0 g`, `Prot = 8.1 g`).
- **Vitamin A Verification:** Direct USDA API `170500` confirms `Carotene, beta = 34,000 µg`, `Carotene, alpha = 14,300 µg`, `Vitamin A, RAE = 3,420 µg` (`34000/12 + 14300/24 = 3,429 ≈ 3,420 µg RAE`), `Retinol = 0`.
- **Biochemical Zeros & Tier 2:** `azucares_anadidos: 0`, `epa_dha: 0`, `alcohol: 0`, `cafeina: 0`.
- **Omitted Keys (4):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`.
- **Cross-Checks:** `totalMass = 96.69 g`; Atwater fiber-adj = `317.0 kcal` vs reported `341 kcal` (`+7.6%`); 9-AA sum = `29.1%`. `validate-food-entry.mjs`: `0 error(s), 0 warning(s)`.

---

## `albahaca_deshidratada` — Albahaca deshidratada (`Condimentos y especias` / `Especias y hierbas aromáticas`, 100 g dried edible portion)
- **Last verified:** 2026-12-29
- **Coverage:** `46 / 50` food keys (`solidos_totales` computed at runtime as `89.6 g`).
- **Tier 1 Primary Anchor:** USDA FoodData Central SR Legacy **`171317`** (*"Spices, basil, dried"*, `Water = 10.4 g`, `Prot = 23.0 g`).
- **Vitamin A Audit:** Direct USDA API `171317` confirms **`vitamina_a: 37 µg RAE`** (`Carotene, beta = 378 µg`, `Carotene, alpha = 113 µg`, `Cryptoxanthin, beta = 24 µg`; `378/12 + 113/24 + 24/24 = 37.2 µg RAE`). Third-party web mirrors citing `469 µg RAE` mistakenly pull raw spinach's value. Notable highs: `vitamina_k: 1,710 µg`, `calcio: 2,240 mg`, `hierro: 89.8 mg`.
- **Biochemical Zeros & Tier 2:** `azucares_anadidos: 0`, `epa_dha: 0`, `alcohol: 0`, `cafeina: 0`.
- **Omitted Keys (4):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`.
- **Cross-Checks:** `totalMass = 91.31 g`; Atwater fiber-adj = `244.4 kcal` vs reported `233 kcal` (`-4.7%`); 9-AA sum = `41.3%`. `validate-food-entry.mjs`: `0 error(s), 0 warning(s)`.

---

## `pimiento_rojo_liofilizado` — Pimiento rojo dulce liofilizado (`Verduras` / `Hortalizas de fruto`, 100 g freeze-dried edible portion)
- **Last verified:** 2026-12-29
- **Coverage:** `45 / 50` food keys (`solidos_totales` computed at runtime as `98.0 g`).
- **Tier 1 Primary Anchor:** USDA FoodData Central SR Legacy **`169373`** (*"Peppers, sweet, red, freeze-dried"*, `Water = 2.0 g`, `Prot = 17.9 g`).
- **Vitamin A Verification:** Direct USDA API `169373` confirms `Carotene, beta = 42,900 µg`, `Carotene, alpha = 6,930 µg`, `Vitamin A, RAE = 3,860 µg` (`42900/12 + 6930/24 = 3,863.75 ≈ 3,860 µg RAE`), plus `vitamina_c: 1,900 mg`.
- **Biochemical Zeros & Tier 2:** `azucares_anadidos: 0`, `epa_dha: 0`, `alcohol: 0`, `cafeina: 0`.
- **Omitted Keys (5):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`, `colina`.
- **Cross-Checks:** `totalMass = 95.63 g`; Atwater fiber-adj = `330.8 kcal` vs reported `314 kcal` (`-5.1%`); 9-AA sum = `32.4%`. `validate-food-entry.mjs`: `0 error(s), 0 warning(s)`.

---

## `pimenton_paprika` — Pimentón (paprika) (`Condimentos y especias` / `Especias y hierbas aromáticas`, 100 g dried ground edible portion)
- **Last verified:** 2026-12-29
- **Coverage:** `46 / 50` food keys (`solidos_totales` computed at runtime as `88.8 g`).
- **Tier 1 Primary Anchor:** USDA FoodData Central SR Legacy **`171329`** (*"Spices, paprika"*, `Water = 11.2 g`, `Prot = 14.1 g`).
- **Vitamin A Verification:** Direct USDA API `171329` confirms `Carotene, beta = 26,200 µg`, `Carotene, alpha = 595 µg`, `Cryptoxanthin, beta = 6,190 µg`, `Vitamin A, RAE = 2,460 µg` (`26200/12 + 595/24 + 6190/24 = 2,466 ≈ 2,460 µg RAE`), plus `vitamina_e: 29.1 mg`.
- **Biochemical Zeros & Tier 2:** `azucares_anadidos: 0`, `epa_dha: 0`, `alcohol: 0`, `cafeina: 0`.
- **Omitted Keys (4):** `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`.
- **Cross-Checks:** `totalMass = 95.30 g`; Atwater fiber-adj = `318.7 kcal` vs USDA `282 kcal` (`-11.5%`, expected spice-specific Atwater factor warning); 9-AA sum = `36.6%`. `validate-food-entry.mjs`: `0 error(s), 1 warning(s)`.

---

## `cebollin_liofilizado` — Cebollín liofilizado (`Condimentos y especias` / `Especias y hierbas aromáticas`, 100 g freeze-dried edible portion)
- **Last verified:** 2026-12-29
- **Coverage:** `43 / 50` food keys (`solidos_totales` computed at runtime as `98.0 g`).
- **Tier 1 Primary Anchor:** USDA FoodData Central SR Legacy **`170075`** (*"Chives, freeze-dried"*, `Water = 2.0 g`, `Prot = 21.2 g`).
- **Vitamin A Verification:** Direct USDA API `170075` confirms `Vitamin A, IU = 68,300`, `Vitamin A, RAE = 3,420 µg`, `Retinol = 0`.
- **Biochemical Zeros & Tier 2:** `azucares_anadidos: 0`, `epa_dha: 0`, `alcohol: 0`, `cafeina: 0`.
- **Omitted Keys (7):** `vitamina_e`, `vitamina_k`, `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`, `colina`.
- **Cross-Checks:** `totalMass = 96.03 g`; Atwater fiber-adj = `321.1 kcal` vs reported `311 kcal` (`-3.1%`); 9-AA sum = `33.6%`. `validate-food-entry.mjs`: `0 error(s), 0 warning(s)`.

---

## `perejil_liofilizado` — Perejil liofilizado (`Condimentos y especias` / `Especias y hierbas aromáticas`, 100 g freeze-dried edible portion)
- **Last verified:** 2026-12-29
- **Coverage:** `34 / 50` food keys (`solidos_totales` computed at runtime as `98.0 g`).
- **Tier 1 Primary Anchor:** USDA FoodData Central SR Legacy **`170486`** (*"Parsley, freeze-dried"*, `Water = 2.0 g`, `Prot = 31.3 g`). Air-dried `170930` (`Water = 5.89 g`, `Prot = 26.6 g`) was NOT mixed due to >5% moisture/protein mismatch and heat-driven carotenoid loss.
- **Vitamin A Conversion (Exact USDA Plant Formula):** USDA `170486` omits nutrient `1106` (`Vitamin A, RAE`) and publishes `1104` (`Vitamin A, IU = 63,200`). Since parsley is a plant containing exclusively provitamin A carotenoids (`retinol = 0`), converted using the official USDA/NIH plant factor (`1 IU = 0.05 µg RAE`, i.e., `÷ 20`, matching `170075`): `63,200 ÷ 20 = 3,160 µg RAE`.
- **Biochemical Zeros & Tier 2:** `epa_dha: 0`, `azucares_anadidos: 0`, `alcohol: 0`, `cafeina: 0`.
- **Omitted Keys (16):** `histidina`, `isoleucina`, `leucina`, `fenilalanina_tirosina`, `treonina`, `valina`, `omega_3_ala`, `omega_6_la`, `vitamina_e`, `vitamina_k`, `vitamina_b7`, `cloruro`, `yodo`, `molibdeno`, `colina`, `grasas_saturadas`.
- **Cross-Checks:** `totalMass = 88.75 g` (expected `< 90 g` warning due to high unstored mineral ash in freeze-dried leaves — `potasio` alone is `6.3 g/100 g`); Atwater fiber-adj = `276.2 kcal` vs reported `271 kcal` (`-1.9%`); 9-AA sum = `12.3%` (only `lisina`, `metionina_cisteina`, `triptofano` assayed). `validate-food-entry.mjs`: `0 error(s), 1 warning(s)`.

---

## `aceite_de_higado_de_bacalao_oilnat` — Aceite de hígado de bacalao (Oilnat) (`Suplementos nutricionales` / `Ácidos grasos y aceites funcionales`, 100 g oil; label serving = `3 g` / 1 cucharada de té)
- **Last verified:** 2027-01-01
- **Coverage:** `43 / 50` food keys (`solidos_totales` computed at runtime as `100.0 g`).
- **Tier 1 Primary Anchor (Label):** Official packaging nutrition panel for **Oilnat / Dispronat — Bacalao (Aceite de Hígado de Bacalao, Suplemento Dietario 150 cc, R.N.E. 04002942 / R.N.P.A. 04049915)**, scaled cleanly by `100 / 3` from the declared `3 g` (1 teaspoon) serving:
  - **Energy & Proximates:** `energia: 900 kcal` (`27 kcal × 100 / 3`), `grasas_totales: 100 g` (`3 g × 100 / 3`), `grasas_saturadas: 15 g` (`0.45 g × 100 / 3`), `grasas_trans: 0 g` (`0%`), `proteinas: 0 g`, `carbohidratos: 0 g`, `agua: 0 g` (anhydrous fish liver oil, aligned with USDA `173577`). *Pruned non-DRI label rows:* monounsaturated fat (`1.65 g / 3 g = 55 g/100 g`) and cholesterol (`18 mg / 3 g = 600 mg/100 g`).
  - **Mislabeled Polyunsaturates Ignored:** The back table prints `Grasas poliinsaturadas: 0,75 g` per `3 g` alongside `EPA: 500 mg` (`0.50 g`) + `DHA: 400 mg` (`0.40 g`) = `900 mg` (`0.90 g > 0.75 g`). Per explicit user instruction and physical consistency, the mislabeled `0,75 g` total PUFA line is ignored (not a stored key in the 51-nutrient model anyway) and the declared EPA/DHA amounts are preserved directly: `epa_dha: 30000 mg/100 g` (`desgloseEpaDha: { epa: 16666.67, dha: 13333.33 }`).
  - **Vitamina A:** Label declares `1,000 UI` (`20% IDR`) per `3 g` (`33,333.33 UI / 100 g`). Converted as preformed retinol (`1 IU = 0.3 µg RAE`): `300 µg RAE / 3 g` → **`vitamina_a: 10000 µg RAE / 100 g`**.
  - **Vitamina D (Documented Reference-Anchored Estimate):** Front label badge explicitly states `"Vitamina A, Vitamina E, Vitamina D, Omega 3"`, whereas the back nutrition facts table omits the numeric Vitamin D row. Anchored via both **USDA SR Legacy `173577`** (*Fish oil, cod liver*: `30,000 µg` Vit A vs `250 µg` Vit D) and the **USP Cod Liver Oil Monograph** (`180–750 µg` Vit A vs `1.5–6.25 µg` Vit D), which share an exact natural **120:1 mass ratio** (**10:1 IU ratio**): `300 µg Vit A ÷ 120 = 2.5 µg` (`100 UI`) per `3 g` serving → **`vitamina_d: 83.33 µg / 100 g`** (`3,333.33 UI / 100 g`). Marked transparently for the user as an analytical estimate pending manufacturer lab assay.
  - **Vitamina E:** Label declares `200 UI` (`50% IDR`) per `3 g` (`6,666.67 UI / 100 g`). Because the package does not specify natural `d-alpha-tocopherol`, converted conservatively using the official IOM/NIH `dl-alpha-tocopherol` factor (`0.45 mg / IU`): `200 × 0.45 = 90 mg / 3 g` → **`vitamina_e: 3000 mg / 100 g`** (would be `4,466.67 mg/100 g` at `0.67 mg/IU` if natural `d-alpha`).
- **Biochemical Zeros (Confirmed with USDA `173577` & anhydrous oil matrix):** `agua: 0`, `proteinas: 0`, `carbohidratos: 0`, `fibra_total: 0`, all 9 essential amino acids (`0 mg`), `vitamina_c: 0`, `vitamina_b1`–`vitamina_b12: 0`, `calcio`, `fosforo`, `magnesio`, `sodio`, `potasio`, `hierro`, `zinc`, `cobre`, `manganeso`, `selenio: 0`, `azucares_anadidos: 0`, `alcohol: 0`, `cafeina: 0`.
- **Omitted Keys (7 — Zero Fabrication Policy):** `omega_3_ala`, `omega_6_la` (not declared on label and unsafe to extrapolate from USDA `173577` given different SFA/EPA+DHA ratio or from the mislabeled `0.75 g` PUFA line), `vitamina_k`, `cloruro`, `yodo`, `molibdeno`, `colina` (unmeasured on label and USDA `173577`).
- **Cross-Checks:** `totalMass = 100.00 g`; Atwater = `100*9 = 900.0 kcal` (`0.0%` diff); lipid check = `15 (SFA) + 30 (EPA+DHA) = 45.0 g <= 100 g`. Categorized under `Suplementos nutricionales` (`Ácidos grasos y aceites funcionales`) and marked non-vegetarian/non-vegan (`NON_VEGETARIAN_FOOD_IDS`). `validate-food-entry.mjs`: expected `0 error(s), 0 warning(s)`.

