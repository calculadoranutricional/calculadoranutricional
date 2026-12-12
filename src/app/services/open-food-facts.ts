import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import {
  construirUrlOpenFoodFacts,
  mapearProductoOpenFoodFacts,
  normalizarCodigoBarras,
  OpenFoodFactsDraft,
} from '../utils/open-food-facts.utils';

export type OpenFoodFactsLookupResult =
  | { ok: true; draft: OpenFoodFactsDraft; desdeCache: boolean }
  | { ok: false; reason: 'invalid' | 'not_found' | 'network'; error: string };

const MAX_SESSION_CACHE = 30;
const REQUEST_TIMEOUT_MS = 10000;

@Injectable({
  providedIn: 'root',
})
export class OpenFoodFacts {
  private readonly platformId = inject(PLATFORM_ID);
  // Bounded in-memory cache per session to avoid duplicate network calls for the same barcode.
  private readonly cache = new Map<string, OpenFoodFactsDraft>();
  private activeController: AbortController | null = null;

  async buscarPorCodigo(rawCode: string): Promise<OpenFoodFactsLookupResult> {
    const codigo = normalizarCodigoBarras(rawCode);
    if (!codigo) {
      return {
        ok: false,
        reason: 'invalid',
        error: 'Ingresá un código de barras válido de 8 a 14 dígitos (EAN/UPC).',
      };
    }

    const cached = this.cache.get(codigo);
    if (cached) {
      return { ok: true, draft: cached, desdeCache: true };
    }

    if (!isPlatformBrowser(this.platformId) && typeof fetch !== 'function') {
      return {
        ok: false,
        reason: 'network',
        error: 'La búsqueda en Open Food Facts solo está disponible en el navegador.',
      };
    }

    if (this.activeController) {
      this.activeController.abort();
      this.activeController = null;
    }

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    this.activeController = controller;
    const timeoutId =
      controller !== null
        ? setTimeout(() => {
            controller.abort();
          }, REQUEST_TIMEOUT_MS)
        : null;

    try {
      const response = await fetch(construirUrlOpenFoodFacts(codigo), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        ...(controller ? { signal: controller.signal } : {}),
      });

      if (response.status === 404) {
        return {
          ok: false,
          reason: 'not_found',
          error: `No se encontró el código ${codigo} en Open Food Facts.`,
        };
      }

      if (!response.ok) {
        return {
          ok: false,
          reason: 'network',
          error: `Open Food Facts respondió con estado ${response.status}. Intentá de nuevo.`,
        };
      }

      const json: unknown = await response.json();
      const mapped = mapearProductoOpenFoodFacts(json, codigo);
      if (!mapped.ok) {
        return {
          ok: false,
          reason: mapped.reason === 'not_found' ? 'not_found' : 'network',
          error: mapped.error,
        };
      }

      if (this.cache.size >= MAX_SESSION_CACHE) {
        const oldestKey = this.cache.keys().next().value;
        if (oldestKey !== undefined) {
          this.cache.delete(oldestKey);
        }
      }
      this.cache.set(codigo, mapped.draft);

      return { ok: true, draft: mapped.draft, desdeCache: false };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return {
          ok: false,
          reason: 'network',
          error: 'La consulta a Open Food Facts tardó demasiado o fue cancelada.',
        };
      }
      return {
        ok: false,
        reason: 'network',
        error: 'No se pudo conectar con Open Food Facts. Verificá tu conexión e intentá otra vez.',
      };
    } finally {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
      if (this.activeController === controller) {
        this.activeController = null;
      }
    }
  }

  cancelarBusqueda(): void {
    if (this.activeController) {
      this.activeController.abort();
      this.activeController = null;
    }
  }
}
