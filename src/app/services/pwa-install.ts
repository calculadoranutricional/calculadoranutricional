import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, DestroyRef, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { UiOverlay } from './ui-overlay';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export function detectIsIOS(userAgent: string, maxTouchPoints = 0): boolean {
  if (/iPad|iPhone|iPod/i.test(userAgent)) {
    return true;
  }
  return /Macintosh/i.test(userAgent) && maxTouchPoints > 1;
}

export function detectIsStandalone(
  win: Pick<Window, 'matchMedia'> | null | undefined,
  nav: NavigatorWithStandalone | null | undefined,
): boolean {
  const mediaMatch =
    typeof win?.matchMedia === 'function' &&
    win.matchMedia('(display-mode: standalone)').matches === true;
  return mediaMatch || nav?.standalone === true;
}

@Injectable({
  providedIn: 'root',
})
export class PwaInstall {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ui = inject(UiOverlay);

  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private initialized = false;
  private wasOffline = false;
  private displayModeQuery: MediaQueryList | null = null;
  private swRegistration: ServiceWorkerRegistration | null = null;
  private warmTimerId: number | null = null;

  readonly isInstallable = signal(false);
  readonly isInstalled = signal(false);
  readonly isIOS = signal(false);
  readonly isOnline = signal(true);

  readonly puedeMostrarAccesoDirecto = computed(
    () => !this.isInstalled() && (this.isInstallable() || this.isIOS()),
  );

  private readonly onBeforeInstallPrompt = (event: Event): void => {
    // Allow Chrome to show its automatic native install banner / mini-infobar
    // without requiring users to dig into menus first.
    this.deferredPrompt = event as BeforeInstallPromptEvent;
    this.isInstallable.set(true);
  };

  private readonly onAppInstalled = (): void => {
    this.deferredPrompt = null;
    this.isInstallable.set(false);
    this.isInstalled.set(true);
    this.ui.mostrarToast('Calculadora Nutricional instalada en tu dispositivo.', 3200, 'exito');
  };

  private readonly onOnline = (): void => {
    this.isOnline.set(true);
    if (this.wasOffline) {
      this.wasOffline = false;
      this.ui.mostrarToast('Conexión restablecida.', 2800, 'exito');
    }
    this.scheduleWarmOfflineCache(0);
  };

  private readonly onOffline = (): void => {
    this.isOnline.set(false);
    this.wasOffline = true;
    this.ui.mostrarToast(
      'Sin conexión: podés seguir usando la app con tus datos locales.',
      3800,
      'info',
    );
  };

  private readonly onDisplayModeChange = (event: MediaQueryListEvent): void => {
    if (event.matches) {
      this.isInstalled.set(true);
      this.isInstallable.set(false);
      this.deferredPrompt = null;
    }
  };

  constructor() {
    this.init();
  }

  init(): void {
    if (this.initialized || !isPlatformBrowser(this.platformId)) return;
    this.initialized = true;

    const win = this.doc.defaultView;
    const nav = win?.navigator as NavigatorWithStandalone | undefined;
    if (!win || !nav) return;

    this.isIOS.set(detectIsIOS(nav.userAgent || '', nav.maxTouchPoints || 0));
    this.isInstalled.set(detectIsStandalone(win, nav));
    this.isOnline.set(nav.onLine !== false);
    this.wasOffline = nav.onLine === false;

    win.addEventListener('beforeinstallprompt', this.onBeforeInstallPrompt);
    win.addEventListener('appinstalled', this.onAppInstalled);
    win.addEventListener('online', this.onOnline);
    win.addEventListener('offline', this.onOffline);

    if (typeof win.matchMedia === 'function') {
      this.displayModeQuery = win.matchMedia('(display-mode: standalone)');
      if (typeof this.displayModeQuery.addEventListener === 'function') {
        this.displayModeQuery.addEventListener('change', this.onDisplayModeChange);
      }
    }

    if ('serviceWorker' in nav && typeof nav.serviceWorker.register === 'function') {
      void nav.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          this.swRegistration = reg;
          this.scheduleWarmOfflineCache(1200);
        })
        .catch(() => {
          // Ignore registration errors in restricted preview/dev contexts.
        });
    }

    this.destroyRef.onDestroy(() => {
      if (this.warmTimerId !== null) {
        win.clearTimeout(this.warmTimerId);
        this.warmTimerId = null;
      }
      win.removeEventListener('beforeinstallprompt', this.onBeforeInstallPrompt);
      win.removeEventListener('appinstalled', this.onAppInstalled);
      win.removeEventListener('online', this.onOnline);
      win.removeEventListener('offline', this.onOffline);
      if (
        this.displayModeQuery &&
        typeof this.displayModeQuery.removeEventListener === 'function'
      ) {
        this.displayModeQuery.removeEventListener('change', this.onDisplayModeChange);
      }
    });
  }

  private scheduleWarmOfflineCache(delayMs: number): void {
    if (!isPlatformBrowser(this.platformId) || !this.isOnline()) return;
    const win = this.doc.defaultView;
    const nav = win?.navigator;
    if (!win || !nav || !('serviceWorker' in nav)) return;

    if (this.warmTimerId !== null) {
      win.clearTimeout(this.warmTimerId);
    }
    this.warmTimerId = win.setTimeout(() => {
      this.warmTimerId = null;
      void this.triggerWarmOfflineCache();
    }, delayMs);
  }

  private async triggerWarmOfflineCache(): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || !this.isOnline()) return;
    const nav = this.doc.defaultView?.navigator;
    if (!nav || !('serviceWorker' in nav)) return;
    try {
      let target: ServiceWorker | null = this.swRegistration?.active ?? null;
      if (!target && nav.serviceWorker.ready) {
        const readyReg = await nav.serviceWorker.ready;
        target = readyReg?.active ?? null;
      }
      if (!target) {
        target = nav.serviceWorker.controller ?? null;
      }
      target?.postMessage({ type: 'WARM_OFFLINE_CACHE' });
    } catch {
      // Ignore transient Service Worker messaging errors.
    }
  }

  async instalar(): Promise<'accepted' | 'dismissed' | 'guide'> {
    const promptEvent = this.deferredPrompt;
    if (promptEvent) {
      this.deferredPrompt = null;
      this.isInstallable.set(false);
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice.outcome === 'accepted') {
          this.isInstalled.set(true);
        }
        return choice.outcome;
      } catch {
        // Browsers disallow programmatic .prompt() when the native mini-infobar was not suppressed.
        this.mostrarGuiaInstalacion();
        return 'guide';
      }
    }

    this.mostrarGuiaInstalacion();
    return 'guide';
  }

  mostrarGuiaInstalacion(): void {
    if (this.isIOS()) {
      this.ui.mostrarConfirmacion(
        'Para instalar Calculadora Nutricional como app en Safari: tocá el botón Compartir y elegí "Agregar a pantalla de inicio".',
        undefined,
        undefined,
        {
          titulo: 'Instalar en iPhone o iPad',
          tipo: 'info',
          icono: 'install_mobile',
          textoAceptar: 'Entendido',
          soloAviso: true,
        },
      );
      return;
    }

    this.ui.mostrarConfirmacion(
      'Para instalar Calculadora Nutricional en tu dispositivo: abrí el menú del navegador (⋮) y elegí "Instalar app" o "Agregar a la pantalla principal".',
      undefined,
      undefined,
      {
        titulo: 'Instalar aplicación',
        tipo: 'info',
        icono: 'install_mobile',
        textoAceptar: 'Entendido',
        soloAviso: true,
      },
    );
  }
}
