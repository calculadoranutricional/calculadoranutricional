import { normalizarTextoBusqueda } from '../data/foods.data';
import {
  COLORES_VDR,
  esNutrienteSodio,
  NUTRIENTES_PLANOS,
  resolverNombreNutriente,
} from '../data/nutrients.data';
import { ComidaItem } from '../models/nutrition.model';

export const CONVERSIONES: Record<string, Record<string, number>> = {
  energia: { kcal: 1, kJ: 4.184 },
  masa: { g: 1, mg: 1000, µg: 1e6 },
  volumen: { L: 1, ml: 1000 },
};

export function tipoUnidad(u: string): 'energia' | 'masa' | 'volumen' | null {
  if (u === 'kcal' || u === 'kJ') return 'energia';
  if (u === 'g' || u === 'mg' || u === 'µg') return 'masa';
  if (u === 'L' || u === 'ml') return 'volumen';
  return null;
}

export interface NutrienteMetadatos {
  normNombre: string;
  unidadBase: string;
  unidadesEditor: string[];
  unidadesCustomFood: string[];
}

// Precompute normalized names and conversion unit lists once at module load
// instead of repeating NFD normalization and Set/Object.keys allocations per render.
export const NUTRIENTE_METADATOS_MAP: Record<string, NutrienteMetadatos> = (() => {
  const mapa: Record<string, NutrienteMetadatos> = {};
  for (const n of NUTRIENTES_PLANOS) {
    const tipoOrig = tipoUnidad(n.unidad);
    let unidadesEditor: string[] = [];
    if (tipoOrig) {
      unidadesEditor = Object.keys(CONVERSIONES[tipoOrig]);
      if ((tipoOrig === 'masa' || tipoOrig === 'volumen') && n.nombre === 'Agua') {
        const tipoExtra = tipoOrig === 'masa' ? 'volumen' : 'masa';
        unidadesEditor = [...new Set([...unidadesEditor, ...Object.keys(CONVERSIONES[tipoExtra])])];
      }
    }
    mapa[n.nombre] = {
      normNombre: normalizarTextoBusqueda(n.nombre),
      unidadBase: n.unidad,
      unidadesEditor,
      unidadesCustomFood: unidadesEditor.length > 0 ? unidadesEditor : [n.unidad],
    };
  }
  return mapa;
})();

const NUTRIENT_NAMES = NUTRIENTES_PLANOS.map((n) => n.nombre);

const DENSIDADES: Record<string, number> = {
  Agua: 1,
};

export function convertir(v: number, d: string, h: string, sustancia = 'Agua'): number {
  const tipoD = tipoUnidad(d);
  const tipoH = tipoUnidad(h);

  if (!tipoD || !tipoH) return v;

  if (tipoD === tipoH) {
    const c = CONVERSIONES[tipoD];
    if (!c[d] || !c[h]) return v;
    return v * (c[h] / c[d]);
  }

  if (sustancia !== 'Agua') return v;

  const densidad = DENSIDADES[sustancia];
  if (!densidad) return v;

  if (tipoD === 'volumen' && tipoH === 'masa') {
    const volML = v * (CONVERSIONES['volumen']['ml'] / CONVERSIONES['volumen'][d]);
    const gramos = volML * densidad;
    return gramos * (CONVERSIONES['masa'][h] / CONVERSIONES['masa']['g']);
  }

  if (tipoD === 'masa' && tipoH === 'volumen') {
    const gramos = v / CONVERSIONES['masa'][d];
    const volML = gramos / densidad;
    return volML * (CONVERSIONES['volumen'][h] / CONVERSIONES['volumen']['ml']);
  }

  return v;
}

export function calcularTotalesComida(
  items: ComidaItem[],
): Record<string, number | null> {
  const totales: Record<string, number | null> = {};
  for (const name of NUTRIENT_NAMES) {
    totales[name] = 0;
  }

  for (const { alimento, peso } of items) {
    let aguaPor100 = 0;
    let tieneSolidosExplicito = false;
    const comp = alimento.composicion;

    if (comp) {
      const factor = peso / 100;
      for (const clave in comp) {
        if (!Object.prototype.hasOwnProperty.call(comp, clave)) continue;
        const valor = comp[clave];
        const nombre = resolverNombreNutriente(clave);
        totales[nombre] = ((totales[nombre] as number) || 0) + valor * factor;
        if (nombre === 'Agua') aguaPor100 = valor;
        if (nombre === 'Sólidos totales') tieneSolidosExplicito = true;
      }
    }

    if (!alimento.esManual && !tieneSolidosExplicito) {
      const aguaItem = (aguaPor100 * peso) / 100;
      const solidosItem = Math.max(0, peso - aguaItem);
      totales['Sólidos totales'] = ((totales['Sólidos totales'] as number) || 0) + solidosItem;
    }
  }

  // Skip rounding exact zeros initialized above to avoid redundant work across 51 keys.
  for (const k in totales) {
    if (!Object.prototype.hasOwnProperty.call(totales, k)) continue;
    const v = totales[k];
    if (typeof v === 'number' && v !== 0 && Number.isFinite(v)) {
      totales[k] = Math.round(v * 1e6) / 1e6;
    }
  }

  return totales;
}

export function colorPorcentajeVDR(p: number, obj: number, esTotal: boolean): string {
  if (p <= 0) return COLORES_VDR.neutro;
  if (esTotal) {
    if (p >= 95 && p <= 105) return COLORES_VDR.verde;
    if ((p >= 90 && p < 95) || (p > 105 && p <= 110)) return COLORES_VDR.amarillo;
    return COLORES_VDR.rojo;
  }
  const m = obj * 0.05;
  if (p >= obj - m && p <= obj + m) return COLORES_VDR.verde;
  if ((p >= obj - 2 * m && p < obj - m) || (p > obj + m && p <= obj + 2 * m)) {
    return COLORES_VDR.amarillo;
  }
  return COLORES_VDR.rojo;
}

export function colorPorcentajeLimite(
  p: number,
  obj: number,
  esTotal: boolean,
  valorActual?: number,
): string {
  if (p <= 0 && (valorActual === undefined || valorActual <= 0)) {
    return COLORES_VDR.neutro;
  }
  const umbral = esTotal ? 100 : obj;
  if (umbral <= 0) {
    return (valorActual ?? p) > 0 ? COLORES_VDR.rojo : COLORES_VDR.verde;
  }
  if (p <= umbral * 0.9) return COLORES_VDR.verde;
  if (p <= umbral) return COLORES_VDR.amarillo;
  return COLORES_VDR.rojo;
}

export interface EvaluacionMetaNutriente {
  tieneMeta: boolean;
  porcTxt: string;
  color: string;
  icono: string;
}

export function evaluarMetaOLimite(
  valor: number,
  meta: number | undefined,
  obj: number,
  esTotal: boolean,
  esLimite: boolean,
  nombreNutriente?: string,
  cdrrSodioMax?: number | null,
): EvaluacionMetaNutriente {
  if (typeof meta !== 'number' || !Number.isFinite(meta) || meta < 0) {
    return { tieneMeta: false, porcTxt: '—', color: COLORES_VDR.neutro, icono: '' };
  }

  if (esLimite) {
    if (meta === 0) {
      if (valor <= 0) {
        return { tieneMeta: true, porcTxt: '0.0%', color: COLORES_VDR.verde, icono: '✔️' };
      }
      return { tieneMeta: true, porcTxt: 'Excedido', color: COLORES_VDR.rojo, icono: '❌' };
    }
    const porc = ((valor / meta) * 100).toFixed(1);
    const p = parseFloat(porc);
    const color = colorPorcentajeLimite(p, obj, esTotal, valor);
    const icono =
      color === COLORES_VDR.verde
        ? '✔️'
        : color === COLORES_VDR.amarillo
          ? '❗'
          : color === COLORES_VDR.rojo
            ? '❌'
            : '';
    return { tieneMeta: true, porcTxt: `${porc}%`, color, icono };
  }

  if (meta <= 0) {
    return { tieneMeta: false, porcTxt: '—', color: COLORES_VDR.neutro, icono: '' };
  }

  const porc = ((valor / meta) * 100).toFixed(1);

  // Sodio (Na) tiene banda saludable: sin déficit rojo por debajo de la AI,
  // amarillo al acercarse al límite CDRR (>= 90% del techo) y rojo solo si lo excede.
  if (nombreNutriente && esNutrienteSodio(nombreNutriente)) {
    if (valor <= 0) {
      return { tieneMeta: true, porcTxt: '0.0%', color: COLORES_VDR.neutro, icono: '' };
    }
    const techoBase =
      cdrrSodioMax === null
        ? Math.max(meta, Math.round(meta * 1.5))
        : typeof cdrrSodioMax === 'number' && Number.isFinite(cdrrSodioMax) && cdrrSodioMax > 0
          ? Math.max(meta, cdrrSodioMax)
          : Math.max(meta, 2300);
    const factorObjetivo = esTotal ? 1 : Math.max(0, obj) / 100;
    const techoEscalado = techoBase * factorObjetivo;

    let color: string;
    if (techoEscalado <= 0) {
      color = valor > 0 ? COLORES_VDR.rojo : COLORES_VDR.verde;
    } else if (valor <= techoEscalado * 0.9) {
      color = COLORES_VDR.verde;
    } else if (valor <= techoEscalado) {
      color = COLORES_VDR.amarillo;
    } else {
      color = COLORES_VDR.rojo;
    }

    const icono =
      color === COLORES_VDR.verde
        ? '✔️'
        : color === COLORES_VDR.amarillo
          ? '❗'
          : color === COLORES_VDR.rojo
            ? '❌'
            : '';
    return { tieneMeta: true, porcTxt: `${porc}%`, color, icono };
  }

  const p = parseFloat(porc);
  const color = colorPorcentajeVDR(p, obj, esTotal);
  const icono =
    color === COLORES_VDR.verde
      ? '✔️'
      : color === COLORES_VDR.amarillo
        ? '❗'
        : color === COLORES_VDR.rojo
          ? '❌'
          : '';
  return { tieneMeta: true, porcTxt: `${porc}%`, color, icono };
}

export interface MacroVdrPorcentajes {
  energia: number;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
}

export function calcularPorcentajesMacrosVDR(
  totales: Record<string, number | null>,
  vdr: Record<string, number>,
): MacroVdrPorcentajes {
  const calc = (key: string): number => {
    const base = Number(vdr[key]) || 0;
    if (base <= 0) return 0;
    const val = Number(totales[key]) || 0;
    return Math.max(0, (val / base) * 100);
  };

  return {
    energia: calc('Energía'),
    proteinas: calc('Proteínas'),
    carbohidratos: calc('Carbohidratos'),
    grasas: calc('Grasas totales'),
  };
}

export function calcularProporcionesBarraVDR(
  totales: Record<string, number | null>,
  vdr: Record<string, number>,
  kcalObjetivo: number,
): { blue: number; red: number; yellow: number; green: number } {
  const p = calcularPorcentajesMacrosVDR(totales, vdr);
  const sumaPct = p.energia + p.proteinas + p.carbohidratos + p.grasas;
  const kcal = Math.max(0, Number(totales['Energía']) || 0);

  if (kcalObjetivo <= 0 || sumaPct <= 0) {
    return { blue: 0, red: 0, yellow: 0, green: 0 };
  }

  let totalFill: number;
  if (kcal > 0) {
    totalFill = Math.min(100, (kcal / kcalObjetivo) * 100);
  } else {
    const macroKcal =
      (Number(totales['Proteínas']) || 0) * 4 +
      (Number(totales['Carbohidratos']) || 0) * 4 +
      (Number(totales['Grasas totales']) || 0) * 9;
    totalFill = Math.min(100, (macroKcal / kcalObjetivo) * 100);
  }

  return {
    blue: (totalFill * p.energia) / sumaPct,
    red: (totalFill * p.proteinas) / sumaPct,
    yellow: (totalFill * p.carbohidratos) / sumaPct,
    green: (totalFill * p.grasas) / sumaPct,
  };
}

export function formatMacroValor(val: number): string {
  if (!val || Math.abs(val) < 0.05) return '0';
  const rounded1 = Math.round(val * 10) / 10;
  if (Number.isInteger(rounded1)) return String(rounded1);
  if (rounded1 < 100) return rounded1.toFixed(1);
  return String(Math.round(val));
}

export function calcularEdadDesdeTexto(texto: string): number | null {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(texto)) return null;
  const [d, m, y] = texto.split('/').map((n) => parseInt(n, 10));
  const fecha = new Date(y, m - 1, d);
  if (
    isNaN(fecha.getTime()) ||
    fecha.getFullYear() !== y ||
    fecha.getMonth() !== m - 1 ||
    fecha.getDate() !== d
  ) {
    return null;
  }
  const hoy = new Date();
  let edad = hoy.getFullYear() - y;
  if (hoy.getMonth() < m - 1 || (hoy.getMonth() === m - 1 && hoy.getDate() < d)) {
    edad--;
  }
  return edad >= 0 ? edad : null;
}

export function soloLetras(str: string): string {
  return str.replace(/[^\p{L}\s]/gu, '');
}

export interface NombrePerfilPartes {
  nombrePrincipal: string;
  apellido: string;
}

export function dividirNombrePerfil(nombreVisual: string): NombrePerfilPartes {
  const limpio = soloLetras(nombreVisual).trim().replace(/\s+/g, ' ');
  if (!limpio) {
    return { nombrePrincipal: '', apellido: '' };
  }
  const espacioIdx = limpio.indexOf(' ');
  if (espacioIdx === -1) {
    return { nombrePrincipal: limpio, apellido: '' };
  }
  return {
    nombrePrincipal: limpio.slice(0, espacioIdx),
    apellido: limpio.slice(espacioIdx + 1),
  };
}

export function composicionesNutrientesIguales(
  a: Record<string, number>,
  b: Record<string, number>,
): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}
