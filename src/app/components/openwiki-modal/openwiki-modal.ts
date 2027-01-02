import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { UiOverlay, WikiMode } from '../../services/ui-overlay';
import {
  FOODWIKI_DOMAIN_LABELS,
  FOODWIKI_DOMAIN_SECTOR_ANGLES,
  FOODWIKI_LEGEND_ITEMS,
  FOODWIKI_SAFETY_FILTER_OPTIONS,
  FOODWIKI_TYPE_COLOR_CLASS,
  FoodWikiMeta,
  FoodWikiQuickCard,
  FoodWikiSafetyFilter,
  matchesFoodWikiSafetyFilter,
} from '../../utils/foodwiki.utils';
import {
  NUTRIWIKI_DOMAIN_LABELS,
  NUTRIWIKI_DOMAIN_SECTOR_ANGLES,
  NUTRIWIKI_LEGEND_ITEMS,
  NUTRIWIKI_LEVEL_FILTER_OPTIONS,
  NUTRIWIKI_ROOT_NODE_ID,
  NUTRIWIKI_TYPE_COLOR_CLASS,
  NutriwikiClinicalSummary,
  NutriwikiLevelFilter,
  NutriwikiSourceRecord,
  OFFICIAL_NUTRITION_ALLOWED_DOMAINS,
  isOfficialNutritionUrl,
  matchesNutriwikiLevelFilter,
  obtenerVecinosSecuenciales,
  ordenarNodosCurriculo,
  resolverFichaNutriente,
} from '../../utils/nutriwiki.utils';
import {
  clampGraphZoom,
  computeGraphFitView,
  roundGraphCoord,
} from './openwiki-graph-fit';
import { OpenwikiInlineSpans } from './openwiki-inline-spans';
import {
  type MarkdownBlock,
  type MarkdownInlineSpan,
  parseMarkdownDocument,
} from './openwiki-markdown';
import { formatWikiGraphLoadError } from '../../utils/pwa-offline.utils';

export interface OpenwikiHeading {
  level: number;
  text: string;
  id: string;
}

export interface OpenwikiGraphNode {
  id: string;
  path: string;
  domain: string;
  title: string;
  type: string;
  description: string;
  language: string;
  tags: string[];
  updated: string;
  sources: string[];
  verifiedAt: string;
  claimsCount: number;
  headings: OpenwikiHeading[];
  links: string[];
  related: string[];
  backlinks: string[];
  body: string;
  order?: number;
  levels?: string[];
  audience?: string;
  readingMinutes?: number;
  objectives?: string[];
  prerequisites?: string[];
  clinicalSummary?: NutriwikiClinicalSummary | null;
  sourceIds?: string[];
  nutrientAnchors?: string[];
  quickCard?: FoodWikiQuickCard | null;
  foodMeta?: FoodWikiMeta | null;
}

export interface OpenwikiGraphEdge {
  source: string;
  target: string;
  kind: 'link' | 'related';
}

export interface OpenwikiGraphData {
  schemaVersion: number;
  wikiKind?: WikiMode;
  okfVersion: string;
  generatedAt: string;
  language: string;
  stats: {
    pages: number;
    edges: number;
    claims: number;
    domains: number;
    sources?: number;
  };
  domains: string[];
  domainLabels?: Record<string, string>;
  allowedDomains?: string[];
  sourcesRegistry?: NutriwikiSourceRecord[];
  nodes: OpenwikiGraphNode[];
  edges: OpenwikiGraphEdge[];
}

export interface PositionedGraphNode {
  node: OpenwikiGraphNode;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx: number | null;
  fy: number | null;
  radius: number;
  degree: number;
  isAnchor: boolean;
  colorClass: string;
  shortTitle: string;
}

export interface PositionedGraphEdge {
  id: string;
  sourceId: string;
  targetId: string;
  kind: 'link' | 'related';
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  pathD: string;
  phaseOffset: number;
}

export interface EdgeParticle {
  id: string;
  edgeId: string;
  cx: number;
  cy: number;
  r: number;
  highlighted: boolean;
}

interface LabelBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export type OpenwikiMobileTab = 'graph' | 'reader' | 'pages';

const DOMAIN_LABELS: Record<string, string> = {
  all: 'Todos',
  root: 'Inicio',
  architecture: 'Arquitectura',
  concepts: 'Conceptos',
  workflows: 'Flujos',
  operations: 'Operaciones',
  integrations: 'Integraciones',
  testing: 'Pruebas',
};

const TYPE_COLOR_CLASS: Record<string, string> = {
  Overview: 'ow-type-overview',
  Quickstart: 'ow-type-quickstart',
  Architecture: 'ow-type-architecture',
  Concept: 'ow-type-concept',
  Workflow: 'ow-type-workflow',
  Operations: 'ow-type-operations',
  Integration: 'ow-type-integration',
  Testing: 'ow-type-testing',
};

const DOMAIN_SECTOR_ANGLES: Record<string, number> = {
  architecture: -Math.PI * 0.72,
  concepts: -Math.PI * 0.25,
  workflows: Math.PI * 0.12,
  operations: Math.PI * 0.48,
  integrations: Math.PI * 0.85,
  testing: Math.PI * 1.15,
};

const CODE_LEGEND_ITEMS = [
  { type: 'Overview', label: 'Resumen', colorClass: 'ow-type-overview' },
  { type: 'Architecture', label: 'Arquitectura', colorClass: 'ow-type-architecture' },
  { type: 'Concept', label: 'Concepto', colorClass: 'ow-type-concept' },
  { type: 'Workflow', label: 'Flujo', colorClass: 'ow-type-workflow' },
  { type: 'Operations', label: 'Operación', colorClass: 'ow-type-operations' },
  { type: 'Integration', label: 'Integración', colorClass: 'ow-type-integration' },
  { type: 'Testing', label: 'Pruebas', colorClass: 'ow-type-testing' },
] as const;

const NUTRIWIKI_PILLAR_IDS = new Set([
  NUTRIWIKI_ROOT_NODE_ID,
  'fundamentos/colesterol-dietetico',
  'patologias/guia-ajuste-manual-en-calculadora',
  'patologias/diabetes-tipo-2',
  'patologias/enfermedad-renal-cronica',
]);

function isHubNodeId(id: string): boolean {
  return id === 'quickstart' || id === 'index' || id === NUTRIWIKI_ROOT_NODE_ID;
}

function shortNodeLabel(title: string): string {
  return title.length > 26 ? `${title.slice(0, 24).trimEnd()}…` : title;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function createInitialSimNodes(
  nodes: OpenwikiGraphNode[],
  edges: OpenwikiGraphEdge[],
  mode: WikiMode,
): PositionedGraphNode[] {
  const degreeMap = new Map<string, number>();
  for (const n of nodes) degreeMap.set(n.id, 0);
  for (const e of edges) {
    degreeMap.set(e.source, (degreeMap.get(e.source) ?? 0) + 1);
    degreeMap.set(e.target, (degreeMap.get(e.target) ?? 0) + 1);
  }

  const sectorAngles =
    mode === 'nutrition'
      ? NUTRIWIKI_DOMAIN_SECTOR_ANGLES
      : mode === 'food'
        ? FOODWIKI_DOMAIN_SECTOR_ANGLES
        : DOMAIN_SECTOR_ANGLES;
  const typeColorMap =
    mode === 'nutrition'
      ? NUTRIWIKI_TYPE_COLOR_CLASS
      : mode === 'food'
        ? FOODWIKI_TYPE_COLOR_CLASS
        : TYPE_COLOR_CLASS;

  const domainBuckets = new Map<string, OpenwikiGraphNode[]>();
  for (const n of nodes) {
    const list = domainBuckets.get(n.domain) ?? [];
    list.push(n);
    domainBuckets.set(n.domain, list);
  }

  const posMap = new Map<string, { x: number; y: number }>();
  for (const [domain, bucket] of domainBuckets.entries()) {
    if (domain === 'root') {
      bucket.forEach((n, idx) => {
        if (isHubNodeId(n.id)) {
          posMap.set(n.id, { x: 0, y: 0 });
        } else {
          posMap.set(n.id, { x: -85 * (idx + 1), y: -55 });
        }
      });
      continue;
    }

    const baseAngle = sectorAngles[domain] ?? 0;
    const spread = 0.72;
    const nonHubs: OpenwikiGraphNode[] = [];
    for (const n of bucket) {
      if (isHubNodeId(n.id)) {
        posMap.set(n.id, { x: 0, y: 0 });
      } else {
        nonHubs.push(n);
      }
    }
    nonHubs.forEach((n, idx) => {
      const offset = nonHubs.length === 1 ? 0 : (idx / (nonHubs.length - 1) - 0.5) * spread;
      const angle = baseAngle + offset;
      const ring = 205 + (idx % 2) * 85;
      posMap.set(n.id, {
        x: Math.cos(angle) * ring,
        y: Math.sin(angle) * ring,
      });
    });
  }

  return nodes.map((node) => {
    const p = posMap.get(node.id) ?? { x: 0, y: 0 };
    const degree = degreeMap.get(node.id) ?? 0;
    const isHub = isHubNodeId(node.id);
    const isAnchor =
      isHub ||
      node.domain === 'root' ||
      (mode === 'nutrition' && NUTRIWIKI_PILLAR_IDS.has(node.id));
    const contentRadius = 6 + Math.min(4, (node.body?.length ?? 0) / 900);
    const degreeRadius = Math.min(3.5, degree * 0.35);
    const baseRadius = Math.min(13.5, Math.max(7.5, contentRadius + degreeRadius));
    const radius = isHub ? 22 : node.domain === 'root' ? Math.max(15.5, baseRadius + 3) : baseRadius;
    return {
      node,
      x: round1(p.x),
      y: round1(p.y),
      vx: 0,
      vy: 0,
      fx: null,
      fy: null,
      radius: round1(radius),
      degree,
      isAnchor,
      colorClass:
        typeColorMap[node.type] ??
        (mode === 'nutrition'
          ? 'nw-type-nutriente'
          : mode === 'food'
            ? 'fw-type-info'
            : 'ow-type-concept'),
      shortTitle: shortNodeLabel(node.title),
    };
  });
}

function getSimulationNodeMass(node: PositionedGraphNode, holdNodeId: string | null): number {
  if (holdNodeId && node.node.id === holdNodeId) return 6.5;
  if (isHubNodeId(node.node.id)) return 4.2;
  if (node.isAnchor) return 1.6;
  return 1;
}

function stepForceSimulation(
  simNodes: PositionedGraphNode[],
  edges: OpenwikiGraphEdge[],
  alpha: number,
  portraitMode: boolean,
  gravityX = 0,
  gravityY = 0,
  holdNodeId: string | null = null,
): void {
  const byId = new Map(simNodes.map((n) => [n.node.id, n]));
  const massMap = new Map(simNodes.map((n) => [n.node.id, getSimulationNodeMass(n, holdNodeId)]));

  // Many-body Coulomb repulsion + soft collision separation
  for (let i = 0; i < simNodes.length; i += 1) {
    const a = simNodes[i];
    const invMassA = 1 / (massMap.get(a.node.id) ?? 1);
    for (let j = i + 1; j < simNodes.length; j += 1) {
      const b = simNodes[j];
      const invMassB = 1 / (massMap.get(b.node.id) ?? 1);
      const dx = b.x - a.x || (i % 2 === 0 ? 0.7 : -0.7);
      const dy = b.y - a.y || (j % 2 === 0 ? 0.7 : -0.7);
      const distSq = Math.max(dx * dx + dy * dy, 64);
      const dist = Math.sqrt(distSq);
      const ux = dx / dist;
      const uy = dy / dist;

      const repel = (5600 * alpha) / distSq;
      a.vx -= ux * repel * invMassA;
      a.vy -= uy * repel * invMassA;
      b.vx += ux * repel * invMassB;
      b.vy += uy * repel * invMassB;

      const extraGap = a.isAnchor || b.isAnchor ? 82 : 62;
      const minGap = a.radius + b.radius + extraGap;
      if (dist < minGap) {
        const push = ((minGap - dist) / minGap) * 2.2 * Math.max(alpha, 0.2);
        a.vx -= ux * push * invMassA;
        a.vy -= uy * push * invMassA;
        b.vx += ux * push * invMassB;
        b.vy += uy * push * invMassB;
      }
    }
  }

  // Link spring attraction (weighted by node mass so satellites follow moved hubs)
  for (const edge of edges) {
    const s = byId.get(edge.source);
    const t = byId.get(edge.target);
    if (!s || !t) continue;
    const invMassS = 1 / (massMap.get(s.node.id) ?? 1);
    const invMassT = 1 / (massMap.get(t.node.id) ?? 1);
    const dx = t.x - s.x;
    const dy = t.y - s.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ideal = (edge.kind === 'link' ? 172 : 212) + (s.radius + t.radius) * 0.5;
    const spring = (dist - ideal) * 0.056 * Math.max(alpha, 0.18);
    const fx = (dx / dist) * spring;
    const fy = (dy / dist) * spring;
    s.vx += fx * invMassS;
    s.vy += fy * invMassS;
    t.vx -= fx * invMassT;
    t.vy -= fy * invMassT;
  }

  // Gentle aspect-aware centering around the active nucleus + velocity damping
  const gx = portraitMode ? 0.024 : 0.017;
  const gy = portraitMode ? 0.017 : 0.022;
  const minX = gravityX - 960;
  const maxX = gravityX + 960;
  const minY = gravityY - 960;
  const maxY = gravityY + 960;

  for (const n of simNodes) {
    if (n.fx !== null && n.fy !== null) {
      n.x = n.fx;
      n.y = n.fy;
      n.vx = 0;
      n.vy = 0;
      continue;
    }
    const invMass = 1 / (massMap.get(n.node.id) ?? 1);
    n.vx -= (n.x - gravityX) * gx * alpha * Math.min(1.2, invMass);
    n.vy -= (n.y - gravityY) * gy * alpha * Math.min(1.2, invMass);
    n.vx *= 0.8;
    n.vy *= 0.8;
    n.x = Math.max(minX, Math.min(maxX, n.x + n.vx));
    n.y = Math.max(minY, Math.min(maxY, n.y + n.vy));
  }
}

function buildCurvedEdges(
  simNodes: PositionedGraphNode[],
  edges: OpenwikiGraphEdge[],
): PositionedGraphEdge[] {
  const posLookup = new Map(simNodes.map((pn) => [pn.node.id, pn]));
  const pairSet = new Set(edges.map((e) => `${e.source}->${e.target}`));
  const result: PositionedGraphEdge[] = [];

  edges.forEach((edge, index) => {
    const s = posLookup.get(edge.source);
    const t = posLookup.get(edge.target);
    if (!s || !t) return;
    const dx = t.x - s.x;
    const dy = t.y - s.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    const nx = -uy;
    const ny = ux;

    const hasReverse = pairSet.has(`${edge.target}->${edge.source}`);
    const curveSign = hasReverse ? (edge.source < edge.target ? 1 : -1) : edge.kind === 'related' ? -1 : 1;
    const curveOffset = dist * (edge.kind === 'related' ? 0.11 : 0.13) * curveSign;

    const cx = round1((s.x + t.x) / 2 + nx * curveOffset);
    const cy = round1((s.y + t.y) / 2 + ny * curveOffset);

    const startTrim = Math.min(s.radius + 2, dist * 0.28);
    const sx = round1(s.x + ux * startTrim);
    const sy = round1(s.y + uy * startTrim);

    const tx = t.x - cx;
    const ty = t.y - cy;
    const tDist = Math.hypot(tx, ty) || 1;
    const endTrim = Math.min(t.radius + 4, tDist * 0.45);
    const ex = round1(t.x - (tx / tDist) * endTrim);
    const ey = round1(t.y - (ty / tDist) * endTrim);

    result.push({
      id: `${edge.source}->${edge.target}`,
      sourceId: edge.source,
      targetId: edge.target,
      kind: edge.kind,
      x1: sx,
      y1: sy,
      cx,
      cy,
      x2: ex,
      y2: ey,
      pathD: `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`,
      phaseOffset: ((index * 0.37) % 1),
    });
  });

  return result;
}

function quadBezierPoint(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  t: number,
): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * x1 + 2 * mt * t * cx + t * t * x2,
    y: mt * mt * y1 + 2 * mt * t * cy + t * t * y2,
  };
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-openwiki-modal',
  imports: [OpenwikiInlineSpans],
  template: `
    @if (ui.activePanel() === 'openwiki') {
      <div
        #openwikiModalEl
        id="openwiki"
        class="full-page-overlay full-page-overlay-modal openwiki-shell"
        [class.is-graph-fullscreen]="graphFullscreen()"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-openwiki"
        tabindex="-1"
      >
        <div class="barra ow-header-bar">
          <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrar()">
            ×
          </button>
          <h2 id="titulo-openwiki" class="barra-titulo">
            {{
              isNutritionMode()
                ? 'Wiki de Nutrición'
                : isFoodMode()
                  ? 'Wiki de Alimentos'
                  : 'Wiki de código'
            }}
          </h2>
          @if (graph(); as g) {
            <span class="ow-header-summary" aria-label="Estadísticas del grafo">
              @if (isNutritionMode()) {
                {{ g.stats.pages }} fichas · {{ g.stats.sources ?? g.sourcesRegistry?.length ?? 0 }} fuentes oficiales · {{ g.stats.edges }} enlaces
              } @else if (isFoodMode()) {
                {{ g.stats.pages }} alimentos · {{ g.stats.sources ?? g.sourcesRegistry?.length ?? 0 }} fuentes oficiales · {{ g.stats.domains }} categorías
              } @else {
                {{ g.stats.pages }} páginas · {{ g.stats.claims }} claims · {{ g.stats.edges }} enlaces
              }
            </span>
          }
        </div>

        <div class="ow-mobile-tabs-wrap">
          <div
            class="vista-toggle-bar ow-mobile-tabs"
            role="tablist"
            [attr.aria-label]="
              isNutritionMode()
                ? 'Vistas Wiki de Nutrición'
                : isFoodMode()
                  ? 'Vistas Wiki de Alimentos'
                  : 'Vistas Wiki de código'
            "
          >
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="mobileTab() === 'graph'"
              [class.active]="mobileTab() === 'graph'"
              [class.vista-btn-activo]="mobileTab() === 'graph'"
              [class.vista-btn-inactivo]="mobileTab() !== 'graph'"
              (click)="mobileTab.set('graph')"
            >
              Grafo
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="mobileTab() === 'reader'"
              [class.active]="mobileTab() === 'reader'"
              [class.vista-btn-activo]="mobileTab() === 'reader'"
              [class.vista-btn-inactivo]="mobileTab() !== 'reader'"
              (click)="mobileTab.set('reader')"
            >
              Documento
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="mobileTab() === 'pages'"
              [class.active]="mobileTab() === 'pages'"
              [class.vista-btn-activo]="mobileTab() === 'pages'"
              [class.vista-btn-inactivo]="mobileTab() !== 'pages'"
              (click)="mobileTab.set('pages')"
            >
              Páginas
            </button>
          </div>
        </div>

        @if (cargando()) {
          <div class="ow-state-box">
            <span class="material-symbols-outlined ow-spin" aria-hidden="true">progress_activity</span>
            <p>
              {{
                isNutritionMode()
                  ? 'Cargando Wiki de Nutrición y fuentes oficiales…'
                  : isFoodMode()
                    ? 'Cargando Wiki de Alimentos y fuentes oficiales…'
                    : 'Cargando base de conocimiento de Wiki de código…'
              }}
            </p>
          </div>
        } @else if (errorCarga(); as errorMsg) {
          <div class="ow-state-box">
            <span class="material-symbols-outlined ow-error-icon" aria-hidden="true">error_outline</span>
            <p>{{ errorMsg }}</p>
            <button type="button" class="btn-secundario" (click)="reintentarCarga()">Reintentar</button>
          </div>
        } @else if (graph(); as g) {
          <div class="ow-workspace" [attr.data-mobile-tab]="mobileTab()">
            <aside class="ow-sidebar-pane" aria-label="Índice y filtros de páginas">
              <div class="ow-search-box">
                <span class="material-symbols-outlined ow-search-icon" aria-hidden="true">search</span>
                <input
                  id="openwiki-search"
                  type="search"
                  class="ow-search-input"
                  [placeholder]="
                    isNutritionMode()
                      ? 'Buscar nutriente, patología o guía…'
                      : isFoodMode()
                        ? 'Buscar alimento, beneficio o precaución…'
                        : 'Filtrar páginas o tags…'
                  "
                  [attr.aria-label]="
                    isNutritionMode()
                      ? 'Buscar en Wiki de Nutrición'
                      : isFoodMode()
                        ? 'Buscar en Wiki de Alimentos'
                        : 'Filtrar páginas de Wiki de código'
                  "
                  [value]="busqueda()"
                  (input)="onSearchInput($event)"
                />
              </div>

              @if (isNutritionMode()) {
                <div class="nw-level-filters" role="group" aria-label="Filtrar por nivel curricular">
                  @for (opt of levelFilterOptions; track opt.id) {
                    <button
                      type="button"
                      class="nw-level-btn"
                      [class.is-active]="nivelActivo() === opt.id"
                      [attr.data-level]="opt.id"
                      [attr.aria-pressed]="nivelActivo() === opt.id"
                      (click)="seleccionarNivel(opt.id)"
                    >
                      {{ opt.label }}
                    </button>
                  }
                </div>
              } @else if (isFoodMode()) {
                <div class="nw-level-filters" role="group" aria-label="Filtrar alimentos por seguridad">
                  @for (opt of foodSafetyFilterOptions; track opt.id) {
                    <button
                      type="button"
                      class="nw-level-btn"
                      [class.is-active]="safetyActivo() === opt.id"
                      [attr.data-safety]="opt.id"
                      [attr.aria-pressed]="safetyActivo() === opt.id"
                      (click)="seleccionarSafety(opt.id)"
                    >
                      {{ opt.label }}
                    </button>
                  }
                </div>
              }

              <div class="ow-domain-carousel" aria-label="Carrusel de categorías">
                <button
                  type="button"
                  class="ow-carousel-nav ow-carousel-prev"
                  aria-label="Desplazar filtros hacia la izquierda"
                  (click)="scrollDomainCarousel(-1)"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">chevron_left</span>
                </button>
                <div
                  #domainFiltersEl
                  class="ow-domain-filters"
                  role="group"
                  aria-label="Filtrar por dominio"
                  (wheel)="onDomainCarouselWheel($event)"
                >
                  @for (dom of domainOptions(); track dom) {
                    <button
                      type="button"
                      class="ow-filter-btn"
                      [class.is-active]="dominioActivo() === dom"
                      [attr.data-domain]="dom"
                      (click)="seleccionarDominio(dom, $event)"
                    >
                      {{ labelDominio(dom) }}
                    </button>
                  }
                </div>
                <button
                  type="button"
                  class="ow-carousel-nav ow-carousel-next"
                  aria-label="Desplazar filtros hacia la derecha"
                  (click)="scrollDomainCarousel(1)"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">chevron_right</span>
                </button>
              </div>

              <div
                class="ow-page-list"
                role="listbox"
                [attr.aria-label]="
                  isNutritionMode()
                    ? 'Fichas de Wiki de Nutrición'
                    : isFoodMode()
                      ? 'Alimentos de Wiki de Alimentos'
                      : 'Páginas de Wiki de código'
                "
              >
                @for (item of nodosFiltrados(); track item.id) {
                  <button
                    type="button"
                    role="option"
                    class="ow-page-item"
                    [class.is-selected]="selectedNodeId() === item.id"
                    [attr.aria-selected]="selectedNodeId() === item.id"
                    (click)="seleccionarDesdeIndice(item.id)"
                  >
                    <span class="ow-type-dot" [class]="typeColorClass(item.type)" aria-hidden="true"></span>
                    <span class="ow-page-item-text">
                      <span class="ow-page-item-title">{{ item.title }}</span>
                      <span class="ow-page-item-sub">
                        @if (isNutritionMode()) {
                          @if (item.order) {
                            #{{ item.order }} ·
                          }
                          {{ labelDominio(item.domain) }} · {{ levelLabelSummary(item.levels) }}
                        } @else if (isFoodMode()) {
                          {{ labelDominio(item.domain) }} · {{ item.type }}
                        } @else {
                          {{ labelDominio(item.domain) }} · {{ item.claimsCount }} claims
                        }
                      </span>
                    </span>
                  </button>
                } @empty {
                  <p class="ow-empty-note">No hay páginas que coincidan con el filtro actual.</p>
                }
              </div>
            </aside>

            <section class="ow-graph-pane" aria-label="Grafo interactivo de conocimiento">
              <div class="ow-graph-toolbar">
                <div class="ow-legend-row" aria-label="Leyenda por tipo">
                  @for (entry of legendItems(); track entry.type) {
                    <span class="ow-legend-item">
                      <span class="ow-type-dot" [class]="entry.colorClass" aria-hidden="true"></span>
                      <span>{{ entry.label }}</span>
                    </span>
                  }
                </div>
                <div class="ow-zoom-controls">
                  <button
                    type="button"
                    class="ow-icon-ctrl"
                    aria-label="Alejar grafo"
                    title="Alejar grafo"
                    (click)="ajustarZoom(-0.22)"
                  >
                    <span class="material-symbols-outlined" aria-hidden="true">remove</span>
                  </button>
                  <button
                    type="button"
                    class="ow-zoom-readout"
                    aria-label="Centrar y ajustar todo el grafo"
                    title="Centrar y ajustar todo el grafo"
                    (click)="resetearVista()"
                  >
                    {{ zoomPercent() }}%
                  </button>
                  <button
                    type="button"
                    class="ow-icon-ctrl"
                    aria-label="Acercar grafo"
                    title="Acercar grafo"
                    (click)="ajustarZoom(0.22)"
                  >
                    <span class="material-symbols-outlined" aria-hidden="true">add</span>
                  </button>
                  <button
                    type="button"
                    class="ow-icon-ctrl"
                    aria-label="Centrar nodo seleccionado"
                    title="Centrar nodo seleccionado"
                    (click)="centrarEnNodoSeleccionado()"
                  >
                    <span class="material-symbols-outlined" aria-hidden="true">my_location</span>
                  </button>
                  <button
                    type="button"
                    class="ow-icon-ctrl"
                    aria-label="Restablecer vista del grafo"
                    title="Centrar y ajustar todo el grafo"
                    (click)="resetearVista()"
                  >
                    <span class="material-symbols-outlined" aria-hidden="true">center_focus_strong</span>
                  </button>
                  <button
                    type="button"
                    class="ow-icon-ctrl ow-fullscreen-btn"
                    [class.is-active]="graphFullscreen()"
                    [attr.aria-label]="graphFullscreen() ? 'Salir de pantalla completa' : 'Pantalla completa del grafo'"
                    [attr.title]="graphFullscreen() ? 'Salir de pantalla completa' : 'Pantalla completa'"
                    [attr.aria-pressed]="graphFullscreen()"
                    (click)="toggleGraphFullscreen()"
                  >
                    <span class="material-symbols-outlined" aria-hidden="true">
                      {{ graphFullscreen() ? 'fullscreen_exit' : 'fullscreen' }}
                    </span>
                  </button>
                </div>
              </div>

              <div
                #canvasStageEl
                class="ow-canvas-stage"
                (wheel)="onGraphWheel($event)"
                (dblclick)="onStageDoubleClick($event)"
                (pointerdown)="onCanvasPointerDown($event)"
                (pointermove)="onCanvasPointerMove($event)"
                (pointerup)="onCanvasPointerUp($event)"
                (pointercancel)="onCanvasPointerUp($event)"
              >
                <svg
                  #graphSvgEl
                  class="ow-graph-svg"
                  [attr.viewBox]="svgViewBox()"
                  role="img"
                  [attr.aria-label]="
                    isNutritionMode()
                      ? 'Mapa de relaciones de Wiki de Nutrición'
                      : isFoodMode()
                        ? 'Mapa de relaciones de Wiki de Alimentos'
                        : 'Mapa de relaciones de Wiki de código'
                  "
                >
                  <defs>
                    <marker
                      id="ow-arrow"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" class="ow-arrow-head"></path>
                    </marker>
                    <marker
                      id="ow-arrow-active"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="5.5"
                      markerHeight="5.5"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" class="ow-arrow-head-active"></path>
                    </marker>
                  </defs>

                  <g [attr.transform]="graphTransform()">
                    @for (edge of layout().positionedEdges; track edge.id) {
                      <path
                        class="ow-edge"
                        [class.is-related]="edge.kind === 'related'"
                        [class.is-highlighted]="isEdgeHighlighted(edge)"
                        [class.is-dimmed]="hasFocusFilter() && !isEdgeHighlighted(edge)"
                        [attr.d]="edge.pathD"
                        [attr.marker-end]="isEdgeHighlighted(edge) ? 'url(#ow-arrow-active)' : 'url(#ow-arrow)'"
                      />
                    }

                    @for (pt of edgeParticles(); track pt.id) {
                      <circle
                        class="ow-edge-particle"
                        [class.is-highlighted]="pt.highlighted"
                        [attr.cx]="pt.cx"
                        [attr.cy]="pt.cy"
                        [attr.r]="pt.r"
                      />
                    }

                    @for (pn of layout().positionedNodes; track pn.node.id) {
                      <g
                        class="ow-node-group"
                        [class]="pn.colorClass"
                        [class.is-selected]="selectedNodeId() === pn.node.id"
                        [class.is-neighbor]="isNodeNeighbor(pn.node.id)"
                        [class.is-dimmed]="hasFocusFilter() && !isNodeVisibleInFocus(pn.node.id)"
                        [class.is-dragging]="draggingNodeId === pn.node.id"
                        [attr.transform]="'translate(' + roundCoord(pn.x) + ',' + roundCoord(pn.y) + ')'"
                        role="button"
                        tabindex="0"
                        [attr.aria-label]="pn.node.title + ' (' + labelDominio(pn.node.domain) + ')'"
                        (pointerdown)="onNodePointerDown(pn.node.id)"
                        (mouseenter)="hoveredNodeId.set(pn.node.id)"
                        (mouseleave)="hoveredNodeId.set(null)"
                        (click)="seleccionarDesdeGrafo(pn.node.id)"
                        (keydown.enter)="seleccionarDesdeGrafo(pn.node.id)"
                        (keydown.space)="$event.preventDefault(); seleccionarDesdeGrafo(pn.node.id)"
                      >
                        <circle class="ow-node-hit" [attr.r]="pn.radius + 14" />
                        <circle
                          class="ow-node-glow"
                          [attr.r]="pn.radius * (selectedNodeId() === pn.node.id ? 2.5 : isNodeNeighbor(pn.node.id) ? 2.1 : 1.7)"
                        />
                        @if (selectedNodeId() === pn.node.id) {
                          <circle class="ow-node-halo" [attr.r]="pn.radius + 4" />
                        }
                        <circle class="ow-node-circle" [attr.r]="pn.radius" />
                        @if (visibleLabelIds().has(pn.node.id)) {
                          <text
                            class="ow-node-label"
                            [attr.y]="pn.radius + labelOffsetY()"
                            [style.font-size.px]="labelWorldFontSize()"
                            text-anchor="middle"
                          >
                            {{ pn.shortTitle }}
                          </text>
                        }
                      </g>
                    }
                  </g>
                </svg>
              </div>

              @if (nodoSeleccionado(); as sel) {
                <div class="ow-graph-status-bar">
                  <div class="ow-graph-status-info">
                    <span class="ow-type-dot" [class]="typeColorClass(sel.type)" aria-hidden="true"></span>
                    <strong>{{ sel.title }}</strong>
                    <span class="ow-graph-status-meta">
                      {{ sel.links.length }} enlaces · {{ sel.backlinks.length }} citas entrantes
                    </span>
                  </div>
                  <button
                    type="button"
                    class="ow-open-doc-mobile-btn"
                    (click)="abrirDocumentoDesdeGrafo()"
                  >
                    <span>Leer documento</span>
                    <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                  </button>
                </div>
              }
            </section>

            <article #readerScrollEl class="ow-reader-pane" aria-label="Lector de documentación">
              @if (nodoSeleccionado(); as doc) {
                <header class="ow-doc-header">
                  <div class="ow-doc-meta-line">
                    <span class="ow-type-dot" [class]="typeColorClass(doc.type)" aria-hidden="true"></span>
                    <span>{{ doc.type }}</span>
                    <span>·</span>
                    <span>{{ labelDominio(doc.domain) }}</span>
                    <span>·</span>
                    @if (isNutritionMode()) {
                      <span>{{ doc.readingMinutes ?? 5 }} min lectura</span>
                      <span>·</span>
                      <span>{{ resolvedDocSources().length }} fuentes</span>
                    } @else if (isFoodMode()) {
                      <span>{{ resolvedDocSources().length }} fuentes</span>
                    } @else {
                      <span>{{ doc.claimsCount }} claims</span>
                    }
                    <span>·</span>
                    <span>Actualizado {{ doc.updated }}</span>
                  </div>
                  @if (isNutritionMode() && doc.levels?.length) {
                    <div class="nw-curriculum-meta">
                      <span>Niveles: {{ doc.levels!.join(' · ') }}</span>
                      @if (doc.audience) {
                        <span>Público: {{ doc.audience }}</span>
                      }
                    </div>
                  }
                  @if (isFoodMode()) {
                    <h1 class="ow-md-h1">{{ doc.title }}</h1>
                  }
                  @if (isFoodMode() && doc.foodMeta; as fm) {
                    <div class="nw-curriculum-meta">
                      <span><em>{{ fm.scientificName }}</em> · {{ fm.state }}</span>
                      @if (fm.allergens.length > 0) {
                        <span>Alérgenos: {{ fm.allergens.join(' · ') }}</span>
                      }
                    </div>
                  }
                  @if (doc.description) {
                    <p class="ow-doc-desc">{{ doc.description }}</p>
                  }
                  @if (doc.tags.length > 0) {
                    @if (isOfficialWikiMode()) {
                      <div class="nw-doc-tags">
                        @for (tag of doc.tags; track tag; let last = $last) {
                          <span>#{{ tag }}</span>
                          @if (!last) {
                            <span aria-hidden="true">·</span>
                          }
                        }
                      </div>
                    } @else {
                      <div class="ow-doc-tags">
                        @for (tag of doc.tags; track tag) {
                          <code class="ow-tag-code">#{{ tag }}</code>
                        }
                      </div>
                    }
                  }
                </header>

                @if (isNutritionMode() && doc.objectives?.length) {
                  <section class="nw-objectives-box" aria-label="Objetivos de aprendizaje">
                    <div class="nw-box-title">
                      <span class="material-symbols-outlined" aria-hidden="true">school</span>
                      <span>Objetivos de aprendizaje</span>
                    </div>
                    <ul class="nw-objectives-list">
                      @for (obj of doc.objectives!; track obj) {
                        <li>{{ obj }}</li>
                      }
                    </ul>
                  </section>
                }

                @if (isNutritionMode() && doc.clinicalSummary; as cs) {
                  <section class="nutri-clinical-summary" aria-label="Resumen clínico rápido">
                    <div class="nw-box-title">
                      <span class="material-symbols-outlined" aria-hidden="true">clinical_notes</span>
                      <span>Resumen clínico rápido</span>
                    </div>
                    <dl class="nw-clinical-grid">
                      <div class="nw-clinical-row">
                        <dt>Población sana</dt>
                        <dd>{{ cs.poblacionSana }}</dd>
                      </div>
                      <div class="nw-clinical-row">
                        <dt>Límite superior (UL / CDRR)</dt>
                        <dd>{{ cs.limiteSuperior }}</dd>
                      </div>
                      <div class="nw-clinical-row nw-clinical-row-alert">
                        <dt>
                          <span class="material-symbols-outlined nw-alert-icon" aria-hidden="true">warning</span>
                          <span>Señales de alerta</span>
                        </dt>
                        <dd>{{ cs.senalesAlerta }}</dd>
                      </div>
                      <div class="nw-clinical-row">
                        <dt>Ajuste en calculadora</dt>
                        <dd>{{ cs.ajusteCalculadora }}</dd>
                      </div>
                    </dl>
                  </section>
                }

                @if (isFoodMode() && doc.quickCard; as qc) {
                  <section class="nutri-clinical-summary food-quick-summary" aria-label="Ficha rápida del alimento">
                    <div class="nw-box-title">
                      <span class="material-symbols-outlined" aria-hidden="true">nutrition</span>
                      <span>Ficha rápida del alimento</span>
                    </div>
                    <dl class="nw-clinical-grid">
                      <div class="nw-clinical-row">
                        <dt>Origen y perfil</dt>
                        <dd>{{ qc.origen }}</dd>
                      </div>
                      <div class="nw-clinical-row">
                        <dt>Beneficios principales</dt>
                        <dd>{{ qc.beneficios }}</dd>
                      </div>
                      <div
                        class="nw-clinical-row"
                        [class.nw-clinical-row-alert]="doc.foodMeta?.cautionLevel !== 'info'"
                      >
                        <dt>
                          @if (doc.foodMeta?.cautionLevel !== 'info') {
                            <span class="material-symbols-outlined nw-alert-icon" aria-hidden="true">warning</span>
                          }
                          <span>Advertencias y precauciones</span>
                        </dt>
                        <dd>{{ qc.precauciones }}</dd>
                      </div>
                      <div class="nw-clinical-row">
                        <dt>Preparación y consumo</dt>
                        <dd>{{ qc.preparacion }}</dd>
                      </div>
                    </dl>
                  </section>
                }

                <div class="ow-markdown-body">
                  @for (block of parsedBlocks(); track $index) {
                    @switch (block.kind) {
                      @case ('heading') {
                        @switch (block.level) {
                          @case (1) {
                            <h1 class="ow-md-h1" [attr.id]="headingDomId(block.id)">
                              <app-openwiki-inline-spans
                                [spans]="block.spans"
                                [allowedExternalDomains]="allowedExternalDomains()"
                                (wikiNavigate)="navegarDesdeEnlace($event)"
                                (anchorNavigate)="scrollAAncla($event)"
                              />
                            </h1>
                          }
                          @case (2) {
                            <h2 class="ow-md-h2" [attr.id]="headingDomId(block.id)">
                              <app-openwiki-inline-spans
                                [spans]="block.spans"
                                [allowedExternalDomains]="allowedExternalDomains()"
                                (wikiNavigate)="navegarDesdeEnlace($event)"
                                (anchorNavigate)="scrollAAncla($event)"
                              />
                            </h2>
                          }
                          @default {
                            <h3 class="ow-md-h3" [attr.id]="headingDomId(block.id)">
                              <app-openwiki-inline-spans
                                [spans]="block.spans"
                                [allowedExternalDomains]="allowedExternalDomains()"
                                (wikiNavigate)="navegarDesdeEnlace($event)"
                                (anchorNavigate)="scrollAAncla($event)"
                              />
                            </h3>
                          }
                        }
                      }
                      @case ('paragraph') {
                        <p class="ow-md-p">
                          <app-openwiki-inline-spans
                            [spans]="block.spans"
                            [allowedExternalDomains]="allowedExternalDomains()"
                            (wikiNavigate)="navegarDesdeEnlace($event)"
                            (anchorNavigate)="scrollAAncla($event)"
                          />
                        </p>
                      }
                      @case ('list') {
                        @if (block.ordered) {
                          <ol class="ow-md-list ow-md-ol">
                            @for (item of block.items; track $index) {
                              <li>
                                <app-openwiki-inline-spans
                                  [spans]="item"
                                  [allowedExternalDomains]="allowedExternalDomains()"
                                  (wikiNavigate)="navegarDesdeEnlace($event)"
                                  (anchorNavigate)="scrollAAncla($event)"
                                />
                              </li>
                            }
                          </ol>
                        } @else {
                          <ul class="ow-md-list ow-md-ul">
                            @for (item of block.items; track $index) {
                              <li>
                                <app-openwiki-inline-spans
                                  [spans]="item"
                                  [allowedExternalDomains]="allowedExternalDomains()"
                                  (wikiNavigate)="navegarDesdeEnlace($event)"
                                  (anchorNavigate)="scrollAAncla($event)"
                                />
                              </li>
                            }
                          </ul>
                        }
                      }
                      @case ('blockquote') {
                        <blockquote class="ow-md-quote">
                          @for (qline of block.lines; track $index) {
                            <p>
                              <app-openwiki-inline-spans
                                [spans]="qline"
                                [allowedExternalDomains]="allowedExternalDomains()"
                                (wikiNavigate)="navegarDesdeEnlace($event)"
                                (anchorNavigate)="scrollAAncla($event)"
                              />
                            </p>
                          }
                        </blockquote>
                      }
                      @case ('table') {
                        <div class="ow-table-wrap" tabindex="0" role="region" aria-label="Tabla de referencia">
                          <table class="ow-md-table">
                            <thead>
                              <tr>
                                @for (hdr of block.headers; track $index) {
                                  <th scope="col">
                                    <app-openwiki-inline-spans
                                      [spans]="hdr"
                                      [allowedExternalDomains]="allowedExternalDomains()"
                                      (wikiNavigate)="navegarDesdeEnlace($event)"
                                      (anchorNavigate)="scrollAAncla($event)"
                                    />
                                  </th>
                                }
                              </tr>
                            </thead>
                            <tbody>
                              @for (row of block.rows; track $index) {
                                <tr>
                                  @for (cell of row; track $index) {
                                    @if ($index === 0) {
                                      <th scope="row" [attr.data-label]="tableHeaderLabel(block.headers, $index)">
                                        <app-openwiki-inline-spans
                                          [spans]="cell"
                                          [allowedExternalDomains]="allowedExternalDomains()"
                                          (wikiNavigate)="navegarDesdeEnlace($event)"
                                          (anchorNavigate)="scrollAAncla($event)"
                                        />
                                      </th>
                                    } @else {
                                      <td [attr.data-label]="tableHeaderLabel(block.headers, $index)">
                                        <app-openwiki-inline-spans
                                          [spans]="cell"
                                          [allowedExternalDomains]="allowedExternalDomains()"
                                          (wikiNavigate)="navegarDesdeEnlace($event)"
                                          (anchorNavigate)="scrollAAncla($event)"
                                        />
                                      </td>
                                    }
                                  }
                                </tr>
                              }
                            </tbody>
                          </table>
                        </div>
                      }
                      @case ('code') {
                        <div class="ow-code-block">
                          @if (block.lang) {
                            <div class="ow-code-lang">{{ block.lang }}</div>
                          }
                          <pre><code>{{ block.code }}</code></pre>
                        </div>
                      }
                      @case ('mermaid') {
                        <div class="ow-mermaid-card">
                          <div class="ow-mermaid-header">
                            <span class="ow-mermaid-title">
                              <span class="material-symbols-outlined" aria-hidden="true">account_tree</span>
                              <span>Diagrama {{ block.diagramType }}</span>
                            </span>
                            <button
                              type="button"
                              class="ow-mermaid-toggle"
                              (click)="toggleMermaidRaw($index)"
                            >
                              {{ isMermaidRawVisible($index) ? 'Ver visual' : 'Ver código' }}
                            </button>
                          </div>

                          @if (isMermaidRawVisible($index)) {
                            <pre class="ow-mermaid-raw"><code>{{ block.raw }}</code></pre>
                          } @else if (block.edges.length > 0) {
                            <ul class="ow-mermaid-flow">
                              @for (edge of block.edges; track $index) {
                                <li class="ow-mermaid-step">
                                  <span class="ow-mermaid-node">{{ labelMermaidNode(block.nodes, edge.from) }}</span>
                                  <span class="ow-mermaid-arrow" aria-hidden="true">→</span>
                                  @if (edge.label) {
                                    <span class="ow-mermaid-edge-label">{{ edge.label }}</span>
                                    <span class="ow-mermaid-arrow" aria-hidden="true">→</span>
                                  }
                                  <span class="ow-mermaid-node">{{ labelMermaidNode(block.nodes, edge.to) }}</span>
                                </li>
                              }
                            </ul>
                          } @else {
                            <pre class="ow-mermaid-raw"><code>{{ block.raw }}</code></pre>
                          }
                        </div>
                      }
                      @case ('hr') {
                        <hr class="ow-md-hr" />
                      }
                    }
                  }
                </div>

                <footer class="ow-doc-footer">
                  @if (isNutritionMode() && sequentialNeighbors().total > 1) {
                    @let seq = sequentialNeighbors();
                    <nav class="nw-seq-nav" aria-label="Navegación secuencial del currículum">
                      <div class="nw-seq-progress">
                        Progreso del currículum: Ficha {{ seq.position }} de {{ seq.total }}
                      </div>
                      <div class="nw-seq-buttons">
                        @if (seq.prev; as prevDoc) {
                          <button
                            type="button"
                            class="nw-seq-btn nw-seq-prev"
                            (click)="navegarDesdeEnlace({ nodeId: prevDoc.id })"
                          >
                            <span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>
                            <span class="nw-seq-btn-text">
                              <span class="nw-seq-btn-label">Anterior</span>
                              <span class="nw-seq-btn-title">{{ prevDoc.title }}</span>
                            </span>
                          </button>
                        }
                        @if (seq.next; as nextDoc) {
                          <button
                            type="button"
                            class="nw-seq-btn nw-seq-next"
                            (click)="navegarDesdeEnlace({ nodeId: nextDoc.id })"
                          >
                            <span class="nw-seq-btn-text">
                              <span class="nw-seq-btn-label">Siguiente</span>
                              <span class="nw-seq-btn-title">{{ nextDoc.title }}</span>
                            </span>
                            <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                          </button>
                        }
                      </div>
                    </nav>
                  }

                  @if (isNutritionMode() && doc.prerequisites?.length) {
                    <div class="ow-relations-group">
                      <h3>Prerrequisitos recomendados ({{ doc.prerequisites!.length }})</h3>
                      <div class="ow-relations-grid">
                        @for (preId of doc.prerequisites!; track preId) {
                          <button
                            type="button"
                            class="ow-rel-btn"
                            (click)="navegarDesdeEnlace({ nodeId: preId })"
                          >
                            <span class="material-symbols-outlined" aria-hidden="true">school</span>
                            <span>{{ titleForNode(preId) }}</span>
                          </button>
                        }
                      </div>
                    </div>
                  }

                  @if (doc.links.length > 0) {
                    <div class="ow-relations-group">
                      <h3>Enlaces salientes ({{ doc.links.length }})</h3>
                      <div class="ow-relations-grid">
                        @for (targetId of doc.links; track targetId) {
                          <button
                            type="button"
                            class="ow-rel-btn"
                            (click)="navegarDesdeEnlace({ nodeId: targetId })"
                          >
                            <span class="material-symbols-outlined" aria-hidden="true">north_east</span>
                            <span>{{ titleForNode(targetId) }}</span>
                          </button>
                        }
                      </div>
                    </div>
                  }

                  @if (doc.backlinks.length > 0) {
                    <div class="ow-relations-group">
                      <h3>Citado por ({{ doc.backlinks.length }})</h3>
                      <div class="ow-relations-grid">
                        @for (sourceId of doc.backlinks; track sourceId) {
                          <button
                            type="button"
                            class="ow-rel-btn"
                            (click)="navegarDesdeEnlace({ nodeId: sourceId })"
                          >
                            <span class="material-symbols-outlined" aria-hidden="true">south_west</span>
                            <span>{{ titleForNode(sourceId) }}</span>
                          </button>
                        }
                      </div>
                    </div>
                  }

                  @if (isFoodMode() && foodNutrientLinks().length > 0) {
                    <div class="ow-relations-group">
                      <h3>Nutrientes relacionados en Wiki de Nutrición ({{ foodNutrientLinks().length }})</h3>
                      <div class="ow-relations-grid">
                        @for (nl of foodNutrientLinks(); track nl.key) {
                          <button
                            type="button"
                            class="ow-rel-btn"
                            (click)="abrirNutrienteEnWiki(nl.key)"
                          >
                            <span class="material-symbols-outlined" aria-hidden="true">menu_book</span>
                            <span>{{ nl.label }}</span>
                          </button>
                        }
                      </div>
                    </div>
                  }

                  @if (isOfficialWikiMode() && resolvedDocSources().length > 0) {
                    <div class="ow-relations-group">
                      <h3>Fuentes oficiales verificadas ({{ resolvedDocSources().length }})</h3>
                      <div class="nw-sources-grid">
                        @for (src of resolvedDocSources(); track src.id) {
                          <a
                            class="nw-source-link"
                            [href]="src.url"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span class="nw-source-text">
                              <span class="nw-source-org">{{ src.organism }} ({{ src.year }})</span>
                              <span class="nw-source-title">{{ src.title }}</span>
                            </span>
                            <span class="material-symbols-outlined nw-source-ext" aria-hidden="true">
                              open_in_new
                            </span>
                          </a>
                        }
                      </div>
                    </div>
                  } @else if (doc.sources.length > 0) {
                    <div class="ow-relations-group">
                      <h3>Evidencias verificadas ({{ doc.sources.length }})</h3>
                      <ul class="ow-sources-list">
                        @for (src of doc.sources; track src) {
                          <li>
                            <code>{{ formatRepoResource(src) }}</code>
                          </li>
                        }
                      </ul>
                    </div>
                  }
                </footer>
              } @else {
                <p class="ow-empty-note">Selecciona un nodo en el grafo para leer su documentación.</p>
              }
            </article>
          </div>
        }
      </div>
    }
  `,
})
export class OpenwikiModal {
  readonly ui = inject(UiOverlay);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  private readonly modalRef = viewChild<ElementRef<HTMLElement>>('openwikiModalEl');
  private readonly readerScrollRef = viewChild<ElementRef<HTMLElement>>('readerScrollEl');
  private readonly canvasStageRef = viewChild<ElementRef<HTMLElement>>('canvasStageEl');
  private readonly graphSvgRef = viewChild<ElementRef<SVGSVGElement>>('graphSvgEl');
  private readonly domainFiltersRef = viewChild<ElementRef<HTMLElement>>('domainFiltersEl');

  readonly graph = signal<OpenwikiGraphData | null>(null);
  readonly cargando = signal(false);
  readonly errorCarga = signal<string | null>(null);

  readonly busqueda = signal('');
  readonly dominioActivo = signal('all');
  readonly nivelActivo = signal<NutriwikiLevelFilter>('all');
  readonly safetyActivo = signal<FoodWikiSafetyFilter>('all');
  readonly selectedNodeId = signal('quickstart');
  readonly hoveredNodeId = signal<string | null>(null);
  readonly mobileTab = signal<OpenwikiMobileTab>('graph');
  readonly graphFullscreen = signal(false);
  readonly stageWidth = signal(900);
  readonly stageHeight = signal(580);
  readonly zoom = signal(1);
  readonly panX = signal(0);
  readonly panY = signal(0);
  readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));
  readonly svgViewBox = computed(() => {
    const w = this.stageWidth();
    const h = this.stageHeight();
    return `${-w / 2} ${-h / 2} ${w} ${h}`;
  });
  readonly labelWorldFontSize = computed(() =>
    this.round2(Math.max(5.4, Math.min(16, 11.5 / this.zoom()))),
  );
  readonly labelOffsetY = computed(() =>
    this.round2(this.labelWorldFontSize() * 0.95 + 4 / this.zoom()),
  );
  readonly mermaidRawSet = signal<ReadonlySet<number>>(new Set());
  private readonly readerScrollNonce = signal(0);

  private readonly simNodesState = signal<PositionedGraphNode[]>([]);
  private readonly simEdgesState = signal<PositionedGraphEdge[]>([]);
  private readonly particlePhase = signal(0);

  readonly activeMode = computed<WikiMode>(() => this.ui.wikiMode());
  readonly isNutritionMode = computed<boolean>(() => this.activeMode() === 'nutrition');
  readonly isFoodMode = computed<boolean>(() => this.activeMode() === 'food');
  readonly isOfficialWikiMode = computed<boolean>(
    () => this.isNutritionMode() || this.isFoodMode(),
  );
  readonly levelFilterOptions = NUTRIWIKI_LEVEL_FILTER_OPTIONS;
  readonly foodSafetyFilterOptions = FOODWIKI_SAFETY_FILTER_OPTIONS;
  readonly legendItems = computed(() =>
    this.isNutritionMode()
      ? NUTRIWIKI_LEGEND_ITEMS
      : this.isFoodMode()
        ? FOODWIKI_LEGEND_ITEMS
        : CODE_LEGEND_ITEMS,
  );
  readonly allowedExternalDomains = computed<readonly string[] | null>(() =>
    this.isOfficialWikiMode()
      ? (this.graph()?.allowedDomains ?? OFFICIAL_NUTRITION_ALLOWED_DOMAINS)
      : null,
  );

  private readonly activePointers = new Map<number, { clientX: number; clientY: number }>();
  private readonly loadedGraphs: Partial<Record<WikiMode, OpenwikiGraphData>> = {};
  private loadingMode: WikiMode | null = null;
  private activeGraphMode: WikiMode = 'code';
  draggingNodeId: string | null = null;
  private pendingNodeId: string | null = null;
  private singlePointerStartX = 0;
  private singlePointerStartY = 0;
  private singlePanLastClientX = 0;
  private singlePanLastClientY = 0;
  private prevPinchDist = 0;
  private prevPinchMidX = 0;
  private prevPinchMidY = 0;
  private gestureMoved = false;
  private suppressNextNodeClick = false;
  private simNodes: PositionedGraphNode[] = [];
  private simEdgesMeta: OpenwikiGraphEdge[] = [];
  private simAlpha = 0;
  private simGravityX = 0;
  private simGravityY = 0;
  private releaseHoldNodeId: string | null = null;
  private releaseHoldFrames = 0;
  private rafId: number | null = null;
  private lastRafTime = 0;
  private resizeObserver: ResizeObserver | null = null;
  private initialStageFitApplied = false;
  private pendingFitAfterResize = false;
  private hadNativeFullscreen = false;
  private readerScrollResetPending = false;
  private pendingAnchor: string | null = null;
  private lastObservedNodeId: string | null = null;

  readonly validNodeIds = computed(() => {
    const g = this.graph();
    return new Set(g ? g.nodes.map((n) => n.id) : []);
  });

  readonly nodeLookup = computed(() => {
    const g = this.graph();
    return new Map(g ? g.nodes.map((n) => [n.id, n]) : []);
  });

  readonly domainOptions = computed(() => {
    const g = this.graph();
    if (!g) return ['all'];
    return ['all', ...g.domains];
  });

  readonly nodosFiltrados = computed(() => {
    const g = this.graph();
    if (!g) return [];
    const dom = this.dominioActivo();
    const isNutri = this.isNutritionMode();
    const isFood = this.isFoodMode();
    const lvl = this.nivelActivo();
    const safety = this.safetyActivo();
    const q = this.busqueda().trim().toLowerCase();
    const filtered = g.nodes.filter((node) => {
      if (dom !== 'all' && node.domain !== dom) return false;
      if (isNutri && !matchesNutriwikiLevelFilter(node.levels, lvl)) return false;
      if (isFood && !matchesFoodWikiSafetyFilter(node.foodMeta, safety)) return false;
      if (!q) return true;
      return (
        node.title.toLowerCase().includes(q) ||
        node.description.toLowerCase().includes(q) ||
        node.tags.some((t) => t.toLowerCase().includes(q)) ||
        node.id.toLowerCase().includes(q) ||
        (node.audience?.toLowerCase().includes(q) ?? false) ||
        (node.nutrientAnchors?.some((n) => n.toLowerCase().includes(q)) ?? false) ||
        (node.foodMeta?.scientificName?.toLowerCase().includes(q) ?? false) ||
        (node.foodMeta?.benefitHighlight?.toLowerCase().includes(q) ?? false) ||
        (node.foodMeta?.cautionHighlight?.toLowerCase().includes(q) ?? false) ||
        (node.foodMeta?.allergens?.some((a) => a.toLowerCase().includes(q)) ?? false)
      );
    });
    return isNutri ? ordenarNodosCurriculo(filtered) : filtered;
  });

  readonly layout = computed(() => ({
    positionedNodes: this.simNodesState(),
    positionedEdges: this.simEdgesState(),
  }));

  readonly nodoSeleccionado = computed(() => {
    return this.nodeLookup().get(this.selectedNodeId()) ?? this.graph()?.nodes[0] ?? null;
  });

  readonly foodNutrientLinks = computed(() => {
    const doc = this.nodoSeleccionado();
    if (!this.isFoodMode() || !doc?.foodMeta?.nutrientLinks?.length) return [];
    return doc.foodMeta.nutrientLinks
      .filter((k) => resolverFichaNutriente(k) !== null)
      .map((key) => ({
        key,
        label: this.formatNutrientLinkLabel(key),
      }));
  });

  readonly sequentialNeighbors = computed(() => {
    const g = this.graph();
    const sel = this.nodoSeleccionado();
    if (!g || !sel || !this.isNutritionMode()) {
      return { prev: null, next: null, position: 0, total: 0 };
    }
    return obtenerVecinosSecuenciales(g.nodes, sel.id);
  });

  readonly resolvedDocSources = computed<NutriwikiSourceRecord[]>(() => {
    const g = this.graph();
    const doc = this.nodoSeleccionado();
    if (!g || !doc || !this.isOfficialWikiMode()) return [];
    const reg = g.sourcesRegistry ?? [];
    if (reg.length === 0 || !doc.sourceIds?.length) return [];
    const allowed = g.allowedDomains ?? OFFICIAL_NUTRITION_ALLOWED_DOMAINS;
    const byId = new Map(reg.map((s) => [s.id, s]));
    const out: NutriwikiSourceRecord[] = [];
    for (const sid of doc.sourceIds) {
      const rec = byId.get(sid);
      if (rec && isOfficialNutritionUrl(rec.url, allowed)) {
        out.push(rec);
      }
    }
    return out;
  });

  readonly parsedBlocks = computed<MarkdownBlock[]>(() => {
    const doc = this.nodoSeleccionado();
    if (!doc) return [];
    return parseMarkdownDocument(doc.body, doc.id, this.validNodeIds());
  });

  readonly activeFocusNeighbors = computed(() => {
    const focusId = this.hoveredNodeId() ?? this.selectedNodeId();
    const g = this.graph();
    if (!g || !focusId) return new Set<string>();
    const neighbors = new Set<string>([focusId]);
    for (const edge of g.edges) {
      if (edge.source === focusId) neighbors.add(edge.target);
      if (edge.target === focusId) neighbors.add(edge.source);
    }
    return neighbors;
  });

  readonly filteredIdsSet = computed(() => new Set(this.nodosFiltrados().map((n) => n.id)));

  readonly visibleLabelIds = computed(() => {
    const nodes = this.simNodesState();
    const z = this.zoom();
    const px = this.panX();
    const py = this.panY();
    const selId = this.selectedNodeId();
    const hovId = this.hoveredNodeId();
    const neighbors = this.activeFocusNeighbors();
    const filtered = this.filteredIdsSet();
    const filterActive =
      this.dominioActivo() !== 'all' ||
      (this.isNutritionMode() && this.nivelActivo() !== 'all') ||
      (this.isFoodMode() && this.safetyActivo() !== 'all') ||
      this.busqueda().trim().length > 0;
    const w = this.stageWidth();
    const h = this.stageHeight();

    interface Candidate {
      pn: PositionedGraphNode;
      priority: number;
    }

    const candidates: Candidate[] = [];
    for (const pn of nodes) {
      const id = pn.node.id;
      const isSelected = id === selId;
      const isHovered = id === hovId;
      const isNeighbor = neighbors.has(id);
      const isFilteredMatch = filterActive && filtered.has(id);

      let priority = 0;
      if (isHovered) {
        priority = 100;
      } else if (isSelected) {
        priority = 90;
      } else if (isNeighbor && (!filterActive || isFilteredMatch)) {
        priority = 65 + pn.degree;
      } else if (isFilteredMatch) {
        priority = 55 + pn.degree;
      } else if (pn.isAnchor && !filterActive) {
        priority = 52;
      } else if (z >= 1.38 && (!filterActive || isFilteredMatch)) {
        priority = 20 + pn.degree;
      }

      if (priority > 0) {
        candidates.push({ pn, priority });
      }
    }

    candidates.sort((a, b) => b.priority - a.priority);

    const visible = new Set<string>();
    const placedBoxes: LabelBox[] = [];
    const halfWLimit = w / 2 + 60;
    const halfHLimit = h / 2 + 40;

    for (const { pn, priority } of candidates) {
      const sx = px + pn.x * z;
      const sy = py + pn.y * z;
      if (priority < 90 && (Math.abs(sx) > halfWLimit || Math.abs(sy) > halfHLimit)) {
        continue;
      }

      const estWidth = Math.min(185, pn.shortTitle.length * 6.4 + 14);
      const estHeight = 19;
      const labelTop = sy + pn.radius * z + 3;
      const box: LabelBox = {
        x1: sx - estWidth / 2 - 4,
        y1: labelTop - 2,
        x2: sx + estWidth / 2 + 4,
        y2: labelTop + estHeight + 2,
      };

      const collides = placedBoxes.some(
        (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2),
      );
      if (priority >= 90 || !collides) {
        visible.add(pn.node.id);
        placedBoxes.push(box);
      }
    }

    return visible;
  });

  readonly edgeParticles = computed<EdgeParticle[]>(() => {
    const edges = this.simEdgesState();
    if (edges.length === 0 || this.prefersReducedMotion()) return [];
    const phase = this.particlePhase();
    const z = this.zoom();
    const filterActive = this.hasFocusFilter();
    const baseRadius = this.round2(Math.max(1.3, 1.8 / Math.sqrt(z)));
    const hotRadius = this.round2(Math.max(1.8, 2.6 / Math.sqrt(z)));
    const particles: EdgeParticle[] = [];

    for (const edge of edges) {
      const highlighted = this.isEdgeHighlighted(edge);
      if (filterActive && !highlighted) continue;
      const speed = highlighted ? 1.45 : 0.85;
      const t1 = (edge.phaseOffset + phase * speed) % 1;
      const p1 = quadBezierPoint(edge.x1, edge.y1, edge.cx, edge.cy, edge.x2, edge.y2, t1);
      particles.push({
        id: `${edge.id}:0`,
        edgeId: edge.id,
        cx: round1(p1.x),
        cy: round1(p1.y),
        r: highlighted ? hotRadius : baseRadius,
        highlighted,
      });

      if (highlighted) {
        const t2 = (t1 + 0.5) % 1;
        const p2 = quadBezierPoint(edge.x1, edge.y1, edge.cx, edge.cy, edge.x2, edge.y2, t2);
        particles.push({
          id: `${edge.id}:1`,
          edgeId: edge.id,
          cx: round1(p2.x),
          cy: round1(p2.y),
          r: hotRadius,
          highlighted: true,
        });
      }
    }
    return particles;
  });

  readonly graphTransform = computed(
    () => `translate(${this.panX()} ${this.panY()}) scale(${this.zoom()})`,
  );

  constructor() {
    effect(() => {
      const isOpen = this.ui.activePanel() === 'openwiki';
      const mode = this.ui.wikiMode();
      const pending = this.ui.nutriwikiPendingTarget();
      if (!isOpen) return;

      untracked(() => {
        void this.activateModeAndTarget(mode, pending !== null);
      });
    });

    afterRenderEffect(() => {
      const isOpen = this.ui.activePanel() === 'openwiki';
      if (!isOpen) {
        this.lastObservedNodeId = null;
        this.pendingAnchor = null;
        this.readerScrollResetPending = false;
        return;
      }

      const doc = this.nodoSeleccionado();
      const tab = this.mobileTab();
      const fs = this.graphFullscreen();
      const readerEl = this.readerScrollRef()?.nativeElement;
      this.readerScrollNonce();

      if (!doc || !readerEl) return;

      if (doc.id !== this.lastObservedNodeId) {
        if (this.lastObservedNodeId !== null && !this.pendingAnchor) {
          this.readerScrollResetPending = true;
        }
        this.lastObservedNodeId = doc.id;
      }

      const readerVisible = !fs && (!this.isMobileViewport() || tab === 'reader');
      if (!readerVisible) return;

      if (this.pendingAnchor) {
        const anchor = this.pendingAnchor;
        this.pendingAnchor = null;
        this.readerScrollResetPending = false;
        if (!this.scrollAAncla(anchor)) {
          this.resetReaderScrollNow(readerEl);
        }
        return;
      }

      if (this.readerScrollResetPending) {
        this.readerScrollResetPending = false;
        this.resetReaderScrollNow(readerEl);
      }
    });

    effect(() => {
      const stageEl = this.canvasStageRef()?.nativeElement;
      const isOpen = this.ui.activePanel() === 'openwiki';
      if (!isPlatformBrowser(this.platformId)) return;

      if (this.resizeObserver) {
        this.resizeObserver.disconnect();
        this.resizeObserver = null;
      }

      if (!isOpen || !stageEl || typeof ResizeObserver === 'undefined') return;

      const updateStage = () => {
        const w = stageEl.clientWidth;
        const h = stageEl.clientHeight;
        if (w <= 0 || h <= 0) return;
        const changed = w !== this.stageWidth() || h !== this.stageHeight();
        if (changed) {
          this.stageWidth.set(w);
          this.stageHeight.set(h);
        }
        if (
          this.simNodes.length > 0 &&
          (!this.initialStageFitApplied || (changed && this.pendingFitAfterResize))
        ) {
          this.initialStageFitApplied = true;
          this.pendingFitAfterResize = false;
          this.applyStageFit(w, h);
        }
      };

      updateStage();
      this.resizeObserver = new ResizeObserver(updateStage);
      this.resizeObserver.observe(stageEl);
    });

    effect(() => {
      const isOpen = this.ui.activePanel() === 'openwiki';
      if (isOpen) {
        this.ui.registerSubOverlayEscape(() => {
          if (this.graphFullscreen()) {
            this.setGraphFullscreen(false);
            return true;
          }
          return false;
        });
      } else {
        this.ui.registerSubOverlayEscape(null);
        if (this.graphFullscreen()) {
          this.setGraphFullscreen(false);
        }
      }
    });

    effect(() => {
      const isOpen = this.ui.activePanel() === 'openwiki';
      const hasGraph = this.graph() !== null;
      const tab = this.mobileTab();
      const fs = this.graphFullscreen();
      const visibleGraph = isOpen && hasGraph && (fs || !this.isMobileViewport() || tab === 'graph');

      if (visibleGraph) {
        this.ensureSimulationLoop();
      } else {
        this.stopSimulationLoop();
      }
    });

    if (isPlatformBrowser(this.platformId)) {
      const onFullscreenChange = () => {
        const fsEl = this.doc.fullscreenElement;
        const modalEl = this.modalRef()?.nativeElement ?? null;
        if (fsEl && modalEl && (fsEl === modalEl || modalEl.contains(fsEl))) {
          this.hadNativeFullscreen = true;
          return;
        }
        if (this.hadNativeFullscreen) {
          this.hadNativeFullscreen = false;
          if (this.graphFullscreen()) {
            this.setGraphFullscreen(false);
          }
        }
      };
      this.doc.addEventListener('fullscreenchange', onFullscreenChange);
      this.destroyRef.onDestroy(() => {
        this.doc.removeEventListener('fullscreenchange', onFullscreenChange);
      });
    }

    this.destroyRef.onDestroy(() => {
      this.ui.registerSubOverlayEscape(null);
      this.stopSimulationLoop();
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
    });
  }

  roundCoord(value: number): number {
    return round1(value);
  }

  private prefersReducedMotion(): boolean {
    if (!isPlatformBrowser(this.platformId)) return true;
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private syncStageDimensionsFromDom(): { w: number; h: number } {
    const stage = this.canvasStageRef()?.nativeElement;
    if (stage && stage.clientWidth > 0 && stage.clientHeight > 0) {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (w !== this.stageWidth() || h !== this.stageHeight()) {
        this.stageWidth.set(w);
        this.stageHeight.set(h);
      }
      return { w, h };
    }
    return { w: this.stageWidth(), h: this.stageHeight() };
  }

  private applyStageFit(w: number, h: number): void {
    const maxAutoZoom = this.graphFullscreen() && w >= 700 ? 1.28 : 1;
    const fit = computeGraphFitView(this.simNodes, w, h, maxAutoZoom);
    this.zoom.set(fit.zoom);
    this.panX.set(fit.panX);
    this.panY.set(fit.panY);
  }

  private initializeSimulation(data: OpenwikiGraphData, mode: WikiMode): void {
    this.simEdgesMeta = data.edges;
    this.simNodes = createInitialSimNodes(data.nodes, data.edges, mode);
    this.simGravityX = 0;
    this.simGravityY = 0;
    this.releaseHoldNodeId = null;
    this.releaseHoldFrames = 0;
    const portrait = this.canvasStageRef()?.nativeElement
      ? this.stageHeight() > this.stageWidth()
      : isPlatformBrowser(this.platformId) && window.innerHeight > window.innerWidth;
    for (let step = 0; step < 72; step += 1) {
      const warmupAlpha = Math.max(0.15, 0.9 - step * 0.01);
      stepForceSimulation(this.simNodes, this.simEdgesMeta, warmupAlpha, portrait);
    }
    this.commitSimulationFrame();
    this.simAlpha = this.prefersReducedMotion() ? 0 : 0.24;
    this.initialStageFitApplied = false;

    const stage = this.canvasStageRef()?.nativeElement;
    if (stage && stage.clientWidth > 0 && stage.clientHeight > 0) {
      this.stageWidth.set(stage.clientWidth);
      this.stageHeight.set(stage.clientHeight);
      this.initialStageFitApplied = true;
      this.applyStageFit(stage.clientWidth, stage.clientHeight);
    } else {
      this.applyStageFit(this.stageWidth(), this.stageHeight());
    }
  }

  private commitSimulationFrame(): void {
    this.simNodesState.set(this.simNodes.map((n) => ({ ...n })));
    this.simEdgesState.set(buildCurvedEdges(this.simNodes, this.simEdgesMeta));
  }

  private ensureSimulationLoop(): void {
    if (!isPlatformBrowser(this.platformId) || this.rafId !== null) return;
    if (this.prefersReducedMotion() && this.simAlpha <= 0.004) return;
    this.lastRafTime = performance.now();

    const tick = (now: number) => {
      this.rafId = null;
      if (this.ui.activePanel() !== 'openwiki' || this.simNodes.length === 0) return;

      const dt = Math.min(0.05, Math.max(0.008, (now - this.lastRafTime) / 1000));
      this.lastRafTime = now;

      let geometryChanged = false;
      if (this.simAlpha > 0.004 || this.draggingNodeId !== null || this.releaseHoldFrames > 0) {
        const activeAlpha = Math.max(
          this.simAlpha,
          this.draggingNodeId ? 0.35 : this.releaseHoldFrames > 0 ? 0.25 : 0,
        );
        const portrait = this.stageHeight() > this.stageWidth();
        stepForceSimulation(
          this.simNodes,
          this.simEdgesMeta,
          activeAlpha,
          portrait,
          this.simGravityX,
          this.simGravityY,
          this.releaseHoldNodeId,
        );
        if (this.releaseHoldFrames > 0) {
          this.releaseHoldFrames -= 1;
          if (this.releaseHoldFrames === 0) {
            this.releaseHoldNodeId = null;
          }
        }
        this.simAlpha *= this.releaseHoldFrames > 0 ? 0.978 : 0.968;
        if (this.simAlpha < 0.004 && !this.draggingNodeId && this.releaseHoldFrames === 0) {
          this.simAlpha = 0;
        }
        geometryChanged = true;
      }

      if (geometryChanged) {
        this.commitSimulationFrame();
      }

      if (!this.prefersReducedMotion()) {
        this.particlePhase.update((p) => (p + dt * 0.22) % 1);
      }

      if (this.simAlpha > 0.004 || this.draggingNodeId !== null || !this.prefersReducedMotion()) {
        this.rafId = requestAnimationFrame(tick);
      }
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private stopSimulationLoop(): void {
    if (this.rafId !== null && isPlatformBrowser(this.platformId)) {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = null;
  }

  cerrar(): void {
    this.setGraphFullscreen(false);
    this.stopSimulationLoop();
    this.ui.closePanel('openwiki');
  }

  toggleGraphFullscreen(): void {
    this.setGraphFullscreen(!this.graphFullscreen());
  }

  setGraphFullscreen(next: boolean): void {
    if (this.graphFullscreen() === next) return;
    this.graphFullscreen.set(next);
    if (next && this.isMobileViewport()) {
      this.mobileTab.set('graph');
    }
    this.pendingFitAfterResize = true;

    if (!isPlatformBrowser(this.platformId)) return;

    const modalEl = this.modalRef()?.nativeElement;
    if (next) {
      if (modalEl && typeof modalEl.requestFullscreen === 'function' && this.doc.fullscreenEnabled) {
        try {
          const maybePromise = modalEl.requestFullscreen();
          if (maybePromise && typeof maybePromise.catch === 'function') {
            void maybePromise.catch(() => {
              // CSS full-viewport fallback remains active when native fullscreen is blocked (iFrames/iOS)
            });
          }
        } catch {
          // Keep CSS full-viewport fullscreen
        }
      }
    } else {
      this.hadNativeFullscreen = false;
      if (this.doc.fullscreenElement && typeof this.doc.exitFullscreen === 'function') {
        try {
          const maybePromise = this.doc.exitFullscreen();
          if (maybePromise && typeof maybePromise.catch === 'function') {
            void maybePromise.catch(() => undefined);
          }
        } catch {
          // Ignore exitFullscreen errors
        }
      }
    }

    requestAnimationFrame(() => {
      if (this.pendingFitAfterResize && this.simNodes.length > 0) {
        this.pendingFitAfterResize = false;
        const { w, h } = this.syncStageDimensionsFromDom();
        this.applyStageFit(w, h);
      }
    });
  }

  abrirDocumentoDesdeGrafo(): void {
    this.setGraphFullscreen(false);
    if (this.isMobileViewport()) {
      this.mobileTab.set('reader');
    }
  }

  reintentarCarga(): void {
    const mode = this.activeMode();
    this.loadingMode = null;
    delete this.loadedGraphs[mode];
    void this.activateModeAndTarget(mode, true);
  }

  private async activateModeAndTarget(mode: WikiMode, hasPendingTarget: boolean): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    const modeChanged = this.activeGraphMode !== mode;
    if (modeChanged) {
      this.activeGraphMode = mode;
      this.busqueda.set('');
      this.dominioActivo.set('all');
      this.nivelActivo.set('all');
      this.safetyActivo.set('all');
      this.hoveredNodeId.set(null);
      this.mermaidRawSet.set(new Set());
      this.errorCarga.set(null);
      if (mode === 'code' && this.isMobileViewport()) {
        this.mobileTab.set('graph');
      }
    }

    const cached = this.loadedGraphs[mode];
    if (cached) {
      if (modeChanged || this.graph() !== cached) {
        this.applyLoadedGraph(cached, mode);
      } else if (hasPendingTarget && (mode === 'nutrition' || mode === 'food')) {
        this.applyNutriwikiPendingTarget(cached, mode);
      }
      return;
    }

    if (this.loadingMode === mode) return;
    await this.cargarGrafo(mode);
  }

  private applyLoadedGraph(data: OpenwikiGraphData, mode: WikiMode): void {
    this.graph.set(data);
    this.initializeSimulation(data, mode);

    if ((mode === 'nutrition' || mode === 'food') && this.applyNutriwikiPendingTarget(data, mode)) {
      return;
    }

    this.pendingAnchor = null;
    this.readerScrollResetPending = true;
    const defaultRoot =
      mode === 'nutrition'
        ? NUTRIWIKI_ROOT_NODE_ID
        : mode === 'food'
          ? (data.nodes[0]?.id ?? 'huevo_entero_crudo')
          : 'quickstart';
    const hasRoot = data.nodes.some((n) => n.id === defaultRoot);
    if (hasRoot) {
      this.selectedNodeId.set(defaultRoot);
    } else if (data.nodes[0]) {
      this.selectedNodeId.set(data.nodes[0].id);
    }
    this.mermaidRawSet.set(new Set());
    this.readerScrollNonce.update((n) => n + 1);
  }

  private applyNutriwikiPendingTarget(data: OpenwikiGraphData, mode: WikiMode): boolean {
    const consumed = this.ui.consumeNutriwikiPendingTarget();
    if (!consumed) return false;

    const { target, preferReaderMobile } = consumed;
    const exists = data.nodes.some((n) => n.id === target.nodeId);
    const resolvedId = exists
      ? target.nodeId
      : mode === 'nutrition' && data.nodes.some((n) => n.id === NUTRIWIKI_ROOT_NODE_ID)
        ? NUTRIWIKI_ROOT_NODE_ID
        : (data.nodes[0]?.id ?? this.selectedNodeId());

    this.busqueda.set('');
    this.dominioActivo.set('all');
    this.nivelActivo.set('all');
    this.safetyActivo.set('all');

    if (target.anchor) {
      this.pendingAnchor = target.anchor;
      this.readerScrollResetPending = false;
    } else {
      this.pendingAnchor = null;
      this.readerScrollResetPending = true;
    }

    this.selectedNodeId.set(resolvedId);
    this.mermaidRawSet.set(new Set());
    if (preferReaderMobile && this.isMobileViewport()) {
      this.mobileTab.set('reader');
    }
    this.readerScrollNonce.update((n) => n + 1);
    return true;
  }

  private async cargarGrafo(mode: WikiMode): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    this.loadingMode = mode;
    this.cargando.set(true);
    this.errorCarga.set(null);
    const endpoint =
      mode === 'nutrition'
        ? '/assets/data/nutriwiki-graph.json'
        : mode === 'food'
          ? '/assets/data/foodwiki-graph.json'
          : '/assets/data/openwiki-graph.json';
    const label =
      mode === 'nutrition'
        ? 'Wiki de Nutrición'
        : mode === 'food'
          ? 'Wiki de Alimentos'
          : 'Wiki de código';
    let failedStatus: number | null = null;
    const isOfflineNow = this.doc.defaultView?.navigator?.onLine === false;
    try {
      const resp = await fetch(endpoint);
      if (!resp.ok) {
        failedStatus = resp.status;
        throw new Error(formatWikiGraphLoadError(label, resp.status, null, isOfflineNow));
      }
      const data = (await resp.json()) as OpenwikiGraphData;
      if (!data || !Array.isArray(data.nodes) || !Array.isArray(data.edges)) {
        throw new Error(`Formato inválido en ${endpoint}.`);
      }
      this.loadedGraphs[mode] = data;
      if (this.ui.wikiMode() === mode) {
        this.applyLoadedGraph(data, mode);
      }
    } catch (err) {
      if (this.ui.wikiMode() === mode) {
        this.errorCarga.set(
          formatWikiGraphLoadError(label, failedStatus, err, this.doc.defaultView?.navigator?.onLine === false),
        );
      }
    } finally {
      if (this.loadingMode === mode) {
        this.loadingMode = null;
      }
      if (this.ui.wikiMode() === mode) {
        this.cargando.set(false);
      }
    }
  }

  labelDominio(domain: string): string {
    if (this.isNutritionMode()) {
      return NUTRIWIKI_DOMAIN_LABELS[domain] ?? domain;
    }
    if (this.isFoodMode()) {
      return this.graph()?.domainLabels?.[domain] ?? FOODWIKI_DOMAIN_LABELS[domain] ?? domain;
    }
    return DOMAIN_LABELS[domain] ?? domain;
  }

  typeColorClass(type: string): string {
    if (this.isNutritionMode()) {
      return NUTRIWIKI_TYPE_COLOR_CLASS[type] ?? 'nw-type-nutriente';
    }
    if (this.isFoodMode()) {
      return FOODWIKI_TYPE_COLOR_CLASS[type] ?? 'fw-type-info';
    }
    return TYPE_COLOR_CLASS[type] ?? 'ow-type-concept';
  }

  levelLabelSummary(levels?: string[]): string {
    if (!levels || levels.length === 0) return '';
    if (levels.length <= 2) return levels.join(' · ');
    return `${levels[0]} → ${levels[levels.length - 1]}`;
  }

  titleForNode(nodeId: string): string {
    return this.nodeLookup().get(nodeId)?.title ?? nodeId;
  }

  formatRepoResource(resource: string): string {
    return resource.startsWith('repo://') ? resource.slice('repo://'.length) : resource;
  }

  headingDomId(slug: string): string {
    return slug ? `ow-h-${slug}` : '';
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.busqueda.set(target?.value ?? '');
  }

  tableHeaderLabel(headers: MarkdownInlineSpan[][], index: number): string {
    const spans = headers[index];
    if (!spans) return '';
    return spans.map((s) => s.text).join('').trim();
  }

  scrollDomainCarousel(direction: -1 | 1): void {
    const el = this.domainFiltersRef()?.nativeElement;
    if (!el) return;
    const step = Math.max(120, Math.round(el.clientWidth * 0.65));
    if (typeof el.scrollBy === 'function') {
      el.scrollBy({ left: direction * step, behavior: 'smooth' });
    } else {
      el.scrollLeft += direction * step;
    }
  }

  onDomainCarouselWheel(event: WheelEvent): void {
    const el = this.domainFiltersRef()?.nativeElement;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && event.deltaY !== 0) {
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    }
  }

  seleccionarDominio(dom: string, event?: Event): void {
    this.dominioActivo.set(dom);
    const btn = event?.currentTarget as HTMLElement | null | undefined;
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
    this.syncSelectedWithFiltered();
  }

  seleccionarNivel(nivel: NutriwikiLevelFilter): void {
    this.nivelActivo.set(nivel);
    this.syncSelectedWithFiltered();
  }

  seleccionarSafety(safety: FoodWikiSafetyFilter): void {
    this.safetyActivo.set(safety);
    this.syncSelectedWithFiltered();
  }

  abrirNutrienteEnWiki(nutrientKey: string): void {
    this.ui.openNutriWiki(nutrientKey, true);
  }

  private formatNutrientLinkLabel(key: string): string {
    const map: Record<string, string> = {
      agua: 'Agua',
      energia: 'Energía',
      proteinas: 'Proteínas',
      carbohidratos: 'Carbohidratos',
      fibra_total: 'Fibra total',
      grasas_totales: 'Grasas totales',
      grasas_saturadas: 'Grasas saturadas',
      grasas_trans: 'Grasas trans',
      azucares_anadidos: 'Azúcares añadidos',
      omega_3_ala: 'Omega 3 (ALA)',
      omega_6_la: 'Omega 6 (LA)',
      epa_dha: 'EPA + DHA',
      vitamina_a: 'Vitamina A',
      vitamina_c: 'Vitamina C',
      vitamina_d: 'Vitamina D',
      vitamina_e: 'Vitamina E',
      vitamina_k: 'Vitamina K',
      vitamina_b1: 'Vitamina B1 (tiamina)',
      vitamina_b2: 'Vitamina B2 (riboflavina)',
      vitamina_b3: 'Vitamina B3 (niacina)',
      vitamina_b5: 'Vitamina B5',
      vitamina_b6: 'Vitamina B6',
      vitamina_b7: 'Vitamina B7 (biotina)',
      vitamina_b9: 'Vitamina B9 (folato)',
      vitamina_b12: 'Vitamina B12',
      colina: 'Colina',
      calcio: 'Calcio',
      fosforo: 'Fósforo',
      magnesio: 'Magnesio',
      sodio: 'Sodio',
      potasio: 'Potasio',
      cloruro: 'Cloruro',
      hierro: 'Hierro',
      zinc: 'Zinc',
      cobre: 'Cobre',
      selenio: 'Selenio',
      yodo: 'Yodo',
      manganeso: 'Manganeso',
      molibdeno: 'Molibdeno',
    };
    return Object.hasOwn(map, key) ? map[key] : key.replaceAll('_', ' ');
  }

  private syncSelectedWithFiltered(): void {
    const matches = this.nodosFiltrados();
    if (matches.length > 0 && !matches.some((m) => m.id === this.selectedNodeId())) {
      this.pendingAnchor = null;
      this.readerScrollResetPending = true;
      this.selectedNodeId.set(matches[0].id);
      this.mermaidRawSet.set(new Set());
      this.readerScrollNonce.update((n) => n + 1);
    }
  }

  seleccionarDesdeIndice(nodeId: string): void {
    this.pendingAnchor = null;
    this.readerScrollResetPending = true;
    this.selectedNodeId.set(nodeId);
    this.mermaidRawSet.set(new Set());
    if (this.isMobileViewport()) {
      this.mobileTab.set('reader');
    }
    this.readerScrollNonce.update((n) => n + 1);
  }

  seleccionarDesdeGrafo(nodeId: string): void {
    if (this.suppressNextNodeClick) {
      this.suppressNextNodeClick = false;
      return;
    }
    const alreadySelected = this.selectedNodeId() === nodeId;
    if (!alreadySelected) {
      this.pendingAnchor = null;
      this.readerScrollResetPending = true;
    }
    this.selectedNodeId.set(nodeId);
    this.mermaidRawSet.set(new Set());
    if (this.isMobileViewport() && alreadySelected) {
      this.mobileTab.set('reader');
    }
    this.readerScrollNonce.update((n) => n + 1);
  }

  navegarDesdeEnlace(target: { nodeId: string; anchor?: string }): void {
    if (!this.validNodeIds().has(target.nodeId)) return;
    if (target.anchor) {
      this.pendingAnchor = target.anchor;
      this.readerScrollResetPending = false;
    } else {
      this.pendingAnchor = null;
      this.readerScrollResetPending = true;
    }
    this.selectedNodeId.set(target.nodeId);
    this.mermaidRawSet.set(new Set());
    if (this.isMobileViewport()) {
      this.mobileTab.set('reader');
    }
    this.readerScrollNonce.update((n) => n + 1);
  }

  scrollAAncla(anchor: string): boolean {
    if (!isPlatformBrowser(this.platformId) || !anchor) return false;
    const container = this.readerScrollRef()?.nativeElement;
    if (!container) return false;
    let decoded = anchor;
    try {
      decoded = decodeURIComponent(anchor);
    } catch {
      decoded = anchor;
    }
    const target = this.doc.getElementById(`ow-h-${decoded}`);
    if (target && container.contains(target)) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
    }
    return false;
  }

  private resetReaderScrollNow(el: HTMLElement): void {
    const active = this.doc.activeElement;
    if (active instanceof HTMLElement && el.contains(active)) {
      active.blur();
    }
    if (typeof el.scrollTo === 'function') {
      try {
        el.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      } catch {
        el.scrollTo(0, 0);
      }
    }
    el.scrollTop = 0;
    el.scrollLeft = 0;
  }

  private isMobileViewport(): boolean {
    return isPlatformBrowser(this.platformId) && window.innerWidth < 1100;
  }

  hasFocusFilter(): boolean {
    return (
      this.hoveredNodeId() !== null ||
      this.dominioActivo() !== 'all' ||
      (this.isNutritionMode() && this.nivelActivo() !== 'all') ||
      (this.isFoodMode() && this.safetyActivo() !== 'all') ||
      this.busqueda().trim().length > 0
    );
  }

  isEdgeHighlighted(edge: PositionedGraphEdge): boolean {
    const focusId = this.hoveredNodeId() ?? this.selectedNodeId();
    return edge.sourceId === focusId || edge.targetId === focusId;
  }

  isNodeNeighbor(nodeId: string): boolean {
    return nodeId !== this.selectedNodeId() && this.activeFocusNeighbors().has(nodeId);
  }

  isNodeVisibleInFocus(nodeId: string): boolean {
    if (this.hoveredNodeId() !== null) {
      return this.activeFocusNeighbors().has(nodeId);
    }
    if (
      this.dominioActivo() !== 'all' ||
      (this.isNutritionMode() && this.nivelActivo() !== 'all') ||
      (this.isFoodMode() && this.safetyActivo() !== 'all') ||
      this.busqueda().trim().length > 0
    ) {
      return this.filteredIdsSet().has(nodeId);
    }
    return true;
  }

  private clampZoom(value: number): number {
    return clampGraphZoom(value);
  }

  private round2(value: number): number {
    return roundGraphCoord(value);
  }

  private getSvgMetrics(): { scale: number; left: number; top: number; halfW: number; halfH: number } {
    const w = this.stageWidth();
    const h = this.stageHeight();
    const svg = this.graphSvgRef()?.nativeElement;
    if (!svg) {
      return { scale: 1, left: 0, top: 0, halfW: w / 2, halfH: h / 2 };
    }
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return { scale: 1, left: rect.left, top: rect.top, halfW: 0, halfH: 0 };
    }
    const scale = Math.min(rect.width / w, rect.height / h) || 1;
    return {
      scale,
      left: rect.left,
      top: rect.top,
      halfW: rect.width / 2,
      halfH: rect.height / 2,
    };
  }

  private clientToViewBox(clientX: number, clientY: number): { x: number; y: number } {
    const { scale, left, top, halfW, halfH } = this.getSvgMetrics();
    return {
      x: (clientX - left - halfW) / scale,
      y: (clientY - top - halfH) / scale,
    };
  }

  private applyFocalZoom(
    nextZoomRaw: number,
    prevVbX: number,
    prevVbY: number,
    nextVbX = prevVbX,
    nextVbY = prevVbY,
  ): void {
    const oldZoom = this.zoom();
    const nextZoom = this.clampZoom(nextZoomRaw);
    const gx = (prevVbX - this.panX()) / oldZoom;
    const gy = (prevVbY - this.panY()) / oldZoom;
    this.zoom.set(nextZoom);
    this.panX.set(this.round2(nextVbX - gx * nextZoom));
    this.panY.set(this.round2(nextVbY - gy * nextZoom));
  }

  ajustarZoom(delta: number): void {
    this.applyFocalZoom(this.zoom() + delta, 0, 0);
  }

  centrarEnNodoSeleccionado(): void {
    this.syncStageDimensionsFromDom();
    const target = this.simNodes.find((pn) => pn.node.id === this.selectedNodeId());
    if (!target) return;
    const targetZoom = this.clampZoom(Math.max(this.zoom(), 1.25));
    this.zoom.set(targetZoom);
    this.panX.set(this.round2(-target.x * targetZoom));
    this.panY.set(this.round2(-target.y * targetZoom));
  }

  resetearVista(): void {
    const { w, h } = this.syncStageDimensionsFromDom();
    this.pendingFitAfterResize = false;
    this.applyStageFit(w, h);
  }

  onGraphWheel(event: WheelEvent): void {
    event.preventDefault();
    const vb = this.clientToViewBox(event.clientX, event.clientY);
    const factor = event.deltaY < 0 ? 1.14 : 1 / 1.14;
    this.applyFocalZoom(this.zoom() * factor, vb.x, vb.y);
  }

  onStageDoubleClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (target?.closest('.ow-node-group')) return;
    const vb = this.clientToViewBox(event.clientX, event.clientY);
    if (this.zoom() >= 2.2) {
      this.resetearVista();
    } else {
      this.applyFocalZoom(this.zoom() * 1.45, vb.x, vb.y);
    }
  }

  onNodePointerDown(nodeId: string): void {
    this.pendingNodeId = nodeId;
  }

  private releaseDraggedNode(): void {
    if (!this.draggingNodeId) return;
    const dragged = this.simNodes.find((n) => n.node.id === this.draggingNodeId);
    if (dragged) {
      dragged.fx = null;
      dragged.fy = null;
      dragged.vx = 0;
      dragged.vy = 0;
      this.releaseHoldNodeId = dragged.node.id;
      this.releaseHoldFrames = 36;
      if (isHubNodeId(dragged.node.id)) {
        this.simGravityX = dragged.x;
        this.simGravityY = dragged.y;
      }
    }
    this.draggingNodeId = null;
    if (!this.prefersReducedMotion()) {
      this.simAlpha = Math.max(this.simAlpha, 0.72);
      this.ensureSimulationLoop();
    }
  }

  onCanvasPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.suppressNextNodeClick = false;
    this.activePointers.set(event.pointerId, {
      clientX: event.clientX,
      clientY: event.clientY,
    });

    if (this.activePointers.size === 1) {
      this.singlePointerStartX = event.clientX;
      this.singlePointerStartY = event.clientY;
      this.singlePanLastClientX = event.clientX;
      this.singlePanLastClientY = event.clientY;
      this.gestureMoved = false;
      this.prevPinchDist = 0;
    } else if (this.activePointers.size >= 2) {
      this.pendingNodeId = null;
      this.releaseDraggedNode();
      const pts = Array.from(this.activePointers.values());
      this.prevPinchDist = Math.hypot(pts[1].clientX - pts[0].clientX, pts[1].clientY - pts[0].clientY);
      this.prevPinchMidX = (pts[0].clientX + pts[1].clientX) / 2;
      this.prevPinchMidY = (pts[0].clientY + pts[1].clientY) / 2;
      this.gestureMoved = true;
      this.suppressNextNodeClick = true;
      const stage = this.canvasStageRef()?.nativeElement;
      if (stage) {
        try {
          stage.setPointerCapture(event.pointerId);
        } catch {
          // Ignore environments without full pointer capture
        }
      }
    }
  }

  onCanvasPointerMove(event: PointerEvent): void {
    if (!this.activePointers.has(event.pointerId)) return;
    this.activePointers.set(event.pointerId, {
      clientX: event.clientX,
      clientY: event.clientY,
    });

    if (this.activePointers.size >= 2) {
      const pts = Array.from(this.activePointers.values());
      const newDist = Math.hypot(pts[1].clientX - pts[0].clientX, pts[1].clientY - pts[0].clientY);
      const newMidX = (pts[0].clientX + pts[1].clientX) / 2;
      const newMidY = (pts[0].clientY + pts[1].clientY) / 2;
      if (this.prevPinchDist > 4 && newDist > 4) {
        const prevVb = this.clientToViewBox(this.prevPinchMidX, this.prevPinchMidY);
        const newVb = this.clientToViewBox(newMidX, newMidY);
        const nextZoom = this.zoom() * (newDist / this.prevPinchDist);
        this.applyFocalZoom(nextZoom, prevVb.x, prevVb.y, newVb.x, newVb.y);
      }
      this.prevPinchDist = newDist;
      this.prevPinchMidX = newMidX;
      this.prevPinchMidY = newMidY;
      this.gestureMoved = true;
      this.suppressNextNodeClick = true;
      return;
    }

    const totalDist = Math.hypot(
      event.clientX - this.singlePointerStartX,
      event.clientY - this.singlePointerStartY,
    );
    if (!this.gestureMoved && totalDist > 5) {
      this.gestureMoved = true;
      this.suppressNextNodeClick = true;
      if (this.pendingNodeId) {
        this.draggingNodeId = this.pendingNodeId;
        this.pendingNodeId = null;
      }
      const stage = this.canvasStageRef()?.nativeElement;
      if (stage) {
        try {
          stage.setPointerCapture(event.pointerId);
        } catch {
          // Ignore environments without full pointer capture
        }
      }
    }

    if (this.gestureMoved) {
      if (this.draggingNodeId) {
        const node = this.simNodes.find((n) => n.node.id === this.draggingNodeId);
        if (node) {
          const { scale } = this.getSvgMetrics();
          const dxWorld = (event.clientX - this.singlePanLastClientX) / (scale * this.zoom());
          const dyWorld = (event.clientY - this.singlePanLastClientY) / (scale * this.zoom());
          node.fx = Math.max(-1200, Math.min(1200, node.x + dxWorld));
          node.fy = Math.max(-1200, Math.min(1200, node.y + dyWorld));
          node.x = node.fx;
          node.y = node.fy;
          if (isHubNodeId(node.node.id)) {
            this.simGravityX = node.x;
            this.simGravityY = node.y;
          }
          if (!this.prefersReducedMotion()) {
            this.simAlpha = Math.max(this.simAlpha, 0.55);
            this.ensureSimulationLoop();
          } else {
            stepForceSimulation(
              this.simNodes,
              this.simEdgesMeta,
              0.3,
              this.stageHeight() > this.stageWidth(),
              this.simGravityX,
              this.simGravityY,
              node.node.id,
            );
          }
          this.commitSimulationFrame();
        }
      } else {
        const { scale } = this.getSvgMetrics();
        const dxVb = (event.clientX - this.singlePanLastClientX) / scale;
        const dyVb = (event.clientY - this.singlePanLastClientY) / scale;
        this.panX.update((x) => this.round2(x + dxVb));
        this.panY.update((y) => this.round2(y + dyVb));
      }
    }
    this.singlePanLastClientX = event.clientX;
    this.singlePanLastClientY = event.clientY;
  }

  onCanvasPointerUp(event?: PointerEvent): void {
    const stage = this.canvasStageRef()?.nativeElement;
    if (event) {
      if (stage) {
        try {
          if (stage.hasPointerCapture?.(event.pointerId)) {
            stage.releasePointerCapture(event.pointerId);
          }
        } catch {
          // Ignore release errors
        }
      }
      this.activePointers.delete(event.pointerId);
    } else {
      this.activePointers.clear();
    }

    if (this.activePointers.size === 1) {
      const remaining = Array.from(this.activePointers.values())[0];
      this.singlePanLastClientX = remaining.clientX;
      this.singlePanLastClientY = remaining.clientY;
      this.prevPinchDist = 0;
    } else if (this.activePointers.size === 0) {
      this.pendingNodeId = null;
      this.releaseDraggedNode();
      this.prevPinchDist = 0;
      this.gestureMoved = false;
      if (this.suppressNextNodeClick) {
        setTimeout(() => {
          this.suppressNextNodeClick = false;
        }, 0);
      }
    }
  }

  toggleMermaidRaw(index: number): void {
    this.mermaidRawSet.update((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  isMermaidRawVisible(index: number): boolean {
    return this.mermaidRawSet().has(index);
  }

  labelMermaidNode(nodes: { id: string; label: string }[], id: string): string {
    return nodes.find((n) => n.id === id)?.label ?? id;
  }
}
