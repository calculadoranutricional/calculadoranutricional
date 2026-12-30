import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import foodsJson from '../../../../public/assets/data/foods.json';
import { App } from '../../app';
import { parseFoodsJson } from '../../data/foods.data';
import { FoodsCatalog } from '../../services/foods-catalog';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import { VoiceAssistant } from '../../services/voice-assistant';

const ALIMENTOS = parseFoodsJson(foodsJson);

describe('VoiceFab & VoiceAssistant integration', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
    TestBed.inject(FoodsCatalog).setAlimentos(ALIMENTOS);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('activates and deactivates Gemini Live only on long-press of the center button', () => {
    vi.useFakeTimers();
    try {
      const voice = TestBed.inject(VoiceAssistant);
      const startSpy = vi.spyOn(voice, 'startSession').mockImplementation(async () => {
        voice.status.set('listening');
      });
      const stopSpy = vi.spyOn(voice, 'stopSession').mockImplementation(() => {
        voice.status.set('idle');
      });

      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const host: HTMLElement = fixture.nativeElement;

      const h1 = host.querySelector('header .header-content > h1') as HTMLElement;
      expect(h1.textContent?.trim()).toBe('Calculadora Nutricional');
      expect(h1.children.length).toBe(0);

      const bottomBar = host.querySelector('#bottom-nav-bar') as HTMLElement;
      expect(bottomBar).toBeTruthy();

      const controls = Array.from(
        bottomBar.querySelectorAll('.bottom-nav-items button, .bottom-nav-items a'),
      );
      expect(controls.map((el) => el.id)).toEqual([
        'social-link-youtube',
        'social-link-tiktok',
        'voice-fab-btn',
        'social-link-facebook',
        'social-link-instagram',
      ]);
      // Icon-only: no visible text labels inside social/Gemini buttons
      for (const ctrl of controls) {
        expect(ctrl.textContent?.trim()).toBe('');
      }
      // Social icons match 20x20 menu icon size; center Gemini star stays larger (38x38)
      for (const socialId of [
        'social-link-youtube',
        'social-link-tiktok',
        'social-link-facebook',
        'social-link-instagram',
      ]) {
        const svg = bottomBar.querySelector(`#${socialId} svg`) as SVGElement;
        expect(svg.getAttribute('width')).toBe('20');
        expect(svg.getAttribute('height')).toBe('20');
      }

      const fab = host.querySelector('#voice-fab-btn') as HTMLButtonElement;
      expect(fab).toBeTruthy();
      const geminiSvg = fab.querySelector('.gemini-star-svg') as SVGElement;
      expect(geminiSvg).toBeTruthy();
      expect(geminiSvg.getAttribute('width')).toBe('38');
      expect(geminiSvg.getAttribute('height')).toBe('38');

      // Single tap does nothing
      fab.click();
      vi.advanceTimersByTime(700);
      fixture.detectChanges();
      expect(startSpy).not.toHaveBeenCalled();

      // Short press (< 600ms) cancels without starting
      fab.dispatchEvent(new PointerEvent('pointerdown', { button: 0, clientX: 100, clientY: 100 }));
      vi.advanceTimersByTime(300);
      fab.dispatchEvent(new PointerEvent('pointerup'));
      vi.advanceTimersByTime(500);
      expect(startSpy).not.toHaveBeenCalled();

      // Pointer move > 10px cancels hold
      fab.dispatchEvent(new PointerEvent('pointerdown', { button: 0, clientX: 100, clientY: 100 }));
      fab.dispatchEvent(new PointerEvent('pointermove', { clientX: 120, clientY: 100 }));
      vi.advanceTimersByTime(700);
      expect(startSpy).not.toHaveBeenCalled();

      // Full long-press (>= 600ms) activates Gemini Live
      fab.dispatchEvent(new PointerEvent('pointerdown', { button: 0, clientX: 100, clientY: 100 }));
      vi.advanceTimersByTime(600);
      fixture.detectChanges();
      expect(startSpy).toHaveBeenCalledTimes(1);
      expect(voice.isActive()).toBe(true);
      expect(host.querySelector('#voice-live-dock')).toBeNull();
      expect(host.querySelector('#voice-transcript-popover')).toBeNull();

      // Full long-press again while active stops Gemini Live
      fab.dispatchEvent(new PointerEvent('pointerdown', { button: 0, clientX: 100, clientY: 100 }));
      vi.advanceTimersByTime(600);
      fixture.detectChanges();
      expect(stopSpy).toHaveBeenCalledTimes(1);
      expect(voice.isActive()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps #bottom-nav-bar visible inside meals and overlays and shows upcoming social toast', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const ui = TestBed.inject(UiOverlay);
    const toastSpy = vi.spyOn(ui, 'mostrarToast');

    (host.querySelector('#social-link-youtube') as HTMLButtonElement).click();
    expect(toastSpy).toHaveBeenCalledWith('Próximamente: enlace de YouTube', 2400, 'info');

    ui.openMealPage('Almuerzo');
    fixture.detectChanges();
    const barInMeal = host.querySelector('#bottom-nav-bar') as HTMLElement;
    expect(barInMeal).toBeTruthy();
    expect(barInMeal.classList.contains('bottom-nav-fullwidth')).toBe(true);
    expect(host.querySelector('.voice-fab-root')).toBeNull();

    ui.closePage();
    ui.openPanel('settings');
    fixture.detectChanges();
    const barInPanel = host.querySelector('#bottom-nav-bar') as HTMLElement;
    expect(barInPanel).toBeTruthy();
    expect(barInPanel.classList.contains('bottom-nav-fullwidth')).toBe(true);
    expect(host.querySelector('.voice-fab-root')).toBeNull();
  });

  it('manually collapses and expands the top bar and bottom navigation bar with accessible inert states', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;

    const topBtn = host.querySelector('#btn-toggle-top-bar') as HTMLButtonElement;
    const mainHeader = host.querySelector('#main-header') as HTMLElement;
    const topGrid = host.querySelector('.top-bar-collapse-grid') as HTMLElement;
    const bottomBtn = host.querySelector('#btn-toggle-bottom-bar') as HTMLButtonElement;
    const bottomBar = host.querySelector('#bottom-nav-bar') as HTMLElement;
    const mainWrapper = host.querySelector('#envoltorio') as HTMLElement;

    expect(topBtn.getAttribute('aria-expanded')).toBe('true');
    expect(mainHeader.hasAttribute('inert')).toBe(false);
    expect(bottomBtn.getAttribute('aria-expanded')).toBe('true');
    expect(bottomBar.hasAttribute('inert')).toBe(false);

    // Collapse top bar
    topBtn.click();
    fixture.detectChanges();
    expect(topBtn.getAttribute('aria-expanded')).toBe('false');
    expect(topGrid.classList.contains('is-collapsed')).toBe(true);
    expect(mainHeader.hasAttribute('inert')).toBe(true);

    // Collapse bottom bar
    bottomBtn.click();
    fixture.detectChanges();
    expect(bottomBtn.getAttribute('aria-expanded')).toBe('false');
    expect(bottomBar.classList.contains('is-collapsed')).toBe(true);
    expect(bottomBar.hasAttribute('inert')).toBe(true);
    expect(mainWrapper.classList.contains('bottom-bar-collapsed')).toBe(true);

    // Expand both back
    topBtn.click();
    bottomBtn.click();
    fixture.detectChanges();
    expect(topBtn.getAttribute('aria-expanded')).toBe('true');
    expect(mainHeader.hasAttribute('inert')).toBe(false);
    expect(bottomBtn.getAttribute('aria-expanded')).toBe('true');
    expect(bottomBar.classList.contains('is-collapsed')).toBe(false);
    expect(bottomBar.hasAttribute('inert')).toBe(false);
    expect(mainWrapper.classList.contains('bottom-bar-collapsed')).toBe(false);
  });

  it('executes voice UI navigation, food logging, and #alerta-modal vaciar_comida confirmation', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;

    const voice = TestBed.inject(VoiceAssistant);
    const store = TestBed.inject(NutritionStore);
    const ui = TestBed.inject(UiOverlay);

    const resSettings = await voice.executeToolCall('controlar_interfaz', {
      accion: 'abrir',
      objetivo: 'configuraciones',
    });
    fixture.detectChanges();
    expect(resSettings['ok']).toBe(true);
    expect(ui.activePanel()).toBe('settings');

    const resDesayuno = await voice.executeToolCall('abrir_comida', {
      comida: 'Desayuno',
    });
    fixture.detectChanges();
    expect(resDesayuno['ok']).toBe(true);
    expect(ui.activePanel()).toBeNull();
    expect(ui.activePage()).toBe('Desayuno');
    expect(host.querySelector('#meal-page')).toBeTruthy();

    const resBatch = await voice.executeToolCall('agregar_alimento', {
      items: [
        { nombre_alimento: 'huevo entero crudo', gramos: 100 },
        { nombre_alimento: 'papa', gramos: 500 },
        { nombre_alimento: 'pollo', gramos: 500 },
      ],
    });
    fixture.detectChanges();

    expect(resBatch['ok']).toBe(true);
    expect(resBatch['comida']).toBe('Desayuno');
    expect(store.obtenerItemsComida('Desayuno').map((i) => `${i.alimento.nombre}:${i.peso}`)).toEqual([
      'Huevo entero crudo:100',
      'Papa hervida:500',
      'Pollo cocido:500',
    ]);

    const resAmbiguo = await voice.executeToolCall('agregar_alimento', {
      nombre_alimento: 'huevo',
      gramos: 100,
    });
    expect(resAmbiguo['ok']).toBe(false);
    expect((resAmbiguo['ambiguos'] as { opciones: string[] }[])[0].opciones).toEqual([
      'Huevo entero crudo',
      'Huevo entero cocido',
    ]);

    // Clearing a meal via voice opens #alerta-modal rather than erasing silently
    const resVaciar = await voice.executeToolCall('modificar_o_eliminar_alimento', {
      accion: 'vaciar_comida',
      comida: 'Desayuno',
    });
    fixture.detectChanges();
    expect(resVaciar['ok']).toBe(true);
    expect(resVaciar['esperandoConfirmacion']).toBe(true);
    expect(ui.confirmacion().visible).toBe(true);
    expect(store.obtenerItemsComida('Desayuno').length).toBe(3);

    // Canceling modal preserves meal items
    const resCancelar = await voice.executeToolCall('modificar_o_eliminar_alimento', {
      accion: 'cancelar_modal',
    });
    fixture.detectChanges();
    expect(resCancelar['ok']).toBe(true);
    expect(ui.confirmacion().visible).toBe(false);
    expect(store.obtenerItemsComida('Desayuno').length).toBe(3);

    // Confirming modal clears meal items cleanly
    await voice.executeToolCall('modificar_o_eliminar_alimento', {
      accion: 'vaciar_comida',
      comida: 'Desayuno',
    });
    fixture.detectChanges();
    const resConfirmar = await voice.executeToolCall('modificar_o_eliminar_alimento', {
      accion: 'confirmar_modal',
    });
    fixture.detectChanges();
    expect(resConfirmar['ok']).toBe(true);
    expect(ui.confirmacion().visible).toBe(false);
    expect(store.obtenerItemsComida('Desayuno').length).toBe(0);

    // Voice "crear perfil" opens inline creator in LeftSidebar and never mounts legacy #panel1/#editor-usuario
    const resCrearPerfil = await voice.executeToolCall('controlar_interfaz', {
      accion: 'abrir',
      objetivo: 'crear_perfil',
    });
    fixture.detectChanges();
    expect(resCrearPerfil['ok']).toBe(true);
    expect(resCrearPerfil['menuIzquierdoAbierto']).toBe(true);
    expect(ui.activePage()).toBeNull();
    expect(ui.activePanel()).toBeNull();
    expect(host.querySelector('#sidebar-profile-creator')).toBeTruthy();
    expect(host.querySelector('#panel1')).toBeNull();
    expect(host.querySelector('#editor-usuario')).toBeNull();
  });

  it('scales the Gemini star between 0.76 and 1.0 when active with no live dock or transcript chat, and handles dismissible errors', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const voice = TestBed.inject(VoiceAssistant);

    voice.errorMessage.set('Falta habilitar Firebase AI Logic.');
    voice.status.set('error');
    fixture.detectChanges();
    const errorChip = host.querySelector('.bottom-nav-error-chip') as HTMLButtonElement;
    expect(errorChip).toBeTruthy();
    expect(errorChip.textContent).toContain('Firebase AI Logic');
    errorChip.click();
    fixture.detectChanges();
    expect(voice.status()).toBe('idle');
    expect(host.querySelector('.bottom-nav-error-chip')).toBeNull();

    voice.status.set('listening');
    voice.micLevel.set(0);
    fixture.detectChanges();

    const star = host.querySelector('#voice-fab-btn .gemini-star-svg') as SVGElement;
    expect(star.classList.contains('is-voice-active')).toBe(true);
    expect(star.classList.contains('is-voice-speaking')).toBe(false);
    expect(star.style.getPropertyValue('--gemini-voice-scale')).toBe('0.76');
    expect(host.querySelector('#voice-live-dock')).toBeNull();
    expect(host.querySelector('#voice-transcript-popover')).toBeNull();

    voice.micLevel.set(1);
    fixture.detectChanges();
    expect(star.style.getPropertyValue('--gemini-voice-scale')).toBe('1');

    // Never exceeds 1.0 even if micLevel spikes above 1
    voice.micLevel.set(2);
    fixture.detectChanges();
    expect(star.style.getPropertyValue('--gemini-voice-scale')).toBe('1');

    voice.status.set('speaking');
    fixture.detectChanges();
    expect(star.classList.contains('is-voice-speaking')).toBe(true);
  });

  it('completes, confirms saving, edits, and confirms deletion via #alerta-modal in LeftSidebar by voice', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;

    const voice = TestBed.inject(VoiceAssistant);
    const store = TestBed.inject(NutritionStore);
    const ui = TestBed.inject(UiOverlay);

    // 1. Open creator and dictate name
    const resStep1 = await voice.executeToolCall('gestionar_perfil', {
      accion: 'abrir_crear',
      nombre: 'Valentín',
    });
    fixture.detectChanges();

    expect(resStep1['ok']).toBe(true);
    expect(resStep1['camposFaltantes']).toEqual([
      'fecha_nacimiento o edad',
      'altura_cm',
      'peso_kg',
    ]);
    const nombreInput = host.querySelector('#sidebar-input-nombre-usuario') as HTMLInputElement;
    expect(nombreInput.value).toBe('Valentín');

    // 2. Patch remaining fields incrementally without overwriting nombre
    const resStep2 = await voice.executeToolCall('gestionar_perfil', {
      accion: 'completar',
      fecha_nacimiento: '14/01/1997',
      altura_cm: 1.78,
      peso_kg: 72,
      emoji: 'palta',
    });
    fixture.detectChanges();

    expect(resStep2['ok']).toBe(true);
    expect(resStep2['camposFaltantes']).toEqual([]);
    expect(nombreInput.value).toBe('Valentín');
    expect((host.querySelector('#sidebar-input-altura') as HTMLInputElement).value).toBe('178');
    expect((host.querySelector('#sidebar-input-peso') as HTMLInputElement).value).toBe('72');
    expect(Number((host.querySelector('#sidebar-input-edad') as HTMLInputElement).value)).toBeGreaterThanOrEqual(27);
    expect(host.querySelector('#sidebar-avatar-preview .emoji')?.textContent?.trim()).toBe('🥑');

    // 3. Request save -> opens visual #alerta-modal without bypassing confirmation
    const resReqSave = await voice.executeToolCall('gestionar_perfil', {
      accion: 'solicitar_guardar',
    });
    fixture.detectChanges();
    expect(resReqSave['ok']).toBe(true);
    expect(resReqSave['esperandoConfirmacion']).toBe(true);
    expect(ui.confirmacion().visible).toBe(true);
    expect(host.querySelector('#alerta-aceptar')).toBeTruthy();
    expect(store.usuariosMap()['Valentín']).toBeUndefined();

    // 4. Voice confirmar_modal persists profile and updates header h1
    const resConfirmSave = await voice.executeToolCall('gestionar_perfil', {
      accion: 'confirmar_modal',
    });
    fixture.detectChanges();

    expect(resConfirmSave['ok']).toBe(true);
    expect(ui.confirmacion().visible).toBe(false);
    expect(host.querySelector('#sidebar-profile-creator')).toBeNull();
    expect(store.usuarioActivo()).toBe('Valentín');
    expect(store.usuariosMap()['Valentín'].altura).toBe(178);
    expect(store.usuariosMap()['Valentín'].peso).toBe(72);
    expect(store.usuariosMap()['Valentín'].emoji).toBe('🥑');
    expect(
      (host.querySelector('header .header-content > h1') as HTMLElement).textContent?.trim(),
    ).toBe('Valentín');

    // 5. Open edit mode for active profile, patch weight, request save & confirm
    const resEdit = await voice.executeToolCall('gestionar_perfil', {
      accion: 'abrir_editar',
      peso_kg: 74,
    });
    fixture.detectChanges();
    expect(resEdit['ok']).toBe(true);
    expect((host.querySelector('#sidebar-input-peso') as HTMLInputElement).value).toBe('74');

    await voice.executeToolCall('gestionar_perfil', { accion: 'solicitar_guardar' });
    fixture.detectChanges();
    expect(ui.confirmacion().visible).toBe(true);
    await voice.executeToolCall('gestionar_perfil', { accion: 'confirmar_modal' });
    fixture.detectChanges();
    expect(store.usuariosMap()['Valentín'].peso).toBe(74);

    // 6. Request deletion via #alerta-modal -> cancel preserves, confirm deletes
    const resReqDel = await voice.executeToolCall('gestionar_perfil', {
      accion: 'solicitar_eliminar',
    });
    fixture.detectChanges();
    expect(resReqDel['ok']).toBe(true);
    expect(resReqDel['esperandoConfirmacion']).toBe(true);
    expect(ui.confirmacion().visible).toBe(true);

    await voice.executeToolCall('gestionar_perfil', { accion: 'cancelar_modal' });
    fixture.detectChanges();
    expect(store.usuariosMap()['Valentín']).toBeDefined();

    await voice.executeToolCall('gestionar_perfil', { accion: 'solicitar_eliminar' });
    fixture.detectChanges();
    await voice.executeToolCall('gestionar_perfil', { accion: 'confirmar_modal' });
    fixture.detectChanges();
    expect(store.usuariosMap()['Valentín']).toBeUndefined();
    expect(
      (host.querySelector('header .header-content > h1') as HTMLElement).textContent?.trim(),
    ).toBe('Calculadora Nutricional');
  });

  it('recovers when Firefox throws NotSupportedError on 16kHz createMediaStreamSource by falling back to native AudioContext', async () => {
    const fakeSession = {
      isClosed: false,
      close: vi.fn().mockResolvedValue(undefined),
      sendAudioRealtime: vi.fn().mockResolvedValue(undefined),
      sendFunctionResponses: vi.fn().mockResolvedValue(undefined),
      send: vi.fn().mockResolvedValue(undefined),
      receive: () => ({
        [Symbol.asyncIterator]: () => ({
          next: () =>
            new Promise<IteratorResult<unknown>>((resolve) =>
              setTimeout(() => resolve({ done: true, value: undefined }), 30),
            ),
        }),
      }),
    };

    const originalMediaDevices = navigator.mediaDevices;
    const originalAudioContext = window.AudioContext;
    const createdRates: (number | undefined)[] = [];
    const trackStop = vi.fn();

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockResolvedValue({
          getTracks: () => [{ stop: trackStop }],
        }),
      },
    });

    class FakeAudioContext {
      readonly sampleRate: number;
      readonly currentTime = 0;
      readonly destination = {};
      constructor(opts?: AudioContextOptions) {
        createdRates.push(opts?.sampleRate);
        this.sampleRate = opts?.sampleRate ?? 48000;
      }
      resume = vi.fn().mockResolvedValue(undefined);
      close = vi.fn().mockResolvedValue(undefined);
      createGain = () => ({ gain: { value: 1 }, connect: vi.fn(), disconnect: vi.fn() });
      createMediaStreamSource = () => {
        if (this.sampleRate === 16000) {
          const err = new Error(
            'Connecting AudioNodes from AudioContexts with different sample-rate is currently not supported.',
          );
          err.name = 'NotSupportedError';
          throw err;
        }
        return { connect: vi.fn(), disconnect: vi.fn() };
      };
      createScriptProcessor = () => ({
        onaudioprocess: null,
        connect: vi.fn(),
        disconnect: vi.fn(),
      });
    }

    Object.defineProperty(window, 'AudioContext', {
      configurable: true,
      value: FakeAudioContext,
    });

    try {
      const voice = TestBed.inject(VoiceAssistant);
      vi.spyOn(voice, 'openFirebaseLiveSession').mockResolvedValue(fakeSession as never);
      await voice.startSession();

      expect(voice.status()).toBe('listening');
      expect(voice.errorMessage()).toBeNull();
      expect(createdRates).toContain(16000);
      expect(createdRates).toContain(undefined);

      voice.stopSession();
      expect(trackStop).toHaveBeenCalled();
    } finally {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: originalMediaDevices,
      });
      Object.defineProperty(window, 'AudioContext', {
        configurable: true,
        value: originalAudioContext,
      });
    }
  });
});
