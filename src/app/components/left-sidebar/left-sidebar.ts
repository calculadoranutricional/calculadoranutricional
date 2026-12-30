import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import Sortable from 'sortablejs';
import { EditableInput } from '../../directives/editable-input';
import { DrawerController } from '../../services/drawer-controller';
import { EmojiCatalog } from '../../services/emoji-catalog';
import { NutritionStore } from '../../services/nutrition-store';
import { PwaInstall } from '../../services/pwa-install';
import {
  SidebarProfileActionResult,
  SidebarProfileDraftPatch,
  SidebarProfileRequest,
  SidebarProfileSnapshot,
  UiOverlay,
} from '../../services/ui-overlay';
import { VoiceChoreographer } from '../../services/voice-choreographer';
import {
  calcularEdadDesdeTexto,
  dividirNombrePerfil,
  NombrePerfilPartes,
} from '../../utils/nutrition.utils';
import {
  computeAnimatedScrollDelta,
  computeProfileDragStep,
  easeInOutQuad,
  PROFILE_DRAG_ANIMATION_MS,
  PROFILE_SCROLL_INTERVAL_MS,
  ProfileDragStepResult,
} from '../../utils/profile-drag.utils';
import {
  PREFERENCIA_DIETETICA_OPCIONES,
  PreferenciaDietetica,
  sanitizarPreferenciaDietetica,
} from '../../utils/dietary-preference.utils';
import { BirthDatePicker } from '../birth-date-picker/birth-date-picker';
import { EmojiPicker } from '../emoji-picker/emoji-picker';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-left-sidebar',
  imports: [EditableInput, EmojiPicker, BirthDatePicker],
  template: `
    <div class="sidebar-content">
      <div class="menu-section">
        <div class="menu-section-header-row">
          <button
            type="button"
            id="btn-toggle-vista-perfiles"
            class="menu-section-title menu-section-title-action"
            [disabled]="!store.esPerfilHumanoActivo()"
            [attr.aria-pressed]="soloPerfilActual()"
            [attr.aria-label]="
              store.esPerfilHumanoActivo()
                ? soloPerfilActual()
                  ? 'Perfiles: mostrar todos los perfiles y botón crear'
                  : 'Perfiles: ocultar otros perfiles y botón crear'
                : 'Perfiles'
            "
            (click)="toggleVistaSoloPerfil()"
          >
            Perfiles
          </button>
        </div>

        <div
          #listaUsuarios
          id="sidebar-lista-usuarios"
          class="sidebar-lista-usuarios sin-scrollbar"
          [class.con-perfiles]="store.perfilesHumanos().length > 0"
          [class.solo-perfil]="soloPerfilActual() && store.esPerfilHumanoActivo()"
        >
          @for (perfil of store.perfilesHumanos(); track perfil.nombre) {
            @if (!soloPerfilActual() || perfil.nombre === store.usuarioActivo()) {
              <div
                class="sidebar-perfil-item"
                [class.active]="perfil.nombre === store.usuarioActivo()"
                [attr.data-nombre]="perfil.nombre"
              >
                <div class="perfil-avatar">
                  <button
                    type="button"
                    class="emoji sidebar-perfil-emoji-btn"
                    [attr.aria-label]="'Abrir página principal de ' + perfil.nombreVisual"
                    [attr.aria-pressed]="perfil.nombre === store.usuarioActivo()"
                    (click)="seleccionarPerfil(perfil.nombre)"
                  >
                    {{ perfil.emoji || '🙂' }}
                  </button>
                  <button
                    type="button"
                    class="perfil-nombre sidebar-perfil-nombre-btn"
                    [attr.aria-label]="'Editar perfil ' + perfil.nombreVisual"
                    [attr.aria-expanded]="creadorAbierto() && editandoKey() === perfil.nombre"
                    aria-controls="sidebar-profile-creator"
                    (click)="editarPerfil(perfil.nombre)"
                  >
                    @let partes = dividirNombre(perfil.nombreVisual);
                    <span class="perfil-nombre-linea">{{ partes.nombrePrincipal }}</span>
                    @if (partes.apellido) {
                      {{ ' ' }}<span class="perfil-nombre-linea">{{ partes.apellido }}</span>
                    }
                  </button>
                </div>
              </div>
            }
          }

          @if (!soloPerfilActual()) {
            <div
              id="btn-crear-perfil-sidebar"
              class="sidebar-perfil-item add"
              tabindex="0"
              role="button"
              [attr.aria-expanded]="creadorAbierto() && !editandoKey()"
              aria-controls="sidebar-profile-creator"
              (click)="toggleCreador()"
              (keydown.enter)="toggleCreador()"
              (keydown.space)="$event.preventDefault(); toggleCreador()"
            >
              <div class="perfil-avatar add">
                <span class="emoji" aria-hidden="true">+</span>
                <span class="perfil-nombre">Crear perfil</span>
              </div>
            </div>
          }
        </div>

        @if (creadorAbierto()) {
          <div id="sidebar-profile-creator" class="sidebar-profile-creator">
            <section class="seccion-card meal-accent-multi sidebar-profile-card" aria-label="Configurar perfil">
              <button
                type="button"
                class="seccion-card-header seccion-card-header-toggle"
                [class.is-collapsed]="datosColapsados()"
                [attr.aria-expanded]="!datosColapsados()"
                aria-controls="sidebar-profile-card-body"
                (click)="toggleDatosColapsados()"
              >
                <span class="seccion-card-title seccion-card-title-with-icon">
                  <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                    {{ editandoKey() ? 'edit' : 'badge' }}
                  </span>
                  <span>{{ editandoKey() ? 'Editar perfil' : 'Nuevo perfil' }}</span>
                </span>
                <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                  {{ datosColapsados() ? 'expand_more' : 'expand_less' }}
                </span>
              </button>

              <div
                id="sidebar-profile-card-body"
                [attr.hidden]="datosColapsados() ? 'until-found' : null"
                (beforematch)="expandirDatos()"
              >
                <div id="sidebar-avatar-preview" class="perfil-avatar sidebar-avatar-preview" aria-live="polite">
                  <span class="emoji">{{ avatarSeleccionado() }}</span>
                </div>

                <div class="sidebar-profile-form">
                  <div class="custom-food-field">
                    <label class="custom-food-label" for="sidebar-input-nombre-usuario">Nombre</label>
                    <input
                      #nombreEl
                      id="sidebar-input-nombre-usuario"
                      type="text"
                      class="custom-food-input sidebar-profile-input input-nombre-centrado"
                      appEditableInput
                      [maxDigitos]="23"
                      maxlength="23"
                      placeholder="Nombre del perfil"
                      autocomplete="off"
                    />
                  </div>

                  <app-birth-date-picker
                    [fecha]="fechaNacimiento()"
                    (fechaChange)="onFechaNacimientoChange($event)"
                  />

                  <div class="sidebar-profile-metrics">
                    <div class="sidebar-profile-metric-row">
                      <label class="custom-food-label" for="sidebar-input-edad">Edad</label>
                      <input
                        #edadEl
                        id="sidebar-input-edad"
                        type="text"
                        class="custom-food-input sidebar-profile-metric-input"
                        appEditableInput
                        [soloEnteros]="true"
                        [maxDigitos]="3"
                        maxlength="3"
                        inputmode="decimal"
                        placeholder="28"
                        autocomplete="off"
                      />
                    </div>

                    <div class="sidebar-profile-metric-row">
                      <label class="custom-food-label" for="sidebar-input-altura">Altura (cm)</label>
                      <input
                        #alturaEl
                        id="sidebar-input-altura"
                        type="text"
                        class="custom-food-input sidebar-profile-metric-input"
                        appEditableInput
                        [soloEnteros]="true"
                        [maxDigitos]="3"
                        maxlength="3"
                        inputmode="decimal"
                        placeholder="178"
                        autocomplete="off"
                      />
                    </div>

                    <div class="sidebar-profile-metric-row">
                      <label class="custom-food-label" for="sidebar-input-peso">Peso (kg)</label>
                      <input
                        #pesoEl
                        id="sidebar-input-peso"
                        type="text"
                        class="custom-food-input sidebar-profile-metric-input"
                        appEditableInput
                        [soloEnteros]="true"
                        [maxDigitos]="3"
                        maxlength="3"
                        inputmode="decimal"
                        placeholder="65"
                        autocomplete="off"
                      />
                    </div>
                  </div>

                  <fieldset
                    id="sidebar-preferencia-dietetica"
                    class="sidebar-profile-diet-group"
                  >
                    <legend class="custom-food-label sidebar-profile-diet-legend">
                      Alimentación
                    </legend>
                    <div
                      class="sidebar-profile-diet-options"
                      role="radiogroup"
                      aria-label="Preferencia alimentaria"
                    >
                      @for (opcion of preferenciasDieteticas; track opcion.id) {
                        <button
                          type="button"
                          [id]="'sidebar-diet-' + opcion.id"
                          role="radio"
                          class="sidebar-profile-diet-btn"
                          [class.is-active]="preferenciaDietetica() === opcion.id"
                          [attr.aria-checked]="preferenciaDietetica() === opcion.id"
                          (click)="seleccionarPreferenciaDietetica(opcion.id)"
                        >
                          {{ opcion.label }}
                        </button>
                      }
                    </div>
                  </fieldset>

                  <div class="sidebar-profile-actions">
                    @if (editandoKey()) {
                      <button
                        type="button"
                        id="sidebar-btn-eliminar-perfil"
                        class="sidebar-profile-btn sidebar-profile-btn-danger"
                        aria-label="Eliminar perfil"
                        title="Eliminar perfil"
                        (click)="eliminarPerfilEditado()"
                      >
                        <span class="material-symbols-outlined" aria-hidden="true">delete</span>
                      </button>
                    }
                    <button
                      type="button"
                      id="sidebar-btn-cancelar-perfil"
                      class="sidebar-profile-btn sidebar-profile-btn-cancel"
                      (click)="cancelarCreador()"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      id="sidebar-btn-guardar-perfil"
                      class="sidebar-profile-btn sidebar-profile-btn-save"
                      (click)="guardarPerfil()"
                    >
                      <span class="material-symbols-outlined" aria-hidden="true">save</span>
                      <span>Guardar</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <app-emoji-picker
              listId="sidebar-lista-emojis"
              [compact]="true"
              [sinTarjeta]="true"
              [mostrarEncabezado]="false"
              [activo]="creadorAbierto()"
              (emojiSeleccionado)="onEmojiSeleccionado($event)"
            />
          </div>
        }
      </div>

      <div class="menu-section">
        <div class="menu-section-title">Comidas</div>
        <button type="button" class="menu-item" (click)="irAComida('Desayuno')">
          <span class="material-symbols-outlined" aria-hidden="true">bakery_dining</span>
          <span>Desayuno</span>
        </button>
        <button type="button" class="menu-item" (click)="irAComida('Almuerzo')">
          <span class="material-symbols-outlined" aria-hidden="true">restaurant</span>
          <span>Almuerzo</span>
        </button>
        <button type="button" class="menu-item" (click)="irAComida('Merienda')">
          <span class="material-symbols-outlined" aria-hidden="true">coffee</span>
          <span>Merienda</span>
        </button>
        <button type="button" class="menu-item" (click)="irAComida('Cena')">
          <span class="material-symbols-outlined" aria-hidden="true">dark_mode</span>
          <span>Cena</span>
        </button>
      </div>

      @if (store.mostrarResumenTotal()) {
        <div class="menu-section">
          <div class="menu-section-title">Análisis</div>
          <button type="button" class="menu-item" (click)="irATotal()">
            <span class="material-symbols-outlined" aria-hidden="true">fact_check</span>
            <span>Resumen total</span>
          </button>
        </div>
      }

      <div class="menu-section">
        <div class="menu-section-title">Configuración</div>
        <button type="button" class="menu-item" (click)="abrirObjetivos()">
          <span class="material-symbols-outlined" aria-hidden="true">flag</span>
          <span>Objetivos</span>
        </button>
        <button type="button" class="menu-item" (click)="abrirAjustes()">
          <span class="material-symbols-outlined" aria-hidden="true">settings</span>
          <span>Ajustes</span>
        </button>
        @if (pwa.puedeMostrarAccesoDirecto()) {
          <button
            type="button"
            id="btn-instalar-pwa"
            class="menu-item"
            (click)="instalarApp()"
          >
            <span class="material-symbols-outlined" aria-hidden="true">install_mobile</span>
            <span>Instalar app</span>
          </button>
        }
      </div>

      <div class="menu-section">
        <div class="menu-section-title">Documentación</div>
        <button type="button" id="btn-abrir-openwiki" class="menu-item" (click)="abrirOpenWiki()">
          <span class="material-symbols-outlined" aria-hidden="true">hub</span>
          <span>Wiki de código</span>
        </button>
        <button type="button" id="btn-abrir-nutriwiki" class="menu-item" (click)="abrirNutriWiki()">
          <span class="material-symbols-outlined" aria-hidden="true">menu_book</span>
          <span>Wiki de Nutrición</span>
        </button>
        <button type="button" id="btn-abrir-foodwiki" class="menu-item" (click)="abrirFoodWiki()">
          <span class="material-symbols-outlined" aria-hidden="true">nutrition</span>
          <span>Wiki de Alimentos</span>
        </button>
      </div>
    </div>
  `,
})
export class LeftSidebar {
  private readonly ui = inject(UiOverlay);
  private readonly drawer = inject(DrawerController);
  private readonly catalog = inject(EmojiCatalog);
  private readonly choreographer = inject(VoiceChoreographer);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  readonly store = inject(NutritionStore);
  readonly pwa = inject(PwaInstall);

  private readonly listaUsuariosRef = viewChild<ElementRef<HTMLDivElement>>('listaUsuarios');
  private readonly nombreRef = viewChild<ElementRef<HTMLInputElement>>('nombreEl');
  private readonly edadRef = viewChild<ElementRef<HTMLInputElement>>('edadEl');
  private readonly alturaRef = viewChild<ElementRef<HTMLInputElement>>('alturaEl');
  private readonly pesoRef = viewChild<ElementRef<HTMLInputElement>>('pesoEl');

  readonly creadorAbierto = signal(false);
  readonly datosColapsados = signal(false);
  readonly editandoKey = signal<string | null>(null);
  readonly avatarSeleccionado = signal<string>('🙂');
  readonly fechaNacimiento = signal<string>('');
  readonly preferenciaDietetica = signal<PreferenciaDietetica>('ninguno');
  readonly preferenciasDieteticas = PREFERENCIA_DIETETICA_OPCIONES;
  readonly soloPerfilActual = signal(false);

  private focusTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingFormValues: {
    nombre?: string;
    edad?: string;
    altura?: string;
    peso?: string;
  } | null = null;
  private sortableInstance: Sortable | null = null;
  private trashBin: HTMLDivElement | null = null;
  private dragCard: HTMLElement | null = null;
  private dragNombre: string | null = null;
  private isDragging = false;
  private isOverTrash = false;
  private lastScrollTriggerTime = -PROFILE_SCROLL_INTERVAL_MS;
  private lastBridgeSwapTime = -PROFILE_DRAG_ANIMATION_MS;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private scrollCheckFrame: number | null = null;
  private scrollAnimFrame: number | null = null;

  private readonly onPointerMoveBound = (e: PointerEvent | MouseEvent | TouchEvent) =>
    this.onPointerMove(e);

  constructor() {
    effect(() => {
      const abierto = this.drawer.leftOpen();
      if (!isPlatformBrowser(this.platformId)) return;
      if (!abierto) {
        this.resetScrollPerfiles();
      } else {
        requestAnimationFrame(() => this.resetScrollPerfiles());
      }
    });

    effect(() => {
      const esHumano = this.store.esPerfilHumanoActivo();
      const solo = this.soloPerfilActual();
      if (!esHumano && solo) {
        this.soloPerfilActual.set(false);
      }
      if (this.sortableInstance) {
        this.sortableInstance.option('disabled', solo && esHumano);
      }
    });

    this.ui.registerSidebarProfileHandler((req) => this.handleSidebarProfileAction(req));

    effect(() => {
      const req = this.ui.sidebarProfileRequest();
      if (!req) return;
      untracked(() => this.handleSidebarProfileAction(req));
    });

    effect(() => {
      const nombreEl = this.nombreRef()?.nativeElement;
      const edadEl = this.edadRef()?.nativeElement;
      const alturaEl = this.alturaRef()?.nativeElement;
      const pesoEl = this.pesoRef()?.nativeElement;
      const pending = this.pendingFormValues;
      if (!pending || (!nombreEl && !edadEl && !alturaEl && !pesoEl)) return;

      if (nombreEl && pending.nombre !== undefined) {
        nombreEl.value = pending.nombre;
        delete pending.nombre;
      }
      if (edadEl && pending.edad !== undefined) {
        edadEl.value = pending.edad;
        delete pending.edad;
      }
      if (alturaEl && pending.altura !== undefined) {
        alturaEl.value = pending.altura;
        delete pending.altura;
      }
      if (pesoEl && pending.peso !== undefined) {
        pesoEl.value = pending.peso;
        delete pending.peso;
      }
      if (
        pending.nombre === undefined &&
        pending.edad === undefined &&
        pending.altura === undefined &&
        pending.peso === undefined
      ) {
        this.pendingFormValues = null;
      }
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.crearTrashBin();
      this.inicializarSortable();
    });

    this.destroyRef.onDestroy(() => {
      this.ui.registerSidebarProfileHandler(null);
      if (this.focusTimer !== null) clearTimeout(this.focusTimer);
      this.limpiarDragListeners();
      if (this.sortableInstance) {
        this.sortableInstance.destroy();
        this.sortableInstance = null;
      }
      if (this.trashBin) {
        this.trashBin.remove();
        this.trashBin = null;
      }
    });
  }

  private resetScrollPerfiles(): void {
    const lista = this.listaUsuariosRef()?.nativeElement;
    if (lista && lista.scrollLeft !== 0) {
      lista.scrollLeft = 0;
    }
  }

  dividirNombre(nombre: string): NombrePerfilPartes {
    return dividirNombrePerfil(nombre);
  }

  toggleVistaSoloPerfil(): void {
    if (!this.store.esPerfilHumanoActivo()) return;
    const next = !this.soloPerfilActual();
    this.soloPerfilActual.set(next);
    if (next && this.creadorAbierto() && !this.editandoKey()) {
      this.cancelarCreador();
    }
    this.resetScrollPerfiles();
    if (isPlatformBrowser(this.platformId)) {
      requestAnimationFrame(() => this.resetScrollPerfiles());
    }
  }

  toggleCreador(): void {
    if (this.creadorAbierto() && !this.editandoKey()) {
      this.cancelarCreador();
      return;
    }
    this.abrirCreadorNuevo();
  }

  private abrirCreadorNuevo(): void {
    if (this.focusTimer !== null) {
      clearTimeout(this.focusTimer);
      this.focusTimer = null;
    }
    this.editandoKey.set(null);
    this.avatarSeleccionado.set('🙂');
    this.fechaNacimiento.set('');
    this.preferenciaDietetica.set('ninguno');
    this.datosColapsados.set(false);
    this.creadorAbierto.set(true);

    const nombreEl = this.nombreRef()?.nativeElement;
    const edadEl = this.edadRef()?.nativeElement;
    const alturaEl = this.alturaRef()?.nativeElement;
    const pesoEl = this.pesoRef()?.nativeElement;
    if (nombreEl) nombreEl.value = '';
    if (edadEl) edadEl.value = '';
    if (alturaEl) alturaEl.value = '';
    if (pesoEl) pesoEl.value = '';

    this.pendingFormValues = { nombre: '', edad: '', altura: '', peso: '' };
  }

  editarPerfil(clave: string): void {
    if (this.creadorAbierto() && this.editandoKey() === clave) {
      this.cancelarCreador();
      return;
    }
    this.abrirEditorPerfil(clave);
  }

  private abrirEditorPerfil(clave: string): void {
    const u = this.store.usuariosMap()[clave];
    if (!u || u.fantasma) return;

    if (this.focusTimer !== null) {
      clearTimeout(this.focusTimer);
      this.focusTimer = null;
    }

    if (this.store.usuarioActivo() !== clave) {
      this.store.seleccionarUsuario(clave);
    }

    const emojiCandidato = u.emoji ? this.catalog.normalizarEmojiGuardado(u.emoji) : '🙂';
    const emojiInicial = this.catalog.isEmojiSupported(emojiCandidato) ? emojiCandidato : '🙂';

    this.editandoKey.set(clave);
    this.avatarSeleccionado.set(emojiInicial);
    this.fechaNacimiento.set(u.fechaNacimiento || '');
    this.preferenciaDietetica.set(sanitizarPreferenciaDietetica(u.preferenciaDietetica));
    this.datosColapsados.set(false);
    this.creadorAbierto.set(true);

    const values = {
      nombre: u.nombreVisual || '',
      edad: u.edad != null ? String(u.edad) : '',
      altura: u.altura != null ? String(u.altura) : '',
      peso: u.peso != null ? String(u.peso) : '',
    };

    const nombreEl = this.nombreRef()?.nativeElement;
    const edadEl = this.edadRef()?.nativeElement;
    const alturaEl = this.alturaRef()?.nativeElement;
    const pesoEl = this.pesoRef()?.nativeElement;

    if (nombreEl) nombreEl.value = values.nombre;
    if (edadEl) edadEl.value = values.edad;
    if (alturaEl) alturaEl.value = values.altura;
    if (pesoEl) pesoEl.value = values.peso;

    this.pendingFormValues = values;
  }

  private handleSidebarProfileAction(req: SidebarProfileRequest): SidebarProfileActionResult {
    const { mode, patch } = req;

    if (mode === 'close') {
      this.cancelarCreador();
      return { ok: true, snapshot: this.getVoiceProfileSnapshot() };
    }

    if (mode === 'request_delete') {
      return this.solicitarEliminarDesdeVoz();
    }

    if (this.soloPerfilActual()) {
      this.soloPerfilActual.set(false);
    }

    const isSaveRequest = mode === 'request_save' || mode === 'save';

    if (isSaveRequest && !this.creadorAbierto()) {
      if (patch && (patch.nombre !== undefined || this.store.esPerfilHumanoActivo())) {
        if (patch.nombre !== undefined) {
          this.abrirCreadorNuevo();
        } else {
          this.abrirEditorPerfil(this.store.usuarioActivo());
        }
      } else {
        return {
          ok: false,
          error: 'El formulario de perfil no está abierto todavía. Abrí primero crear o editar perfil.',
          snapshot: this.getVoiceProfileSnapshot(),
        };
      }
    }

    if (mode === 'edit') {
      if (this.store.esPerfilHumanoActivo()) {
        const activo = this.store.usuarioActivo();
        if (!this.creadorAbierto() || this.editandoKey() !== activo) {
          this.abrirEditorPerfil(activo);
        } else {
          this.datosColapsados.set(false);
        }
      } else if (!this.creadorAbierto() || this.editandoKey()) {
        this.abrirCreadorNuevo();
      } else {
        this.datosColapsados.set(false);
      }
    } else if (mode === 'create') {
      if (!this.creadorAbierto() || this.editandoKey()) {
        this.abrirCreadorNuevo();
      } else {
        this.datosColapsados.set(false);
      }
    } else if (mode === 'patch') {
      if (!this.creadorAbierto()) {
        this.abrirCreadorNuevo();
      } else {
        this.datosColapsados.set(false);
      }
    } else if (isSaveRequest) {
      this.datosColapsados.set(false);
    }

    if (patch) {
      this.applyProfilePatch(patch);
    }

    if (isPlatformBrowser(this.platformId)) {
      requestAnimationFrame(() => {
        const el = this.doc.getElementById('sidebar-profile-creator');
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        if (mode === 'create' || mode === 'edit') {
          this.choreographer.highlightById('sidebar-profile-creator', 900);
        }
      });
    }

    if (isSaveRequest) {
      return this.solicitarGuardarDesdeVoz();
    }

    return { ok: true, snapshot: this.getVoiceProfileSnapshot() };
  }

  private applyProfilePatch(patch: SidebarProfileDraftPatch): void {
    const nextPending = this.pendingFormValues ? { ...this.pendingFormValues } : {};

    if (patch.nombre !== undefined) {
      const nombreLimpio = patch.nombre.trim().slice(0, 23);
      const nombreEl = this.nombreRef()?.nativeElement;
      if (nombreEl) {
        nombreEl.value = nombreLimpio;
      }
      nextPending.nombre = nombreLimpio;
      this.choreographer.highlightById('sidebar-input-nombre-usuario', 850);
    }

    if (patch.fechaNacimiento !== undefined) {
      const fechaLimpia = patch.fechaNacimiento.trim();
      this.fechaNacimiento.set(fechaLimpia);
      const edadCalc = calcularEdadDesdeTexto(fechaLimpia);
      const edadStr = edadCalc !== null ? String(edadCalc) : '';
      const edadEl = this.edadRef()?.nativeElement;
      if (edadEl) {
        edadEl.value = edadStr;
      }
      nextPending.edad = edadStr;
      this.choreographer.highlightById('sidebar-input-edad', 850);
    } else if (patch.edad !== undefined) {
      const edadStr =
        patch.edad !== null && Number.isFinite(patch.edad)
          ? String(Math.min(130, Math.max(0, Math.round(patch.edad))))
          : '';
      const edadEl = this.edadRef()?.nativeElement;
      if (edadEl) {
        edadEl.value = edadStr;
      }
      nextPending.edad = edadStr;
      this.choreographer.highlightById('sidebar-input-edad', 850);
    }

    if (patch.altura !== undefined) {
      const alturaStr =
        patch.altura !== null && Number.isFinite(patch.altura)
          ? String(Math.min(280, Math.max(30, Math.round(patch.altura))))
          : '';
      const alturaEl = this.alturaRef()?.nativeElement;
      if (alturaEl) {
        alturaEl.value = alturaStr;
      }
      nextPending.altura = alturaStr;
      this.choreographer.highlightById('sidebar-input-altura', 850);
    }

    if (patch.peso !== undefined) {
      const pesoStr =
        patch.peso !== null && Number.isFinite(patch.peso)
          ? String(Math.min(500, Math.max(1, Math.round(patch.peso))))
          : '';
      const pesoEl = this.pesoRef()?.nativeElement;
      if (pesoEl) {
        pesoEl.value = pesoStr;
      }
      nextPending.peso = pesoStr;
      this.choreographer.highlightById('sidebar-input-peso', 850);
    }

    if (patch.emoji !== undefined) {
      const normalizado = this.catalog.normalizarEmojiGuardado(patch.emoji);
      if (normalizado && this.catalog.isEmojiSupported(normalizado)) {
        this.avatarSeleccionado.set(normalizado);
        this.choreographer.highlightById('sidebar-avatar-preview', 850);
      }
    }

    if (patch.preferenciaDietetica !== undefined) {
      this.preferenciaDietetica.set(sanitizarPreferenciaDietetica(patch.preferenciaDietetica));
      this.choreographer.highlightById('sidebar-preferencia-dietetica', 850);
    }

    this.pendingFormValues = Object.keys(nextPending).length > 0 ? nextPending : null;
  }

  private leerNumeroCampo(rawValue: string | undefined): number | null {
    const clean = (rawValue ?? '').trim().replace(',', '.');
    if (!clean) return null;
    const n = Number.parseFloat(clean);
    return Number.isFinite(n) ? n : null;
  }

  private getVoiceProfileSnapshot(): SidebarProfileSnapshot {
    const editKey = this.editandoKey();
    const nombreRaw = this.nombreRef()?.nativeElement.value ?? this.pendingFormValues?.nombre ?? '';
    const edadRaw = this.edadRef()?.nativeElement.value ?? this.pendingFormValues?.edad ?? '';
    const alturaRaw = this.alturaRef()?.nativeElement.value ?? this.pendingFormValues?.altura ?? '';
    const pesoRaw = this.pesoRef()?.nativeElement.value ?? this.pendingFormValues?.peso ?? '';
    const fecha = this.fechaNacimiento().trim();
    const edadDesdeFecha = calcularEdadDesdeTexto(fecha);

    return {
      abierto: this.creadorAbierto(),
      modo: editKey ? 'editar' : 'nuevo',
      editandoKey: editKey,
      nombre: nombreRaw.trim(),
      fechaNacimiento: fecha,
      edad: fecha ? edadDesdeFecha : this.leerNumeroCampo(edadRaw),
      altura: this.leerNumeroCampo(alturaRaw),
      peso: this.leerNumeroCampo(pesoRaw),
      emoji: this.avatarSeleccionado(),
      preferenciaDietetica: this.preferenciaDietetica(),
    };
  }

  private solicitarGuardarDesdeVoz(): SidebarProfileActionResult {
    const snap = this.getVoiceProfileSnapshot();
    const nombreInput = snap.nombre;

    if (!nombreInput) {
      this.expandirDatos();
      this.ui.mostrarToast('Escribí un nombre para el perfil.', 3200, 'error');
      this.nombreRef()?.nativeElement.focus();
      return {
        ok: false,
        error: 'Falta el nombre del perfil. Pedile al usuario un nombre antes de guardar.',
        snapshot: snap,
      };
    }

    const editKey = this.editandoKey();
    const map = this.store.usuariosMap();
    const existe = editKey
      ? Object.values(map).some((u) => u.nombreVisual === nombreInput && u !== map[editKey])
      : Object.values(map).some((u) => u.nombreVisual === nombreInput);

    if (existe) {
      this.expandirDatos();
      this.ui.mostrarToast('Ese nombre ya existe.', 3200, 'error');
      this.nombreRef()?.nativeElement.focus();
      return {
        ok: false,
        error: `Ya existe un perfil llamado "${nombreInput}". Pedile otro nombre.`,
        snapshot: snap,
      };
    }

    this.choreographer.highlightById('sidebar-btn-guardar-perfil', 700);
    this.guardarPerfil();

    return {
      ok: true,
      esperandoConfirmacion: true,
      snapshot: snap,
    };
  }

  private solicitarEliminarDesdeVoz(): SidebarProfileActionResult {
    const snap = this.getVoiceProfileSnapshot();
    const key =
      this.editandoKey() ||
      (this.store.esPerfilHumanoActivo() ? this.store.usuarioActivo() : null);
    const map = this.store.usuariosMap();
    if (!key || !Object.hasOwn(map, key) || map[key]?.fantasma) {
      return {
        ok: false,
        error: 'No hay ningún perfil activo o seleccionado para eliminar.',
        snapshot: snap,
      };
    }

    this.creadorAbierto.set(false);
    this.editandoKey.set(null);
    this.store.eliminarUsuario(key);

    return {
      ok: true,
      esperandoConfirmacion: true,
      snapshot: this.getVoiceProfileSnapshot(),
    };
  }

  toggleDatosColapsados(): void {
    this.datosColapsados.update((v) => !v);
  }

  expandirDatos(): void {
    this.datosColapsados.set(false);
  }

  cancelarCreador(): void {
    if (this.focusTimer !== null) {
      clearTimeout(this.focusTimer);
      this.focusTimer = null;
    }
    this.pendingFormValues = null;
    this.creadorAbierto.set(false);
    this.editandoKey.set(null);
    this.fechaNacimiento.set('');
    this.preferenciaDietetica.set('ninguno');
    this.datosColapsados.set(false);
  }

  seleccionarPreferenciaDietetica(preferencia: PreferenciaDietetica): void {
    this.preferenciaDietetica.set(sanitizarPreferenciaDietetica(preferencia));
  }

  onFechaNacimientoChange(fecha: string): void {
    this.fechaNacimiento.set(fecha);
    const edadEl = this.edadRef()?.nativeElement;
    if (!edadEl) return;

    const edad = calcularEdadDesdeTexto(fecha.trim());
    edadEl.value = edad !== null ? String(edad) : '';
  }

  onEmojiSeleccionado(emoji: string): void {
    const normalizado = this.catalog.normalizarEmojiGuardado(emoji);
    if (this.catalog.isEmojiSupported(normalizado)) {
      this.avatarSeleccionado.set(normalizado);
    }
  }

  eliminarPerfilEditado(): void {
    const key = this.editandoKey();
    if (!key) return;
    this.creadorAbierto.set(false);
    this.editandoKey.set(null);
    this.store.eliminarUsuario(key);
  }

  guardarPerfil(): void {
    const nombreEl = this.nombreRef()?.nativeElement;
    const edadEl = this.edadRef()?.nativeElement;
    const pesoEl = this.pesoRef()?.nativeElement;
    const alturaEl = this.alturaRef()?.nativeElement;
    if (!nombreEl) return;

    const nombreInput = nombreEl.value.trim();

    if (!nombreInput) {
      this.expandirDatos();
      this.ui.mostrarToast('Escribí un nombre para el perfil.', 3200, 'error');
      nombreEl.focus();
      return;
    }

    const editKey = this.editandoKey();
    const map = this.store.usuariosMap();
    const existe = editKey
      ? Object.values(map).some((u) => u.nombreVisual === nombreInput && u !== map[editKey])
      : Object.values(map).some((u) => u.nombreVisual === nombreInput);

    if (existe) {
      this.expandirDatos();
      this.ui.mostrarToast('Ese nombre ya existe.', 3200, 'error');
      nombreEl.focus();
      return;
    }

    this.ui.mostrarConfirmacion(
      '¿Querés guardar este perfil?',
      () => {
        nombreEl.blur();

        const limpiarNumero = (el: HTMLInputElement | undefined): number | null => {
          if (!el) return null;
          const raw = el.value.trim().replace(',', '.');
          if (!raw) return null;
          const n = parseFloat(raw);
          return Number.isFinite(n) ? n : null;
        };

        const peso = limpiarNumero(pesoEl);
        const altura = limpiarNumero(alturaEl);
        const fechaNacimiento = this.fechaNacimiento().trim();
        const edadDesdeFecha = calcularEdadDesdeTexto(fechaNacimiento);
        const edad = fechaNacimiento ? edadDesdeFecha : limpiarNumero(edadEl);

        this.store.guardarPerfil({
          nombreInput,
          emoji: this.avatarSeleccionado(),
          fechaNacimiento,
          edad,
          peso,
          altura,
          preferenciaDietetica: this.preferenciaDietetica(),
          editandoKey: editKey,
        });
        this.creadorAbierto.set(false);
        this.editandoKey.set(null);
        this.fechaNacimiento.set('');
        this.preferenciaDietetica.set('ninguno');
        this.datosColapsados.set(false);
        this.drawer.closeAll();
      },
      () => {
        this.ui.mostrarToast('Operación cancelada.', 3200, 'info');
      },
      {
        titulo: 'Guardar perfil',
        tipo: 'guardar',
        textoAceptar: 'Aceptar',
      },
    );
  }

  seleccionarPerfil(nombre: string): void {
    this.cancelarCreador();
    this.store.seleccionarUsuario(nombre);
    if (this.ui.activePage() !== null) {
      this.ui.closePage();
    }
    const activePanel = this.ui.activePanel();
    if (activePanel !== null) {
      this.ui.closePanel(activePanel);
    }
    this.drawer.closeAll();
  }

  irAComida(comida: string): void {
    this.drawer.closeAll();
    this.ui.openMealPage(comida);
  }

  irATotal(): void {
    this.drawer.closeAll();
    this.ui.requestTotalView();
  }

  abrirObjetivos(): void {
    this.drawer.closeAll();
    this.ui.openPanel('panel');
  }

  abrirAjustes(): void {
    this.drawer.closeAll();
    this.ui.openPanel('settings');
  }

  instalarApp(): void {
    this.drawer.closeAll();
    void this.pwa.instalar();
  }

  abrirOpenWiki(): void {
    this.drawer.closeAll();
    this.ui.openCodeWiki();
  }

  abrirNutriWiki(): void {
    this.drawer.closeAll();
    this.ui.openNutriWiki(undefined, false);
  }

  abrirFoodWiki(): void {
    this.drawer.closeAll();
    this.ui.openFoodWiki(undefined, false);
  }

  private crearTrashBin(): void {
    if (this.trashBin) return;
    const tb = this.doc.createElement('div');
    tb.id = 'sidebar-trash-bin';
    tb.textContent = '🗑️';
    tb.setAttribute('aria-hidden', 'true');
    Object.assign(tb.style, {
      display: 'none',
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      fontSize: '2.8rem',
      zIndex: '1650',
      pointerEvents: 'none',
      filter: 'drop-shadow(0 0 1px rgba(0, 0, 0, 0.5))',
      transition: 'transform .12s ease, filter .12s ease',
    });
    this.doc.body.appendChild(tb);
    this.trashBin = tb;
  }

  private toggleTrashAnchor(opacity: string): void {
    const avatar = this.doc.getElementById('sidebar-avatar-preview');
    if (!avatar) return;
    avatar.style.transition = 'opacity 0s ease';
    avatar.style.opacity = opacity;
  }

  private posicionarTrashBin(): void {
    if (!this.trashBin) return;
    const avatar = this.doc.getElementById('sidebar-avatar-preview');
    const lista = this.listaUsuariosRef()?.nativeElement || null;

    if (avatar && avatar.offsetParent !== null) {
      const rect = avatar.getBoundingClientRect();
      Object.assign(this.trashBin.style, {
        position: 'fixed',
        top: `${rect.top + rect.height / 2}px`,
        left: `${rect.left + rect.width / 2}px`,
        transform: 'translate(-50%, -50%)',
        display: 'block',
      });
      this.toggleTrashAnchor('0');
    } else if (lista) {
      const rect = lista.getBoundingClientRect();
      Object.assign(this.trashBin.style, {
        position: 'fixed',
        top: `${rect.bottom + 36}px`,
        left: `${rect.left + rect.width / 2}px`,
        transform: 'translate(-50%, -50%)',
        display: 'block',
      });
    }
  }

  private inicializarSortable(): void {
    const container = this.listaUsuariosRef()?.nativeElement;
    if (!container || this.sortableInstance) return;

    this.sortableInstance = Sortable.create(container, {
      group: 'sidebar-usuarios',
      animation: PROFILE_DRAG_ANIMATION_MS,
      draggable: '.sidebar-perfil-item:not(.add)',
      handle: '.perfil-avatar .emoji',
      filter: '.add',
      forceFallback: true,
      fallbackOnBody: true,
      ghostClass: 'drag-ghost',
      fallbackClass: 'drag-fallback',
      delay: 100,
      touchStartThreshold: 8,
      swapThreshold: 0.45,
      delayOnTouchOnly: true,
      scroll: false,
      onChange: () => {
        this.lastBridgeSwapTime = performance.now();
      },
      onStart: (evt) => {
        this.dragCard = evt.item;
        this.dragNombre = this.dragCard.getAttribute('data-nombre');
        container.classList.add('is-sorting-profiles');
        this.posicionarTrashBin();
        this.isOverTrash = false;
        this.isDragging = true;
        this.lastScrollTriggerTime = -PROFILE_SCROLL_INTERVAL_MS;
        this.lastBridgeSwapTime = -PROFILE_DRAG_ANIMATION_MS;

        const itemRect = evt.item.getBoundingClientRect();
        this.lastPointerX = itemRect.left + itemRect.width / 2;
        this.lastPointerY = itemRect.top + itemRect.height / 2;

        const orig = (evt as unknown as { originalEvent?: Event }).originalEvent;
        if (orig) {
          this.actualizarCoordenadas(orig);
        }

        window.addEventListener('pointermove', this.onPointerMoveBound, {
          capture: true,
          passive: true,
        });
        window.addEventListener('mousemove', this.onPointerMoveBound, { capture: true });
        window.addEventListener('touchmove', this.onPointerMoveBound, {
          capture: true,
          passive: true,
        });
        this.scrollCheckFrame = requestAnimationFrame((now) => this.checkScroll(now));
      },
      onEnd: (evt) => {
        this.isDragging = false;
        this.limpiarDragListeners();
        container.classList.remove('is-sorting-profiles');
        this.lastScrollTriggerTime = -PROFILE_SCROLL_INTERVAL_MS;
        this.lastBridgeSwapTime = -PROFILE_DRAG_ANIMATION_MS;
        this.lastPointerX = 0;
        this.lastPointerY = 0;

        if (this.trashBin) this.trashBin.style.display = 'none';
        this.toggleTrashAnchor('1');

        const nuevoOrden = Array.from(container.children)
          .filter(
            (el) => el.classList.contains('sidebar-perfil-item') && !el.classList.contains('add'),
          )
          .map((el) => el.getAttribute('data-nombre'))
          .filter((n): n is string => !!n);

        this.store.actualizarOrdenUsuarios(nuevoOrden);

        if (this.isOverTrash) {
          const nombreArrastrado =
            this.dragNombre || evt.item?.getAttribute('data-nombre') || undefined;
          if (nombreArrastrado) {
            this.creadorAbierto.set(false);
            this.editandoKey.set(null);
            this.store.eliminarUsuario(nombreArrastrado);
          }
        }

        this.dragCard = null;
        this.dragNombre = null;
        this.isOverTrash = false;
      },
    });
  }

  private limpiarDragListeners(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.listaUsuariosRef()?.nativeElement?.classList.remove('is-sorting-profiles');
    window.removeEventListener('pointermove', this.onPointerMoveBound, true);
    window.removeEventListener('mousemove', this.onPointerMoveBound, true);
    window.removeEventListener('touchmove', this.onPointerMoveBound, true);
    if (this.scrollCheckFrame !== null) {
      cancelAnimationFrame(this.scrollCheckFrame);
      this.scrollCheckFrame = null;
    }
    if (this.scrollAnimFrame !== null) {
      cancelAnimationFrame(this.scrollAnimFrame);
      this.scrollAnimFrame = null;
    }
  }

  private getCardScrollStepPx(container: HTMLElement): number {
    const firstCard = container.querySelector<HTMLElement>('.sidebar-perfil-item:not(.add)');
    const width = firstCard?.offsetWidth || 60;
    const gapRaw = Number.parseFloat(getComputedStyle(container).columnGap || getComputedStyle(container).gap);
    const gap = Number.isFinite(gapRaw) ? gapRaw : 4;
    return width + gap;
  }

  private animateScroll(el: HTMLElement, delta: number, duration: number): void {
    if (this.scrollAnimFrame !== null) {
      cancelAnimationFrame(this.scrollAnimFrame);
      this.scrollAnimFrame = null;
    }
    const start = el.scrollLeft;
    const startTime = performance.now();
    const step = () => {
      if (!this.isDragging) {
        this.scrollAnimFrame = null;
        return;
      }
      const progress = Math.min(Math.max(0, performance.now() - startTime) / duration, 1);
      el.scrollLeft = start + delta * easeInOutQuad(progress);
      if (progress < 1) {
        this.scrollAnimFrame = requestAnimationFrame(step);
      } else {
        this.scrollAnimFrame = null;
      }
    };
    this.scrollAnimFrame = requestAnimationFrame(step);
  }

  private bridgeProfileOrderAtEdge(
    container: HTMLElement,
    step: ProfileDragStepResult,
    now: number,
  ): void {
    if (step.edgeDirection === 0 || !this.dragCard || this.isOverTrash) return;
    if (now - this.lastBridgeSwapTime < PROFILE_DRAG_ANIMATION_MS) return;

    const draggableItems = Array.from(container.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement &&
        el.classList.contains('sidebar-perfil-item') &&
        !el.classList.contains('add'),
    );
    if (
      draggableItems.some((el) => Boolean((el as HTMLElement & { animated?: unknown }).animated))
    ) {
      return;
    }

    const currentIndex = draggableItems.indexOf(this.dragCard);
    if (currentIndex === -1) return;

    const sortableApi = this.sortableInstance as
      | (Sortable & {
          captureAnimationState?: () => void;
          animateAll?: (callback?: () => void) => void;
        })
      | null;

    if (step.edgeDirection === 1 && currentIndex < draggableItems.length - 1) {
      const nextItem = draggableItems[currentIndex + 1];
      sortableApi?.captureAnimationState?.();
      container.insertBefore(nextItem, this.dragCard);
      sortableApi?.animateAll?.();
      this.lastBridgeSwapTime = now;
    } else if (step.edgeDirection === -1 && currentIndex > 0) {
      const prevItem = draggableItems[currentIndex - 1];
      sortableApi?.captureAnimationState?.();
      container.insertBefore(this.dragCard, prevItem);
      sortableApi?.animateAll?.();
      this.lastBridgeSwapTime = now;
    }
  }

  private checkScroll(now = performance.now()): void {
    if (!this.isDragging || !this.dragCard) return;
    const container = this.listaUsuariosRef()?.nativeElement;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const maxScrollLeft = Math.max(0, container.scrollWidth - container.clientWidth);
    const step = computeProfileDragStep({
      pointerX: this.lastPointerX,
      pointerY: this.lastPointerY,
      rect: {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
      },
      scrollLeft: container.scrollLeft,
      maxScrollLeft,
      isOverTrash: this.isOverTrash,
    });

    if (this.sortableInstance) {
      this.sortableInstance.option('swapThreshold', step.nearEdge ? 1 : 0.45);
    }

    if (step.scrollDirection !== 0 && now - this.lastScrollTriggerTime >= PROFILE_SCROLL_INTERVAL_MS) {
      const cardStep = this.getCardScrollStepPx(container);
      const delta = computeAnimatedScrollDelta(
        step.scrollDirection,
        container.scrollLeft,
        maxScrollLeft,
        cardStep,
      );
      if (delta !== 0) {
        this.lastScrollTriggerTime = now;
        this.animateScroll(container, delta, PROFILE_DRAG_ANIMATION_MS);
      }
    }

    this.bridgeProfileOrderAtEdge(container, step, now);

    this.scrollCheckFrame = requestAnimationFrame((frameNow) => this.checkScroll(frameNow));
  }

  private actualizarCoordenadas(e: Event): void {
    const touchEvt = e as TouchEvent;
    if ('touches' in touchEvt && touchEvt.touches.length > 0) {
      this.lastPointerX = touchEvt.touches[0].clientX;
      this.lastPointerY = touchEvt.touches[0].clientY;
      return;
    }
    const ptrEvt = e as PointerEvent | MouseEvent;
    if (typeof ptrEvt.clientX === 'number' && typeof ptrEvt.clientY === 'number') {
      this.lastPointerX = ptrEvt.clientX;
      this.lastPointerY = ptrEvt.clientY;
    }
  }

  private onPointerMove(e: PointerEvent | MouseEvent | TouchEvent): void {
    this.actualizarCoordenadas(e);

    if (!this.trashBin) return;
    const rect = this.trashBin.getBoundingClientRect();
    const nowOver =
      this.lastPointerX >= rect.left &&
      this.lastPointerX <= rect.right &&
      this.lastPointerY >= rect.top &&
      this.lastPointerY <= rect.bottom;

    if (nowOver !== this.isOverTrash) {
      this.isOverTrash = nowOver;
      if (this.isOverTrash) {
        this.trashBin.style.transform = 'translate(-50%, -50%) scale(1.08)';
      } else {
        this.trashBin.style.transform = 'translate(-50%, -50%) scale(1)';
      }
    }
  }
}
