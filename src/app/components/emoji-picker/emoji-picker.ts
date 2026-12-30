import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  viewChild,
} from '@angular/core';
import {
  EmojiCatalog,
  EmojiCatalogItem,
  EmojiCategoryGroup,
} from '../../services/emoji-catalog';

interface EmojiSpanMeta {
  entry: EmojiCatalogItem;
  validSkins: string[];
}

const INITIAL_VISIBLE_SECTIONS = 6;
const INITIAL_EMOJIS_PER_ROW = 16;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-emoji-picker',
  template: `
    <section
      [class.seccion-card]="!sinTarjeta()"
      [class.emoji-picker-card]="!sinTarjeta()"
      [class.emoji-picker-cardless]="sinTarjeta()"
      [class.emoji-picker-compact]="compact()"
      aria-label="Selector de emoji"
    >
      @if (mostrarEncabezado()) {
        <div class="seccion-card-header">
          <span class="seccion-card-title seccion-card-title-with-icon">
            <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">
              sentiment_satisfied
            </span>
            <span>Elegir emoji</span>
          </span>
          <span class="seccion-card-count">Tonos: mantener o clic derecho</span>
        </div>
      }
      <div #listaEmojis [attr.id]="listId()" class="lista-emojis-grid"></div>
    </section>
  `,
})
export class EmojiPicker {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalog = inject(EmojiCatalog);

  readonly activo = input.required<boolean>();
  readonly listId = input<string>('lista-emojis');
  readonly compact = input<boolean>(false);
  readonly sinTarjeta = input<boolean>(false);
  readonly mostrarEncabezado = input<boolean>(true);
  readonly emojiSeleccionado = output<string>();

  private readonly listaRef = viewChild<ElementRef<HTMLDivElement>>('listaEmojis');

  private tonePickerEl: HTMLDivElement | null = null;
  private tonePickerOpenTarget: HTMLElement | null = null;
  private outsideHandler: ((ev: PointerEvent) => void) | null = null;
  private escapeHandler: ((ev: KeyboardEvent) => void) | null = null;

  private emojiActivo: HTMLSpanElement | null = null;
  private touchStartX = 0;
  private touchStartY = 0;
  private haMovido = false;
  private longPressTriggered = false;
  private longPressTimer: ReturnType<typeof setTimeout> | null = null;
  private skinPressTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingSkinSpan: HTMLSpanElement | null = null;
  private renderTimer: ReturnType<typeof setTimeout> | null = null;

  private sectionObserver: IntersectionObserver | null = null;
  private listenersAttachedTo: HTMLDivElement | null = null;
  private readonly spanMetaMap = new WeakMap<HTMLSpanElement, EmojiSpanMeta>();
  private readonly sectionCategoryMap = new WeakMap<HTMLElement, EmojiCategoryGroup>();
  private readonly topSections = new Set<HTMLElement>();

  private readonly docClickEffectHandler = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('.fila-emoji span')) return;
    this.quitarEfectoEmojis();
  };

  private readonly docScrollEffectHandler = () => {
    this.quitarEfectoEmojis();
  };

  private readonly cerrarTonePickerBound = () => {
    this.cerrarTonePicker();
  };

  private readonly onListaClick = (ev: MouseEvent) => {
    const targetEl = ev.target instanceof HTMLElement ? ev.target : null;
    const toggleBtn = targetEl?.closest<HTMLButtonElement>('button.emoji-grupo-toggle');
    if (toggleBtn) {
      this.toggleGrupo(toggleBtn);
      return;
    }

    const span = this.findEmojiSpan(ev.target);
    if (!span) return;
    if (this.longPressTriggered) {
      this.longPressTriggered = false;
      return;
    }
    const meta = this.spanMetaMap.get(span);
    const seleccionado = span.dataset['emoji'] || meta?.entry.emoji;
    if (seleccionado && this.catalog.isEmojiSupported(seleccionado)) {
      this.emojiSeleccionado.emit(seleccionado);
    }
    this.cerrarTonePicker();
  };

  private readonly onListaBeforeMatch = (ev: Event) => {
    const targetEl = ev.target instanceof HTMLElement ? ev.target : null;
    const body = targetEl?.closest<HTMLDivElement>('.emoji-grupo-body');
    const toggleBtn = body?.closest<HTMLElement>('.emoji-grupo')?.querySelector<HTMLButtonElement>(
      'button.emoji-grupo-toggle',
    );
    if (toggleBtn) {
      this.setGrupoCollapsed(toggleBtn, false);
    }
  };

  private readonly onListaContextMenu = (ev: MouseEvent) => {
    const span = this.findEmojiSpan(ev.target);
    if (!span) return;
    const meta = this.spanMetaMap.get(span);
    if (!meta || meta.validSkins.length === 0) return;
    ev.preventDefault();
    this.mostrarTonePicker(meta.entry, meta.validSkins, span);
  };

  private readonly onListaPointerDown = (ev: PointerEvent) => {
    if (ev.pointerType !== 'touch') return;
    const span = this.findEmojiSpan(ev.target);
    this.clearSkinPressTimer();
    if (!span) return;

    this.haMovido = false;
    this.longPressTriggered = false;
    const meta = this.spanMetaMap.get(span);
    if (!meta || meta.validSkins.length === 0) return;

    this.pendingSkinSpan = span;
    this.skinPressTimer = setTimeout(() => {
      if (!this.haMovido && this.pendingSkinSpan === span) {
        this.longPressTriggered = true;
        this.mostrarTonePicker(meta.entry, meta.validSkins, span);
      }
      this.skinPressTimer = null;
      this.pendingSkinSpan = null;
    }, 450);
  };

  private readonly onListaPointerEnd = () => {
    this.clearSkinPressTimer();
  };

  private readonly onListaKeyDown = (ev: KeyboardEvent) => {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    const span = this.findEmojiSpan(ev.target);
    if (!span) return;
    const meta = this.spanMetaMap.get(span);
    if (!meta) return;

    ev.preventDefault();
    if (meta.validSkins.length > 0) {
      this.mostrarTonePicker(meta.entry, meta.validSkins, span);
    } else {
      const seleccionado = span.dataset['emoji'] || meta.entry.emoji;
      if (this.catalog.isEmojiSupported(seleccionado)) {
        this.emojiSeleccionado.emit(seleccionado);
      }
    }
  };

  private readonly onListaTouchStart = (ev: TouchEvent) => {
    const span = this.findEmojiSpan(ev.target);
    if (!span || ev.touches.length === 0) return;
    const t = ev.touches[0];
    this.touchStartX = t.clientX;
    this.touchStartY = t.clientY;
    this.haMovido = false;
    this.longPressTriggered = false;

    this.clearLongPressTimer();
    this.longPressTimer = setTimeout(() => {
      if (!this.haMovido) this.aplicarEfectoEmoji(span);
      this.longPressTimer = null;
    }, 150);
  };

  private readonly onListaTouchMove = (ev: TouchEvent) => {
    if (ev.touches.length === 0) return;
    const t = ev.touches[0];
    const dx = Math.abs(t.clientX - this.touchStartX);
    const dy = Math.abs(t.clientY - this.touchStartY);
    if (dx > 10 || dy > 10) {
      this.haMovido = true;
      this.clearSkinPressTimer();
      this.clearLongPressTimer();
    }
  };

  private readonly onListaTouchEnd = () => {
    this.clearLongPressTimer();
  };

  private readonly onListaTouchCancel = () => {
    this.clearLongPressTimer();
    this.clearSkinPressTimer();
  };

  private readonly onListaMouseDown = (ev: MouseEvent) => {
    const span = this.findEmojiSpan(ev.target);
    if (span) {
      this.aplicarEfectoEmoji(span);
    }
  };

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.doc.addEventListener('click', this.docClickEffectHandler);
      this.doc.addEventListener('scroll', this.docScrollEffectHandler, { passive: true });
      this.doc.addEventListener('touchmove', this.docScrollEffectHandler, { passive: true });
    }

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.ensureDelegatedListeners();
    });

    effect(() => {
      const isActivo = this.activo();
      if (!isPlatformBrowser(this.platformId)) return;

      if (isActivo) {
        if (this.renderTimer !== null) clearTimeout(this.renderTimer);
        this.renderTimer = setTimeout(() => {
          void this.cargarYRenderizar();
        }, 0);
      } else {
        if (this.renderTimer !== null) {
          clearTimeout(this.renderTimer);
          this.renderTimer = null;
        }
        this.teardownObserver();
        const lista = this.listaRef()?.nativeElement;
        if (lista) lista.replaceChildren();
        this.cerrarTonePicker();
        this.quitarEfectoEmojis();
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.renderTimer !== null) clearTimeout(this.renderTimer);
      this.clearLongPressTimer();
      this.clearSkinPressTimer();
      this.teardownObserver();
      this.removeDelegatedListeners();
      this.cerrarTonePicker();
      if (this.tonePickerEl) {
        this.tonePickerEl.remove();
        this.tonePickerEl = null;
      }
      if (isPlatformBrowser(this.platformId)) {
        this.doc.removeEventListener('click', this.docClickEffectHandler);
        this.doc.removeEventListener('scroll', this.docScrollEffectHandler);
        this.doc.removeEventListener('touchmove', this.docScrollEffectHandler);
        if (this.escapeHandler) {
          window.removeEventListener('keydown', this.escapeHandler);
        }
      }
    });
  }

  private findEmojiSpan(target: EventTarget | null): HTMLSpanElement | null {
    const el = target instanceof HTMLElement ? target : null;
    return el ? el.closest<HTMLSpanElement>('.fila-emoji > span[data-emoji]') : null;
  }

  private clearLongPressTimer(): void {
    if (this.longPressTimer !== null) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
  }

  private clearSkinPressTimer(): void {
    if (this.skinPressTimer !== null) {
      clearTimeout(this.skinPressTimer);
      this.skinPressTimer = null;
    }
    this.pendingSkinSpan = null;
  }

  private ensureDelegatedListeners(): void {
    const lista = this.listaRef()?.nativeElement;
    if (!lista || this.listenersAttachedTo === lista) return;
    this.removeDelegatedListeners();

    lista.addEventListener('click', this.onListaClick);
    lista.addEventListener('beforematch', this.onListaBeforeMatch);
    lista.addEventListener('contextmenu', this.onListaContextMenu);
    lista.addEventListener('pointerdown', this.onListaPointerDown);
    lista.addEventListener('pointerup', this.onListaPointerEnd);
    lista.addEventListener('pointercancel', this.onListaPointerEnd);
    lista.addEventListener('pointerleave', this.onListaPointerEnd);
    lista.addEventListener('keydown', this.onListaKeyDown);
    lista.addEventListener('touchstart', this.onListaTouchStart, { passive: true });
    lista.addEventListener('touchmove', this.onListaTouchMove, { passive: true });
    lista.addEventListener('touchend', this.onListaTouchEnd, { passive: true });
    lista.addEventListener('touchcancel', this.onListaTouchCancel, { passive: true });
    lista.addEventListener('mousedown', this.onListaMouseDown);
    this.listenersAttachedTo = lista;
  }

  private removeDelegatedListeners(): void {
    const lista = this.listenersAttachedTo;
    if (!lista) return;
    lista.removeEventListener('click', this.onListaClick);
    lista.removeEventListener('beforematch', this.onListaBeforeMatch);
    lista.removeEventListener('contextmenu', this.onListaContextMenu);
    lista.removeEventListener('pointerdown', this.onListaPointerDown);
    lista.removeEventListener('pointerup', this.onListaPointerEnd);
    lista.removeEventListener('pointercancel', this.onListaPointerEnd);
    lista.removeEventListener('pointerleave', this.onListaPointerEnd);
    lista.removeEventListener('keydown', this.onListaKeyDown);
    lista.removeEventListener('touchstart', this.onListaTouchStart);
    lista.removeEventListener('touchmove', this.onListaTouchMove);
    lista.removeEventListener('touchend', this.onListaTouchEnd);
    lista.removeEventListener('touchcancel', this.onListaTouchCancel);
    lista.removeEventListener('mousedown', this.onListaMouseDown);
    this.listenersAttachedTo = null;
  }

  private teardownObserver(): void {
    if (this.sectionObserver) {
      this.sectionObserver.disconnect();
      this.sectionObserver = null;
    }
    this.topSections.clear();
  }

  private async cargarYRenderizar(): Promise<void> {
    const lista = this.listaRef()?.nativeElement;
    if (!lista) return;

    this.ensureDelegatedListeners();

    if (this.catalog.categorias().length === 0) {
      const cargando = this.doc.createElement('p');
      cargando.className = 'emoji-picker-status';
      cargando.textContent = 'Cargando emojis...';
      lista.replaceChildren(cargando);
    }

    await this.catalog.ensureLoaded();
    if (!this.activo()) return;

    this.renderizarEmojis();
  }

  private renderizarEmojis(): void {
    const lista = this.listaRef()?.nativeElement;
    if (!lista) return;
    this.teardownObserver();
    this.ensureDelegatedListeners();
    lista.replaceChildren();

    const categorias = this.catalog.categorias();
    if (!categorias.length) {
      const vacio = this.doc.createElement('p');
      vacio.className = 'emoji-picker-status';
      vacio.textContent = 'No se pudieron cargar los emojis.';
      lista.appendChild(vacio);
      return;
    }

    const fragment = this.doc.createDocumentFragment();
    const secciones: HTMLElement[] = [];
    let grupoActual: number | null = null;
    let grupoBodyActual: HTMLDivElement | null = null;
    const isCompact = this.compact();
    const baseListId = this.listId();

    categorias.forEach((cat) => {
      if (!cat.emojis.length) return;

      if (cat.group !== grupoActual || !grupoBodyActual) {
        grupoActual = cat.group;
        const grupoEl = this.doc.createElement('div');
        grupoEl.className = 'emoji-grupo';
        grupoEl.dataset['group'] = String(cat.group);

        const bodyId = `emoji-grupo-body-${baseListId}-${cat.group}`;
        const toggleBtn = this.doc.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'emoji-grupo-titulo emoji-grupo-toggle';
        toggleBtn.setAttribute('aria-expanded', 'true');
        toggleBtn.setAttribute('aria-controls', bodyId);

        const labelSpan = this.doc.createElement('span');
        labelSpan.className = 'emoji-grupo-titulo-texto';
        labelSpan.textContent = cat.groupName;

        const chevronSpan = this.doc.createElement('span');
        chevronSpan.className = 'material-symbols-outlined seccion-chevron emoji-grupo-chevron';
        chevronSpan.setAttribute('aria-hidden', 'true');
        chevronSpan.textContent = 'expand_less';

        toggleBtn.append(labelSpan, chevronSpan);
        grupoEl.appendChild(toggleBtn);

        const bodyEl = this.doc.createElement('div');
        bodyEl.id = bodyId;
        bodyEl.className = 'emoji-grupo-body';
        grupoEl.appendChild(bodyEl);

        grupoBodyActual = bodyEl;
        fragment.appendChild(grupoEl);
      }

      const seccion = this.doc.createElement('div');
      seccion.className = 'emoji-seccion';

      const titulo = this.doc.createElement('p');
      titulo.className = 'emoji-subcategoria-titulo';
      titulo.textContent = cat.nombre;
      seccion.appendChild(titulo);

      const fila = this.doc.createElement('div');
      fila.className = 'fila-emoji sin-scrollbar';
      seccion.appendChild(fila);

      this.sectionCategoryMap.set(seccion, cat);
      secciones.push(seccion);
      grupoBodyActual.appendChild(seccion);
    });

    // Hydrate initial visible sections immediately for zero-flicker first frame & test compatibility
    const initialCount =
      typeof IntersectionObserver !== 'undefined'
        ? Math.min(secciones.length, INITIAL_VISIBLE_SECTIONS)
        : secciones.length;
    for (let i = 0; i < initialCount; i++) {
      this.hidratarSeccion(secciones[i]);
      if (i < 2) {
        this.topSections.add(secciones[i]);
      }
    }

    lista.appendChild(fragment);

    if (typeof IntersectionObserver !== 'undefined') {
      const rootMargin = isCompact ? '240px 0px' : '360px 0px';
      this.sectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const sec = entry.target as HTMLElement;
            if (entry.isIntersecting) {
              this.hidratarSeccion(sec);
            } else {
              this.deshidratarSeccion(sec);
            }
          }
        },
        {
          root: isCompact ? lista : null,
          rootMargin,
        },
      );
      for (const sec of secciones) {
        this.sectionObserver.observe(sec);
      }
    }
  }

  private hidratarSeccion(seccion: HTMLElement): void {
    const fila = seccion.querySelector<HTMLDivElement>('.fila-emoji');
    const cat = this.sectionCategoryMap.get(seccion);
    if (!fila || !cat || fila.dataset['hydrated'] === '1') return;

    fila.dataset['hydrated'] = '1';
    const initialLimit = Math.min(cat.emojis.length, INITIAL_EMOJIS_PER_ROW);
    const frag = this.doc.createDocumentFragment();
    for (let i = 0; i < initialLimit; i++) {
      frag.appendChild(this.crearSpanEmoji(cat.emojis[i]));
    }
    fila.appendChild(frag);

    if (initialLimit < cat.emojis.length) {
      const onHorizontalScroll = () => {
        if (fila.dataset['hydrated'] !== '1' || fila.dataset['full'] === '1') return;
        fila.dataset['full'] = '1';
        const restFrag = this.doc.createDocumentFragment();
        for (let i = initialLimit; i < cat.emojis.length; i++) {
          restFrag.appendChild(this.crearSpanEmoji(cat.emojis[i]));
        }
        fila.appendChild(restFrag);
      };
      fila.addEventListener('scroll', onHorizontalScroll, { once: true, passive: true });
    } else {
      fila.dataset['full'] = '1';
    }
  }

  private toggleGrupo(toggleBtn: HTMLButtonElement): void {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') !== 'false';
    this.setGrupoCollapsed(toggleBtn, isExpanded);
  }

  private setGrupoCollapsed(toggleBtn: HTMLButtonElement, collapsed: boolean): void {
    const grupo = toggleBtn.closest<HTMLElement>('.emoji-grupo');
    const body = grupo?.querySelector<HTMLDivElement>('.emoji-grupo-body');
    if (!body) return;

    toggleBtn.classList.toggle('is-collapsed', collapsed);
    toggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    const chevron = toggleBtn.querySelector<HTMLElement>('.emoji-grupo-chevron');
    if (chevron) {
      chevron.textContent = collapsed ? 'expand_more' : 'expand_less';
    }

    if (collapsed) {
      if (this.tonePickerOpenTarget && body.contains(this.tonePickerOpenTarget)) {
        this.cerrarTonePicker();
      }
      body.setAttribute('hidden', 'until-found');
    } else {
      body.removeAttribute('hidden');
      const secciones = body.querySelectorAll<HTMLElement>('.emoji-seccion');
      const hydrateCount = Math.min(secciones.length, INITIAL_VISIBLE_SECTIONS);
      for (let i = 0; i < hydrateCount; i++) {
        this.hidratarSeccion(secciones[i]);
      }
    }
  }

  private deshidratarSeccion(seccion: HTMLElement): void {
    // Keep top sections and any section holding focus or an open tone picker intact
    if (this.topSections.has(seccion)) {
      return;
    }
    const activeEl = this.doc.activeElement;
    if (activeEl && seccion.contains(activeEl)) return;
    if (this.tonePickerOpenTarget && seccion.contains(this.tonePickerOpenTarget)) return;

    const fila = seccion.querySelector<HTMLDivElement>('.fila-emoji');
    if (!fila || fila.dataset['hydrated'] !== '1') return;

    delete fila.dataset['hydrated'];
    delete fila.dataset['full'];
    fila.replaceChildren();
  }

  private crearSpanEmoji(entry: EmojiCatalogItem): HTMLSpanElement {
    const span = this.doc.createElement('span');
    span.appendChild(this.doc.createTextNode(entry.emoji));
    span.dataset['emoji'] = entry.emoji;

    span.tabIndex = 0;
    span.setAttribute('role', 'button');
    span.setAttribute('aria-label', entry.label || `Emoji ${entry.emoji}`);
    if (entry.label) {
      span.title = entry.label;
    }

    const validSkins = entry.skins.length > 0 ? this.catalog.getValidSkins(entry) : [];
    if (validSkins.length > 0) {
      span.appendChild(this.crearTriangulo());
    }

    this.spanMetaMap.set(span, { entry, validSkins });
    return span;
  }

  private crearTriangulo(): HTMLElement {
    const tri = this.doc.createElement('i');
    tri.className = 'emoji-triangulo';
    tri.setAttribute('aria-hidden', 'true');
    return tri;
  }

  private aplicarEfectoEmoji(span: HTMLSpanElement): void {
    if (this.emojiActivo && this.emojiActivo !== span) {
      this.emojiActivo.classList.remove('emoji-item-activo');
    }
    span.classList.add('emoji-item-activo');
    this.emojiActivo = span;
  }

  private quitarEfectoEmojis(): void {
    if (this.emojiActivo) {
      this.emojiActivo.classList.remove('emoji-item-activo');
      this.emojiActivo = null;
    }
  }

  private crearTonePicker(): void {
    if (this.tonePickerEl) return;
    const el = this.doc.createElement('div');
    el.className = 'tone-picker';
    el.style.display = 'none';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Tonos de piel');
    el.setAttribute('aria-hidden', 'true');
    this.doc.body.appendChild(el);

    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.escapeHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') this.cerrarTonePicker();
    };
    window.addEventListener('keydown', this.escapeHandler);

    this.tonePickerEl = el;
  }

  private mostrarTonePicker(
    entry: EmojiCatalogItem,
    validSkins: string[],
    targetEl: HTMLSpanElement,
  ): void {
    this.crearTonePicker();
    if (!this.tonePickerEl) return;
    this.tonePickerEl.replaceChildren();

    const variantes = Array.from(new Set([entry.emoji, ...validSkins]));

    variantes.forEach((variante) => {
      const btn = this.doc.createElement('button');
      btn.type = 'button';
      btn.className = 'tone-btn';
      btn.setAttribute('aria-label', `Seleccionar ${variante}`);
      btn.textContent = variante;

      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (this.catalog.isEmojiSupported(variante)) {
          this.emojiSeleccionado.emit(variante);
          targetEl.dataset['emoji'] = variante;
          if (targetEl.firstChild && targetEl.firstChild.nodeType === Node.TEXT_NODE) {
            targetEl.firstChild.nodeValue = variante;
          }
        }
        this.cerrarTonePicker();
      });

      this.tonePickerEl!.appendChild(btn);
    });

    this.posicionarTonePicker(targetEl);
  }

  private posicionarTonePicker(targetEl: HTMLElement): void {
    if (!this.tonePickerEl) return;
    const picker = this.tonePickerEl;
    picker.style.display = 'flex';
    picker.setAttribute('aria-hidden', 'false');
    picker.style.left = '0px';
    picker.style.top = '0px';

    requestAnimationFrame(() => {
      const rect = targetEl.getBoundingClientRect();
      const pickerRect = picker.getBoundingClientRect();
      const boundsEl = this.compact()
        ? targetEl.closest<HTMLElement>('#sidebarInner, #sidebar')
        : targetEl.closest<HTMLElement>('.full-page-overlay');
      const boundsRect = boundsEl ? boundsEl.getBoundingClientRect() : null;
      const visibleLeft = boundsRect ? Math.max(8, Math.round(boundsRect.left) + 9) : 8;
      const visibleRight = boundsRect
        ? Math.min(window.innerWidth - 8, Math.round(boundsRect.right) - 9)
        : window.innerWidth - 8;

      let left = rect.left + (rect.width - pickerRect.width) / 2;
      let top = rect.top - pickerRect.height - 8;
      if (top < 8) top = rect.bottom + 8;
      if (left + pickerRect.width > visibleRight) {
        left = visibleRight - pickerRect.width;
      }
      if (left < visibleLeft) {
        left = visibleLeft;
      }
      if (top + pickerRect.height > window.innerHeight - 8) {
        top = Math.max(8, window.innerHeight - pickerRect.height - 8);
      }
      picker.style.left = `${Math.round(left)}px`;
      picker.style.top = `${Math.round(top)}px`;
    });

    if (this.outsideHandler) {
      this.doc.removeEventListener('pointerdown', this.outsideHandler, true);
      window.removeEventListener('scroll', this.cerrarTonePickerBound, true);
      window.removeEventListener('wheel', this.cerrarTonePickerBound, true);
      window.removeEventListener('touchmove', this.cerrarTonePickerBound, true);
    }

    this.tonePickerOpenTarget = targetEl;
    this.outsideHandler = (ev: PointerEvent) => {
      const path = ev.composedPath ? ev.composedPath() : [];
      if (
        (this.tonePickerEl && path.includes(this.tonePickerEl)) ||
        (this.tonePickerOpenTarget && path.includes(this.tonePickerOpenTarget))
      ) {
        return;
      }
      this.cerrarTonePicker();
    };

    setTimeout(() => {
      if (this.outsideHandler) {
        this.doc.addEventListener('pointerdown', this.outsideHandler, true);
      }
      window.addEventListener('scroll', this.cerrarTonePickerBound, true);
      window.addEventListener('wheel', this.cerrarTonePickerBound, true);
      window.addEventListener('touchmove', this.cerrarTonePickerBound, true);
    }, 0);
  }

  private cerrarTonePicker(): void {
    if (!this.tonePickerEl) return;
    this.tonePickerEl.style.display = 'none';
    this.tonePickerEl.setAttribute('aria-hidden', 'true');
    this.tonePickerOpenTarget = null;

    if (this.outsideHandler) {
      this.doc.removeEventListener('pointerdown', this.outsideHandler, true);
      window.removeEventListener('scroll', this.cerrarTonePickerBound, true);
      window.removeEventListener('wheel', this.cerrarTonePickerBound, true);
      window.removeEventListener('touchmove', this.cerrarTonePickerBound, true);
      this.outsideHandler = null;
    }
  }
}
