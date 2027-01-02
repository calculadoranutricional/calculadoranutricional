import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import foodsJson from '../../../../public/assets/data/foods.json';
import { App } from '../../app';
import { parseFoodsJson } from '../../data/foods.data';
import { FoodsCatalog } from '../../services/foods-catalog';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import type { OpenwikiGraphData } from './openwiki-modal';

const ALIMENTOS = parseFoodsJson(foodsJson);

const MOCK_NUTRIWIKI_GRAPH: OpenwikiGraphData = {
  schemaVersion: 1,
  wikiKind: 'nutrition',
  okfVersion: 'nutriwiki-1.0',
  generatedAt: '2026-12-05T00:00:00.000Z',
  language: 'es',
  stats: {
    pages: 3,
    edges: 2,
    claims: 3,
    domains: 7,
    sources: 2,
  },
  domains: [
    'fundamentos',
    'macronutrientes',
    'micronutrientes',
    'bioactivos',
    'sistemas',
    'ciclos-vida',
    'patologias',
  ],
  allowedDomains: ['www.who.int', 'nap.nationalacademies.org', 'diabetesjournals.org'],
  sourcesRegistry: [
    {
      id: 'who-sodium-2012',
      organism: 'OMS',
      category: 'Electrolitos',
      title: 'Sodium intake for adults and children',
      year: 2012,
      url: 'https://www.who.int/publications/i/item/9789241504836',
    },
    {
      id: 'ada-standards-2025',
      organism: 'ADA',
      category: 'Diabetes',
      title: 'Standards of Care in Diabetes 2025',
      year: 2025,
      url: 'https://diabetesjournals.org/care/issue/48/Supplement_1',
    },
  ],
  nodes: [
    {
      id: 'fundamentos/guia-curricular-maestra',
      path: 'docs/wiki-nutri/01-fundamentos/guia-curricular-maestra.md',
      domain: 'fundamentos',
      title: 'Guía Curricular Maestra',
      type: 'Currículum',
      description: 'Ruta secuencial de estudio en nutrición clínica.',
      language: 'es',
      tags: ['curriculum', 'vdr'],
      updated: '2026-12-05',
      sources: ['source://who-sodium-2012'],
      verifiedAt: '2026-12-05T00:00:00.000Z',
      claimsCount: 1,
      order: 1,
      levels: ['Estudiante', 'Básico'],
      audience: 'Estudiantes y público general',
      readingMinutes: 6,
      objectives: ['Comprender el orden progresivo de macronutrientes a clínica.'],
      prerequisites: [],
      clinicalSummary: null,
      sourceIds: ['who-sodium-2012'],
      nutrientAnchors: [],
      headings: [{ level: 1, text: 'Guía Curricular Maestra', id: 'guía-curricular-maestra' }],
      links: ['micronutrientes/electrolitos-na-k-cl'],
      related: [],
      backlinks: ['patologias/diabetes-tipo-2'],
      body: '# Guía Curricular Maestra\n\nExplora [Electrolitos](../03-micronutrientes/electrolitos-na-k-cl.md).',
    },
    {
      id: 'micronutrientes/electrolitos-na-k-cl',
      path: 'docs/wiki-nutri/03-micronutrientes/electrolitos-na-k-cl.md',
      domain: 'micronutrientes',
      title: 'Electrolitos: Sodio, Potasio y Cloruro',
      type: 'Nutriente',
      description: 'Balance osmótico, presión arterial y banda AI-CDRR.',
      language: 'es',
      tags: ['sodio', 'potasio'],
      updated: '2026-12-05',
      sources: ['source://who-sodium-2012'],
      verifiedAt: '2026-12-05T00:00:00.000Z',
      claimsCount: 1,
      order: 2,
      levels: ['Intermedio', 'Profesional'],
      audience: 'Nutricionistas',
      readingMinutes: 8,
      objectives: ['Interpretar la banda saludable AI–CDRR de sodio.'],
      prerequisites: ['fundamentos/guia-curricular-maestra'],
      clinicalSummary: {
        poblacionSana: 'Sodio AI 1,500 mg/día; Potasio AI 2,600–3,400 mg/día.',
        limiteSuperior: 'Sodio CDRR 2,300 mg/día (OMS <= 2,000 mg/día).',
        senalesAlerta: 'Hiponatremia sintomática, hiperpotasemia en ERC.',
        ajusteCalculadora: 'En VDR% mantener Sodio bajo la banda CDRR.',
      },
      sourceIds: ['who-sodium-2012'],
      nutrientAnchors: ['Sodio (Na)', 'Potasio (K)', 'Cloruro (Cl)'],
      headings: [
        { level: 1, text: 'Electrolitos: Sodio, Potasio y Cloruro', id: 'electrolitos-sodio-potasio-y-cloruro' },
        { level: '2' as unknown as number, text: 'Potasio (K) y cociente sodio potasio', id: 'potasio-k-y-cociente-sodio-potasio' },
      ],
      links: ['patologias/diabetes-tipo-2'],
      related: [],
      backlinks: ['fundamentos/guia-curricular-maestra'],
      body: [
        '# Electrolitos: Sodio, Potasio y Cloruro',
        '',
        '## Potasio (K) y cociente sodio potasio',
        '',
        'Fuente [OMS Sodio](https://www.who.int/publications/i/item/9789241504836) y enlace externo no oficial [Bloqueado](https://evil.example.org/x).',
      ].join('\n'),
    },
    {
      id: 'patologias/diabetes-tipo-2',
      path: 'docs/wiki-nutri/07-patologias/diabetes-tipo-2.md',
      domain: 'patologias',
      title: 'Diabetes Mellitus Tipo 2',
      type: 'Patología',
      description: 'Terapia médico-nutricional y riesgo cardiometabólico.',
      language: 'es',
      tags: ['diabetes', 'clinica'],
      updated: '2026-12-05',
      sources: ['source://ada-standards-2025'],
      verifiedAt: '2026-12-05T00:00:00.000Z',
      claimsCount: 1,
      order: 3,
      levels: ['Profesional', 'Clínico'],
      audience: 'Equipo clínico',
      readingMinutes: 10,
      objectives: ['Aplicar metas de fibra, grasas saturadas y sodio en DM2.'],
      prerequisites: ['micronutrientes/electrolitos-na-k-cl'],
      clinicalSummary: {
        poblacionSana: 'Fibra >= 14 g / 1,000 kcal.',
        limiteSuperior: 'Azúcares añadidos 0–25 g/día; sodio <= 2,300 mg/día.',
        senalesAlerta: 'Hipoglucemia con sulfonilureas o insulina.',
        ajusteCalculadora: 'Limitar azúcares y grasas saturadas en VDR%.',
      },
      sourceIds: ['ada-standards-2025'],
      nutrientAnchors: [],
      headings: [{ level: 1, text: 'Diabetes Mellitus Tipo 2', id: 'diabetes-mellitus-tipo-2' }],
      links: ['fundamentos/guia-curricular-maestra'],
      related: [],
      backlinks: ['micronutrientes/electrolitos-na-k-cl'],
      body: '# Diabetes Mellitus Tipo 2\n\nRevisar [Guía Curricular Maestra](../01-fundamentos/guia-curricular-maestra.md).',
    },
  ],
  edges: [
    { source: 'fundamentos/guia-curricular-maestra', target: 'micronutrientes/electrolitos-na-k-cl', kind: 'link' },
    { source: 'micronutrientes/electrolitos-na-k-cl', target: 'patologias/diabetes-tipo-2', kind: 'link' },
  ],
};

const MOCK_GRAPH: OpenwikiGraphData = {
  schemaVersion: 1,
  okfVersion: '0.2',
  generatedAt: '2026-12-02T23:53:46.932Z',
  language: 'es',
  stats: {
    pages: 3,
    edges: 2,
    claims: 6,
    domains: 3,
  },
  domains: ['architecture', 'concepts', 'root'],
  nodes: [
    {
      id: 'quickstart',
      path: 'docs/wiki-code/quickstart.md',
      domain: 'root',
      title: 'Guía rápida',
      type: 'Quickstart',
      description: 'Resumen inicial del stack.',
      language: 'es',
      tags: ['angular-21', 'quickstart'],
      updated: '2026-12-02',
      sources: ['repo://src/app/app.config.ts'],
      verifiedAt: '2026-12-02T23:53:46.932Z',
      claimsCount: 2,
      headings: [{ level: 1, text: 'Guía rápida', id: 'guía-rápida' }],
      links: ['architecture/overview'],
      related: [],
      backlinks: ['concepts/nutrients'],
      body: [
        '# Guía rápida',
        '',
        'Consulta [Visión general](architecture/overview.md) para más detalles.',
        '',
        'Prueba XSS: [Peligro](javascript:alert(1)) y <script>window.__xss=1</script>.',
        '',
        '```mermaid',
        'flowchart LR',
        '  App["App Root"] --> Store["NutritionStore"]',
        '```',
      ].join('\n'),
    },
    {
      id: 'architecture/overview',
      path: 'docs/wiki-code/architecture/overview.md',
      domain: 'architecture',
      title: 'Visión general',
      type: 'Overview',
      description: 'Capas de overlays y barras.',
      language: 'es',
      tags: ['architecture'],
      updated: '2026-12-02',
      sources: ['repo://src/app/app.ts'],
      verifiedAt: '2026-12-02T23:53:46.932Z',
      claimsCount: 2,
      headings: [{ level: 1, text: 'Visión general', id: 'visión-general' }],
      links: ['concepts/nutrients'],
      related: [],
      backlinks: ['quickstart'],
      body: '# Visión general\n\nRevisa [Nutrientes](../concepts/nutrients.md).',
    },
    {
      id: 'concepts/nutrients',
      path: 'docs/wiki-code/concepts/nutrients.md',
      domain: 'concepts',
      title: 'Modelo de nutrientes',
      type: 'Concept',
      description: 'Regla de 70 nutrientes.',
      language: 'es',
      tags: ['nutrients'],
      updated: '2026-12-02',
      sources: ['repo://src/app/data/nutrients.json'],
      verifiedAt: '2026-12-02T23:53:46.932Z',
      claimsCount: 2,
      headings: [{ level: 1, text: 'Modelo de nutrientes', id: 'modelo-de-nutrientes' }],
      links: ['quickstart'],
      related: [],
      backlinks: ['architecture/overview'],
      body: '# Modelo de nutrientes\n\nVolver a [Guía rápida](../quickstart.md).',
    },
  ],
  edges: [
    { source: 'quickstart', target: 'architecture/overview', kind: 'link' },
    { source: 'architecture/overview', target: 'concepts/nutrients', kind: 'link' },
  ],
};

describe('OpenwikiModal', () => {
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

  it('opens from LeftSidebar, loads graph, filters nodes, navigates via wiki links, and blocks unsafe XSS links', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('openwiki-graph.json')) {
        return new Response(JSON.stringify(MOCK_GRAPH), {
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
    const openBtn = host.querySelector('#sidebar #btn-abrir-openwiki') as HTMLButtonElement;
    expect(openBtn).toBeTruthy();

    openBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    expect(ui.activePanel()).toBe('openwiki');
    expect(fetchSpy).toHaveBeenCalledWith('/assets/data/openwiki-graph.json');

    const modal = host.querySelector('#openwiki') as HTMLElement;
    expect(modal).toBeTruthy();

    // SVG graph nodes & edges rendered, with larger central hub radius
    expect(modal.querySelectorAll('.ow-node-group').length).toBe(3);
    expect(modal.querySelectorAll('.ow-edge').length).toBe(2);
    const nodeRadii = Array.from(modal.querySelectorAll('.ow-node-group')).map((g) => ({
      label: g.getAttribute('aria-label') ?? '',
      r: Number(g.querySelector('.ow-node-circle')?.getAttribute('r') ?? 0),
    }));
    const quickstartNode = nodeRadii.find((n) => n.label.includes('Guía rápida'));
    const overviewNode = nodeRadii.find((n) => n.label.includes('Visión general'));
    expect(quickstartNode?.r).toBeGreaterThan(overviewNode?.r ?? 999);

    // XSS protection: blocked link has no href, no script tag injected
    expect(modal.querySelector('script')).toBeNull();
    const blocked = modal.querySelector('.ow-blocked-link') as HTMLElement;
    expect(blocked).toBeTruthy();
    expect(blocked.textContent?.trim()).toBe('Peligro');

    // Mermaid diagram steps rendered and toggleable to raw
    expect(modal.querySelector('.ow-mermaid-flow')?.textContent).toContain('App Root');
    (modal.querySelector('.ow-mermaid-toggle') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(modal.querySelector('.ow-mermaid-raw')?.textContent).toContain('flowchart LR');

    // Navigate via inline wiki link in body
    const inlineWikiLink = Array.from(modal.querySelectorAll('.ow-wiki-link')).find((btn) =>
      btn.textContent?.includes('Visión general'),
    ) as HTMLButtonElement;
    expect(inlineWikiLink).toBeTruthy();
    inlineWikiLink.click();
    fixture.detectChanges();

    expect(modal.querySelector('.ow-md-h1')?.textContent).toContain('Visión general');
    expect(modal.querySelector('.ow-doc-footer')?.textContent).toContain('Guía rápida');

    // Search filters page list cleanly
    const search = modal.querySelector('#openwiki-search') as HTMLInputElement;
    search.value = 'nutrientes';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(modal.querySelectorAll('.ow-page-item').length).toBe(1);

    // Close modal cleanly
    (modal.querySelector('.cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(ui.activePanel()).toBeNull();
  });

  it('supports touch pinch-to-zoom, single-pointer panning, node centering, and markdown table rendering', async () => {
    const graphWithTable: OpenwikiGraphData = {
      ...MOCK_GRAPH,
      nodes: [
        {
          ...MOCK_GRAPH.nodes[0],
          body: [
            '# Guía rápida',
            '',
            '| Propósito | Comando |',
            '| --- | --- |',
            '| Build | `npm run build` |',
          ].join('\n'),
        },
        ...MOCK_GRAPH.nodes.slice(1),
      ],
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('openwiki-graph.json')) {
        return new Response(JSON.stringify(graphWithTable), {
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
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#sidebar #btn-abrir-openwiki') as HTMLButtonElement).click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    const modal = host.querySelector('#openwiki') as HTMLElement;
    const stage = modal.querySelector('.ow-canvas-stage') as HTMLElement;
    const zoomReadout = modal.querySelector('.ow-zoom-readout') as HTMLButtonElement;
    const graphLayer = modal.querySelector('.ow-graph-svg > g') as SVGGElement;

    expect(zoomReadout.textContent?.trim()).toBe('100%');
    expect(modal.querySelector('.ow-md-table tbody tr')?.textContent).toContain('npm run build');
    expect(modal.querySelector('.ow-doc-header .ow-doc-desc')?.textContent).toContain('Resumen inicial');

    // Simulate 2-finger touch pinch-out (zoom in) on the graph stage
    const dispatchPointer = (
      type: string,
      pointerId: number,
      clientX: number,
      clientY: number,
      pointerType = 'touch',
    ) => {
      const evt = new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId,
        clientX,
        clientY,
        pointerType,
        button: 0,
      });
      stage.dispatchEvent(evt);
    };

    dispatchPointer('pointerdown', 1, 100, 200);
    dispatchPointer('pointerdown', 2, 200, 200);
    dispatchPointer('pointermove', 2, 300, 200);
    fixture.detectChanges();

    const zoomedInPercent = Number.parseInt(zoomReadout.textContent?.trim() ?? '100', 10);
    expect(zoomedInPercent).toBeGreaterThan(150);

    // Pinch back in (zoom out)
    dispatchPointer('pointermove', 2, 160, 200);
    fixture.detectChanges();
    const zoomedOutPercent = Number.parseInt(zoomReadout.textContent?.trim() ?? '100', 10);
    expect(zoomedOutPercent).toBeLessThan(zoomedInPercent);

    // Release one finger, then pan with remaining finger
    dispatchPointer('pointerup', 2, 160, 200);
    const transformBeforePan = graphLayer.getAttribute('transform');
    dispatchPointer('pointermove', 1, 145, 230);
    fixture.detectChanges();
    expect(graphLayer.getAttribute('transform')).not.toBe(transformBeforePan);

    dispatchPointer('pointerup', 1, 145, 230);
    await new Promise((r) => setTimeout(r, 10));

    // Center selected node and reset view
    const centerBtn = modal.querySelector('button[aria-label="Centrar nodo seleccionado"]') as HTMLButtonElement;
    centerBtn.click();
    fixture.detectChanges();
    expect(Number.parseInt(zoomReadout.textContent?.trim() ?? '100', 10)).toBeGreaterThanOrEqual(125);

    zoomReadout.click();
    fixture.detectChanges();
    expect(zoomReadout.textContent?.trim()).toBe('100%');
    expect(graphLayer.getAttribute('transform')).toMatch(/^translate\(-?\d+(\.\d+)? -?\d+(\.\d+)?\) scale\(1\)$/);
  });

  it('drags individual nodes without panning canvas and renders contextual non-overlapping labels', async () => {
    const isolatedGraph: OpenwikiGraphData = {
      ...MOCK_GRAPH,
      stats: { ...MOCK_GRAPH.stats, pages: 4 },
      nodes: [
        ...MOCK_GRAPH.nodes,
        {
          id: 'operations/isolated',
          path: 'docs/wiki-code/operations/isolated.md',
          domain: 'operations',
          title: 'Nodo Aislado Remoto',
          type: 'Operations',
          description: 'Nodo sin enlace directo con quickstart.',
          language: 'es',
          tags: ['ops'],
          updated: '2026-12-02',
          sources: ['repo://package.json'],
          verifiedAt: '2026-12-02T23:53:46.932Z',
          claimsCount: 1,
          headings: [{ level: 1, text: 'Nodo Aislado Remoto', id: 'nodo-aislado-remoto' }],
          links: [],
          related: [],
          backlinks: [],
          body: '# Nodo Aislado Remoto\n\nSin enlace directo.',
        },
      ],
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('openwiki-graph.json')) {
        return new Response(JSON.stringify(isolatedGraph), {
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
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#sidebar #btn-abrir-openwiki') as HTMLButtonElement).click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    const modal = host.querySelector('#openwiki') as HTMLElement;
    const stage = modal.querySelector('.ow-canvas-stage') as HTMLElement;
    const graphLayer = modal.querySelector('.ow-graph-svg > g') as SVGGElement;

    // Contextual labels: quickstart & its neighbor architecture/overview show labels,
    // while disconnected non-anchor node hides its label at default zoom (100%)
    const labelsTextAtDefaultZoom = Array.from(modal.querySelectorAll('.ow-node-label')).map((el) =>
      el.textContent?.trim(),
    );
    expect(labelsTextAtDefaultZoom).toContain('Guía rápida');
    expect(labelsTextAtDefaultZoom).toContain('Visión general');
    expect(labelsTextAtDefaultZoom).not.toContain('Nodo Aislado Remoto');

    // Selecting the disconnected node reveals its label immediately
    const isolatedGroup = Array.from(modal.querySelectorAll('.ow-node-group')).find((g) =>
      g.getAttribute('aria-label')?.includes('Nodo Aislado Remoto'),
    ) as SVGGElement;
    expect(isolatedGroup).toBeTruthy();

    isolatedGroup.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    const labelsAfterSelect = Array.from(modal.querySelectorAll('.ow-node-label')).map((el) =>
      el.textContent?.trim(),
    );
    expect(labelsAfterSelect).toContain('Nodo Aislado Remoto');

    // Dragging an individual node moves that node's transform without panning the canvas
    const nodeBefore = isolatedGroup.getAttribute('transform');
    const canvasBefore = graphLayer.getAttribute('transform');

    isolatedGroup.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        clientX: 200,
        clientY: 200,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    stage.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        clientX: 245,
        clientY: 230,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    fixture.detectChanges();

    expect(isolatedGroup.getAttribute('transform')).not.toBe(nodeBefore);
    expect(graphLayer.getAttribute('transform')).toBe(canvasBefore);

    stage.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        clientX: 245,
        clientY: 230,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    fixture.detectChanges();
  });

  it('renders single-row domain carousel, parses escaped-pipe tables cleanly, and lets connected nodes follow a released nucleus', async () => {
    const tableAndHubGraph: OpenwikiGraphData = {
      ...MOCK_GRAPH,
      nodes: [
        MOCK_GRAPH.nodes[0],
        {
          ...MOCK_GRAPH.nodes[1],
          body: [
            '# Visión general',
            '',
            '| Superficie / Signal | Tipo / Valores | `z-index` | Responsabilidad |',
            '| --- | --- | --- | --- |',
            "| `activePage()` | `signal<ActivePage>` (`'comida'` \\| `'total'` \\| `null`) | `400` | Página completa de comida o resumen. |",
          ].join('\n'),
        },
        MOCK_GRAPH.nodes[2],
      ],
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('openwiki-graph.json')) {
        return new Response(JSON.stringify(tableAndHubGraph), {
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
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#sidebar #btn-abrir-openwiki') as HTMLButtonElement).click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    const modal = host.querySelector('#openwiki') as HTMLElement;

    // 1. Domain filter carousel markup & navigation buttons
    const carousel = modal.querySelector('.ow-domain-carousel') as HTMLElement;
    expect(carousel).toBeTruthy();
    expect(carousel.querySelector('.ow-carousel-prev')).toBeTruthy();
    expect(carousel.querySelector('.ow-carousel-next')).toBeTruthy();
    expect(carousel.querySelectorAll('.ow-domain-filters .ow-filter-btn').length).toBe(4);

    // 2. Escaped-pipe Markdown table preserves 4 columns and assigns data-label attributes
    const overviewBtn = Array.from(modal.querySelectorAll('.ow-page-item')).find((btn) =>
      btn.textContent?.includes('Visión general'),
    ) as HTMLButtonElement;
    overviewBtn.click();
    fixture.detectChanges();

    const tableWrap = modal.querySelector('.ow-table-wrap') as HTMLElement;
    expect(tableWrap.getAttribute('role')).toBe('region');
    expect(modal.querySelectorAll('.ow-md-table thead th').length).toBe(4);
    const firstRow = modal.querySelector('.ow-md-table tbody tr') as HTMLTableRowElement;
    expect(firstRow.querySelectorAll('th, td').length).toBe(4);
    expect(firstRow.querySelector('th[scope="row"]')?.getAttribute('data-label')).toBe(
      'Superficie / Signal',
    );
    const typeCell = firstRow.querySelectorAll('td')[0];
    expect(typeCell.getAttribute('data-label')).toBe('Tipo / Valores');
    expect(typeCell.textContent).toContain("'comida' | 'total' | null");

    // 3. Dragging and releasing quickstart (nucleus) moves neighbor toward the new hub position
    const parseTranslate = (tr: string | null) => {
      const m = /translate\(([^,]+),([^)]+)\)/.exec(tr ?? '');
      return m ? { x: Number(m[1]), y: Number(m[2]) } : { x: 0, y: 0 };
    };

    const stage = modal.querySelector('.ow-canvas-stage') as HTMLElement;
    const hubGroup = Array.from(modal.querySelectorAll('.ow-node-group')).find((g) =>
      g.getAttribute('aria-label')?.includes('Guía rápida'),
    ) as SVGGElement;
    const neighborGroup = Array.from(modal.querySelectorAll('.ow-node-group')).find((g) =>
      g.getAttribute('aria-label')?.includes('Visión general'),
    ) as SVGGElement;

    const neighborBefore = parseTranslate(neighborGroup.getAttribute('transform'));

    hubGroup.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        pointerId: 9,
        clientX: 100,
        clientY: 100,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    stage.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        cancelable: true,
        pointerId: 9,
        clientX: 360,
        clientY: 100,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    fixture.detectChanges();

    const hubAtRelease = parseTranslate(hubGroup.getAttribute('transform'));
    expect(hubAtRelease.x).toBeGreaterThan(200);

    stage.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        cancelable: true,
        pointerId: 9,
        clientX: 360,
        clientY: 100,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    fixture.detectChanges();

    await new Promise((r) => setTimeout(r, 180));
    fixture.detectChanges();

    const hubAfter = parseTranslate(hubGroup.getAttribute('transform'));
    const neighborAfter = parseTranslate(neighborGroup.getAttribute('transform'));
    expect(hubAfter.x).toBeGreaterThan(150);
    expect(neighborAfter.x).toBeGreaterThan(neighborBefore.x);
  });

  it('centers shifted nodes and mobile stages with center_focus_strong and toggles graph fullscreen with Escape guard', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('openwiki-graph.json')) {
        return new Response(JSON.stringify(MOCK_GRAPH), {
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
    (host.querySelector('#sidebar #btn-abrir-openwiki') as HTMLButtonElement).click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    const modal = host.querySelector('#openwiki') as HTMLElement;
    const stage = modal.querySelector('.ow-canvas-stage') as HTMLElement;
    const graphLayer = modal.querySelector('.ow-graph-svg > g') as SVGGElement;
    const zoomReadout = modal.querySelector('.ow-zoom-readout') as HTMLButtonElement;
    const resetViewBtn = modal.querySelector(
      'button[aria-label="Restablecer vista del grafo"]',
    ) as HTMLButtonElement;
    const fullscreenBtn = modal.querySelector('.ow-fullscreen-btn') as HTMLButtonElement;

    expect(resetViewBtn).toBeTruthy();
    expect(fullscreenBtn).toBeTruthy();
    expect(fullscreenBtn.getAttribute('aria-pressed')).toBe('false');
    expect(modal.classList.contains('is-graph-fullscreen')).toBe(false);

    // Drag hub node far to the right, then click center_focus_strong
    const hubGroup = Array.from(modal.querySelectorAll('.ow-node-group')).find((g) =>
      g.getAttribute('aria-label')?.includes('Guía rápida'),
    ) as SVGGElement;
    hubGroup.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        pointerId: 12,
        clientX: 120,
        clientY: 120,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    stage.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        cancelable: true,
        pointerId: 12,
        clientX: 380,
        clientY: 120,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    stage.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        cancelable: true,
        pointerId: 12,
        clientX: 380,
        clientY: 120,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    fixture.detectChanges();

    // Simulate a narrow mobile portrait stage (320x480) and click center_focus_strong
    Object.defineProperty(stage, 'clientWidth', { configurable: true, value: 320 });
    Object.defineProperty(stage, 'clientHeight', { configurable: true, value: 480 });
    resetViewBtn.click();
    fixture.detectChanges();

    const transformMatch = /^translate\((-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)\) scale\((-?\d+(?:\.\d+)?)\)$/.exec(
      graphLayer.getAttribute('transform') ?? '',
    );
    expect(transformMatch).toBeTruthy();
    const panX = Number(transformMatch![1]);
    const panY = Number(transformMatch![2]);
    const zoom = Number(transformMatch![3]);

    // Node bounding box center must map near viewBox horizontal center (0)
    const parsedNodes = Array.from(modal.querySelectorAll('.ow-node-group')).map((g) => {
      const m = /translate\(([^,]+),([^)]+)\)/.exec(g.getAttribute('transform') ?? '');
      const r = Number(g.querySelector('.ow-node-circle')?.getAttribute('r') ?? 0);
      return { x: Number(m![1]), y: Number(m![2]), r };
    });
    const minX = Math.min(...parsedNodes.map((n) => n.x - n.r));
    const maxX = Math.max(...parsedNodes.map((n) => n.x + n.r));
    const minY = Math.min(...parsedNodes.map((n) => n.y - n.r));
    const maxY = Math.max(...parsedNodes.map((n) => n.y + n.r));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    expect(Math.abs(panX + cx * zoom)).toBeLessThan(1.5);
    expect(Math.abs(panY + cy * zoom)).toBeLessThan(20);
    expect(Number.parseInt(zoomReadout.textContent?.trim() ?? '100', 10)).toBeLessThanOrEqual(100);

    // Toggle fullscreen ON -> Escape exits fullscreen without closing #openwiki
    fullscreenBtn.click();
    fixture.detectChanges();
    expect(modal.classList.contains('is-graph-fullscreen')).toBe(true);
    expect(fullscreenBtn.getAttribute('aria-pressed')).toBe('true');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(modal.classList.contains('is-graph-fullscreen')).toBe(false);
    expect(ui.activePanel()).toBe('openwiki');

    // Second Escape closes #openwiki cleanly
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(ui.activePanel()).toBeNull();
  });

  it('resets reader scroll to top when switching pages on desktop and mobile while preserving anchor jumps', async () => {
    const graphWithAnchors: OpenwikiGraphData = {
      ...MOCK_GRAPH,
      nodes: [
        MOCK_GRAPH.nodes[0],
        {
          ...MOCK_GRAPH.nodes[1],
          headings: [
            { level: 1, text: 'Visión general', id: 'visión-general' },
            { level: 2, text: 'Capas clave', id: 'capas-clave' },
          ],
          body: [
            '# Visión general',
            '',
            'Ir a [Sección nutrientes](../concepts/nutrients.md#regla-de-nutrientes).',
            '',
            '## Capas clave',
            '',
            'Detalle extendido de arquitectura.',
          ].join('\n'),
        },
        {
          ...MOCK_GRAPH.nodes[2],
          headings: [
            { level: 1, text: 'Modelo de nutrientes', id: 'modelo-de-nutrientes' },
            { level: 2, text: 'Regla de nutrientes', id: 'regla-de-nutrientes' },
          ],
          body: [
            '# Modelo de nutrientes',
            '',
            'Introducción.',
            '',
            '## Regla de nutrientes',
            '',
            'Volver a [Guía rápida](../quickstart.md).',
          ].join('\n'),
        },
      ],
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('openwiki-graph.json')) {
        return new Response(JSON.stringify(graphWithAnchors), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('[]', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const originalWidth = window.innerWidth;
    try {
      // 1. Desktop viewport flow
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1280 });
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();

      const host: HTMLElement = fixture.nativeElement;
      (host.querySelector('#sidebar #btn-abrir-openwiki') as HTMLButtonElement).click();
      fixture.detectChanges();
      await new Promise((r) => setTimeout(r, 30));
      fixture.detectChanges();

      const modal = host.querySelector('#openwiki') as HTMLElement;
      const reader = modal.querySelector('.ow-reader-pane') as HTMLElement;
      expect(reader).toBeTruthy();

      // Scroll down on Page A, then select Page B from page list
      reader.scrollTop = 480;
      const overviewPageBtn = Array.from(modal.querySelectorAll('.ow-page-item')).find((btn) =>
        btn.textContent?.includes('Visión general'),
      ) as HTMLButtonElement;
      overviewPageBtn.click();
      fixture.detectChanges();

      expect(modal.querySelector('.ow-md-h1')?.textContent).toContain('Visión general');
      expect(reader.scrollTop).toBe(0);

      // Scroll down on Page B, then navigate via footer relation button (no anchor)
      reader.scrollTop = 360;
      const footerRelBtn = Array.from(modal.querySelectorAll('.ow-doc-footer .ow-rel-btn')).find((btn) =>
        btn.textContent?.includes('Guía rápida'),
      ) as HTMLButtonElement;
      footerRelBtn.click();
      fixture.detectChanges();

      expect(modal.querySelector('.ow-md-h1')?.textContent).toContain('Guía rápida');
      expect(reader.scrollTop).toBe(0);

      // Switch domain filter to force page switch -> resets reader scroll
      reader.scrollTop = 290;
      const conceptsFilterBtn = modal.querySelector(
        '.ow-domain-filters .ow-filter-btn[data-domain="concepts"]',
      ) as HTMLButtonElement;
      conceptsFilterBtn.click();
      fixture.detectChanges();

      expect(modal.querySelector('.ow-md-h1')?.textContent).toContain('Modelo de nutrientes');
      expect(reader.scrollTop).toBe(0);

      const originalScrollIntoView = Element.prototype.scrollIntoView;
      // Reset domain filter and navigate with #anchor -> scrolls target heading instead of clearing it
      (modal.querySelector('.ow-domain-filters .ow-filter-btn[data-domain="all"]') as HTMLButtonElement).click();
      fixture.detectChanges();
      const refreshedOverviewBtn = Array.from(modal.querySelectorAll('.ow-page-item')).find((btn) =>
        btn.textContent?.includes('Visión general'),
      ) as HTMLButtonElement;
      refreshedOverviewBtn.click();
      fixture.detectChanges();

      const scrollSpy = vi.fn();
      Element.prototype.scrollIntoView = scrollSpy;
      try {
        const anchorWikiBtn = Array.from(modal.querySelectorAll('.ow-wiki-link')).find((btn) =>
          btn.textContent?.includes('Sección nutrientes'),
        ) as HTMLButtonElement;
        anchorWikiBtn.click();
        fixture.detectChanges();

        const targetHeading = modal.querySelector('#ow-h-regla-de-nutrientes');
        expect(targetHeading).toBeTruthy();
        expect(scrollSpy).toHaveBeenCalledTimes(1);
      } finally {
        Element.prototype.scrollIntoView = originalScrollIntoView;
      }

      // 2. Mobile viewport flow: hidden reader while picking from Pages or Graph -> resets once Documento renders
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
      const tabs = Array.from(modal.querySelectorAll('.ow-mobile-tabs button[role="tab"]')) as HTMLButtonElement[];
      const graphTabBtn = tabs[0];
      const pagesTabBtn = tabs[2];

      // In reader on conceptos/nutrients, scroll down, go to Pages tab, select Guía rápida
      reader.scrollTop = 410;
      pagesTabBtn.click();
      fixture.detectChanges();
      const quickstartPageBtn = Array.from(modal.querySelectorAll('.ow-page-item')).find((btn) =>
        btn.textContent?.includes('Guía rápida'),
      ) as HTMLButtonElement;
      quickstartPageBtn.click();
      fixture.detectChanges();
      expect(modal.querySelector('.ow-workspace')?.getAttribute('data-mobile-tab')).toBe('reader');
      expect(reader.scrollTop).toBe(0);

      // Scroll down on Guía rápida, switch to Graph tab, pick Visión general, then tap Leer documento
      reader.scrollTop = 520;
      graphTabBtn.click();
      fixture.detectChanges();
      const overviewNode = Array.from(modal.querySelectorAll('.ow-node-group')).find((g) =>
        g.getAttribute('aria-label')?.includes('Visión general'),
      ) as SVGGElement;
      overviewNode.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      fixture.detectChanges();
      (modal.querySelector('.ow-open-doc-mobile-btn') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(modal.querySelector('.ow-workspace')?.getAttribute('data-mobile-tab')).toBe('reader');
      expect(modal.querySelector('.ow-md-h1')?.textContent).toContain('Visión general');
      expect(reader.scrollTop).toBe(0);
    } finally {
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: originalWidth });
    }
  });

  it('opens Wiki de Nutrición from sidebar, filters by level, renders clinical summary and official links, and switches cleanly back to Wiki de código', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('nutriwiki-graph.json')) {
        return new Response(JSON.stringify(MOCK_NUTRIWIKI_GRAPH), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('openwiki-graph.json')) {
        return new Response(JSON.stringify(MOCK_GRAPH), {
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
    const nutriBtn = host.querySelector('#sidebar #btn-abrir-nutriwiki') as HTMLButtonElement;
    expect(nutriBtn).toBeTruthy();

    nutriBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    expect(ui.activePanel()).toBe('openwiki');
    expect(ui.wikiMode()).toBe('nutrition');
    expect(fetchSpy).toHaveBeenCalledWith('/assets/data/nutriwiki-graph.json');

    const modal = host.querySelector('#openwiki') as HTMLElement;
    expect(modal.querySelector('#titulo-openwiki')?.textContent?.trim()).toBe('Wiki de Nutrición');
    expect(modal.querySelector('.ow-header-summary')?.textContent).toContain('3 fichas · 2 fuentes oficiales');

    // Zero-pill metadata & learning objectives on root guide
    expect(modal.querySelector('.nw-curriculum-meta')?.textContent).toContain('Estudiante · Básico');
    expect(modal.querySelectorAll('.ow-doc-tags .ow-tag-code').length).toBe(0);
    expect(modal.querySelector('.nw-doc-tags')?.textContent).toContain('#curriculum');
    expect(modal.querySelector('.nw-objectives-box')?.textContent).toContain('Objetivos de aprendizaje');

    // Sequential curriculum navigation moves from Ficha 1 -> Ficha 2
    expect(modal.querySelector('.nw-seq-progress')?.textContent).toContain('Ficha 1 de 3');
    (modal.querySelector('.nw-seq-next') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(modal.querySelector('.ow-md-h1')?.textContent).toContain('Electrolitos');

    // Clinical summary card + warning alert + official HTTPS allowlist enforcement
    expect(modal.querySelector('.nutri-clinical-summary')?.textContent).toContain('Población sana');
    expect(modal.querySelector('.nw-clinical-row-alert .nw-alert-icon')?.textContent?.trim()).toBe('warning');
    expect(modal.querySelector('.nw-clinical-row-alert')?.textContent).toContain('Señales de alerta');

    const officialLink = modal.querySelector('.ow-markdown-body a.ow-external-link') as HTMLAnchorElement;
    expect(officialLink?.getAttribute('href')).toBe('https://www.who.int/publications/i/item/9789241504836');
    const blockedExternal = modal.querySelector('.ow-markdown-body .ow-blocked-link') as HTMLElement;
    expect(blockedExternal?.textContent?.trim()).toBe('Bloqueado');
    expect(modal.querySelector('.nw-sources-grid .nw-source-link')?.getAttribute('href')).toBe(
      'https://www.who.int/publications/i/item/9789241504836',
    );

    // Filter by Clínico level reduces list to patologias/diabetes-tipo-2
    const clinicalFilterBtn = modal.querySelector('.nw-level-btn[data-level="clinico"]') as HTMLButtonElement;
    clinicalFilterBtn.click();
    fixture.detectChanges();
    expect(modal.querySelectorAll('.ow-page-item').length).toBe(1);
    expect(modal.querySelector('.ow-page-item-title')?.textContent).toContain('Diabetes Mellitus Tipo 2');

    // Switch back to Wiki de código restores code mode cleanly
    (modal.querySelector('.cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();
    const codeWikiBtn = host.querySelector('#sidebar #btn-abrir-openwiki') as HTMLButtonElement;
    expect(codeWikiBtn.textContent?.trim()).toContain('Wiki de código');
    codeWikiBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    const reopenedModal = host.querySelector('#openwiki') as HTMLElement;
    expect(ui.wikiMode()).toBe('code');
    expect(reopenedModal.querySelector('#titulo-openwiki')?.textContent?.trim()).toBe('Wiki de código');
    expect(reopenedModal.querySelector('.nw-level-filters')).toBeNull();
  });

  it('jumps directly to a target nutrient fiche and anchor from NutrientTable and VdrPanel', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('nutriwiki-graph.json')) {
        return new Response(JSON.stringify(MOCK_NUTRIWIKI_GRAPH), {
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
    TestBed.inject(FoodsCatalog).setAlimentos(ALIMENTOS);
    const store = TestBed.inject(NutritionStore);
    const ui = TestBed.inject(UiOverlay);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;

    // 1. Contextual jump from NutrientTable expanded description
    const foodWithSodium = ALIMENTOS.find((a) => (a.composicion['sodio'] ?? 0) > 0) ?? ALIMENTOS[0];
    store.agregarAlimento('Desayuno', foodWithSodium, 100);
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const sodiumRowBtn = Array.from(host.querySelectorAll('#meal-page .nombre-nutriente button')).find(
      (b) => b.textContent?.trim() === 'Sodio (Na)',
    ) as HTMLButtonElement;
    expect(sodiumRowBtn).toBeTruthy();
    sodiumRowBtn.click();
    fixture.detectChanges();

    const openFicheBtn = Array.from(
      host.querySelectorAll('#meal-page .btn-abrir-ficha-wiki'),
    ).find((b) => (b as HTMLElement).closest('tr.descripcion-nutriente:not(.hidden)')) as HTMLButtonElement;
    expect(openFicheBtn).toBeTruthy();
    openFicheBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    expect(ui.activePanel()).toBe('openwiki');
    expect(ui.wikiMode()).toBe('nutrition');
    expect(host.querySelector('#openwiki .ow-md-h1')?.textContent).toContain('Electrolitos');

    // Close Wiki, return to home, and test jump from VdrPanel with anchor scroll on mobile
    (host.querySelector('#openwiki .cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();
    (host.querySelector('#meal-page .cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();

    const originalWidth = window.innerWidth;
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;
    try {
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
      ui.openPanel('panel');
      fixture.detectChanges();

      const potassiumJumpBtn = host.querySelector(
        '#panel .vdr-wiki-jump-btn[aria-label*="Potasio (K)"]',
      ) as HTMLButtonElement;
      expect(potassiumJumpBtn).toBeTruthy();
      potassiumJumpBtn.click();
      fixture.detectChanges();
      await new Promise((r) => setTimeout(r, 30));
      fixture.detectChanges();

      expect(ui.activePanel()).toBe('openwiki');
      expect(ui.wikiMode()).toBe('nutrition');
      expect(host.querySelector('#openwiki .ow-workspace')?.getAttribute('data-mobile-tab')).toBe('reader');
      expect(scrollSpy).toHaveBeenCalled();
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: originalWidth });
    }
  });

  it('shows friendly offline guidance when a wiki graph is unavailable offline', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('nutriwiki-graph.json')) {
        return new Response('', { status: 504, statusText: 'Offline' });
      }
      return new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } });
    });

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;

    (host.querySelector('#sidebar #btn-abrir-nutriwiki') as HTMLButtonElement).click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    const errorBox = host.querySelector('#openwiki .ow-state-box') as HTMLElement;
    expect(errorBox).toBeTruthy();
    expect(errorBox.textContent).toContain('Wiki de Nutrición');
    expect(errorBox.textContent).toContain('todavía no se descargó en este dispositivo');
    expect(errorBox.querySelector('.btn-secundario')?.textContent).toContain('Reintentar');
  });
});




