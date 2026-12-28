import { isPlatformBrowser } from '@angular/common';
import {
  computed,
  DestroyRef,
  effect,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { normalizarTextoBusqueda } from '../data/foods.data';
import { COMIDAS } from '../data/nutrients.data';
import { PanelId } from '../models/nutrition.model';
import { expandirItemsComidaPersonalizada } from '../utils/custom-meal.utils';
import { isValidDateString } from '../utils/date-history.utils';
import {
  esComidaCompatibleConDieta,
  filtrarAlimentosPorDieta,
} from '../utils/dietary-preference.utils';
import {
  buscarCoincidenciasPorVoz,
  computeRmsLevel,
  construirResumenContextoVivo,
  construirSystemInstructionVoz,
  crearInlineAudioWorkletCode,
  downsampleFloat32,
  float32ToPcm16Base64,
  MAX_VOICE_PROMPT_CATALOG_ITEMS,
  normalizeFirebaseLiveErrorMessage,
  PANEL_TO_OVERLAY_ID,
  pcm16Base64ToFloat32,
  resolverAlimentoPorVoz,
  resolverComidaPorVoz,
  resolverEmojiPorVoz,
  resolverFechaNacimientoVoz,
  resolverPanelObjetivoPorVoz,
  VoiceContextSnapshot,
  VoiceEmojiCandidate,
  VoiceUiTarget,
} from '../utils/voice-assistant.utils';
import { DrawerController } from './drawer-controller';
import { EmojiCatalog } from './emoji-catalog';
import { FoodsCatalog } from './foods-catalog';
import { MealsCatalog } from './meals-catalog';
import { NutritionStore } from './nutrition-store';
import {
  SidebarProfileDraftPatch,
  SidebarProfileRequest,
  SidebarProfileSnapshot,
  UiOverlay,
} from './ui-overlay';
import { VoiceChoreographer } from './voice-choreographer';
import type { FirebaseLiveSession } from './voice-firebase.client';

export type VoiceSessionStatus = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

export interface VoiceTranscriptEntry {
  id: number;
  role: 'usuario' | 'gemini' | 'accion';
  text: string;
}

const INPUT_SAMPLE_RATE = 16000;
const OUTPUT_SAMPLE_RATE = 24000;
const MAX_TRANSCRIPT_ITEMS = 40;

@Injectable({
  providedIn: 'root',
})
export class VoiceAssistant {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly store = inject(NutritionStore);
  private readonly foodsCatalog = inject(FoodsCatalog);
  private readonly mealsCatalog = inject(MealsCatalog);
  private readonly drawer = inject(DrawerController);
  private readonly emojiCatalog = inject(EmojiCatalog);
  private readonly ui = inject(UiOverlay);
  private readonly choreographer = inject(VoiceChoreographer);

  readonly status = signal<VoiceSessionStatus>('idle');
  readonly muted = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly micLevel = signal<number>(0);
  readonly lastActionSummary = signal<string>('');
  readonly transcriptItems = signal<VoiceTranscriptEntry[]>([]);

  readonly isActive = computed(() => {
    const s = this.status();
    return s === 'connecting' || s === 'listening' || s === 'speaking';
  });

  private activeSession: FirebaseLiveSession | null = null;
  private sessionEpoch = 0;
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private silentGainNode: GainNode | null = null;
  private nextStartTime = 0;
  private readonly activeAudioSources = new Set<AudioBufferSourceNode>();
  private nextEntryId = 1;
  private stopTimerId: ReturnType<typeof setTimeout> | null = null;
  private contextSyncTimerId: ReturnType<typeof setTimeout> | null = null;
  private lastSyncedContextSummary = '';

  constructor() {
    effect(() => {
      const page = this.ui.activePage();
      const panel = this.ui.activePanel();
      const legalOpen = this.ui.legalModalAbierto();
      const confirm = this.ui.confirmacion();
      const profile = this.store.tituloCalculadora();
      const fecha = this.store.fechaActiva();
      const leftOpen = this.drawer.leftOpen();
      const rightOpen = this.drawer.rightOpen();
      const sessionStatus = this.status();

      // Track reactive dependencies cleanly
      void page;
      void panel;
      void legalOpen;
      void confirm.visible;
      void confirm.titulo;
      void confirm.mensaje;
      void profile;
      void fecha;
      void leftOpen;
      void rightOpen;

      if (sessionStatus !== 'listening' && sessionStatus !== 'speaking') {
        return;
      }

      untracked(() => this.scheduleLiveContextSync());
    });

    this.destroyRef.onDestroy(() => {
      this.stopSession();
    });
  }

  async startSession(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.isActive()) return;

    this.clearStopTimer();
    this.clearContextSyncTimer();
    this.lastSyncedContextSummary = '';
    this.errorMessage.set(null);
    this.muted.set(false);
    this.lastActionSummary.set('Conectando con Gemini Live...');
    this.status.set('connecting');

    const myEpoch = ++this.sessionEpoch;
    let precreatedOutputCtx: AudioContext | null = null;

    try {
      const AudioCtx = this.getAudioContextConstructor();
      if (!AudioCtx) {
        throw new Error('Este navegador no soporta Web Audio API.');
      }

      // Unlock playback AudioContext synchronously within the user tap gesture (required on mobile Safari/Firefox)
      precreatedOutputCtx = this.createAudioContextSafe(AudioCtx, OUTPUT_SAMPLE_RATE);
      this.outputCtx = precreatedOutputCtx;
      this.nextStartTime = precreatedOutputCtx.currentTime;
      void precreatedOutputCtx.resume().catch(() => undefined);

      await this.foodsCatalog.cargarAlimentos();
      if (this.sessionEpoch !== myEpoch) return;

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Tu navegador no permite capturar micrófono en este contexto.');
      }

      const stream = await this.requestMicrophoneStream();
      if (this.sessionEpoch !== myEpoch) {
        this.stopMediaStream(stream);
        return;
      }
      this.mediaStream = stream;

      const inputCtx = this.createAudioContextSafe(AudioCtx, INPUT_SAMPLE_RATE);
      this.inputCtx = inputCtx;
      await Promise.all([inputCtx.resume(), precreatedOutputCtx.resume()]);
      if (this.sessionEpoch !== myEpoch) {
        return;
      }
      this.nextStartTime = precreatedOutputCtx.currentTime;

      const snapshot = this.buildContextSnapshot();
      const systemInstruction = construirSystemInstructionVoz(snapshot);
      this.lastSyncedContextSummary = construirResumenContextoVivo(snapshot);

      const session = await this.openFirebaseLiveSession(systemInstruction);

      if (this.sessionEpoch !== myEpoch) {
        void session.close().catch(() => undefined);
        return;
      }

      this.activeSession = session;
      this.status.set('listening');
      this.lastActionSummary.set('Escuchando...');

      await this.attachAudioCapture(inputCtx, stream, session, myEpoch, AudioCtx);
      if (this.sessionEpoch !== myEpoch || this.activeSession !== session) return;

      void this.listenToLiveSession(session, myEpoch);
    } catch (err) {
      if (this.sessionEpoch !== myEpoch) {
        if (precreatedOutputCtx && this.outputCtx !== precreatedOutputCtx) {
          void precreatedOutputCtx.close().catch(() => undefined);
        }
        return;
      }
      this.handleSessionFailure(normalizeFirebaseLiveErrorMessage(err));
    }
  }

  stopSession(): void {
    this.sessionEpoch += 1;
    this.clearStopTimer();
    this.clearContextSyncTimer();
    this.clearPlaybackQueue();
    this.choreographer.clearAllHighlights();

    const session = this.activeSession;
    this.activeSession = null;
    if (session && !session.isClosed) {
      try {
        void session.close().catch(() => undefined);
      } catch {
        // Ignore close errors
      }
    }

    this.teardownAudio();
    this.micLevel.set(0);
    if (this.status() !== 'error') {
      this.status.set('idle');
    }
  }

  dismissError(): void {
    this.errorMessage.set(null);
    this.status.set('idle');
  }

  toggleMute(): boolean {
    const next = !this.muted();
    this.muted.set(next);
    if (next) {
      this.micLevel.set(0);
    }
    return next;
  }

  buildContextSnapshot(): VoiceContextSnapshot {
    const comidasSummary: VoiceContextSnapshot['resumenDia']['comidas'] = {};
    for (const c of COMIDAS) {
      const totales = this.store.calcularComida(c);
      const kcal = Math.round(Number(totales['Energía']) || 0);
      const metaDia = this.store.vdr()['Energía'] || 0;
      const pctDist = this.store.distribucionVDR()[c] || 0;
      const kcalMeta = Math.round((metaDia * pctDist) / 100);
      const items = this.store.obtenerItemsComida(c).map((it) => `${it.alimento.nombre} (${it.peso}g)`);
      comidasSummary[c] = {
        items,
        kcal,
        kcalMeta,
        porcentaje: kcalMeta > 0 ? Math.round((kcal / kcalMeta) * 100) : 0,
      };
    }

    const total = this.store.calcularComida('total');
    const kcalTotal = Math.round(Number(total['Energía']) || 0);
    const kcalMeta = Math.round(this.store.vdr()['Energía'] || 0);
    const confirm = this.ui.confirmacion();

    return {
      perfilActivo: this.store.tituloCalculadora(),
      esPerfilHumano: this.store.esPerfilHumanoActivo(),
      fechaActiva: this.store.fechaActiva(),
      fechaHoy: this.store.fechaHoy(),
      esFechaHistorica: this.store.esFechaHistorica(),
      paginaAbierta: this.ui.activePage(),
      panelAbierto: this.ui.activePanel(),
      menuIzquierdoAbierto: this.drawer.leftOpen(),
      menuDerechoAbierto: this.drawer.rightOpen(),
      esEscritorio: this.drawer.isDesktopDocked(),
      confirmacionAbierta: confirm.visible
        ? {
            visible: true,
            titulo: confirm.titulo,
            tipo: confirm.tipo,
            mensaje: confirm.mensaje,
          }
        : null,
      alimentosDisponibles: this.alimentosCompatiblesActivos().map((a) => a.nombre),
      comidasGuardadas: this.comidasCompatiblesActivas().map((m) => m.nombre),
      perfilesDisponibles: this.store.perfilesHumanos().map((p) => p.nombreVisual),
      resumenDia: {
        kcalTotal,
        kcalMeta,
        porcentajeKcal: kcalMeta > 0 ? Math.round((kcalTotal / kcalMeta) * 100) : 0,
        proteinasG: Math.round((Number(total['Proteínas']) || 0) * 10) / 10,
        carbohidratosG: Math.round((Number(total['Carbohidratos']) || 0) * 10) / 10,
        grasasG: Math.round((Number(total['Grasas totales']) || 0) * 10) / 10,
        comidas: comidasSummary,
      },
    };
  }

  async executeToolCall(
    name: string,
    args: Record<string, unknown> = {},
  ): Promise<Record<string, unknown>> {
    switch (name) {
      case 'abrir_comida':
        return this.execAbrirComida(args);
      case 'controlar_interfaz':
        return this.execControlarInterfaz(args);
      case 'agregar_alimento':
        return this.execAgregarAlimento(args);
      case 'modificar_o_eliminar_alimento':
        return this.execModificarOEliminar(args);
      case 'consultar_estado':
        return this.execConsultarEstado(args);
      case 'cambiar_fecha_o_perfil':
        return this.execCambiarFechaOPerfil(args);
      case 'gestionar_perfil':
        return this.execGestionarPerfil(args);
      case 'finalizar_asistente_voz':
        return this.execFinalizarVoz(args);
      default:
        return { ok: false, error: `Herramienta desconocida: ${name}` };
    }
  }

  private async execAbrirComida(args: Record<string, unknown>): Promise<Record<string, unknown>> {
    const rawComida = typeof args['comida'] === 'string' ? args['comida'] : '';
    const resolved = resolverComidaPorVoz(rawComida);
    if (!resolved) {
      return {
        ok: false,
        error: 'Indicá una comida válida: Desayuno, Almuerzo, Merienda, Cena o Resumen total.',
      };
    }

    this.closeBlockingPanelsForNavigation();
    await this.choreographer.pause(150);

    if (resolved === 'total') {
      this.ui.requestTotalView();
      this.recordAction('Abrió Resumen total');
      this.choreographer.highlightById('total-page', 850);
    } else {
      this.ui.openMealPage(resolved);
      this.recordAction(`Abrió ${resolved}`);
      this.choreographer.highlightById(`comida-${resolved}`, 850);
    }

    return {
      ok: true,
      vistaAbierta: resolved,
      estado:
        this.buildContextSnapshot().resumenDia.comidas[resolved] ??
        this.buildContextSnapshot().resumenDia,
    };
  }

  private async execControlarInterfaz(args: Record<string, unknown>): Promise<Record<string, unknown>> {
    const accionRaw = typeof args['accion'] === 'string' ? args['accion'].toLowerCase() : 'abrir';
    const objetivoRaw = typeof args['objetivo'] === 'string' ? args['objetivo'] : '';
    const target: VoiceUiTarget | null =
      resolverPanelObjetivoPorVoz(objetivoRaw) ?? (accionRaw === 'volver_inicio' ? 'pagina_actual' : null);

    if (accionRaw === 'volver_inicio') {
      this.closeAllUiOverlaysAndDrawers();
      this.recordAction('Volvió al tablero principal');
      return { ok: true, vista: 'tablero principal' };
    }

    if (!target) {
      return {
        ok: false,
        error: 'No identifiqué qué panel o menú querés abrir o cerrar.',
      };
    }

    if (target === 'pagina_actual') {
      if (accionRaw === 'cerrar') {
        this.ui.closeTopOverlay();
        this.recordAction('Cerró la pantalla actual');
        return { ok: true, cerrado: true };
      }
      this.closeAllUiOverlaysAndDrawers();
      this.recordAction('Volvió al tablero principal');
      return { ok: true, vista: 'tablero principal' };
    }

    if (target === 'menu_izquierdo') {
      if (this.drawer.isDesktopDocked()) {
        this.closeAllUiOverlaysAndDrawers();
        this.choreographer.highlightById('sidebar', 850);
        this.recordAction('Menú izquierdo visible');
        return {
          ok: true,
          enEscritorio: true,
          mensaje: 'En escritorio el menú izquierdo ya está visible a la izquierda de la pantalla.',
        };
      }
      if (accionRaw === 'cerrar') {
        this.drawer.closeLeft();
        this.recordAction('Cerró menú izquierdo');
        return { ok: true, menuIzquierdoAbierto: false };
      }
      this.closeAllUiOverlaysAndDrawers();
      this.drawer.openLeft();
      await this.choreographer.pause(170);
      this.choreographer.highlightById('sidebar', 850);
      this.recordAction('Abrió menú izquierdo');
      return { ok: true, menuIzquierdoAbierto: true };
    }

    if (target === 'menu_derecho') {
      if (this.drawer.isDesktopDocked()) {
        this.closeAllUiOverlaysAndDrawers();
        this.choreographer.highlightById('rightSidebar', 850);
        this.recordAction('Menú derecho visible');
        return {
          ok: true,
          enEscritorio: true,
          mensaje: 'En escritorio el menú derecho y calendario ya están visibles a la derecha.',
        };
      }
      if (accionRaw === 'cerrar') {
        this.drawer.closeRight();
        this.recordAction('Cerró menú derecho');
        return { ok: true, menuDerechoAbierto: false };
      }
      this.closeAllUiOverlaysAndDrawers();
      this.drawer.openRight();
      await this.choreographer.pause(170);
      this.choreographer.highlightById('rightSidebar', 850);
      this.recordAction('Abrió menú derecho');
      return { ok: true, menuDerechoAbierto: true };
    }

    if (target === 'crear_perfil' || target === 'editar_perfil' || target === 'perfiles') {
      if (accionRaw === 'cerrar') {
        this.ui.requestSidebarProfileEditor('close');
        if (!this.drawer.isDesktopDocked()) {
          this.drawer.closeLeft();
        }
        this.recordAction('Cerró editor de perfiles');
        return { ok: true, objetivo: target, cerrado: true };
      }

      if (this.ui.legalModalAbierto()) {
        this.ui.closeLegal();
      }
      const openPanel = this.ui.activePanel();
      if (openPanel) {
        this.ui.closePanel(openPanel);
      }
      if (this.ui.activePage() !== null) {
        this.ui.closePage();
      }

      if (!this.drawer.isDesktopDocked()) {
        this.drawer.openLeft();
        await this.choreographer.pause(170);
      }

      if (target === 'perfiles' && this.store.esPerfilHumanoActivo()) {
        this.choreographer.highlightById('sidebar-lista-usuarios', 850);
        this.recordAction('Abrió perfiles en el menú izquierdo');
        return {
          ok: true,
          objetivo: 'perfiles',
          menuIzquierdoAbierto: true,
          perfilesDisponibles: this.store.perfilesHumanos().map((p) => p.nombreVisual),
          mensaje: 'La sección Perfiles está abierta en el menú izquierdo.',
        };
      }

      const mode: 'create' | 'edit' =
        target === 'editar_perfil' && this.store.esPerfilHumanoActivo() ? 'edit' : 'create';
      const profileRes = this.ui.requestSidebarProfileEditor(mode);
      this.recordAction(
        mode === 'edit'
          ? 'Abrió editar perfil en el menú izquierdo'
          : 'Abrió crear perfil en el menú izquierdo',
      );
      return {
        ok: profileRes.ok,
        objetivo: target,
        modoFormulario: mode,
        menuIzquierdoAbierto: true,
        formularioPerfil: profileRes.snapshot,
        camposFaltantes: this.calcularCamposFaltantesPerfil(profileRes.snapshot),
      };
    }

    const panelId: PanelId | undefined = PANEL_TO_OVERLAY_ID[target];
    if (!panelId) {
      return { ok: false, error: 'Objetivo de interfaz no soportado.' };
    }

    if (accionRaw === 'cerrar') {
      this.ui.closePanel(panelId);
      this.recordAction(`Cerró ${target.replace(/_/g, ' ')}`);
      return { ok: true, panelCerrado: panelId };
    }

    this.drawer.closeAll();
    if (this.ui.legalModalAbierto()) {
      this.ui.closeLegal();
    }
    await this.choreographer.pause(150);

    if (target === 'wiki_nutricion') {
      this.ui.openNutriWiki();
      this.recordAction('Abrió Wiki de Nutrición');
    } else if (target === 'wiki_codigo') {
      this.ui.openCodeWiki();
      this.recordAction('Abrió Wiki de código');
    } else {
      this.ui.openPanel(panelId);
      this.recordAction(`Abrió ${target.replace(/_/g, ' ')}`);
    }
    this.choreographer.highlightById(panelId, 850);

    return { ok: true, panelAbierto: panelId, objetivo: target };
  }

  private async execAgregarAlimento(args: Record<string, unknown>): Promise<Record<string, unknown>> {
    await this.foodsCatalog.cargarAlimentos();

    const activePage = this.ui.activePage();
    const comidaFromPage =
      activePage && COMIDAS.includes(activePage) ? activePage : null;
    const rawComida = typeof args['comida'] === 'string' ? args['comida'] : '';
    const comidaDestino = resolverComidaPorVoz(rawComida) ?? comidaFromPage;

    if (!comidaDestino || !COMIDAS.includes(comidaDestino)) {
      return {
        ok: false,
        error: 'Indicame en qué comida querés cargarlo: Desayuno, Almuerzo, Merienda o Cena.',
      };
    }

    const entries: { nombre: string; gramos: number }[] = [];
    if (Array.isArray(args['items'])) {
      for (const rawItem of args['items']) {
        if (!rawItem || typeof rawItem !== 'object') continue;
        const rec = rawItem as Record<string, unknown>;
        const nombre = typeof rec['nombre_alimento'] === 'string' ? rec['nombre_alimento'].trim() : '';
        const gramos = Number(rec['gramos']);
        if (nombre && Number.isFinite(gramos) && gramos > 0) {
          entries.push({ nombre, gramos });
        }
      }
    }

    const singleNombre =
      typeof args['nombre_alimento'] === 'string' ? args['nombre_alimento'].trim() : '';
    const singleGramos = Number(args['gramos']);
    if (singleNombre && Number.isFinite(singleGramos) && singleGramos > 0) {
      entries.push({ nombre: singleNombre, gramos: singleGramos });
    }

    if (entries.length === 0) {
      return {
        ok: false,
        error: 'Necesito el nombre del alimento y una cantidad válida en gramos (> 0).',
      };
    }

    const catalogo = this.alimentosCompatiblesActivos();
    const comidasGuardadas = this.comidasCompatiblesActivas();
    const agregados: { nombre: string; gramos: number }[] = [];
    const ambiguos: { query: string; opciones: string[] }[] = [];
    const noEncontrados: string[] = [];
    const errores: string[] = [];

    for (const entry of entries) {
      const resolution = resolverAlimentoPorVoz(entry.nombre, catalogo, comidasGuardadas);
      if (!resolution.ok) {
        if (resolution.tipo === 'ambiguo') {
          ambiguos.push({
            query: entry.nombre,
            opciones: resolution.candidatos.map((c) => c.nombre),
          });
        } else {
          noEncontrados.push(entry.nombre);
        }
        continue;
      }

      if (this.ui.activePage() === comidaDestino) {
        await this.choreographer.animateMealInputPreview(
          comidaDestino,
          resolution.match.nombre,
          entry.gramos,
        );
      }

      if (resolution.match.tipo === 'alimento') {
        const res = this.store.agregarAlimento(comidaDestino, resolution.match.item, entry.gramos);
        if (res.ok) {
          agregados.push({ nombre: resolution.match.nombre, gramos: entry.gramos });
        } else {
          errores.push(resolution.match.nombre);
        }
      } else {
        const expandidos = expandirItemsComidaPersonalizada(resolution.match.item, entry.gramos);
        const res = this.store.agregarItemsDeComida(
          comidaDestino,
          expandidos,
          resolution.match.nombre,
        );
        if (res.ok) {
          agregados.push({ nombre: resolution.match.nombre, gramos: entry.gramos });
        } else {
          errores.push(resolution.match.nombre);
        }
      }

      if (this.ui.activePage() === comidaDestino) {
        this.choreographer.clearMealInputPreview(comidaDestino);
      }
    }

    if (agregados.length > 0) {
      const resumenTexto = agregados.map((a) => `${a.gramos}g ${a.nombre}`).join(', ');
      this.choreographer.highlightById(`lista-${comidaDestino}`, 900);
      this.recordAction(`+${resumenTexto} en ${comidaDestino}`);
      this.ui.mostrarToast(
        `Agregado a ${comidaDestino}: ${resumenTexto}`,
        2800,
        'exito',
      );
    }

    const totalesComida = this.store.calcularComida(comidaDestino);
    return {
      ok: agregados.length > 0 && ambiguos.length === 0 && noEncontrados.length === 0 && errores.length === 0,
      comida: comidaDestino,
      agregados,
      ambiguos,
      noEncontrados,
      errores,
      kcalComida: Math.round(Number(totalesComida['Energía']) || 0),
    };
  }

  private async execModificarOEliminar(
    args: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const accionRaw = typeof args['accion'] === 'string' ? args['accion'] : '';
    const accion = normalizarTextoBusqueda(accionRaw).replace(/[\s-]+/g, '_');

    if (accion === 'confirmar_modal') {
      return this.resolveConfirmationModal(true);
    }
    if (accion === 'cancelar_modal') {
      return this.resolveConfirmationModal(false);
    }

    const activePage = this.ui.activePage();
    const comidaFromPage = activePage && COMIDAS.includes(activePage) ? activePage : null;
    const rawComida = typeof args['comida'] === 'string' ? args['comida'] : '';
    const comida = resolverComidaPorVoz(rawComida) ?? comidaFromPage;

    if (!comida || !COMIDAS.includes(comida)) {
      return {
        ok: false,
        error: 'Indicá sobre qué comida aplicar el cambio (Desayuno, Almuerzo, Merienda o Cena).',
      };
    }

    const items = this.store.obtenerItemsComida(comida);

    if (accion === 'vaciar_comida') {
      if (items.length === 0) {
        return { ok: true, mensaje: `${comida} ya estaba vacía.` };
      }

      const cantidadItems = items.length;
      this.ui.mostrarConfirmacion(
        `¿Querés vaciar todos los alimentos de ${comida}?`,
        () => {
          const actuales = this.store.obtenerItemsComida(comida);
          for (let i = actuales.length - 1; i >= 0; i--) {
            this.store.eliminarItem(comida, i);
          }
          this.choreographer.highlightById(`lista-${comida}`, 700);
          this.recordAction(`Vació ${comida}`);
          this.ui.mostrarToast(`${comida} vaciada.`, 2800, 'exito');
        },
        () => {
          this.recordAction(`Canceló vaciado de ${comida}`);
          this.ui.mostrarToast('Operación cancelada.', 2600, 'info');
        },
        {
          titulo: `Vaciar ${comida}`,
          tipo: 'eliminar',
          textoAceptar: 'Vaciar',
        },
      );

      this.recordAction(`Solicitó confirmar vaciado de ${comida}`);
      return {
        ok: true,
        esperandoConfirmacion: true,
        comida,
        cantidadItems,
        mensaje: `Se abrió el diálogo visual para confirmar el vaciado de ${comida}.`,
      };
    }

    if (accion === 'dividir') {
      const divisor = Number(args['divisor']);
      if (!Number.isFinite(divisor) || divisor <= 0) {
        return { ok: false, error: 'Indicá un divisor mayor a 0.' };
      }
      const res = this.store.dividirAlimentos(comida, String(divisor));
      if (res.ok) {
        this.choreographer.highlightById(`lista-${comida}`, 800);
        this.recordAction(`Dividió ${comida} entre ${divisor}`);
      }
      return { ok: res.ok, comida, divisor };
    }

    if (accion === 'revertir_division') {
      this.store.revertirDivision(comida);
      this.choreographer.highlightById(`lista-${comida}`, 800);
      this.recordAction(`Revirtió división en ${comida}`);
      return { ok: true, comida };
    }

    if (accion === 'eliminar') {
      if (items.length === 0) {
        return { ok: false, error: `${comida} no tiene alimentos cargados.` };
      }
      const filtro = typeof args['nombre_alimento'] === 'string' ? args['nombre_alimento'].trim() : '';
      let targetIdx = items.length - 1;
      if (filtro) {
        const normFiltro = normalizarTextoBusqueda(filtro);
        const foundIdx = items.findIndex((it) =>
          normalizarTextoBusqueda(it.alimento.nombre).includes(normFiltro),
        );
        if (foundIdx === -1) {
          return {
            ok: false,
            error: `No encontré "${filtro}" en ${comida}.`,
            itemsActuales: items.map((i) => i.alimento.nombre),
          };
        }
        targetIdx = foundIdx;
      }
      const removed = items[targetIdx];
      this.store.eliminarItem(comida, targetIdx);
      this.choreographer.highlightById(`lista-${comida}`, 750);
      this.recordAction(`Eliminó ${removed.alimento.nombre} de ${comida}`);
      return {
        ok: true,
        comida,
        eliminado: removed.alimento.nombre,
        gramos: removed.peso,
      };
    }

    return { ok: false, error: `Acción no reconocida: ${accion}` };
  }

  private async execConsultarEstado(args: Record<string, unknown>): Promise<Record<string, unknown>> {
    await this.foodsCatalog.cargarAlimentos();
    const snapshot = this.buildContextSnapshot();
    const filtro =
      typeof args['buscar_alimento'] === 'string' ? args['buscar_alimento'].trim() : '';
    const coincidencias = filtro
      ? buscarCoincidenciasPorVoz(
          filtro,
          this.alimentosCompatiblesActivos(),
          this.comidasCompatiblesActivas(),
          8,
        ).map((m) => m.nombre)
      : undefined;

    const { alimentosDisponibles, comidasGuardadas, ...restSnapshot } = snapshot;

    return {
      ok: true,
      ...restSnapshot,
      totalAlimentosCatalogo: alimentosDisponibles.length,
      alimentosDisponibles: alimentosDisponibles.slice(0, MAX_VOICE_PROMPT_CATALOG_ITEMS),
      totalComidasGuardadas: comidasGuardadas.length,
      comidasGuardadas: comidasGuardadas.slice(0, 40),
      ...(coincidencias ? { coincidenciasBusqueda: coincidencias } : {}),
    };
  }

  private async execCambiarFechaOPerfil(
    args: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const fechaRaw = typeof args['fecha'] === 'string' ? args['fecha'].trim() : '';
    const perfilRaw = typeof args['perfil'] === 'string' ? args['perfil'].trim() : '';
    const cambios: string[] = [];

    if (fechaRaw) {
      const norm = normalizarTextoBusqueda(fechaRaw);
      if (norm === 'hoy') {
        this.store.seleccionarFechaHoy();
        cambios.push('fecha: hoy');
      } else if (isValidDateString(fechaRaw)) {
        this.store.seleccionarFecha(fechaRaw);
        cambios.push(`fecha: ${fechaRaw}`);
      } else {
        return { ok: false, error: 'Formato de fecha inválido. Usá "hoy" o YYYY-MM-DD.' };
      }
      this.choreographer.highlightById('rightSidebar', 800);
    }

    if (perfilRaw) {
      const normPerfil = normalizarTextoBusqueda(perfilRaw);
      const perfiles = this.store.perfilesHumanos();
      const match = perfiles.find(
        (p) =>
          normalizarTextoBusqueda(p.nombreVisual) === normPerfil ||
          normalizarTextoBusqueda(p.nombre) === normPerfil ||
          normalizarTextoBusqueda(p.nombreVisual).includes(normPerfil),
      );
      if (!match) {
        return {
          ok: false,
          error: `No encontré el perfil "${perfilRaw}".`,
          perfilesDisponibles: perfiles.map((p) => p.nombreVisual),
        };
      }
      this.store.seleccionarUsuario(match.nombre);
      this.choreographer.highlightById('sidebar-lista-usuarios', 800);
      await this.choreographer.pause(150);
      cambios.push(`perfil: ${match.nombreVisual}`);
    }

    if (cambios.length === 0) {
      return { ok: false, error: 'Indicá una fecha o un nombre de perfil.' };
    }

    this.recordAction(`Cambió ${cambios.join(', ')}`);
    return {
      ok: true,
      perfilActivo: this.store.tituloCalculadora(),
      fechaActiva: this.store.fechaActiva(),
    };
  }

  private async execGestionarPerfil(args: Record<string, unknown>): Promise<Record<string, unknown>> {
    const accionNorm =
      typeof args['accion'] === 'string'
        ? normalizarTextoBusqueda(args['accion']).replace(/[\s-]+/g, '_')
        : '';

    if (accionNorm === 'confirmar_modal') {
      return this.resolveConfirmationModal(true);
    }
    if (accionNorm === 'cancelar_modal') {
      return this.resolveConfirmationModal(false);
    }

    let reqMode: SidebarProfileRequest['mode'];
    if (
      accionNorm === 'abrir_crear' ||
      accionNorm === 'crear' ||
      accionNorm === 'nuevo' ||
      accionNorm === 'abrir'
    ) {
      reqMode = 'create';
    } else if (accionNorm === 'abrir_editar' || accionNorm === 'editar') {
      reqMode = 'edit';
    } else if (
      accionNorm === 'completar' ||
      accionNorm === 'rellenar' ||
      accionNorm === 'llenar' ||
      accionNorm === 'actualizar' ||
      accionNorm === 'modificar'
    ) {
      reqMode = 'patch';
    } else if (accionNorm === 'solicitar_guardar' || accionNorm === 'guardar' || accionNorm === 'confirmar') {
      reqMode = 'request_save';
    } else if (accionNorm === 'solicitar_eliminar' || accionNorm === 'eliminar' || accionNorm === 'borrar') {
      reqMode = 'request_delete';
    } else if (accionNorm === 'cancelar' || accionNorm === 'cerrar') {
      reqMode = 'close';
    } else {
      return {
        ok: false,
        error:
          'Acción de perfil inválida. Usá abrir_crear, abrir_editar, completar, solicitar_guardar, solicitar_eliminar, confirmar_modal, cancelar_modal o cancelar.',
      };
    }

    if (reqMode === 'close') {
      const res = this.ui.requestSidebarProfileEditor('close');
      if (!this.drawer.isDesktopDocked()) {
        this.drawer.closeLeft();
      }
      this.recordAction('Canceló edición de perfil');
      return { ok: true, cerrado: true, formularioPerfil: res.snapshot };
    }

    if (this.ui.legalModalAbierto()) {
      this.ui.closeLegal();
    }
    const openPanel = this.ui.activePanel();
    if (openPanel) {
      this.ui.closePanel(openPanel);
    }
    if (this.ui.activePage() !== null) {
      this.ui.closePage();
    }
    if (!this.drawer.isDesktopDocked()) {
      this.drawer.openLeft();
      await this.choreographer.pause(170);
    }

    const patch: SidebarProfileDraftPatch = {};
    const advertencias: string[] = [];

    if (typeof args['nombre'] === 'string' && args['nombre'].trim()) {
      patch.nombre = args['nombre'].trim().slice(0, 23);
    }

    if (typeof args['fecha_nacimiento'] === 'string' && args['fecha_nacimiento'].trim()) {
      const resolvedDate = resolverFechaNacimientoVoz(args['fecha_nacimiento']);
      if (resolvedDate) {
        patch.fechaNacimiento = resolvedDate;
      } else {
        advertencias.push(
          'No pude interpretar la fecha de nacimiento. Indicá día, mes y año (por ej. 14/01/1997).',
        );
      }
    }

    if (args['edad'] !== undefined && args['edad'] !== null && args['edad'] !== '') {
      const parsedEdad = Number(args['edad']);
      if (Number.isFinite(parsedEdad) && parsedEdad >= 0) {
        patch.edad = Math.min(130, Math.round(parsedEdad));
      } else {
        advertencias.push('La edad indicada no es válida.');
      }
    }

    if (
      args['altura_cm'] !== undefined &&
      args['altura_cm'] !== null &&
      args['altura_cm'] !== ''
    ) {
      const rawAlt = Number(args['altura_cm']);
      if (Number.isFinite(rawAlt) && rawAlt > 0) {
        const cm = rawAlt < 3 ? Math.round(rawAlt * 100) : Math.round(rawAlt);
        patch.altura = Math.min(280, Math.max(30, cm));
      } else {
        advertencias.push('La altura indicada no es válida.');
      }
    }

    if (args['peso_kg'] !== undefined && args['peso_kg'] !== null && args['peso_kg'] !== '') {
      const rawPeso = Number(args['peso_kg']);
      if (Number.isFinite(rawPeso) && rawPeso > 0) {
        patch.peso = Math.min(500, Math.max(1, Math.round(rawPeso)));
      } else {
        advertencias.push('El peso indicado no es válido.');
      }
    }

    if (typeof args['emoji'] === 'string' && args['emoji'].trim()) {
      try {
        await this.emojiCatalog.ensureLoaded();
      } catch {
        // Fallback candidates in resolverEmojiPorVoz handle offline or test environments
      }
      const catalogo: VoiceEmojiCandidate[] = [];
      for (const group of this.emojiCatalog.categorias()) {
        for (const item of group.emojis) {
          catalogo.push({ emoji: item.emoji, label: item.label });
        }
      }
      const emojiResuelto = resolverEmojiPorVoz(args['emoji'], catalogo);
      if (emojiResuelto) {
        const normEmoji = this.emojiCatalog.normalizarEmojiGuardado(emojiResuelto.emoji);
        if (normEmoji && this.emojiCatalog.isEmojiSupported(normEmoji)) {
          patch.emoji = normEmoji;
        }
      }
      if (!patch.emoji) {
        advertencias.push(`No encontré el emoji "${args['emoji'].trim()}".`);
      }
    }

    const hasPatch = Object.keys(patch).length > 0;
    const res = this.ui.requestSidebarProfileEditor(reqMode, hasPatch ? patch : undefined);

    if (reqMode === 'request_save' && res.ok) {
      this.recordAction(`Solicitó confirmar guardado de ${res.snapshot.nombre}`);
    } else if (reqMode === 'request_delete' && res.ok) {
      this.recordAction('Solicitó confirmar eliminación de perfil');
    } else if (reqMode === 'create') {
      this.recordAction(hasPatch ? 'Abrió y completó nuevo perfil' : 'Abrió crear perfil');
    } else if (reqMode === 'edit') {
      this.recordAction(hasPatch ? 'Editando perfil en menú izquierdo' : 'Abrió editar perfil');
    } else if (reqMode === 'patch' && hasPatch) {
      this.recordAction('Completó datos del perfil');
    }

    return {
      ok: res.ok,
      ...(res.esperandoConfirmacion ? { esperandoConfirmacion: true } : {}),
      ...(res.error ? { error: res.error } : {}),
      ...(advertencias.length > 0 ? { advertencias } : {}),
      formularioPerfil: res.snapshot,
      camposFaltantes: this.calcularCamposFaltantesPerfil(res.snapshot),
      perfilActivo: this.store.tituloCalculadora(),
    };
  }

  private async resolveConfirmationModal(accept: boolean): Promise<Record<string, unknown>> {
    const confirm = this.ui.confirmacion();
    if (!confirm.visible) {
      return {
        ok: false,
        error: 'No hay ningún diálogo de confirmación abierto en pantalla.',
      };
    }

    if (accept) {
      this.choreographer.highlightById('alerta-aceptar', 600);
      await this.choreographer.pause(140);
      this.ui.aceptarConfirmacion();
      // Wait past UiOverlay's 100ms + setTimeout(0) close cycle so state & DOM settle before returning
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 150);
      });
      this.recordAction(`Confirmó: ${confirm.titulo}`);
      return {
        ok: true,
        confirmado: true,
        modalCerrado: true,
        perfilActivo: this.store.tituloCalculadora(),
      };
    }

    this.choreographer.highlightById('alerta-cancelar', 600);
    await this.choreographer.pause(120);
    this.ui.cancelarConfirmacion(true);
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 30);
    });
    this.recordAction(`Canceló: ${confirm.titulo}`);
    return {
      ok: true,
      confirmado: false,
      cancelado: true,
      modalCerrado: true,
      perfilActivo: this.store.tituloCalculadora(),
    };
  }

  private calcularCamposFaltantesPerfil(snapshot: SidebarProfileSnapshot): string[] {
    const faltantes: string[] = [];
    if (!snapshot.nombre) faltantes.push('nombre');
    if (!snapshot.fechaNacimiento && snapshot.edad === null) {
      faltantes.push('fecha_nacimiento o edad');
    }
    if (snapshot.altura === null) faltantes.push('altura_cm');
    if (snapshot.peso === null) faltantes.push('peso_kg');
    return faltantes;
  }

  private alimentosCompatiblesActivos() {
    return filtrarAlimentosPorDieta(
      this.foodsCatalog.alimentos(),
      this.store.preferenciaDieteticaActiva(),
    );
  }

  private comidasCompatiblesActivas() {
    const pref = this.store.preferenciaDieteticaActiva();
    return this.mealsCatalog.comidas().filter((m) => esComidaCompatibleConDieta(m.items, pref));
  }

  private execFinalizarVoz(args: Record<string, unknown>): Record<string, unknown> {
    const motivo = typeof args['motivo'] === 'string' ? args['motivo'] : 'Cierre por voz';
    this.recordAction('Finalizando sesión de voz');
    this.clearStopTimer();
    this.stopTimerId = setTimeout(() => {
      this.stopSession();
    }, 1100);
    return { ok: true, cerrando: true, motivo };
  }

  private closeBlockingPanelsForNavigation(): void {
    if (this.ui.legalModalAbierto()) {
      this.ui.closeLegal();
    }
    const openPanel = this.ui.activePanel();
    if (openPanel) {
      this.ui.closePanel(openPanel);
    }
    this.drawer.closeAll();
  }

  private closeAllUiOverlaysAndDrawers(): void {
    this.closeBlockingPanelsForNavigation();
    if (this.ui.activePage() !== null) {
      this.ui.closePage();
    }
  }

  private scheduleLiveContextSync(): void {
    const session = this.activeSession;
    if (!session || session.isClosed) return;
    this.clearContextSyncTimer();
    this.contextSyncTimerId = setTimeout(() => {
      this.contextSyncTimerId = null;
      const currentSession = this.activeSession;
      if (!currentSession || currentSession.isClosed || !this.isActive()) return;
      const summary = construirResumenContextoVivo(this.buildContextSnapshot());
      if (summary === this.lastSyncedContextSummary) return;
      this.lastSyncedContextSummary = summary;
      void currentSession.send(summary, false).catch(() => undefined);
    }, 80);
  }

  async openFirebaseLiveSession(systemInstruction: string): Promise<FirebaseLiveSession> {
    const { connectFirebaseLiveSession } = await import('./voice-firebase.client');
    const { session } = await connectFirebaseLiveSession({ systemInstruction });
    return session;
  }

  private async requestMicrophoneStream(): Promise<MediaStream> {
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
    } catch (err) {
      const domName = err && typeof err === 'object' && 'name' in err ? String((err as { name?: unknown }).name ?? '') : '';
      if (domName === 'OverconstrainedError' || domName === 'ConstraintNotSatisfiedError') {
        return navigator.mediaDevices.getUserMedia({ audio: true });
      }
      throw err;
    }
  }

  private createAudioContextSafe(AudioCtx: typeof AudioContext, preferredSampleRate?: number): AudioContext {
    if (preferredSampleRate) {
      try {
        return new AudioCtx({ sampleRate: preferredSampleRate });
      } catch {
        // Fallback to browser hardware sample rate when custom sampleRate is unsupported
      }
    }
    return new AudioCtx();
  }

  private async attachAudioCapture(
    inputCtx: AudioContext,
    stream: MediaStream,
    session: FirebaseLiveSession,
    epoch: number,
    AudioCtx: typeof AudioContext,
  ): Promise<void> {
    let activeInputCtx = inputCtx;
    let source: MediaStreamAudioSourceNode;
    try {
      source = activeInputCtx.createMediaStreamSource(stream);
    } catch {
      // Firefox throws NotSupportedError when AudioContext sampleRate != MediaStream native rate (48/44.1 kHz).
      // Recreate at native hardware sampleRate and let processInputChunk downsample to 16 kHz.
      void activeInputCtx.close().catch(() => undefined);
      activeInputCtx = new AudioCtx();
      this.inputCtx = activeInputCtx;
      await activeInputCtx.resume();
      if (this.sessionEpoch !== epoch || this.activeSession !== session) {
        return;
      }
      source = activeInputCtx.createMediaStreamSource(stream);
    }

    const silentGain = activeInputCtx.createGain();
    silentGain.gain.value = 0;

    if (typeof AudioWorkletNode === 'function' && activeInputCtx.audioWorklet) {
      const blob = new Blob([crearInlineAudioWorkletCode()], { type: 'application/javascript' });
      const blobUrl = URL.createObjectURL(blob);
      try {
        await activeInputCtx.audioWorklet.addModule(blobUrl);
        if (this.sessionEpoch !== epoch || this.activeSession !== session) {
          return;
        }
        const worklet = new AudioWorkletNode(activeInputCtx, 'voice-capture-processor', {
          numberOfInputs: 1,
          numberOfOutputs: 1,
          channelCount: 1,
        });
        worklet.port.onmessage = (event: MessageEvent) => {
          if (event.data instanceof Float32Array) {
            this.processInputChunk(event.data, activeInputCtx.sampleRate, session, epoch);
          }
        };
        source.connect(worklet);
        worklet.connect(silentGain);
        silentGain.connect(activeInputCtx.destination);
        this.sourceNode = source;
        this.workletNode = worklet;
        this.silentGainNode = silentGain;
        return;
      } catch {
        // Fallback to ScriptProcessorNode below when AudioWorklet fails (e.g. restricted CSP/browser)
      } finally {
        URL.revokeObjectURL(blobUrl);
      }
    }

    const processor = activeInputCtx.createScriptProcessor(2048, 1, 1);
    processor.onaudioprocess = (event: AudioProcessingEvent) => {
      const rawSamples = event.inputBuffer.getChannelData(0);
      this.processInputChunk(rawSamples, activeInputCtx.sampleRate, session, epoch);
    };

    source.connect(processor);
    processor.connect(silentGain);
    silentGain.connect(activeInputCtx.destination);

    this.sourceNode = source;
    this.processorNode = processor;
    this.silentGainNode = silentGain;
  }

  private processInputChunk(
    rawSamples: Float32Array,
    inputSampleRate: number,
    session: FirebaseLiveSession,
    epoch: number,
  ): void {
    if (this.activeSession !== session || this.sessionEpoch !== epoch || session.isClosed) {
      return;
    }
    if (this.muted()) {
      this.micLevel.set(0);
      return;
    }

    this.micLevel.set(computeRmsLevel(rawSamples));
    const normalized =
      inputSampleRate === INPUT_SAMPLE_RATE
        ? rawSamples
        : downsampleFloat32(rawSamples, inputSampleRate, INPUT_SAMPLE_RATE);

    const data = float32ToPcm16Base64(normalized);
    void session.sendAudioRealtime({ mimeType: 'audio/pcm', data }).catch(() => undefined);
  }

  private async listenToLiveSession(session: FirebaseLiveSession, epoch: number): Promise<void> {
    const cancelledIds = new Set<string>();

    try {
      for await (const msg of session.receive()) {
        if (this.activeSession !== session || this.sessionEpoch !== epoch) {
          break;
        }

        if (msg.type === 'serverContent') {
          if (msg.interrupted) {
            this.clearPlaybackQueue();
            if (this.isActive()) {
              this.status.set('listening');
            }
          }

          const parts = msg.modelTurn?.parts;
          if (parts) {
            for (const part of parts) {
              if (
                part.type === 'inlineData' &&
                part.inlineData.data &&
                part.inlineData.mimeType?.toLowerCase().startsWith('audio/pcm')
              ) {
                this.status.set('speaking');
                this.scheduleOutputAudio(part.inlineData.data);
              }
            }
          }

          if (msg.inputTranscription?.text) {
            this.appendTranscript('usuario', msg.inputTranscription.text);
          }
          if (msg.outputTranscription?.text) {
            this.appendTranscript('gemini', msg.outputTranscription.text);
          }
          if (msg.turnComplete && this.isActive() && this.activeAudioSources.size === 0) {
            this.status.set('listening');
          }
        } else if (msg.type === 'toolCallCancellation') {
          for (const fnId of msg.functionIds) {
            cancelledIds.add(fnId);
          }
        } else if (msg.type === 'toolCall') {
          const responses: { id?: string; name: string; response: Record<string, unknown> }[] = [];
          for (const call of msg.functionCalls) {
            if (call.id && cancelledIds.has(call.id)) continue;
            const args =
              call.args && typeof call.args === 'object'
                ? (call.args as Record<string, unknown>)
                : {};
            const result = await this.executeToolCall(call.name, args);
            if (call.id && cancelledIds.has(call.id)) continue;
            if (this.activeSession !== session || this.sessionEpoch !== epoch) break;
            responses.push({
              ...(call.id !== undefined ? { id: call.id } : {}),
              name: call.name,
              response: result,
            });
          }

          if (responses.length > 0 && this.activeSession === session && !session.isClosed) {
            await session.sendFunctionResponses(responses);
          }
        } else if (msg.type === 'goingAwayNotice') {
          this.lastActionSummary.set('Sesión de voz próxima a renovarse...');
        }
      }
    } catch (err) {
      if (this.activeSession === session && this.sessionEpoch === epoch) {
        this.handleSessionFailure(normalizeFirebaseLiveErrorMessage(err));
      }
      return;
    }

    if (
      this.activeSession === session &&
      this.sessionEpoch === epoch &&
      this.status() !== 'error'
    ) {
      this.stopSession();
    }
  }

  private scheduleOutputAudio(base64Pcm: string): void {
    const ctx = this.outputCtx;
    if (!ctx) return;

    const floatSamples = pcm16Base64ToFloat32(base64Pcm);
    if (floatSamples.length === 0) return;

    const buffer = ctx.createBuffer(1, floatSamples.length, OUTPUT_SAMPLE_RATE);
    buffer.getChannelData(0).set(floatSamples);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const startAt = Math.max(ctx.currentTime + 0.015, this.nextStartTime);
    source.start(startAt);
    this.nextStartTime = startAt + buffer.duration;
    this.activeAudioSources.add(source);

    source.onended = () => {
      this.activeAudioSources.delete(source);
      if (this.activeAudioSources.size === 0 && this.status() === 'speaking') {
        this.status.set('listening');
      }
    };
  }

  private clearPlaybackQueue(): void {
    for (const source of this.activeAudioSources) {
      try {
        source.stop();
        source.disconnect();
      } catch {
        // Ignore already-stopped source
      }
    }
    this.activeAudioSources.clear();
    if (this.outputCtx) {
      this.nextStartTime = this.outputCtx.currentTime;
    }
  }

  private stopMediaStream(stream: MediaStream): void {
    for (const track of stream.getTracks()) {
      track.stop();
    }
  }

  private teardownAudio(): void {
    try {
      if (this.workletNode) {
        this.workletNode.port.onmessage = null;
        this.workletNode.disconnect();
      }
      this.processorNode?.disconnect();
      this.sourceNode?.disconnect();
      this.silentGainNode?.disconnect();
    } catch {
      // Ignore disconnect failures
    }
    this.workletNode = null;
    this.processorNode = null;
    this.sourceNode = null;
    this.silentGainNode = null;

    if (this.mediaStream) {
      this.stopMediaStream(this.mediaStream);
      this.mediaStream = null;
    }

    if (this.inputCtx) {
      void this.inputCtx.close().catch(() => undefined);
      this.inputCtx = null;
    }
    if (this.outputCtx) {
      void this.outputCtx.close().catch(() => undefined);
      this.outputCtx = null;
    }
    this.nextStartTime = 0;
  }

  private handleSessionFailure(message: string): void {
    this.stopSession();
    this.errorMessage.set(message);
    this.status.set('error');
    this.lastActionSummary.set(message);
    this.ui.mostrarToast(message, 4200, 'error');
  }

  private appendTranscript(role: 'usuario' | 'gemini', chunk: string): void {
    const clean = chunk.trim();
    if (!clean) return;
    this.transcriptItems.update((items) => {
      const last = items[items.length - 1];
      if (last && last.role === role) {
        const separator = /^[,.;:!?]/.test(clean) ? '' : ' ';
        const next = [...items];
        next[next.length - 1] = { ...last, text: `${last.text}${separator}${clean}` };
        return next.slice(-MAX_TRANSCRIPT_ITEMS);
      }
      const next = [...items, { id: this.nextEntryId++, role, text: clean }];
      return next.slice(-MAX_TRANSCRIPT_ITEMS);
    });
  }

  private recordAction(summary: string): void {
    this.lastActionSummary.set(summary);
    this.transcriptItems.update((items) => {
      const next = [...items, { id: this.nextEntryId++, role: 'accion' as const, text: summary }];
      return next.slice(-MAX_TRANSCRIPT_ITEMS);
    });
  }

  private clearStopTimer(): void {
    if (this.stopTimerId !== null) {
      clearTimeout(this.stopTimerId);
      this.stopTimerId = null;
    }
  }

  private clearContextSyncTimer(): void {
    if (this.contextSyncTimerId !== null) {
      clearTimeout(this.contextSyncTimerId);
      this.contextSyncTimerId = null;
    }
  }

  private getAudioContextConstructor(): typeof AudioContext | undefined {
    const w = window as Window & { webkitAudioContext?: typeof AudioContext };
    return window.AudioContext ?? w.webkitAudioContext;
  }
}
