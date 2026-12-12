import { isPlatformBrowser } from '@angular/common';
import {
  computed,
  effect,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { normalizarTextoBusqueda } from '../data/foods.data';
import {
  Alimento,
  ComidaItem,
  ComidaPersonalizada,
  EtiquetaComidaPersonalizada,
} from '../models/nutrition.model';
import {
  clonarComidaItemSeguro,
  construirComidaPersonalizada,
  CustomMealInput,
  MAX_COMIDAS_PERSONALIZADAS,
  normalizarComidaPersonalizada,
  resolverEtiquetaComida,
} from '../utils/custom-meal.utils';
import { composicionesNutrientesIguales } from '../utils/nutrition.utils';
import { FoodsCatalog } from './foods-catalog';

const CUSTOM_MEALS_STORAGE_KEY = 'calculadora_nutricional_custom_meals_v1';

export type CustomMealActionResult =
  | { ok: true; comida: ComidaPersonalizada }
  | { ok: false; error: string };

export interface MealSearchMeta {
  norm: string;
  words: string[];
}

export interface PendingMealDraft {
  etiqueta: EtiquetaComidaPersonalizada;
  items: ComidaItem[];
}

@Injectable({
  providedIn: 'root',
})
export class MealsCatalog {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly foodsCatalog = inject(FoodsCatalog);

  readonly comidas = signal<ComidaPersonalizada[]>([]);
  readonly pendingDraft = signal<PendingMealDraft | null>(null);

  readonly searchIndex = computed<Map<ComidaPersonalizada, MealSearchMeta>>(() => {
    const mapa = new Map<ComidaPersonalizada, MealSearchMeta>();
    for (const c of this.comidas()) {
      const norm = normalizarTextoBusqueda(c.nombre);
      mapa.set(c, {
        norm,
        words: norm ? norm.split(/\s+/) : [],
      });
    }
    return mapa;
  });

  constructor() {
    this.cargarDesdeStorage();

    effect(() => {
      const cargado = this.foodsCatalog.cargado();
      const alimentos = this.foodsCatalog.alimentos();
      if (!cargado || alimentos.length === 0) return;
      untracked(() => this.sincronizarAlimentosEnComidas(alimentos));
    });
  }

  prepararBorradorDesdeComida(etiqueta: string, items: ComidaItem[]): void {
    const clonados = items
      .map((item) => clonarComidaItemSeguro(item))
      .filter((item): item is ComidaItem => item !== null);
    this.pendingDraft.set({
      etiqueta: resolverEtiquetaComida(etiqueta),
      items: clonados,
    });
  }

  consumirBorrador(): PendingMealDraft | null {
    const draft = this.pendingDraft();
    if (draft) {
      this.pendingDraft.set(null);
    }
    return draft;
  }

  agregarComida(input: CustomMealInput): CustomMealActionResult {
    if (this.comidas().length >= MAX_COMIDAS_PERSONALIZADAS) {
      return {
        ok: false,
        error: `Alcanzaste el límite de ${MAX_COMIDAS_PERSONALIZADAS} comidas guardadas.`,
      };
    }

    const construido = construirComidaPersonalizada(input);
    if (!construido.ok) {
      return construido;
    }

    const nombreNorm = normalizarTextoBusqueda(construido.comida.nombre);
    const idx = this.searchIndex();
    const duplicada = this.comidas().some(
      (c) => (idx.get(c)?.norm ?? normalizarTextoBusqueda(c.nombre)) === nombreNorm,
    );
    if (duplicada) {
      return {
        ok: false,
        error: `Ya existe una comida guardada llamada "${construido.comida.nombre}".`,
      };
    }

    const idUnico = this.generarIdUnico(construido.comida.id || 'meal_personalizada');
    const nueva: ComidaPersonalizada = {
      ...construido.comida,
      id: idUnico,
    };

    this.comidas.update((lista) => [...lista, nueva]);
    this.guardarEnStorage();
    return { ok: true, comida: nueva };
  }

  actualizarComida(id: string, input: CustomMealInput): CustomMealActionResult {
    const existente = this.comidas().find((c) => c.id === id);
    if (!existente) {
      return { ok: false, error: 'No se encontró la comida guardada para editar.' };
    }

    const construido = construirComidaPersonalizada({ ...input, id });
    if (!construido.ok) {
      return construido;
    }

    const nombreNorm = normalizarTextoBusqueda(construido.comida.nombre);
    const idx = this.searchIndex();
    const duplicada = this.comidas().some(
      (c) =>
        c.id !== id && (idx.get(c)?.norm ?? normalizarTextoBusqueda(c.nombre)) === nombreNorm,
    );
    if (duplicada) {
      return {
        ok: false,
        error: `Ya existe otra comida guardada llamada "${construido.comida.nombre}".`,
      };
    }

    const actualizada: ComidaPersonalizada = {
      ...construido.comida,
      id,
    };

    this.comidas.update((lista) => lista.map((c) => (c.id === id ? actualizada : c)));
    this.guardarEnStorage();
    return { ok: true, comida: actualizada };
  }

  eliminarComida(id: string): boolean {
    const antes = this.comidas().length;
    this.comidas.update((lista) => lista.filter((c) => c.id !== id));
    const eliminada = this.comidas().length !== antes;
    if (eliminada) {
      this.guardarEnStorage();
    }
    return eliminada;
  }

  private generarIdUnico(baseId: string): string {
    const usados = new Set(this.comidas().map((c) => c.id));
    if (!usados.has(baseId)) {
      return baseId;
    }
    let idx = 2;
    while (usados.has(`${baseId}_${idx}`)) {
      idx += 1;
    }
    return `${baseId}_${idx}`;
  }

  private sincronizarAlimentosEnComidas(catalogo: Alimento[]): void {
    const actuales = this.comidas();
    if (actuales.length === 0) return;

    const porId = new Map<string, Alimento>();
    const porNombre = new Map<string, Alimento>();
    for (const item of catalogo) {
      if (item.id) porId.set(item.id, item);
      if (!item.esPersonalizado) {
        porNombre.set(normalizarTextoBusqueda(item.nombre), item);
      }
    }

    let cambio = false;
    const siguientes = actuales.map((meal) => {
      let mealCambio = false;
      const nuevosItems = meal.items.map((entry) => {
        if (entry.alimento.esManual) return entry;
        const actualizado =
          (entry.alimento.id ? porId.get(entry.alimento.id) : undefined) ??
          (!entry.alimento.esPersonalizado
            ? porNombre.get(normalizarTextoBusqueda(entry.alimento.nombre))
            : undefined);
        if (
          actualizado &&
          (actualizado.id !== entry.alimento.id ||
            actualizado.nombre !== entry.alimento.nombre ||
            actualizado.categoria !== entry.alimento.categoria ||
            actualizado.subcategoria !== entry.alimento.subcategoria ||
            !composicionesNutrientesIguales(actualizado.composicion, entry.alimento.composicion))
        ) {
          mealCambio = true;
          return { ...entry, alimento: actualizado };
        }
        return entry;
      });
      if (mealCambio) {
        cambio = true;
        return { ...meal, items: nuevosItems };
      }
      return meal;
    });

    if (cambio) {
      this.comidas.set(siguientes);
      this.guardarEnStorage();
    }
  }

  private cargarDesdeStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const raw = localStorage.getItem(CUSTOM_MEALS_STORAGE_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;

      const cargadas: ComidaPersonalizada[] = [];
      const limit = Math.min(parsed.length, MAX_COMIDAS_PERSONALIZADAS);
      for (let i = 0; i < limit; i++) {
        const meal = normalizarComidaPersonalizada(parsed[i], i);
        if (meal) {
          cargadas.push(meal);
        }
      }
      this.comidas.set(cargadas);
    } catch {
      // Fallback silencioso a lista vacía
    }
  }

  private guardarEnStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      localStorage.setItem(CUSTOM_MEALS_STORAGE_KEY, JSON.stringify(this.comidas()));
    } catch {
      // Ignorar errores de cuota/almacenamiento
    }
  }
}
