import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { OpenFoodFacts } from './open-food-facts';

describe('OpenFoodFacts service', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates barcode format before making network calls', async () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(OpenFoodFacts);
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const invalid = await service.buscarPorCodigo('abc-123');
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.reason).toBe('invalid');
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fetches, maps, and caches valid Open Food Facts responses by barcode', async () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(OpenFoodFacts);

    const mockFetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          code: '3017620422003',
          status: 1,
          product: {
            product_name_es: 'Nutella',
            brands: 'Ferrero',
            categories_tags: ['en:chocolate-spreads'],
            nutriments: {
              'energy-kcal_100g': 539,
              proteins_100g: 6.3,
              carbohydrates_100g: 57.5,
              fat_100g: 30.9,
              sodium_100g: 0.0428,
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const first = await service.buscarPorCodigo('3017620422003');
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.desdeCache).toBe(false);
      expect(first.draft.nombre).toBe('Nutella (Ferrero)');
      expect(first.draft.composicionPor100g['Sodio (Na)']).toBe(42.8);
    }

    const second = await service.buscarPorCodigo('3017620422003');
    expect(second.ok).toBe(true);
    if (second.ok) {
      expect(second.desdeCache).toBe(true);
    }
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('handles 404 and network failures without throwing', async () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(OpenFoodFacts);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('{"status":0}', { status: 404 }),
    );
    const notFound = await service.buscarPorCodigo('0000000000000');
    expect(notFound.ok).toBe(false);
    if (!notFound.ok) {
      expect(notFound.reason).toBe('not_found');
    }

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const netErr = await service.buscarPorCodigo('7790580143008');
    expect(netErr.ok).toBe(false);
    if (!netErr.ok) {
      expect(netErr.reason).toBe('network');
    }
  });
});
