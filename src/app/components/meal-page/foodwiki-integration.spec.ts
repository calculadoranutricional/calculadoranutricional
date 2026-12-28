import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import foodsJson from '../../../../public/assets/data/foods.json';
import { App } from '../../app';
import { parseFoodsJson } from '../../data/foods.data';
import { FoodsCatalog } from '../../services/foods-catalog';
import { FoodWikiCatalog } from '../../services/food-wiki-catalog';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import type { OpenwikiGraphData } from '../openwiki-modal/openwiki-modal';

const ALIMENTOS = parseFoodsJson(foodsJson);

const MOCK_FOODWIKI_SUMMARIES = {
  schemaVersion: 1,
  items: {
    huevo_entero_crudo: {
      id: 'huevo_entero_crudo',
      title: 'Huevo entero crudo',
      shortSummary: 'Fuente de proteína completa y colina de alta biodisponibilidad.',
      benefitHighlight: 'Aporta colina, vitamina B12 y luteína.',
      cautionHighlight: 'Cocinar completamente para reducir riesgo de Salmonella.',
      cautionLevel: 'precaucion',
      allergens: ['Huevo'],
      scientificName: 'Gallus gallus domesticus',
    },
    alga_marina_kombu_deshidratada: {
      id: 'alga_marina_kombu_deshidratada',
      title: 'Alga marina kombu deshidratada',
      shortSummary: 'Alga parda marina con concentración muy alta de yodo.',
      benefitHighlight: 'Aporta fibra soluble, calcio y minerales marinos.',
      cautionHighlight: 'El exceso de yodo puede alterar la función tiroidea.',
      cautionLevel: 'alerta',
      allergens: [],
      scientificName: 'Saccharina japonica',
    },
  },
};

const MOCK_FOODWIKI_GRAPH: OpenwikiGraphData = {
  schemaVersion: 1,
  wikiKind: 'food',
  okfVersion: 'foodwiki-1.0',
  generatedAt: '2026-12-27T00:00:00.000Z',
  language: 'es',
  stats: {
    pages: 2,
    edges: 1,
    claims: 2,
    domains: 2,
    sources: 2,
  },
  domains: ['huevos', 'hongos-y-algas'],
  domainLabels: {
    huevos: 'Huevos',
    'hongos-y-algas': 'Hongos y algas',
  },
  allowedDomains: ['www.fda.gov', 'ods.od.nih.gov'],
  sourcesRegistry: [
    {
      id: 'fda-eggs',
      organism: 'FDA',
      category: 'Seguridad alimentaria',
      title: 'What You Need to Know About Egg Safety',
      year: 2024,
      url: 'https://www.fda.gov/food/buy-store-serve-safe-food/what-you-need-know-about-egg-safety',
    },
    {
      id: 'nih-ods-iodine',
      organism: 'NIH ODS',
      category: 'Minerales',
      title: 'Iodine Fact Sheet',
      year: 2024,
      url: 'https://ods.od.nih.gov/factsheets/Iodine-HealthProfessional/',
    },
  ],
  nodes: [
    {
      id: 'huevo_entero_crudo',
      path: 'documentation/foodwiki/alimentos/huevo_entero_crudo.md',
      domain: 'huevos',
      title: 'Huevo entero crudo',
      type: 'Precaución',
      description: 'Fuente de proteína completa y colina.',
      language: 'es',
      tags: ['huevos', 'colina'],
      updated: '2026-12-27',
      sources: ['source://fda-eggs'],
      verifiedAt: '2026-12-27T00:00:00.000Z',
      claimsCount: 1,
      quickCard: {
        origen: 'Huevo fresco de gallina.',
        beneficios: 'Proteína de alto valor biológico y colina.',
        precauciones: 'Cocinar bien y refrigerar por debajo de 4 °C.',
        preparacion: 'Cocido, revuelto o escalfado.',
      },
      foodMeta: {
        categoryLabel: 'Huevos',
        subcategory: 'Huevos',
        scientificName: 'Gallus gallus domesticus',
        state: 'Crudo',
        shortSummary: 'Fuente de proteína completa y colina de alta biodisponibilidad.',
        benefitHighlight: 'Aporta colina, vitamina B12 y luteína.',
        cautionHighlight: 'Cocinar completamente para reducir riesgo de Salmonella.',
        cautionLevel: 'precaucion',
        allergens: ['Huevo'],
        nutrientLinks: ['Sodio (Na)'],
      },
      sourceIds: ['fda-eggs'],
      headings: [{ level: 1, text: 'Huevo entero crudo', id: 'huevo-entero-crudo' }],
      links: ['alga_marina_kombu_deshidratada'],
      related: [],
      backlinks: [],
      body: '# Huevo entero crudo\n\nConsultar [FDA](https://www.fda.gov/food/buy-store-serve-safe-food/what-you-need-know-about-egg-safety).',
    },
    {
      id: 'alga_marina_kombu_deshidratada',
      path: 'documentation/foodwiki/alimentos/alga_marina_kombu_deshidratada.md',
      domain: 'hongos-y-algas',
      title: 'Alga marina kombu deshidratada',
      type: 'Precaución Alta',
      description: 'Alga marina muy rica en yodo.',
      language: 'es',
      tags: ['algas', 'yodo'],
      updated: '2026-12-27',
      sources: ['source://nih-ods-iodine'],
      verifiedAt: '2026-12-27T00:00:00.000Z',
      claimsCount: 1,
      quickCard: {
        origen: 'Alga parda marina deshidratada.',
        beneficios: 'Minerales marinos y fibra soluble.',
        precauciones: 'Muy alto contenido de yodo; evitar exceso frecuente.',
        preparacion: 'Remojar y usar en pequeñas cantidades.',
      },
      foodMeta: {
        categoryLabel: 'Hongos y algas',
        subcategory: 'Algas',
        scientificName: 'Saccharina japonica',
        state: 'Deshidratado',
        shortSummary: 'Alga parda marina con concentración muy alta de yodo.',
        benefitHighlight: 'Aporta fibra soluble, calcio y minerales marinos.',
        cautionHighlight: 'El exceso de yodo puede alterar la función tiroidea.',
        cautionLevel: 'alerta',
        allergens: [],
        nutrientLinks: ['Sodio (Na)'],
      },
      sourceIds: ['nih-ods-iodine'],
      headings: [{ level: 1, text: 'Alga marina kombu deshidratada', id: 'alga-marina-kombu-deshidratada' }],
      links: [],
      related: [],
      backlinks: ['huevo_entero_crudo'],
      body: '# Alga marina kombu deshidratada\n\nRevisar [NIH ODS](https://ods.od.nih.gov/factsheets/Iodine-HealthProfessional/).',
    },
  ],
  edges: [
    { source: 'huevo_entero_crudo', target: 'alga_marina_kombu_deshidratada', kind: 'link' },
  ],
};

const MOCK_NUTRIWIKI_MIN_GRAPH: OpenwikiGraphData = {
  schemaVersion: 1,
  wikiKind: 'nutrition',
  okfVersion: 'nutriwiki-1.0',
  generatedAt: '2026-12-27T00:00:00.000Z',
  language: 'es',
  stats: {
    pages: 1,
    edges: 0,
    claims: 1,
    domains: 1,
    sources: 1,
  },
  domains: ['micronutrientes'],
  allowedDomains: ['www.who.int'],
  sourcesRegistry: [
    {
      id: 'who-sodium-2012',
      organism: 'OMS',
      category: 'Electrolitos',
      title: 'Sodium intake for adults and children',
      year: 2012,
      url: 'https://www.who.int/publications/i/item/9789241504836',
    },
  ],
  nodes: [
    {
      id: 'micronutrientes/electrolitos-na-k-cl',
      path: 'documentation/nutriwiki/03-micronutrientes/electrolitos-na-k-cl.md',
      domain: 'micronutrientes',
      title: 'Electrolitos: Sodio, Potasio y Cloruro',
      type: 'Nutriente',
      description: 'Balance osmótico y sodio.',
      language: 'es',
      tags: ['sodio'],
      updated: '2026-12-27',
      sources: ['source://who-sodium-2012'],
      verifiedAt: '2026-12-27T00:00:00.000Z',
      claimsCount: 1,
      sourceIds: ['who-sodium-2012'],
      headings: [
        { level: 1, text: 'Electrolitos: Sodio, Potasio y Cloruro', id: 'electrolitos-sodio-potasio-y-cloruro' },
      ],
      links: [],
      related: [],
      backlinks: [],
      body: '# Electrolitos: Sodio, Potasio y Cloruro\n\nContenido de referencia.',
    },
  ],
  edges: [],
};

describe('FoodWiki integration in MealPage and OpenwikiModal', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('expands catalog food summary, manual nutrient info, and custom food fallback inside #lista-Desayuno', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('foodwiki-summaries.json')) {
        return new Response(JSON.stringify(MOCK_FOODWIKI_SUMMARIES), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('foodwiki-graph.json')) {
        return new Response(JSON.stringify(MOCK_FOODWIKI_GRAPH), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('nutriwiki-graph.json')) {
        return new Response(JSON.stringify(MOCK_NUTRIWIKI_MIN_GRAPH), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('[]', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const fixture = TestBed.createComponent(App);
    const catalog = TestBed.inject(FoodsCatalog);
    const foodWikiCatalog = TestBed.inject(FoodWikiCatalog);
    const store = TestBed.inject(NutritionStore);
    const ui = TestBed.inject(UiOverlay);
    catalog.setAlimentos(ALIMENTOS);
    await foodWikiCatalog.cargarResumenes();

    const huevo = ALIMENTOS.find((a) => a.id === 'huevo_entero_crudo') ?? ALIMENTOS[0];
    store.agregarAlimento('Desayuno', huevo, 50);
    store.agregarItemManual('Desayuno', 'Sodio (Na)', 120, 'mg', 120);
    store.agregarAlimento(
      'Desayuno',
      {
        id: 'custom_test_1',
        nombre: 'Mezcla casera',
        categoria: 'Personalizados',
        esPersonalizado: true,
        composicion: { energia: 100 },
      },
      40,
    );

    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    // Collapsed row count equals exact items count (3)
    expect(host.querySelectorAll('#lista-Desayuno tbody tr').length).toBe(3);

    // 1. Expand catalog food row (no inline icon in the food name cell)
    const foodBtns = Array.from(host.querySelectorAll('#lista-Desayuno .btn-nombre-alimento')) as HTMLButtonElement[];
    const huevoBtn = foodBtns.find((b) => b.textContent?.includes(huevo.nombre))!;
    expect(huevoBtn).toBeTruthy();
    expect(huevoBtn.querySelector('.material-symbols-outlined')).toBeNull();
    huevoBtn.click();
    fixture.detectChanges();

    expect(host.querySelectorAll('#lista-Desayuno tbody tr').length).toBe(4);
    const detailRow = host.querySelector('#lista-Desayuno tr.descripcion-alimento') as HTMLElement;
    expect(detailRow).toBeTruthy();
    expect(detailRow.textContent).toContain('proteína completa');
    expect(detailRow.textContent).toContain('Beneficio:');
    expect(detailRow.textContent).toContain('Precaución:');
    expect(detailRow.textContent).toContain('Alérgenos:');
    expect(detailRow.querySelector('.fw-warn-icon')?.textContent?.trim()).toBe('warning');

    // Jump straight to FoodWiki from inline card
    (detailRow.querySelector('.btn-abrir-ficha-wiki') as HTMLButtonElement).click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    expect(fetchSpy).toHaveBeenCalledWith('/assets/data/foodwiki-graph.json');
    expect(ui.activePanel()).toBe('openwiki');
    expect(ui.wikiMode()).toBe('food');
    expect(host.querySelector('#openwiki #titulo-openwiki')?.textContent?.trim()).toBe('Wiki de Alimentos');
    expect(host.querySelector('#openwiki .ow-doc-header .ow-md-h1')?.textContent?.trim()).toBe('Huevo entero crudo');
    expect(host.querySelector('#openwiki .food-quick-summary')?.textContent).toContain('Origen');
    expect(host.querySelector('#openwiki .food-quick-summary')?.textContent).toContain('Advertencias y precauciones');

    // Cross-jump to Wiki de Nutrición via footer related nutrient button
    const relatedNutBtn = Array.from(host.querySelectorAll('#openwiki .ow-rel-btn')).find((b) =>
      b.textContent?.includes('Sodio'),
    ) as HTMLButtonElement;
    expect(relatedNutBtn).toBeTruthy();
    relatedNutBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    expect(ui.wikiMode()).toBe('nutrition');
    expect(host.querySelector('#openwiki #titulo-openwiki')?.textContent?.trim()).toBe('Wiki de Nutrición');
    expect(host.querySelector('#openwiki .ow-md-h1')?.textContent).toContain('Electrolitos');

    // Close Wiki and check manual nutrient & custom food rows inside #lista-Desayuno
    (host.querySelector('#openwiki .cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();

    // Collapse huevo first, then expand manual nutrient and custom food
    const refreshedBtns = Array.from(host.querySelectorAll('#lista-Desayuno .btn-nombre-alimento')) as HTMLButtonElement[];
    refreshedBtns.find((b) => b.textContent?.includes(huevo.nombre))?.click();
    const manualBtn = refreshedBtns.find((b) => b.textContent?.includes('Sodio (Na)'))!;
    manualBtn.click();
    fixture.detectChanges();
    const manualDetail = host.querySelector('#lista-Desayuno tr.descripcion-alimento') as HTMLElement;
    expect(manualDetail.textContent).toContain('Beneficio:');
    expect(manualDetail.textContent).toContain('Precaución:');
    expect(manualDetail.querySelector('.descripcion-alimento-alerta')).toBeTruthy();
    expect(manualDetail.querySelector('.fw-warn-icon')?.textContent?.trim()).toBe('warning');
    expect(manualDetail.textContent).toContain('Abrir ficha en Wiki');
    expect(manualDetail.querySelector('.btn-abrir-ficha-wiki')).toBeTruthy();

    manualBtn.click();
    const customBtn = Array.from(host.querySelectorAll('#lista-Desayuno .btn-nombre-alimento')).find((b) =>
      b.textContent?.includes('Mezcla casera'),
    ) as HTMLButtonElement;
    customBtn.click();
    fixture.detectChanges();
    const customDetail = host.querySelector('#lista-Desayuno tr.descripcion-alimento') as HTMLElement;
    expect(customDetail.textContent).toContain('Alimento personalizado');
    expect(customDetail.querySelector('.btn-abrir-ficha-wiki')).toBeNull();
  });

  it('opens Wiki de Alimentos from LeftSidebar and filters by Alerta sanitaria and Con alérgenos', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('foodwiki-graph.json')) {
        return new Response(JSON.stringify(MOCK_FOODWIKI_GRAPH), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('[]', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const fixture = TestBed.createComponent(App);
    const ui = TestBed.inject(UiOverlay);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const btn = host.querySelector('#sidebar #btn-abrir-foodwiki') as HTMLButtonElement;
    expect(btn).toBeTruthy();
    btn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    expect(ui.wikiMode()).toBe('food');
    const modal = host.querySelector('#openwiki') as HTMLElement;
    expect(modal.querySelectorAll('.ow-page-item').length).toBe(2);

    // Filter: Alerta sanitaria -> only kombu
    (modal.querySelector('.nw-level-btn[data-safety="alerta"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(modal.querySelectorAll('.ow-page-item').length).toBe(1);
    expect(modal.querySelector('.ow-page-item-title')?.textContent).toContain('kombu');

    // Filter: Con alérgenos -> only huevo
    (modal.querySelector('.nw-level-btn[data-safety="alergenos"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(modal.querySelectorAll('.ow-page-item').length).toBe(1);
    expect(modal.querySelector('.ow-page-item-title')?.textContent).toContain('Huevo');
  });
});
