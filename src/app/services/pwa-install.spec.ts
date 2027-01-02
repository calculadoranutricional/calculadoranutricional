import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BeforeInstallPromptEvent,
  detectIsIOS,
  detectIsStandalone,
  PwaInstall,
} from './pwa-install';
import { UiOverlay } from './ui-overlay';

describe('PwaInstall', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('detecta iPhone, iPad y iPadOS correctamente', () => {
    expect(detectIsIOS('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5)).toBe(true);
    expect(detectIsIOS('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)', 5)).toBe(true);
    expect(detectIsIOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
    expect(detectIsIOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
    expect(detectIsIOS('Mozilla/5.0 (Linux; Android 14; SM-S928B)', 5)).toBe(false);
  });

  it('detecta modo standalone mediante matchMedia o navigator.standalone', () => {
    expect(
      detectIsStandalone(
        { matchMedia: () => ({ matches: true }) as MediaQueryList },
        { standalone: false } as Navigator & { standalone?: boolean },
      ),
    ).toBe(true);
    expect(
      detectIsStandalone(
        { matchMedia: () => ({ matches: false }) as MediaQueryList },
        { standalone: true } as Navigator & { standalone?: boolean },
      ),
    ).toBe(true);
    expect(
      detectIsStandalone(
        { matchMedia: () => ({ matches: false }) as MediaQueryList },
        { standalone: false } as Navigator & { standalone?: boolean },
      ),
    ).toBe(false);
  });

  it('captura beforeinstallprompt, ejecuta prompt() y marca la app como instalada', async () => {
    const service = TestBed.inject(PwaInstall);
    const promptSpy = vi.fn().mockResolvedValue(undefined);
    const event = new Event('beforeinstallprompt', { cancelable: true }) as BeforeInstallPromptEvent;
    Object.defineProperty(event, 'platforms', { value: ['web'] });
    Object.defineProperty(event, 'prompt', { value: promptSpy });
    Object.defineProperty(event, 'userChoice', {
      value: Promise.resolve({ outcome: 'accepted' as const, platform: 'web' }),
    });

    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(service.isInstallable()).toBe(true);
    expect(service.puedeMostrarAccesoDirecto()).toBe(true);

    const outcome = await service.instalar();
    expect(outcome).toBe('accepted');
    expect(promptSpy).toHaveBeenCalledTimes(1);
    expect(service.isInstallable()).toBe(false);
    expect(service.isInstalled()).toBe(true);
  });

  it('abre la guía visual si prompt() falla cuando el aviso nativo automático no fue bloqueado', async () => {
    const service = TestBed.inject(PwaInstall);
    const ui = TestBed.inject(UiOverlay);
    const spy = vi.spyOn(ui, 'mostrarConfirmacion');
    const event = new Event('beforeinstallprompt', { cancelable: true }) as BeforeInstallPromptEvent;
    Object.defineProperty(event, 'platforms', { value: ['web'] });
    Object.defineProperty(event, 'prompt', {
      value: vi.fn().mockRejectedValue(new DOMException('Not allowed', 'NotAllowedError')),
    });
    Object.defineProperty(event, 'userChoice', {
      value: Promise.resolve({ outcome: 'dismissed' as const, platform: 'web' }),
    });

    window.dispatchEvent(event);
    const outcome = await service.instalar();

    expect(outcome).toBe('guide');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('muestra la guía en alerta modal cuando no hay prompt nativo', async () => {
    const service = TestBed.inject(PwaInstall);
    const ui = TestBed.inject(UiOverlay);
    const spy = vi.spyOn(ui, 'mostrarConfirmacion');

    const outcome = await service.instalar();
    expect(outcome).toBe('guide');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[3]?.soloAviso).toBe(true);
    expect(spy.mock.calls[0]?.[3]?.icono).toBe('install_mobile');
  });

  it('actualiza estado al recibir el evento appinstalled', () => {
    const service = TestBed.inject(PwaInstall);
    const ui = TestBed.inject(UiOverlay);
    const toastSpy = vi.spyOn(ui, 'mostrarToast');

    window.dispatchEvent(new Event('appinstalled'));

    expect(service.isInstalled()).toBe(true);
    expect(service.isInstallable()).toBe(false);
    expect(toastSpy).toHaveBeenCalledTimes(1);
  });

  it('envía WARM_OFFLINE_CACHE al Service Worker tras registrarse y al recuperar conexión', async () => {
    vi.useFakeTimers();
    const postMessageSpy = vi.fn();
    const activeWorker = { postMessage: postMessageSpy } as unknown as ServiceWorker;
    const registerSpy = vi.fn().mockResolvedValue({ active: activeWorker } as ServiceWorkerRegistration);
    const originalServiceWorker = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        register: registerSpy,
        ready: Promise.resolve({ active: activeWorker }),
        controller: activeWorker,
      },
    });

    try {
      TestBed.inject(PwaInstall);
      await vi.advanceTimersByTimeAsync(1250);

      expect(registerSpy).toHaveBeenCalledWith('/sw.js', { scope: '/' });
      expect(postMessageSpy).toHaveBeenCalledWith({ type: 'WARM_OFFLINE_CACHE' });

      window.dispatchEvent(new Event('online'));
      await vi.advanceTimersByTimeAsync(20);
      expect(postMessageSpy).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
      if (originalServiceWorker) {
        Object.defineProperty(navigator, 'serviceWorker', originalServiceWorker);
      } else {
        delete (navigator as { serviceWorker?: unknown }).serviceWorker;
      }
    }
  });
});
