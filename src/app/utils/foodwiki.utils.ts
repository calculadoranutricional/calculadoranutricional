export type FoodWikiCautionLevel = 'info' | 'precaucion' | 'alerta';

export type FoodWikiSafetyFilter = 'all' | 'alerta' | 'precaucion' | 'alergenos';

export interface FoodWikiQuickCard {
  origen: string;
  beneficios: string;
  precauciones: string;
  preparacion: string;
}

export interface FoodWikiMeta {
  categoryLabel: string;
  subcategory: string;
  scientificName: string;
  state: string;
  shortSummary: string;
  benefitHighlight: string;
  cautionHighlight: string;
  cautionLevel: FoodWikiCautionLevel;
  allergens: string[];
  nutrientLinks: string[];
}

export interface FoodWikiSummary {
  id: string;
  title: string;
  shortSummary: string;
  benefitHighlight: string;
  cautionHighlight: string;
  cautionLevel: FoodWikiCautionLevel;
  allergens: string[];
  scientificName: string;
}

export interface FoodWikiSafetyFilterOption {
  id: FoodWikiSafetyFilter;
  label: string;
}

const FORBIDDEN_KEYS: ReadonlySet<string> = new Set(['__proto__', 'constructor', 'prototype']);

export const FOODWIKI_DOMAIN_LABELS: Readonly<Record<string, string>> = {
  all: 'Todos',
  huevos: 'Huevos',
  lacteos: 'Lácteos',
  cereales: 'Cereales',
  frutas: 'Frutas',
  carnes: 'Carnes',
  verduras: 'Verduras',
  'tuberculos-y-raices': 'Tubérculos y raíces',
  'grasas-y-aceites': 'Grasas y aceites',
  legumbres: 'Legumbres',
  'alimentos-infantiles-y-formulas': 'Infantiles y fórmulas',
  'frutos-secos-y-semillas': 'Frutos secos y semillas',
  'pescados-y-mariscos': 'Pescados y mariscos',
  'hongos-y-algas': 'Hongos y algas',
  'condimentos-y-especias': 'Condimentos y especias',
  bebidas: 'Bebidas e infusiones',
  'azucares-y-dulces': 'Azúcares y dulces',
  'suplementos-nutricionales': 'Suplementos nutricionales',
};

export const FOODWIKI_TYPE_COLOR_CLASS: Readonly<Record<string, string>> = {
  Alimento: 'fw-type-info',
  Precaución: 'fw-type-precaucion',
  'Precaución Alta': 'fw-type-alerta',
};

export const FOODWIKI_LEGEND_ITEMS = [
  { type: 'Alimento', label: 'Uso habitual', colorClass: 'fw-type-info' },
  { type: 'Precaución', label: 'Precaución / Alérgeno', colorClass: 'fw-type-precaucion' },
  { type: 'Precaución Alta', label: 'Alerta sanitaria', colorClass: 'fw-type-alerta' },
] as const;

export const FOODWIKI_SAFETY_FILTER_OPTIONS: readonly FoodWikiSafetyFilterOption[] = [
  { id: 'all', label: 'Todos' },
  { id: 'alerta', label: 'Alerta sanitaria' },
  { id: 'precaucion', label: 'Precaución' },
  { id: 'alergenos', label: 'Con alérgenos' },
];

export const FOODWIKI_DOMAIN_SECTOR_ANGLES: Readonly<Record<string, number>> = {
  huevos: -Math.PI * 0.94,
  lacteos: -Math.PI * 0.81,
  cereales: -Math.PI * 0.67,
  frutas: -Math.PI * 0.52,
  carnes: -Math.PI * 0.37,
  verduras: -Math.PI * 0.24,
  'tuberculos-y-raices': -Math.PI * 0.1,
  'grasas-y-aceites': Math.PI * 0.04,
  legumbres: Math.PI * 0.18,
  'alimentos-infantiles-y-formulas': Math.PI * 0.32,
  'frutos-secos-y-semillas': Math.PI * 0.46,
  'pescados-y-mariscos': Math.PI * 0.6,
  'hongos-y-algas': Math.PI * 0.74,
  'condimentos-y-especias': Math.PI * 0.88,
  bebidas: Math.PI * 1.0,
  'azucares-y-dulces': Math.PI * 1.11,
  'suplementos-nutricionales': Math.PI * 1.22,
};

export function isValidFoodWikiKey(key: string): boolean {
  if (typeof key !== 'string') return false;
  const trimmed = key.trim();
  if (!trimmed || FORBIDDEN_KEYS.has(trimmed)) return false;
  return /^[a-z0-9_]+$/u.test(trimmed);
}

export function sanitizarMapaResumenesFoodWiki(
  raw: unknown,
): Record<string, FoodWikiSummary> {
  const out: Record<string, FoodWikiSummary> = Object.create(null) as Record<
    string,
    FoodWikiSummary
  >;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return out;
  }
  const obj = raw as Record<string, unknown>;
  const source = obj['items'];
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return out;
  }

  for (const [key, val] of Object.entries(source as Record<string, unknown>)) {
    if (!isValidFoodWikiKey(key) || !val || typeof val !== 'object' || Array.isArray(val)) {
      continue;
    }
    const entry = val as Record<string, unknown>;
    const levelRaw = entry['cautionLevel'];
    const cautionLevel: FoodWikiCautionLevel =
      levelRaw === 'alerta' || levelRaw === 'precaucion' || levelRaw === 'info'
        ? levelRaw
        : 'info';
    const allergens = Array.isArray(entry['allergens'])
      ? entry['allergens'].filter((a): a is string => typeof a === 'string' && a.trim().length > 0)
      : [];
    const title = typeof entry['title'] === 'string' ? entry['title'] : key;
    const shortSummary =
      typeof entry['shortSummary'] === 'string' ? entry['shortSummary'] : '';
    const benefitHighlight =
      typeof entry['benefitHighlight'] === 'string' ? entry['benefitHighlight'] : '';
    const cautionHighlight =
      typeof entry['cautionHighlight'] === 'string' ? entry['cautionHighlight'] : '';
    const scientificName =
      typeof entry['scientificName'] === 'string' ? entry['scientificName'] : '';

    if (!shortSummary) continue;

    out[key] = {
      id: key,
      title,
      shortSummary,
      benefitHighlight,
      cautionHighlight,
      cautionLevel,
      allergens,
      scientificName,
    };
  }
  return out;
}

export function resolverResumenAlimento(
  mapa: Readonly<Record<string, FoodWikiSummary>>,
  foodId: string | undefined | null,
): FoodWikiSummary | null {
  if (!foodId || !isValidFoodWikiKey(foodId)) return null;
  return Object.hasOwn(mapa, foodId) ? mapa[foodId] : null;
}

export function matchesFoodWikiSafetyFilter(
  meta: Pick<FoodWikiMeta, 'cautionLevel' | 'allergens'> | undefined | null,
  filter: FoodWikiSafetyFilter,
): boolean {
  if (filter === 'all') return true;
  if (!meta) return false;
  switch (filter) {
    case 'alerta':
      return meta.cautionLevel === 'alerta';
    case 'precaucion':
      return meta.cautionLevel === 'precaucion';
    case 'alergenos':
      return Array.isArray(meta.allergens) && meta.allergens.length > 0;
    default:
      return true;
  }
}

export function labelNivelPrecaucionAlimento(level: FoodWikiCautionLevel): string {
  switch (level) {
    case 'alerta':
      return 'Alerta sanitaria';
    case 'precaucion':
      return 'Precaución';
    default:
      return 'Uso habitual';
  }
}
