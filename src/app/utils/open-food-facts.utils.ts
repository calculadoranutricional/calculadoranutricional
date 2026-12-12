import { CATEGORIAS, SUBCATEGORIAS_POR_CATEGORIA } from '../data/nutrients.data';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_PRODUCT_NAME_LENGTH = 120;

export const OPEN_FOOD_FACTS_FIELDS = [
  'product_name',
  'product_name_es',
  'brands',
  'quantity',
  'serving_size',
  'serving_quantity',
  'categories_tags',
  'nutriments',
  'nutrition_data_per',
] as const;

export interface OpenFoodFactsDraft {
  codigo: string;
  nombre: string;
  marca: string;
  categoria: string;
  subcategoria: string;
  porcionReferenciaG: number;
  composicionPor100g: Record<string, number>;
  nutrientesDetectados: number;
  omitidos: string[];
  notas: string[];
  advertencias: string[];
  cantidadEnvase?: string;
}

export type OpenFoodFactsParseResult =
  | { ok: true; draft: OpenFoodFactsDraft }
  | { ok: false; reason: 'not_found' | 'invalid'; error: string };

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readSafeNumber(record: Record<string, unknown>, key: string): number | null {
  if (FORBIDDEN_KEYS.has(key) || !Object.hasOwn(record, key)) return null;
  const raw = record[key];
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw >= 0 ? raw : null;
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = Number(raw.trim().replace(',', '.'));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  }
  return null;
}

function readSafeString(record: Record<string, unknown>, key: string): string {
  if (FORBIDDEN_KEYS.has(key) || !Object.hasOwn(record, key)) return '';
  const raw = record[key];
  return typeof raw === 'string' ? raw.trim() : '';
}

function redondearValor(valor: number): number {
  if (!Number.isFinite(valor) || valor < 0) return 0;
  return Math.round(valor * 10000) / 10000;
}

/**
 * Normalizes and validates EAN-8, UPC-A, EAN-13, or ITF-14 barcode digits.
 * Rejects non-digit payloads to prevent URL path injection.
 */
export function normalizarCodigoBarras(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const limpio = raw.replace(/[\s-]+/g, '').trim();
  if (!/^\d{8,14}$/.test(limpio)) {
    return null;
  }
  return limpio;
}

export function construirUrlOpenFoodFacts(codigoNormalizado: string): string {
  const fields = OPEN_FOOD_FACTS_FIELDS.join(',');
  return `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(codigoNormalizado)}.json?fields=${fields}`;
}

const CATEGORIA_TAG_REGLAS: readonly {
  tags: readonly string[];
  categoria: string;
  subcategoria?: string;
}[] = [
  {
    tags: ['en:infant-formulas', 'en:baby-foods', 'en:baby-milks'],
    categoria: 'Alimentos infantiles y fórmulas',
    subcategoria: 'Fórmulas lácteas infantiles',
  },
  {
    tags: ['en:plant-based-milk-substitutes', 'en:soy-milks', 'en:oat-milks', 'en:almond-milks'],
    categoria: 'Alternativas vegetales',
    subcategoria: 'Bebidas vegetales',
  },
  {
    tags: ['en:meat-analogues', 'en:plant-based-meat-alternatives'],
    categoria: 'Alternativas vegetales',
    subcategoria: 'Análogos cárnicos vegetales',
  },
  {
    tags: ['en:plant-based-yogurts', 'en:vegan-cheeses'],
    categoria: 'Alternativas vegetales',
    subcategoria: 'Quesos y yogures vegetales',
  },
  {
    tags: ['en:powdered-milks', 'en:dried-milks', 'en:milks', 'en:cow-milks', 'en:uht-milks'],
    categoria: 'Lácteos',
    subcategoria: 'Leches',
  },
  {
    tags: ['en:yogurts', 'en:fermented-milk-products', 'en:kefir'],
    categoria: 'Lácteos',
    subcategoria: 'Yogures y leches fermentadas',
  },
  {
    tags: ['en:cheeses', 'en:cream-cheeses'],
    categoria: 'Lácteos',
    subcategoria: 'Quesos',
  },
  {
    tags: ['en:creams', 'en:dulce-de-leche'],
    categoria: 'Lácteos',
    subcategoria: 'Cremas, natas y dulce de leche',
  },
  {
    tags: ['en:dairies'],
    categoria: 'Lácteos',
  },
  {
    tags: ['en:chocolate-spreads', 'en:chocolates', 'en:cocoa-and-its-products', 'en:cocoa-powders'],
    categoria: 'Azúcares y dulces',
    subcategoria: 'Chocolates y cacao',
  },
  {
    tags: ['en:jams', 'en:marmalades'],
    categoria: 'Azúcares y dulces',
    subcategoria: 'Mermeladas y jaleas',
  },
  {
    tags: ['en:ice-creams-and-sorbets', 'en:ice-creams'],
    categoria: 'Azúcares y dulces',
    subcategoria: 'Helados y postres fríos',
  },
  {
    tags: ['en:honeys', 'en:sugars', 'en:syrups'],
    categoria: 'Azúcares y dulces',
    subcategoria: 'Azúcares, miel y jarabes',
  },
  {
    tags: ['en:candies', 'en:confectioneries', 'en:sweet-spreads'],
    categoria: 'Azúcares y dulces',
    subcategoria: 'Golosinas y confitería',
  },
  {
    tags: ['en:breakfast-cereals', 'en:oatmeal', 'en:rolled-oats', 'en:mueslis'],
    categoria: 'Cereales',
    subcategoria: 'Cereales de desayuno y copos',
  },
  {
    tags: ['en:breads', 'en:sliced-breads', 'en:baguettes'],
    categoria: 'Cereales',
    subcategoria: 'Panes y panificados',
  },
  {
    tags: ['en:pastas', 'en:noodles', 'en:spaghetti'],
    categoria: 'Cereales',
    subcategoria: 'Pastas y fideos',
  },
  {
    tags: ['en:flours', 'en:semolina'],
    categoria: 'Cereales',
    subcategoria: 'Harinas y sémolas',
  },
  {
    tags: ['en:biscuits-and-cakes', 'en:biscuits', 'en:cookies', 'en:cakes'],
    categoria: 'Cereales',
    subcategoria: 'Repostería y galletitas',
  },
  {
    tags: ['en:rices', 'en:cereal-grains'],
    categoria: 'Cereales',
    subcategoria: 'Granos y arroces',
  },
  {
    tags: ['en:waters', 'en:teas', 'en:coffees', 'en:herbal-teas'],
    categoria: 'Bebidas',
    subcategoria: 'Agua e infusiones',
  },
  {
    tags: ['en:fruit-juices', 'en:juices-and-nectars', 'en:orange-juices'],
    categoria: 'Bebidas',
    subcategoria: 'Jugos y néctares',
  },
  {
    tags: ['en:sodas', 'en:sweetened-beverages', 'en:carbonated-drinks'],
    categoria: 'Bebidas',
    subcategoria: 'Refrescos y bebidas azucaradas',
  },
  {
    tags: ['en:energy-drinks', 'en:sports-drinks'],
    categoria: 'Bebidas',
    subcategoria: 'Bebidas deportivas y energizantes',
  },
  {
    tags: ['en:alcoholic-beverages', 'en:beers', 'en:wines'],
    categoria: 'Bebidas',
    subcategoria: 'Bebidas alcohólicas',
  },
  {
    tags: ['en:beverages'],
    categoria: 'Bebidas',
  },
  {
    tags: ['en:nut-butters', 'en:peanut-butters'],
    categoria: 'Frutos secos y semillas',
    subcategoria: 'Pastas y mantequillas de frutos secos',
  },
  {
    tags: ['en:nuts', 'en:tree-nuts', 'en:almonds', 'en:walnuts'],
    categoria: 'Frutos secos y semillas',
    subcategoria: 'Frutos secos',
  },
  {
    tags: ['en:seeds', 'en:chia-seeds', 'en:flax-seeds'],
    categoria: 'Frutos secos y semillas',
    subcategoria: 'Semillas oleaginosas',
  },
  {
    tags: ['en:vegetable-oils', 'en:olive-oils', 'en:sunflower-oils'],
    categoria: 'Grasas y aceites',
    subcategoria: 'Aceites vegetales',
  },
  {
    tags: ['en:margarines'],
    categoria: 'Grasas y aceites',
    subcategoria: 'Margarinas y grasas emulsionadas',
  },
  {
    tags: ['en:butters', 'en:animal-fats'],
    categoria: 'Grasas y aceites',
    subcategoria: 'Grasas animales',
  },
  {
    tags: ['en:crackers', 'en:salty-biscuits'],
    categoria: 'Snacks y aperitivos',
    subcategoria: 'Galletas saladas y crackers',
  },
  {
    tags: ['en:cereal-bars', 'en:energy-bars', 'en:protein-bars'],
    categoria: 'Snacks y aperitivos',
    subcategoria: 'Barritas y mezclas energéticas',
  },
  {
    tags: ['en:salty-snacks', 'en:chips-and-fries', 'en:potato-chips'],
    categoria: 'Snacks y aperitivos',
    subcategoria: 'Snacks salados y extruidos',
  },
  {
    tags: ['en:food-supplements', 'en:dietary-supplements', 'en:protein-powders'],
    categoria: 'Suplementos nutricionales',
    subcategoria: 'Proteínas y aminoácidos',
  },
  {
    tags: ['en:canned-fishes', 'en:canned-tunas', 'en:sardines'],
    categoria: 'Pescados y mariscos',
    subcategoria: 'Conservas y procesados del mar',
  },
  {
    tags: ['en:legumes', 'en:beans', 'en:lentils', 'en:chickpeas'],
    categoria: 'Legumbres',
    subcategoria: 'Legumbres secas y cocidas',
  },
  {
    tags: ['en:sauces', 'en:tomato-sauces', 'en:ketchup'],
    categoria: 'Salsas, caldos y aderezos',
    subcategoria: 'Salsas cocidas y de mesa',
  },
  {
    tags: ['en:mayonnaises', 'en:salad-dressings'],
    categoria: 'Salsas, caldos y aderezos',
    subcategoria: 'Aderezos y emulsiones',
  },
  {
    tags: ['en:broths', 'en:bouillons'],
    categoria: 'Salsas, caldos y aderezos',
    subcategoria: 'Caldos y fondos',
  },
  {
    tags: ['en:soups'],
    categoria: 'Platos preparados',
    subcategoria: 'Sopas y cremas',
  },
];

export function inferirCategoriaOpenFoodFacts(categoriesTags: unknown): {
  categoria: string;
  subcategoria: string;
} {
  if (!Array.isArray(categoriesTags)) {
    return { categoria: '', subcategoria: '' };
  }
  const tags = new Set(
    categoriesTags
      .filter((t): t is string => typeof t === 'string')
      .map((t) => t.trim().toLowerCase()),
  );
  for (const regla of CATEGORIA_TAG_REGLAS) {
    if (regla.tags.some((tag) => tags.has(tag))) {
      const cat = CATEGORIAS.includes(regla.categoria) ? regla.categoria : '';
      const sub =
        cat &&
        regla.subcategoria &&
        SUBCATEGORIAS_POR_CATEGORIA[cat]?.includes(regla.subcategoria)
          ? regla.subcategoria
          : '';
      if (cat) {
        return { categoria: cat, subcategoria: sub };
      }
    }
  }
  return { categoria: '', subcategoria: '' };
}

function construirNombreProducto(product: Record<string, unknown>, codigo: string): {
  nombre: string;
  marca: string;
} {
  const nombreEs = readSafeString(product, 'product_name_es');
  const nombreBase = nombreEs || readSafeString(product, 'product_name');
  const marcaRaw = readSafeString(product, 'brands');
  const primeraMarca = marcaRaw ? marcaRaw.split(',')[0]?.trim() || '' : '';

  let combinado = nombreBase || (primeraMarca ? `Producto ${primeraMarca}` : `Producto ${codigo}`);
  if (
    primeraMarca &&
    nombreBase &&
    !nombreBase.toLowerCase().includes(primeraMarca.toLowerCase())
  ) {
    combinado = `${nombreBase} (${primeraMarca})`;
  }

  return {
    nombre: combinado.slice(0, MAX_PRODUCT_NAME_LENGTH).trim(),
    marca: marcaRaw.slice(0, 80),
  };
}

interface OffNutrientMapping {
  nutriente: string;
  keys: readonly string[];
  factorDesdeG: number;
}

// Open Food Facts normalizes *_100g mass fields to grams per 100 g.
const OFF_MASS_MAPPINGS: readonly OffNutrientMapping[] = [
  { nutriente: 'Agua', keys: ['water_100g'], factorDesdeG: 1 },
  { nutriente: 'Proteínas', keys: ['proteins_100g'], factorDesdeG: 1 },
  { nutriente: 'Carbohidratos', keys: ['carbohydrates_100g'], factorDesdeG: 1 },
  { nutriente: 'Grasas totales', keys: ['fat_100g'], factorDesdeG: 1 },
  { nutriente: 'Fibra total', keys: ['fiber_100g'], factorDesdeG: 1 },
  { nutriente: 'Grasas saturadas', keys: ['saturated-fat_100g'], factorDesdeG: 1 },
  { nutriente: 'Grasas trans', keys: ['trans-fat_100g'], factorDesdeG: 1 },
  { nutriente: 'Azúcares añadidos', keys: ['added-sugars_100g'], factorDesdeG: 1 },
  { nutriente: 'Omega 3 (ácido alfa-linolénico)', keys: ['alpha-linolenic-acid_100g'], factorDesdeG: 1 },
  { nutriente: 'Omega 6 (ácido linoleico)', keys: ['linoleic-acid_100g'], factorDesdeG: 1 },
  { nutriente: 'Histidina', keys: ['histidine_100g'], factorDesdeG: 1000 },
  { nutriente: 'Isoleucina', keys: ['isoleucine_100g'], factorDesdeG: 1000 },
  { nutriente: 'Leucina', keys: ['leucine_100g'], factorDesdeG: 1000 },
  { nutriente: 'Lisina', keys: ['lysine_100g'], factorDesdeG: 1000 },
  { nutriente: 'Treonina', keys: ['threonine_100g'], factorDesdeG: 1000 },
  { nutriente: 'Triptófano', keys: ['tryptophan_100g'], factorDesdeG: 1000 },
  { nutriente: 'Valina', keys: ['valine_100g'], factorDesdeG: 1000 },
  { nutriente: 'Vitamina A', keys: ['vitamin-a_100g'], factorDesdeG: 1e6 },
  { nutriente: 'Vitamina D', keys: ['vitamin-d_100g'], factorDesdeG: 1e6 },
  { nutriente: 'Vitamina E', keys: ['vitamin-e_100g'], factorDesdeG: 1000 },
  { nutriente: 'Vitamina K', keys: ['vitamin-k_100g', 'phylloquinone_100g'], factorDesdeG: 1e6 },
  { nutriente: 'Vitamina C', keys: ['vitamin-c_100g'], factorDesdeG: 1000 },
  { nutriente: 'Vitamina B1 (tiamina)', keys: ['vitamin-b1_100g'], factorDesdeG: 1000 },
  { nutriente: 'Vitamina B2 (riboflavina)', keys: ['vitamin-b2_100g'], factorDesdeG: 1000 },
  { nutriente: 'Vitamina B3 (niacina)', keys: ['vitamin-pp_100g', 'vitamin-b3_100g'], factorDesdeG: 1000 },
  {
    nutriente: 'Vitamina B5 (ácido pantoténico)',
    keys: ['pantothenic-acid_100g', 'vitamin-b5_100g'],
    factorDesdeG: 1000,
  },
  { nutriente: 'Vitamina B6 (piridoxina)', keys: ['vitamin-b6_100g'], factorDesdeG: 1000 },
  { nutriente: 'Vitamina B7 (biotina)', keys: ['biotin_100g', 'vitamin-b7_100g'], factorDesdeG: 1e6 },
  { nutriente: 'Vitamina B9 (folato)', keys: ['vitamin-b9_100g', 'folates_100g'], factorDesdeG: 1e6 },
  { nutriente: 'Vitamina B12 (cobalamina)', keys: ['vitamin-b12_100g'], factorDesdeG: 1e6 },
  { nutriente: 'Colina', keys: ['choline_100g'], factorDesdeG: 1000 },
  { nutriente: 'Calcio (Ca)', keys: ['calcium_100g'], factorDesdeG: 1000 },
  { nutriente: 'Fósforo (P)', keys: ['phosphorus_100g'], factorDesdeG: 1000 },
  { nutriente: 'Magnesio (Mg)', keys: ['magnesium_100g'], factorDesdeG: 1000 },
  { nutriente: 'Potasio (K)', keys: ['potassium_100g'], factorDesdeG: 1000 },
  { nutriente: 'Cloruro (Cl)', keys: ['chloride_100g'], factorDesdeG: 1000 },
  { nutriente: 'Hierro (Fe)', keys: ['iron_100g'], factorDesdeG: 1000 },
  { nutriente: 'Zinc (Zn)', keys: ['zinc_100g'], factorDesdeG: 1000 },
  { nutriente: 'Cobre (Cu)', keys: ['copper_100g'], factorDesdeG: 1000 },
  { nutriente: 'Manganeso (Mn)', keys: ['manganese_100g'], factorDesdeG: 1000 },
  { nutriente: 'Selenio (Se)', keys: ['selenium_100g'], factorDesdeG: 1e6 },
  { nutriente: 'Yodo (I)', keys: ['iodine_100g'], factorDesdeG: 1e6 },
  { nutriente: 'Molibdeno (Mo)', keys: ['molybdenum_100g'], factorDesdeG: 1e6 },
  { nutriente: 'Cafeína', keys: ['caffeine_100g'], factorDesdeG: 1000 },
];

export function mapearProductoOpenFoodFacts(
  rawJson: unknown,
  codigoFallback: string,
): OpenFoodFactsParseResult {
  if (!isPlainRecord(rawJson)) {
    return { ok: false, reason: 'invalid', error: 'Respuesta inesperada de Open Food Facts.' };
  }

  const status = rawJson['status'];
  const productRaw = rawJson['product'];
  if (status === 0 || !isPlainRecord(productRaw)) {
    return {
      ok: false,
      reason: 'not_found',
      error: `No se encontró el código ${codigoFallback} en Open Food Facts.`,
    };
  }

  const codigo = normalizarCodigoBarras(readSafeString(rawJson, 'code')) ?? codigoFallback;
  const { nombre, marca } = construirNombreProducto(productRaw, codigo);
  const { categoria, subcategoria } = inferirCategoriaOpenFoodFacts(productRaw['categories_tags']);
  const cantidadEnvase = readSafeString(productRaw, 'quantity');

  const composicionPor100g: Record<string, number> = {};
  const omitidos: string[] = [];
  const notas: string[] = [];
  const advertencias: string[] = [];

  const nutrimentsRaw = productRaw['nutriments'];
  if (isPlainRecord(nutrimentsRaw)) {
    // Energy: prefer kcal, then kJ converted to kcal, then generic energy_100g
    const kcal = readSafeNumber(nutrimentsRaw, 'energy-kcal_100g');
    const kj = readSafeNumber(nutrimentsRaw, 'energy-kj_100g');
    const energyGeneric = readSafeNumber(nutrimentsRaw, 'energy_100g');
    const energyUnit = readSafeString(nutrimentsRaw, 'energy_unit').toLowerCase();

    if (kcal !== null && kcal <= 9999999) {
      composicionPor100g['Energía'] = redondearValor(kcal);
    } else if (kj !== null && kj / 4.184 <= 9999999) {
      composicionPor100g['Energía'] = redondearValor(kj / 4.184);
    } else if (energyGeneric !== null) {
      const enKcal = energyUnit === 'kcal' ? energyGeneric : energyGeneric / 4.184;
      if (enKcal <= 9999999) {
        composicionPor100g['Energía'] = redondearValor(enKcal);
      }
    }

    for (const mapping of OFF_MASS_MAPPINGS) {
      for (const offKey of mapping.keys) {
        const valG = readSafeNumber(nutrimentsRaw, offKey);
        if (valG !== null) {
          const convertido = redondearValor(valG * mapping.factorDesdeG);
          if (convertido <= 9999999) {
            composicionPor100g[mapping.nutriente] = convertido;
          }
          break;
        }
      }
    }

    // Sodium: direct sodium_100g or derived from salt_100g (salt / 2.5)
    const sodiumG = readSafeNumber(nutrimentsRaw, 'sodium_100g');
    const saltG = readSafeNumber(nutrimentsRaw, 'salt_100g');
    if (sodiumG !== null) {
      const mg = redondearValor(sodiumG * 1000);
      if (mg <= 9999999) {
        composicionPor100g['Sodio (Na)'] = mg;
      }
    } else if (saltG !== null) {
      const mg = redondearValor(saltG * 400);
      if (mg <= 9999999) {
        composicionPor100g['Sodio (Na)'] = mg;
        notas.push('Sodio estimado a partir de Sal (sal ÷ 2,5).');
      }
    }

    // Paired DRI amino acids and long-chain omega-3s
    const metG = readSafeNumber(nutrimentsRaw, 'methionine_100g');
    const cysG =
      readSafeNumber(nutrimentsRaw, 'cysteine_100g') ??
      readSafeNumber(nutrimentsRaw, 'cystine_100g');
    if (metG !== null || cysG !== null) {
      const mg = redondearValor(((metG ?? 0) + (cysG ?? 0)) * 1000);
      if (mg <= 9999999) composicionPor100g['Metionina + Cisteína'] = mg;
    }

    const pheG = readSafeNumber(nutrimentsRaw, 'phenylalanine_100g');
    const tyrG = readSafeNumber(nutrimentsRaw, 'tyrosine_100g');
    if (pheG !== null || tyrG !== null) {
      const mg = redondearValor(((pheG ?? 0) + (tyrG ?? 0)) * 1000);
      if (mg <= 9999999) composicionPor100g['Fenilalanina + Tirosina'] = mg;
    }

    const epaG = readSafeNumber(nutrimentsRaw, 'eicosapentaenoic-acid_100g');
    const dhaG = readSafeNumber(nutrimentsRaw, 'docosahexaenoic-acid_100g');
    if (epaG !== null || dhaG !== null) {
      const mg = redondearValor(((epaG ?? 0) + (dhaG ?? 0)) * 1000);
      if (mg <= 9999999) composicionPor100g['EPA + DHA'] = mg;
    }

    const alc = readSafeNumber(nutrimentsRaw, 'alcohol_100g');
    if (alc !== null && alc <= 100) {
      composicionPor100g['Alcohol (etanol)'] = redondearValor(alc);
    }

    // Track notable non-catalog label fields transparently
    const sugarsG = readSafeNumber(nutrimentsRaw, 'sugars_100g');
    if (sugarsG !== null) {
      omitidos.push(`Azúcares totales (${redondearValor(sugarsG)} g)`);
    }
    const cholG = readSafeNumber(nutrimentsRaw, 'cholesterol_100g');
    if (cholG !== null) {
      omitidos.push(`Colesterol (${redondearValor(cholG * 1000)} mg)`);
    }
  }

  const nutrientesDetectados = Object.keys(composicionPor100g).length;

  if (nutrientesDetectados === 0) {
    advertencias.push(
      'El producto existe en Open Food Facts, pero no tiene nutrientes cargados. Completalos manualmente abajo.',
    );
  } else {
    const carb = composicionPor100g['Carbohidratos'];
    const fib = composicionPor100g['Fibra total'] ?? 0;
    const azAdd = composicionPor100g['Azúcares añadidos'] ?? 0;
    if (carb !== undefined && (fib > carb + 0.05 || azAdd > carb + 0.1 || fib + azAdd > carb + 0.5)) {
      advertencias.push(
        'Open Food Facts reporta fibra o azúcares añadidos mayores que los carbohidratos totales; revisá esos valores antes de guardar.',
      );
    }

    const gras = composicionPor100g['Grasas totales'];
    const grasSat = composicionPor100g['Grasas saturadas'] ?? 0;
    const grasTrans = composicionPor100g['Grasas trans'] ?? 0;
    if (gras !== undefined && (grasSat > gras + 0.1 || grasTrans > gras + 0.1)) {
      advertencias.push(
        'Las grasas saturadas o trans cargadas en Open Food Facts superan a las grasas totales; revisalas antes de guardar.',
      );
    }
  }

  if (!categoria) {
    notas.push('Elegí una categoría del catálogo antes de guardar.');
  }

  return {
    ok: true,
    draft: {
      codigo,
      nombre,
      marca,
      categoria,
      subcategoria,
      porcionReferenciaG: 100,
      composicionPor100g,
      nutrientesDetectados,
      omitidos,
      notas,
      advertencias,
      ...(cantidadEnvase ? { cantidadEnvase } : {}),
    },
  };
}
