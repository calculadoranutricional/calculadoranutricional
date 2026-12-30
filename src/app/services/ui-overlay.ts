import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, Injectable, PLATFORM_ID, signal, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  ConfirmacionState,
  ConfirmChoiceOption,
  ConfirmOpcionesBoton,
  ConfirmTipo,
  PanelId,
  ToastTipo,
} from '../models/nutrition.model';
import {
  NUTRIWIKI_ROOT_NODE_ID,
  NutriwikiTarget,
  resolverFichaNutriente,
} from '../utils/nutriwiki.utils';
import { LegalTabId } from '../data/legal-documents.data';
import { PreferenciaDietetica } from '../utils/dietary-preference.utils';

export type WikiMode = 'code' | 'nutrition' | 'food';

export interface SidebarProfileDraftPatch {
  nombre?: string;
  fechaNacimiento?: string;
  edad?: number | null;
  altura?: number | null;
  peso?: number | null;
  emoji?: string;
  preferenciaDietetica?: PreferenciaDietetica;
}

export interface SidebarProfileSnapshot {
  abierto: boolean;
  modo: 'nuevo' | 'editar';
  editandoKey: string | null;
  nombre: string;
  fechaNacimiento: string;
  edad: number | null;
  altura: number | null;
  peso: number | null;
  emoji: string;
  preferenciaDietetica: PreferenciaDietetica;
}

export interface SidebarProfileActionResult {
  ok: boolean;
  error?: string;
  esperandoConfirmacion?: boolean;
  snapshot: SidebarProfileSnapshot;
}

export interface SidebarProfileRequest {
  mode: 'create' | 'edit' | 'patch' | 'request_save' | 'save' | 'request_delete' | 'close';
  patch?: SidebarProfileDraftPatch;
  nonce: number;
}

interface ToastItem {
  mensaje: string;
  duracion: number;
  tipo: ToastTipo;
  subtitulo: string;
  items: string[];
}

const BASE_TITLE = 'Calculadora Nutricional';

const PANEL_TITLES: Record<PanelId, string> = {
  panel: 'Personalizar VDR%',
  panel2: 'Distribución VDR%',
  settings: 'Ajustes',
  'custom-food': 'Alimentos personalizados',
  'custom-meal': 'Crear comida',
  'compare-foods': 'Comparar alimentos',
  openwiki: 'Wiki de código',
};

@Injectable({
  providedIn: 'root',
})
export class UiOverlay {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly title = inject(Title);

  readonly activePanel = signal<PanelId | null>(null);
  readonly activePage = signal<string | null>(null);
  readonly legalModalAbierto = signal<boolean>(false);
  readonly legalTab = signal<LegalTabId>('terminos');
  readonly wikiMode = signal<WikiMode>('code');
  readonly nutriwikiPendingTarget = signal<NutriwikiTarget | null>(null);
  readonly nutriwikiPreferReaderMobile = signal<boolean>(false);
  readonly hasOpenOverlay = computed(
    () => this.activePanel() !== null || this.activePage() !== null || this.legalModalAbierto(),
  );
  readonly topBarCollapsed = signal<boolean>(false);
  readonly bottomBarCollapsed = signal<boolean>(false);

  readonly totalFocusRequest = signal<number>(0);
  readonly sidebarProfileRequest = signal<SidebarProfileRequest | null>(null);
  private sidebarProfileSeq = 0;
  private sidebarProfileActionHandler: ((req: SidebarProfileRequest) => SidebarProfileActionResult) | null =
    null;

  readonly toastVisible = signal(false);
  readonly toastMensaje = signal('');
  readonly toastSubtitulo = signal('');
  readonly toastItems = signal<string[]>([]);
  readonly toastTipo = signal<ToastTipo>('info');

  readonly confirmacion = signal<ConfirmacionState>({
    visible: false,
    mostrar: false,
    titulo: 'Confirmar acción',
    tipo: 'info',
    soloAviso: false,
    mensaje: '',
    textoAceptar: 'Eliminar',
    colorAceptar: '',
    colorTexto: '',
  });

  private toastQueue: ToastItem[] = [];
  private toastActivo = false;
  private toastTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private toastStartedAt = 0;
  private toastRemainingMs = 0;
  private lastOverlayTrigger: HTMLElement | null = null;
  private legalReturnFocusEl: HTMLElement | null = null;
  private prevHasOverlay = false;
  private subOverlayEscapeHandler: (() => boolean) | null = null;

  constructor() {
    effect(() => {
      const panel = this.activePanel();
      const page = this.activePage();
      const mode = this.wikiMode();
      const legalOpen = this.legalModalAbierto();

      if (legalOpen) {
        this.title.setTitle(`Legal, privacidad y fuentes | ${BASE_TITLE}`);
      } else if (panel === 'openwiki') {
        const wikiTitle =
          mode === 'nutrition'
            ? 'Wiki de Nutrición'
            : mode === 'food'
              ? 'Wiki de Alimentos'
              : PANEL_TITLES.openwiki;
        this.title.setTitle(`${wikiTitle} | ${BASE_TITLE}`);
      } else if (panel) {
        this.title.setTitle(`${PANEL_TITLES[panel]} | ${BASE_TITLE}`);
      } else if (page === 'total') {
        this.title.setTitle(`Resumen total | ${BASE_TITLE}`);
      } else if (page) {
        this.title.setTitle(`${page} | ${BASE_TITLE}`);
      } else {
        this.title.setTitle(BASE_TITLE);
      }
    });

    effect(() => {
      const open = this.hasOpenOverlay();
      if (!isPlatformBrowser(this.platformId)) return;

      if (open && !this.prevHasOverlay) {
        const active = this.doc.activeElement;
        this.lastOverlayTrigger = active instanceof HTMLElement ? active : null;
      }

      if (open) {
        untracked(() => this.focusActiveOverlay());
      } else if (this.prevHasOverlay) {
        const trigger = this.lastOverlayTrigger;
        this.lastOverlayTrigger = null;
        requestAnimationFrame(() => {
          if (trigger && trigger.isConnected && !trigger.closest('[inert]')) {
            trigger.focus({ preventScroll: true });
            return;
          }
          const fallbackId = trigger?.closest('#rightSidebar')
            ? 'openRightSidebar'
            : trigger?.closest('#sidebar')
              ? 'openSidebar'
              : null;
          if (fallbackId) {
            this.doc.getElementById(fallbackId)?.focus({ preventScroll: true });
          }
        });
      }

      this.prevHasOverlay = open;
    });
  }

  private focusActiveOverlay(): void {
    const panel = this.activePanel();
    const page = this.activePage();
    const targetId = panel ?? (page === 'total' ? 'total-page' : page ? 'meal-page' : null);
    if (!targetId) return;

    requestAnimationFrame(() => {
      const overlayEl = this.doc.getElementById(targetId);
      if (!overlayEl) return;
      overlayEl.scrollTop = 0;
      if (!overlayEl.contains(this.doc.activeElement)) {
        overlayEl.focus({ preventScroll: true });
      }
    });
  }

  openMealPage(comida: string): void {
    this.activePage.set(comida);
    this.syncScroll();
  }

  openTotalPage(): void {
    this.activePage.set('total');
    this.syncScroll();
  }

  closePage(): void {
    this.activePage.set(null);
    this.syncScroll();
  }

  requestTotalView(): void {
    this.totalFocusRequest.update((n) => n + 1);
    this.openTotalPage();
  }

  registerSidebarProfileHandler(
    handler: ((req: SidebarProfileRequest) => SidebarProfileActionResult) | null,
  ): void {
    this.sidebarProfileActionHandler = handler;
  }

  requestSidebarProfileEditor(
    mode: SidebarProfileRequest['mode'],
    patch?: SidebarProfileDraftPatch,
  ): SidebarProfileActionResult {
    this.sidebarProfileSeq += 1;
    const req: SidebarProfileRequest = { mode, patch, nonce: this.sidebarProfileSeq };
    if (this.sidebarProfileActionHandler) {
      return this.sidebarProfileActionHandler(req);
    }
    this.sidebarProfileRequest.set(req);
    return {
      ok: true,
      snapshot: {
        abierto: mode !== 'close',
        modo: mode === 'edit' ? 'editar' : 'nuevo',
        editandoKey: null,
        nombre: patch?.nombre ?? '',
        fechaNacimiento: patch?.fechaNacimiento ?? '',
        edad: patch?.edad ?? null,
        altura: patch?.altura ?? null,
        peso: patch?.peso ?? null,
        emoji: patch?.emoji ?? '🙂',
        preferenciaDietetica: patch?.preferenciaDietetica ?? 'ninguno',
      },
    };
  }

  openPanel(id: PanelId): void {
    const wasOpen = this.hasOpenOverlay();
    this.activePanel.set(id);
    this.syncScroll();
    if (wasOpen && isPlatformBrowser(this.platformId)) {
      this.focusActiveOverlay();
    }
  }

  openCodeWiki(): void {
    this.wikiMode.set('code');
    this.nutriwikiPendingTarget.set(null);
    this.nutriwikiPreferReaderMobile.set(false);
    this.openPanel('openwiki');
  }

  openNutriWiki(targetOrNutrient?: string | NutriwikiTarget, preferReaderMobile = false): void {
    let resolved: NutriwikiTarget = { nodeId: NUTRIWIKI_ROOT_NODE_ID };
    if (typeof targetOrNutrient === 'string') {
      const byNutrient = resolverFichaNutriente(targetOrNutrient);
      if (byNutrient) {
        resolved = byNutrient;
      } else if (targetOrNutrient.includes('/')) {
        resolved = { nodeId: targetOrNutrient };
      }
    } else if (targetOrNutrient && typeof targetOrNutrient.nodeId === 'string') {
      resolved = targetOrNutrient;
    }
    this.wikiMode.set('nutrition');
    this.nutriwikiPendingTarget.set(resolved);
    this.nutriwikiPreferReaderMobile.set(preferReaderMobile);
    this.openPanel('openwiki');
  }

  openFoodWiki(targetOrFoodId?: string | NutriwikiTarget, preferReaderMobile = false): void {
    let resolved: NutriwikiTarget | null = null;
    if (typeof targetOrFoodId === 'string' && targetOrFoodId.trim()) {
      resolved = { nodeId: targetOrFoodId.trim() };
    } else if (targetOrFoodId && typeof targetOrFoodId === 'object' && targetOrFoodId.nodeId) {
      resolved = targetOrFoodId;
    }
    this.wikiMode.set('food');
    this.nutriwikiPendingTarget.set(resolved);
    this.nutriwikiPreferReaderMobile.set(preferReaderMobile);
    this.openPanel('openwiki');
  }

  consumeNutriwikiPendingTarget(): { target: NutriwikiTarget; preferReaderMobile: boolean } | null {
    const target = this.nutriwikiPendingTarget();
    if (!target) return null;
    const preferReaderMobile = this.nutriwikiPreferReaderMobile();
    this.nutriwikiPendingTarget.set(null);
    this.nutriwikiPreferReaderMobile.set(false);
    return { target, preferReaderMobile };
  }

  closePanel(id: PanelId): void {
    if (this.legalModalAbierto()) {
      this.legalModalAbierto.set(false);
      this.legalReturnFocusEl = null;
    }
    if (this.activePanel() === id) {
      this.activePanel.set(null);
    }
    this.syncScroll();
  }

  openLegal(tab: LegalTabId = 'terminos'): void {
    if (isPlatformBrowser(this.platformId) && !this.legalModalAbierto()) {
      const active = this.doc.activeElement;
      this.legalReturnFocusEl = active instanceof HTMLElement ? active : null;
    }
    this.legalTab.set(tab);
    this.legalModalAbierto.set(true);

    if (isPlatformBrowser(this.platformId)) {
      requestAnimationFrame(() => {
        const legalEl = this.doc.getElementById('legal-modal');
        if (!legalEl) return;
        legalEl.scrollTop = 0;
        if (!legalEl.contains(this.doc.activeElement)) {
          legalEl.focus({ preventScroll: true });
        }
      });
    }
  }

  setLegalTab(tab: LegalTabId): void {
    this.legalTab.set(tab);
  }

  closeLegal(): void {
    if (!this.legalModalAbierto()) return;
    this.legalModalAbierto.set(false);
    if (!isPlatformBrowser(this.platformId)) return;

    const returnTarget = this.legalReturnFocusEl;
    this.legalReturnFocusEl = null;
    requestAnimationFrame(() => {
      if (returnTarget && returnTarget.isConnected && !returnTarget.closest('[inert]')) {
        returnTarget.focus({ preventScroll: true });
        return;
      }
      const panelId = this.activePanel();
      if (panelId) {
        this.doc.getElementById(panelId)?.focus({ preventScroll: true });
      }
    });
  }

  registerSubOverlayEscape(handler: (() => boolean) | null): void {
    this.subOverlayEscapeHandler = handler;
  }

  closeTopOverlay(): void {
    if (this.confirmacion().visible) {
      this.cancelarConfirmacion(true);
      return;
    }
    if (this.legalModalAbierto()) {
      this.closeLegal();
      return;
    }
    if (this.subOverlayEscapeHandler?.()) {
      return;
    }
    const panel = this.activePanel();
    if (panel) {
      this.closePanel(panel);
      return;
    }
    if (this.activePage() !== null) {
      this.closePage();
    }
  }

  syncScroll(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const activePanel = this.activePanel();
    const activePage = this.activePage();

    if (activePanel) {
      requestAnimationFrame(() => {
        const panelEl = this.doc.getElementById(activePanel);
        if (panelEl) panelEl.scrollTop = 0;
      });
    } else if (activePage) {
      requestAnimationFrame(() => {
        const pageEl = this.doc.getElementById(activePage === 'total' ? 'total-page' : 'meal-page');
        if (pageEl) pageEl.scrollTop = 0;
      });
    }
  }

  mostrarToast(
    mensaje: string,
    duracion = 3200,
    tipo?: ToastTipo,
    subtitulo = '',
    items: string[] = [],
  ): void {
    const tipoResuelto = tipo ?? this.inferirToastTipo(mensaje);
    this.toastQueue.push({
      mensaje,
      duracion: Number.isFinite(duracion) && duracion > 0 ? duracion : 3200,
      tipo: tipoResuelto,
      subtitulo,
      items,
    });
    this.procesarToast();
  }

  private inferirToastTipo(mensaje: string): ToastTipo {
    const lower = mensaje.toLowerCase();
    if (lower.includes('copiado')) return 'copiado';
    if (
      lower.includes('inválid') ||
      lower.includes('superaría') ||
      lower.includes('debe ser 100') ||
      lower.includes('debe dar 100') ||
      lower.includes('no se pudo') ||
      lower.includes('error')
    ) {
      return 'error';
    }
    if (
      lower.includes('guardad') ||
      lower.includes('vaciadas') ||
      lower.includes('restaurad') ||
      lower.includes('eliminad') ||
      lower.includes('compartid')
    ) {
      return 'exito';
    }
    return 'info';
  }

  pausarToastTimer(): void {
    if (!this.toastActivo || this.toastTimeoutId === null) return;
    clearTimeout(this.toastTimeoutId);
    this.toastTimeoutId = null;
    const elapsed = Date.now() - this.toastStartedAt;
    this.toastRemainingMs = Math.max(400, this.toastRemainingMs - elapsed);
  }

  reanudarToastTimer(): void {
    if (!this.toastActivo || this.toastTimeoutId !== null || this.toastRemainingMs <= 0) return;
    this.toastStartedAt = Date.now();
    this.toastTimeoutId = setTimeout(() => {
      this.cerrarToastActual();
    }, this.toastRemainingMs);
  }

  cerrarToastActual(): void {
    if (!this.toastActivo) return;
    if (this.toastTimeoutId !== null) {
      clearTimeout(this.toastTimeoutId);
      this.toastTimeoutId = null;
    }
    this.toastRemainingMs = 0;
    this.toastVisible.set(false);
    this.toastActivo = false;
    setTimeout(() => this.procesarToast(), 200);
  }

  private procesarToast(): void {
    if (this.toastActivo || this.toastQueue.length === 0) return;
    if (this.confirmacion().visible) return;

    const item = this.toastQueue.shift()!;
    this.toastMensaje.set(item.mensaje);
    this.toastSubtitulo.set(item.subtitulo);
    this.toastItems.set(item.items);
    this.toastTipo.set(item.tipo);
    this.toastVisible.set(true);
    this.toastActivo = true;
    this.toastRemainingMs = item.duracion;
    this.toastStartedAt = Date.now();

    this.toastTimeoutId = setTimeout(() => {
      this.cerrarToastActual();
    }, item.duracion);
  }

  mostrarAviso(
    mensaje: string,
    opciones: { titulo?: string; textoBoton?: string; tipo?: ConfirmTipo } = {},
  ): void {
    this.mostrarConfirmacion(mensaje, undefined, undefined, {
      titulo: opciones.titulo ?? 'Atención',
      tipo: opciones.tipo ?? 'alerta',
      textoAceptar: opciones.textoBoton ?? 'Entendido',
      soloAviso: true,
    });
  }

  mostrarConfirmacion(
    mensaje: string,
    onAceptar?: () => void,
    onCancelar?: () => void,
    opcionesBoton: ConfirmOpcionesBoton = {},
  ): void {
    this.confirmacion.set({
      visible: true,
      mostrar: false,
      titulo: opcionesBoton.titulo ?? 'Confirmar acción',
      tipo: opcionesBoton.tipo ?? 'info',
      icono: opcionesBoton.icono,
      soloAviso: !!opcionesBoton.soloAviso,
      mensaje,
      textoAceptar: opcionesBoton.textoAceptar ?? 'Aceptar',
      colorAceptar: opcionesBoton.colorAceptar ?? '',
      colorTexto: opcionesBoton.colorTexto ?? '',
      checkboxColor: opcionesBoton.checkboxColor,
      checkboxOpciones: opcionesBoton.checkboxOpciones?.map((opt) => ({ ...opt })),
      accionesOpciones: opcionesBoton.accionesOpciones?.map((opt) => ({ ...opt })),
      onAceptar,
      onAceptarSeleccion: opcionesBoton.onAceptarSeleccion,
      onCancelar,
    });

    setTimeout(() => {
      this.confirmacion.update((s) => ({ ...s, mostrar: true }));
    }, 0);
  }

  toggleConfirmCheckbox(value: string): void {
    this.confirmacion.update((s) => {
      if (!s.checkboxOpciones) return s;
      return {
        ...s,
        checkboxOpciones: s.checkboxOpciones.map((opt) =>
          opt.value === value ? { ...opt, checked: !opt.checked } : opt,
        ),
      };
    });
  }

  cerrarConfirmacion(): void {
    this.confirmacion.update((s) => ({ ...s, mostrar: false }));
    setTimeout(() => {
      this.confirmacion.update((s) => ({
        ...s,
        visible: false,
        icono: undefined,
        checkboxColor: undefined,
        checkboxOpciones: undefined,
        accionesOpciones: undefined,
        onAceptar: undefined,
        onAceptarSeleccion: undefined,
        onCancelar: undefined,
      }));
      this.procesarToast();
    }, 0);
  }

  seleccionarOpcionConfirmacion(opcion: ConfirmChoiceOption): void {
    const cb = opcion.onSelect;
    this.cerrarConfirmacion();
    cb();
  }

  aceptarConfirmacion(): void {
    const current = this.confirmacion();
    const cb = current.onAceptar;
    const cbSeleccion = current.onAceptarSeleccion;
    const seleccionados =
      current.checkboxOpciones?.filter((o) => o.checked).map((o) => o.value) ?? [];

    setTimeout(() => {
      this.cerrarConfirmacion();
      if (cbSeleccion) {
        cbSeleccion(seleccionados);
      } else if (cb) {
        cb();
      }
    }, 100);
  }

  cancelarConfirmacion(inmediato = false): void {
    const cb = this.confirmacion().onCancelar;
    if (inmediato) {
      this.cerrarConfirmacion();
      if (cb) cb();
      return;
    }
    setTimeout(() => {
      this.cerrarConfirmacion();
      if (cb) cb();
    }, 100);
  }

  toggleTopBar(): void {
    this.topBarCollapsed.update((v) => !v);
  }

  toggleBottomBar(): void {
    this.bottomBarCollapsed.update((v) => !v);
  }
}
