import type { Alimento } from '../models/nutrition.model';

export type PreferenciaDietetica = 'ninguno' | 'vegetariano' | 'vegano';

export interface PreferenciaDieteticaOpcion {
  readonly id: PreferenciaDietetica;
  readonly label: string;
}

export const PREFERENCIA_DIETETICA_OPCIONES: readonly PreferenciaDieteticaOpcion[] = [
  { id: 'ninguno', label: 'Ninguno' },
  { id: 'vegetariano', label: 'Vegetariano' },
  { id: 'vegano', label: 'Vegano' },
];

export const NON_VEGETARIAN_FOOD_IDS: ReadonlySet<string> = new Set([
  'pollo_cocido',
  'caballa_fresca',
  'aceite_de_higado_de_bacalao_oilnat',
]);

export const VEGETARIAN_ONLY_FOOD_IDS: ReadonlySet<string> = new Set([
  'huevo_entero_crudo',
  'huevo_entero_cocido',
  'leche_entera',
  'queso_fresco',
  'leche_en_polvo_la_lechera',
  'leche_en_polvo_franz',
  'formula_lactea_infantil_polvo_etapa_1',
]);

export const NON_VEGETARIAN_CATEGORIES: ReadonlySet<string> = new Set([
  'Carnes',
  'Pescados y mariscos',
]);

export const VEGETARIAN_ONLY_CATEGORIES: ReadonlySet<string> = new Set([
  'Huevos',
  'Lácteos',
]);

export const VEGETARIAN_ONLY_SUBCATEGORIES: ReadonlySet<string> = new Set([
  'Fórmulas lácteas infantiles',
]);

export type AlimentoClasificable = Pick<Alimento, 'id' | 'categoria' | 'subcategoria' | 'esManual'>;

export function sanitizarPreferenciaDietetica(raw: unknown): PreferenciaDietetica {
  if (raw === 'vegetariano' || raw === 'vegano') return raw;
  return 'ninguno';
}

export function labelPreferenciaDietetica(preferencia: PreferenciaDietetica): string {
  switch (preferencia) {
    case 'vegetariano':
      return 'Vegetariano';
    case 'vegano':
      return 'Vegano';
    default:
      return 'Ninguno';
  }
}

export function esCategoriaCompatibleConDieta(
  categoria: string,
  preferencia: PreferenciaDietetica,
): boolean {
  if (preferencia === 'ninguno') return true;
  if (NON_VEGETARIAN_CATEGORIES.has(categoria)) return false;
  if (preferencia === 'vegano' && VEGETARIAN_ONLY_CATEGORIES.has(categoria)) return false;
  return true;
}

export function esSubcategoriaCompatibleConDieta(
  categoria: string,
  subcategoria: string,
  preferencia: PreferenciaDietetica,
): boolean {
  if (preferencia === 'ninguno') return true;
  if (!esCategoriaCompatibleConDieta(categoria, preferencia)) return false;
  if (preferencia === 'vegano' && VEGETARIAN_ONLY_SUBCATEGORIES.has(subcategoria)) return false;
  return true;
}

export function esAlimentoCompatibleConDieta(
  alimento: AlimentoClasificable,
  preferencia: PreferenciaDietetica,
): boolean {
  if (preferencia === 'ninguno' || alimento.esManual) return true;

  const id = typeof alimento.id === 'string' ? alimento.id : '';
  if (id) {
    if (NON_VEGETARIAN_FOOD_IDS.has(id)) return false;
    if (preferencia === 'vegano' && VEGETARIAN_ONLY_FOOD_IDS.has(id)) return false;
  }

  const categoria = typeof alimento.categoria === 'string' ? alimento.categoria : '';
  if (categoria && !esCategoriaCompatibleConDieta(categoria, preferencia)) return false;

  const subcategoria = typeof alimento.subcategoria === 'string' ? alimento.subcategoria : '';
  if (subcategoria && !esSubcategoriaCompatibleConDieta(categoria, subcategoria, preferencia)) {
    return false;
  }

  return true;
}

export function filtrarAlimentosPorDieta<T extends AlimentoClasificable>(
  alimentos: readonly T[],
  preferencia: PreferenciaDietetica,
): T[] {
  if (preferencia === 'ninguno') return [...alimentos];
  return alimentos.filter((a) => esAlimentoCompatibleConDieta(a, preferencia));
}

export function esComidaCompatibleConDieta(
  items: readonly { alimento: AlimentoClasificable }[],
  preferencia: PreferenciaDietetica,
): boolean {
  if (preferencia === 'ninguno') return true;
  return items.every((entry) => esAlimentoCompatibleConDieta(entry.alimento, preferencia));
}
