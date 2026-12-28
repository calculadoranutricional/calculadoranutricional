import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { buildAndVerifyFoodwiki } from '../scripts/build-and-verify-foodwiki.mjs';
import { NUTRIENTE_A_FICHA, isOfficialNutritionUrl } from '../src/app/utils/nutriwiki.utils';
import {
  isValidFoodWikiKey,
  labelNivelPrecaucionAlimento,
  matchesFoodWikiSafetyFilter,
  resolverResumenAlimento,
  sanitizarMapaResumenesFoodWiki,
} from '../src/app/utils/foodwiki.utils';

test('isValidFoodWikiKey rejects prototype pollution keys, paths, spaces, and empty strings', () => {
  assert.equal(isValidFoodWikiKey('huevo_entero_crudo'), true);
  assert.equal(isValidFoodWikiKey('kombu_deshidratado'), true);
  assert.equal(isValidFoodWikiKey('manzana123'), true);

  assert.equal(isValidFoodWikiKey('__proto__'), false);
  assert.equal(isValidFoodWikiKey('constructor'), false);
  assert.equal(isValidFoodWikiKey('prototype'), false);
  assert.equal(isValidFoodWikiKey(''), false);
  assert.equal(isValidFoodWikiKey('   '), false);
  assert.equal(isValidFoodWikiKey('../secrets'), false);
  assert.equal(isValidFoodWikiKey('foo/bar'), false);
  assert.equal(isValidFoodWikiKey('foo-bar'), false);
  assert.equal(isValidFoodWikiKey('foo bar'), false);
});

test('sanitizarMapaResumenesFoodWiki creates a null-prototype map and drops invalid entries', () => {
  const raw = JSON.parse(
    JSON.stringify({
      items: {
        huevo_entero_crudo: {
          id: 'huevo_entero_crudo',
          title: 'Huevo entero crudo',
          shortSummary: 'Proteína completa de alta biodisponibilidad.',
          benefitHighlight: 'Colina y vitamina B12.',
          cautionHighlight: 'Cocinar bien para evitar Salmonella.',
          cautionLevel: 'precaucion',
          allergens: ['Huevo', '', 123],
          scientificName: 'Gallus gallus domesticus',
        },
        '__proto__': {
          title: 'Evil',
          shortSummary: 'Should be ignored',
          cautionLevel: 'alerta',
        },
        constructor: {
          title: 'Evil',
          shortSummary: 'Should be ignored',
        },
        sin_resumen: {
          title: 'Sin resumen',
          shortSummary: '',
        },
        nivel_raro: {
          title: 'Nivel raro',
          shortSummary: 'Resumen válido con nivel desconocido.',
          cautionLevel: 'otro',
          allergens: 'invalido',
        },
      },
    }),
  );

  const sanitized = sanitizarMapaResumenesFoodWiki(raw);
  assert.equal(Object.getPrototypeOf(sanitized), null);
  assert.equal(Object.hasOwn(sanitized, 'huevo_entero_crudo'), true);
  assert.deepEqual(sanitized['huevo_entero_crudo'].allergens, ['Huevo']);
  assert.equal(sanitized['huevo_entero_crudo'].cautionLevel, 'precaucion');

  assert.equal(Object.hasOwn(sanitized, 'nivel_raro'), true);
  assert.equal(sanitized['nivel_raro'].cautionLevel, 'info');
  assert.deepEqual(sanitized['nivel_raro'].allergens, []);

  assert.equal(Object.hasOwn(sanitized, '__proto__'), false);
  assert.equal(Object.hasOwn(sanitized, 'constructor'), false);
  assert.equal(Object.hasOwn(sanitized, 'sin_resumen'), false);

  assert.equal(resolverResumenAlimento(sanitized, 'huevo_entero_crudo')?.title, 'Huevo entero crudo');
  assert.equal(resolverResumenAlimento(sanitized, 'toString'), null);
  assert.equal(resolverResumenAlimento(sanitized, '__proto__'), null);
  assert.equal(resolverResumenAlimento(sanitized, null), null);
  assert.equal(resolverResumenAlimento(sanitized, 'inexistente'), null);
});

test('matchesFoodWikiSafetyFilter and labelNivelPrecaucionAlimento behave deterministically', () => {
  const infoFood = { cautionLevel: 'info' as const, allergens: [] };
  const precFood = { cautionLevel: 'precaucion' as const, allergens: ['Huevo'] };
  const alertFood = { cautionLevel: 'alerta' as const, allergens: [] };

  assert.equal(matchesFoodWikiSafetyFilter(infoFood, 'all'), true);
  assert.equal(matchesFoodWikiSafetyFilter(infoFood, 'alerta'), false);
  assert.equal(matchesFoodWikiSafetyFilter(infoFood, 'precaucion'), false);
  assert.equal(matchesFoodWikiSafetyFilter(infoFood, 'alergenos'), false);

  assert.equal(matchesFoodWikiSafetyFilter(precFood, 'precaucion'), true);
  assert.equal(matchesFoodWikiSafetyFilter(precFood, 'alergenos'), true);
  assert.equal(matchesFoodWikiSafetyFilter(precFood, 'alerta'), false);

  assert.equal(matchesFoodWikiSafetyFilter(alertFood, 'alerta'), true);
  assert.equal(matchesFoodWikiSafetyFilter(alertFood, 'precaucion'), false);
  assert.equal(matchesFoodWikiSafetyFilter(alertFood, 'alergenos'), false);
  assert.equal(matchesFoodWikiSafetyFilter(undefined, 'alerta'), false);
  assert.equal(matchesFoodWikiSafetyFilter(undefined, 'all'), true);

  assert.equal(labelNivelPrecaucionAlimento('alerta'), 'Alerta sanitaria');
  assert.equal(labelNivelPrecaucionAlimento('precaucion'), 'Precaución');
  assert.equal(labelNivelPrecaucionAlimento('info'), 'Uso habitual');
});

test('FoodWiki compiler check passes for all foods in foods.json with allowlisted HTTPS sources and valid nutrientLinks', async () => {
  const graph = await buildAndVerifyFoodwiki({ checkOnly: true });
  const foodsRaw = JSON.parse(
    await readFile(path.join(process.cwd(), 'public', 'assets', 'data', 'foods.json'), 'utf8'),
  ) as { id: string }[];

  assert.equal(graph.wikiKind, 'food');
  assert.equal(graph.stats.pages, foodsRaw.length);
  assert.ok(graph.stats.pages >= 43, `Expected >= 43 food monographs, got ${graph.stats.pages}`);
  assert.ok((graph.stats.sources ?? 0) >= 20);

  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  for (const food of foodsRaw) {
    assert.ok(byId.has(food.id), `Missing FoodWiki monograph for food id "${food.id}"`);
    const node = byId.get(food.id)!;
    assert.ok(node.quickCard?.origen, `Missing quickCard.origen for ${food.id}`);
    assert.ok(node.quickCard?.beneficios, `Missing quickCard.beneficios for ${food.id}`);
    assert.ok(node.quickCard?.precauciones, `Missing quickCard.precauciones for ${food.id}`);
    assert.ok(node.quickCard?.preparacion, `Missing quickCard.preparacion for ${food.id}`);
    for (const nl of node.foodMeta?.nutrientLinks ?? []) {
      assert.ok(
        Object.hasOwn(NUTRIENTE_A_FICHA, nl),
        `Invalid nutrientLink "${nl}" in monograph "${food.id}"`,
      );
    }
  }

  const registry = JSON.parse(
    await readFile(path.join(process.cwd(), 'documentation', 'foodwiki', 'sources-registry.json'), 'utf8'),
  ) as { allowedDomains: string[]; sources: { url: string }[] };
  for (const src of registry.sources) {
    assert.equal(
      isOfficialNutritionUrl(src.url, registry.allowedDomains),
      true,
      `Non-allowlisted URL in foodwiki registry: ${src.url}`,
    );
  }
});
