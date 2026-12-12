import test from 'node:test';
import assert from 'node:assert/strict';
import {
  construirUrlOpenFoodFacts,
  inferirCategoriaOpenFoodFacts,
  mapearProductoOpenFoodFacts,
  normalizarCodigoBarras,
} from '../src/app/utils/open-food-facts.utils';
import { construirAlimentoPersonalizado } from '../src/app/data/foods.data';

test('normalizarCodigoBarras accepts EAN-8/UPC-A/EAN-13/ITF-14 and rejects unsafe inputs', () => {
  assert.equal(normalizarCodigoBarras('3017620422003'), '3017620422003');
  assert.equal(normalizarCodigoBarras(' 7613-0346 26844 '), '7613034626844');
  assert.equal(normalizarCodigoBarras('12345678'), '12345678');
  assert.equal(normalizarCodigoBarras('1234567'), null);
  assert.equal(normalizarCodigoBarras('123456789012345'), null);
  assert.equal(normalizarCodigoBarras('30176204/../../evil'), null);
  assert.equal(normalizarCodigoBarras('abc12345678'), null);
});

test('construirUrlOpenFoodFacts builds strict HTTPS v2 API URL with field projection', () => {
  const url = construirUrlOpenFoodFacts('3017620422003');
  assert.ok(url.startsWith('https://world.openfoodfacts.org/api/v2/product/3017620422003.json?fields='));
  assert.ok(url.includes('nutriments'));
});

test('mapearProductoOpenFoodFacts maps Nutella payload to 51-nutrient base units and validates cleanly', () => {
  const payload = {
    code: '3017620422003',
    status: 1,
    product: {
      product_name: 'Nutella',
      product_name_es: 'Nutella',
      brands: 'Ferrero, Nutella',
      quantity: '400 g',
      categories_tags: ['en:breakfasts', 'en:chocolate-spreads'],
      nutriments: {
        'energy-kcal_100g': 539,
        proteins_100g: 6.3,
        carbohydrates_100g: 57.5,
        'added-sugars_100g': 52.13,
        sugars_100g: 56.3,
        fat_100g: 30.9,
        'saturated-fat_100g': 10.6,
        fiber_100g: 0,
        sodium_100g: 0.0428,
        salt_100g: 0.107,
      },
    },
  };

  const res = mapearProductoOpenFoodFacts(payload, '3017620422003');
  assert.equal(res.ok, true);
  if (!res.ok) return;

  assert.equal(res.draft.nombre, 'Nutella (Ferrero)');
  assert.equal(res.draft.categoria, 'Azúcares y dulces');
  assert.equal(res.draft.subcategoria, 'Chocolates y cacao');
  assert.equal(res.draft.porcionReferenciaG, 100);
  assert.equal(res.draft.composicionPor100g['Energía'], 539);
  assert.equal(res.draft.composicionPor100g['Proteínas'], 6.3);
  assert.equal(res.draft.composicionPor100g['Carbohidratos'], 57.5);
  assert.equal(res.draft.composicionPor100g['Azúcares añadidos'], 52.13);
  assert.equal(res.draft.composicionPor100g['Grasas totales'], 30.9);
  assert.equal(res.draft.composicionPor100g['Grasas saturadas'], 10.6);
  assert.equal(res.draft.composicionPor100g['Sodio (Na)'], 42.8);
  assert.ok(res.draft.omitidos.some((o) => o.includes('Azúcares totales')));

  const built = construirAlimentoPersonalizado({
    nombre: res.draft.nombre,
    categoria: res.draft.categoria,
    subcategoria: res.draft.subcategoria,
    porcionReferenciaG: res.draft.porcionReferenciaG,
    composicionPorPorcion: res.draft.composicionPor100g,
  });
  assert.equal(built.ok, true);
});

test('mapearProductoOpenFoodFacts converts micronutrients from OFF grams to mg/µg and flags label inconsistencies', () => {
  const payload = JSON.parse(
    JSON.stringify({
      code: '7613034626844',
      status: 1,
      product: {
        product_name: 'Céréales Chocapic',
        brands: 'Nestlé, Chocapic',
        categories_tags: ['en:breakfast-cereals'],
        nutriments: {
          __proto__: 999,
          constructor: 50,
          'energy-kj_100g': 1638,
          carbohydrates_100g: 73.6,
          'added-sugars_100g': 83.6,
          proteins_100g: 8.8,
          fat_100g: 4.8,
          'saturated-fat_100g': 2,
          fiber_100g: 7.5,
          salt_100g: 0.22,
          calcium_100g: 0.502,
          iron_100g: 0.012,
          'pantothenic-acid_100g': 0.0057,
          'vitamin-d_100g': 3.1e-6,
          'vitamin-pp_100g': 0.015,
        },
      },
    }),
  );

  const res = mapearProductoOpenFoodFacts(payload, '7613034626844');
  assert.equal(res.ok, true);
  if (!res.ok) return;

  assert.equal(res.draft.categoria, 'Cereales');
  assert.equal(res.draft.subcategoria, 'Cereales de desayuno y copos');
  assert.equal(res.draft.composicionPor100g['Calcio (Ca)'], 502);
  assert.equal(res.draft.composicionPor100g['Hierro (Fe)'], 12);
  assert.equal(res.draft.composicionPor100g['Vitamina B5 (ácido pantoténico)'], 5.7);
  assert.equal(res.draft.composicionPor100g['Vitamina D'], 3.1);
  assert.equal(res.draft.composicionPor100g['Vitamina B3 (niacina)'], 15);
  assert.equal(res.draft.composicionPor100g['Sodio (Na)'], 88);
  assert.ok(Math.abs((res.draft.composicionPor100g['Energía'] ?? 0) - 391.49) < 0.1);
  assert.equal(Object.prototype.hasOwnProperty.call(res.draft.composicionPor100g, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(res.draft.composicionPor100g, 'constructor'), false);
  assert.ok(res.draft.advertencias.length >= 1);
});

test('mapearProductoOpenFoodFacts handles missing nutriments and not-found responses gracefully', () => {
  const notFound = mapearProductoOpenFoodFacts({ status: 0 }, '0000000000000');
  assert.equal(notFound.ok, false);
  if (!notFound.ok) {
    assert.equal(notFound.reason, 'not_found');
  }

  const emptyProduct = mapearProductoOpenFoodFacts(
    {
      code: '7790580143008',
      status: 1,
      product: { product_name: 'Jugo Arcor naranja dulce' },
    },
    '7790580143008',
  );
  assert.equal(emptyProduct.ok, true);
  if (emptyProduct.ok) {
    assert.equal(emptyProduct.draft.nombre, 'Jugo Arcor naranja dulce');
    assert.equal(emptyProduct.draft.nutrientesDetectados, 0);
    assert.ok(emptyProduct.draft.advertencias[0].includes('no tiene nutrientes cargados'));
  }

  assert.deepEqual(inferirCategoriaOpenFoodFacts(['en:powdered-milks']), {
    categoria: 'Lácteos',
    subcategoria: 'Leches',
  });
});
