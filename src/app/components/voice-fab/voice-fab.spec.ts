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

  it('activates Gemini Live on a single tap of the floating microphone button', () => {
    const voice = TestBed.inject(VoiceAssistant);
    const startSpy = vi.spyOn(voice, 'startSession').mockResolvedValue();

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;

    const h1 = host.querySelector('header .header-content > h1') as HTMLElement;
    expect(h1.textContent?.trim()).toBe('Calculadora Nutricional');
    expect(h1.children.length).toBe(0);

    const fab = host.querySelector('#voice-fab-btn') as HTMLButtonElement;
    expect(fab).toBeTruthy();

    fab.click();
    fixture.detectChanges();
    expect(startSpy).toHaveBeenCalledTimes(1);
    expect(host.querySelector('.voice-hold-hint')).toBeNull();
    expect(host.querySelector('.voice-hold-countdown')).toBeNull();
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

  it('renders active live dock controls, mute toggle, error chip, and collapsible transcript drawer', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const voice = TestBed.inject(VoiceAssistant);

    voice.errorMessage.set('Falta habilitar Firebase AI Logic.');
    voice.status.set('error');
    fixture.detectChanges();
    const errorChip = host.querySelector('.voice-error-chip') as HTMLButtonElement;
    expect(errorChip).toBeTruthy();
    expect(errorChip.textContent).toContain('Firebase AI Logic');
    errorChip.click();
    fixture.detectChanges();
    expect(voice.status()).toBe('idle');
    expect(host.querySelector('.voice-error-chip')).toBeNull();

    voice.status.set('listening');
    voice.lastActionSummary.set('+100g Huevo entero crudo en Desayuno');
    voice.transcriptItems.set([
      { id: 1, role: 'usuario', text: 'Agregame 100 gramos de huevo entero crudo' },
      { id: 2, role: 'gemini', text: 'Listo, agregué 100 g de huevo entero crudo al desayuno.' },
    ]);
    fixture.detectChanges();

    expect(host.querySelector('#voice-live-dock')).toBeTruthy();
    expect(host.querySelector('#voice-transcript-popover')).toBeFalsy();

    const btnMute = host.querySelector('#btn-voice-mute') as HTMLButtonElement;
    btnMute.click();
    fixture.detectChanges();
    expect(voice.muted()).toBe(true);

    const btnTranscript = host.querySelector('#btn-voice-transcript') as HTMLButtonElement;
    btnTranscript.click();
    fixture.detectChanges();

    const popover = host.querySelector('#voice-transcript-popover') as HTMLElement;
    expect(popover).toBeTruthy();
    expect(popover.textContent).toContain('huevo entero crudo');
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
