import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import {
  GEMINI_LIVE_DISABLED_TOAST,
  GEMINI_LIVE_ENABLED,
  getPendingSocialToastMessage,
  getSafeSocialUrl,
  SOCIAL_LINKS_LEFT,
  SOCIAL_LINKS_RIGHT,
  SocialLinkItem,
} from '../../data/social-links.data';
import { UiOverlay } from '../../services/ui-overlay';
import { VoiceAssistant } from '../../services/voice-assistant';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-voice-fab',
  template: `
    <button
      type="button"
      id="btn-toggle-bottom-bar"
      class="bar-collapse-handle bar-collapse-handle-bottom"
      [class.is-collapsed]="ui.bottomBarCollapsed()"
      [attr.aria-expanded]="!ui.bottomBarCollapsed()"
      aria-controls="bottom-nav-bar"
      [attr.aria-label]="ui.bottomBarCollapsed() ? 'Mostrar barra inferior' : 'Colapsar barra inferior'"
      [title]="ui.bottomBarCollapsed() ? 'Mostrar barra inferior' : 'Colapsar barra inferior'"
      [attr.inert]="ui.confirmacion().visible ? '' : null"
      (click)="ui.toggleBottomBar()"
    >
      <span class="material-symbols-outlined" aria-hidden="true">
        {{ ui.bottomBarCollapsed() ? 'expand_less' : 'expand_more' }}
      </span>
    </button>

    <nav
      id="bottom-nav-bar"
      class="bottom-nav-bar"
      [class.bottom-nav-fullwidth]="ui.hasOpenOverlay()"
      [class.is-collapsed]="ui.bottomBarCollapsed()"
      aria-label="Redes sociales y asistente de voz Gemini Live"
      [attr.inert]="ui.confirmacion().visible || ui.bottomBarCollapsed() ? '' : null"
    >
      <div class="bottom-nav-bg" aria-hidden="true">
        <div class="bottom-nav-bg-wing"></div>
        <div class="bottom-nav-bg-notch">
          <svg
            class="bottom-nav-arch-svg"
            viewBox="0 0 124 32"
            width="124"
            height="32"
            fill="none"
            focusable="false"
          >
            <path
              class="bottom-nav-arch-fill"
              d="M 0 32 L 0 31.00 L 18.58 31.00 A 18 18 0 0 0 35.21 19.89 A 29 29 0 0 1 88.79 19.89 A 18 18 0 0 0 105.42 31.00 L 124 31.00 L 124 32 Z"
            />
          </svg>
        </div>
        <div class="bottom-nav-bg-wing"></div>
        <div class="bottom-nav-rainbow-line"></div>
      </div>

      @if (voice.status() === 'error' && voice.errorMessage()) {
        <button
          type="button"
          class="voice-error-chip bottom-nav-error-chip"
          aria-label="Cerrar aviso de error de voz"
          (click)="voice.dismissError()"
        >
          <span class="material-symbols-outlined" aria-hidden="true">error_outline</span>
          <span>{{ voice.errorMessage() }}</span>
        </button>
      }

      <div class="bottom-nav-items">
        @for (item of leftLinks; track item.id) {
          @if (safeUrl(item); as href) {
            <a
              [id]="'social-link-' + item.id"
              [class]="'bottom-nav-link social-' + item.id"
              [href]="href"
              target="_blank"
              rel="noopener noreferrer"
              [attr.aria-label]="item.ariaLabel"
              [title]="item.nombre"
            >
              <span class="bottom-nav-icon-slot" aria-hidden="true">
                @switch (item.id) {
                  @case ('youtube') {
                    <svg viewBox="-1 -1 26 26" width="20" height="20" fill="currentColor" focusable="false">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
                    </svg>
                  }
                  @case ('tiktok') {
                    <svg viewBox="-3 -3 30 30" width="20" height="20" fill="currentColor" focusable="false">
                      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07Z" />
                    </svg>
                  }
                  @default {}
                }
              </span>
            </a>
          } @else {
            <button
              type="button"
              [id]="'social-link-' + item.id"
              [class]="'bottom-nav-link social-' + item.id"
              [attr.aria-label]="item.ariaLabel"
              [title]="item.nombre"
              (click)="onSocialClick(item)"
            >
              <span class="bottom-nav-icon-slot" aria-hidden="true">
                @switch (item.id) {
                  @case ('youtube') {
                    <svg viewBox="-1 -1 26 26" width="20" height="20" fill="currentColor" focusable="false">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
                    </svg>
                  }
                  @case ('tiktok') {
                    <svg viewBox="-3 -3 30 30" width="20" height="20" fill="currentColor" focusable="false">
                      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07Z" />
                    </svg>
                  }
                  @default {}
                }
              </span>
            </button>
          }
        }

        <div class="bottom-nav-center-slot">
          <button
            id="voice-fab-btn"
            type="button"
            class="bottom-nav-gemini-btn"
            [attr.data-state]="geminiLiveEnabled ? voice.status() : 'disabled'"
            [attr.aria-label]="geminiAriaLabel()"
            [attr.aria-pressed]="geminiLiveEnabled ? voice.isActive() : null"
            [title]="geminiLiveEnabled ? 'Gemini Live' : 'Gemini Live (momentáneamente desactivado)'"
            (click)="onGeminiClick()"
            (pointerdown)="onGeminiPointerDown($event)"
            (pointermove)="onGeminiPointerMove($event)"
            (pointerup)="cancelHoldTimer()"
            (pointercancel)="cancelHoldTimer()"
            (pointerleave)="cancelHoldTimer()"
            (contextmenu)="$event.preventDefault()"
            (keydown)="onGeminiKeyDown($event)"
            (keyup)="cancelHoldTimer()"
            (blur)="cancelHoldTimer()"
          >
            <svg
              class="gemini-star-svg"
              [class.is-voice-active]="voice.isActive()"
              [class.is-voice-speaking]="isVoicePulsing()"
              [style.--gemini-voice-scale]="activeStarScale()"
              viewBox="0 0 100 100"
              width="38"
              height="38"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <clipPath id="cn-gemini-star-clip">
                  <path
                    d="M 48.2 7.2 Q 50 3.2 51.8 7.2 C 56.6 29.8 70.2 43.4 92.8 48.2 Q 96.8 50 92.8 51.8 C 70.2 56.6 56.6 70.2 51.8 92.8 Q 50 96.8 48.2 92.8 C 43.4 70.2 29.8 56.6 7.2 51.8 Q 3.2 50 7.2 48.2 C 29.8 43.4 43.4 29.8 48.2 7.2 Z"
                  />
                </clipPath>
                <radialGradient id="cn-gemini-red" cx="46%" cy="8%" r="48%">
                  <stop offset="0%" class="gemini-stop-red-0" />
                  <stop offset="38%" class="gemini-stop-red-1" />
                  <stop offset="72%" class="gemini-stop-red-2" stop-opacity="0.55" />
                  <stop offset="100%" class="gemini-stop-red-3" stop-opacity="0" />
                </radialGradient>
                <radialGradient id="cn-gemini-yellow" cx="8%" cy="48%" r="47%">
                  <stop offset="0%" class="gemini-stop-yellow-0" />
                  <stop offset="40%" class="gemini-stop-yellow-1" />
                  <stop offset="72%" class="gemini-stop-yellow-2" stop-opacity="0.55" />
                  <stop offset="100%" class="gemini-stop-yellow-2" stop-opacity="0" />
                </radialGradient>
                <radialGradient id="cn-gemini-green" cx="47%" cy="94%" r="49%">
                  <stop offset="0%" class="gemini-stop-green-0" />
                  <stop offset="40%" class="gemini-stop-green-1" />
                  <stop offset="72%" class="gemini-stop-green-2" stop-opacity="0.52" />
                  <stop offset="100%" class="gemini-stop-green-2" stop-opacity="0" />
                </radialGradient>
                <radialGradient id="cn-gemini-orange-blend" cx="24%" cy="28%" r="30%">
                  <stop offset="0%" class="gemini-stop-orange" stop-opacity="0.72" />
                  <stop offset="100%" class="gemini-stop-orange" stop-opacity="0" />
                </radialGradient>
                <radialGradient id="cn-gemini-lime-blend" cx="26%" cy="72%" r="30%">
                  <stop offset="0%" class="gemini-stop-lime" stop-opacity="0.7" />
                  <stop offset="100%" class="gemini-stop-lime" stop-opacity="0" />
                </radialGradient>
              </defs>
              <g clip-path="url(#cn-gemini-star-clip)">
                <rect x="0" y="0" width="100" height="100" class="gemini-fill-blue" />
                <rect x="0" y="0" width="100" height="100" fill="url(#cn-gemini-orange-blend)" />
                <rect x="0" y="0" width="100" height="100" fill="url(#cn-gemini-lime-blend)" />
                <rect x="0" y="0" width="100" height="100" fill="url(#cn-gemini-yellow)" />
                <rect x="0" y="0" width="100" height="100" fill="url(#cn-gemini-green)" />
                <rect x="0" y="0" width="100" height="100" fill="url(#cn-gemini-red)" />
              </g>
            </svg>
          </button>
        </div>

        @for (item of rightLinks; track item.id) {
          @if (safeUrl(item); as href) {
            <a
              [id]="'social-link-' + item.id"
              [class]="'bottom-nav-link social-' + item.id"
              [href]="href"
              target="_blank"
              rel="noopener noreferrer"
              [attr.aria-label]="item.ariaLabel"
              [title]="item.nombre"
            >
              <span class="bottom-nav-icon-slot" aria-hidden="true">
                @switch (item.id) {
                  @case ('facebook') {
                    <svg viewBox="-3 -3 30 30" width="20" height="20" fill="currentColor" focusable="false">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
                    </svg>
                  }
                  @case ('instagram') {
                    <svg viewBox="-3 -3 30 30" width="20" height="20" fill="currentColor" focusable="false">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069Zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
                    </svg>
                  }
                  @default {}
                }
              </span>
            </a>
          } @else {
            <button
              type="button"
              [id]="'social-link-' + item.id"
              [class]="'bottom-nav-link social-' + item.id"
              [attr.aria-label]="item.ariaLabel"
              [title]="item.nombre"
              (click)="onSocialClick(item)"
            >
              <span class="bottom-nav-icon-slot" aria-hidden="true">
                @switch (item.id) {
                  @case ('facebook') {
                    <svg viewBox="-3 -3 30 30" width="20" height="20" fill="currentColor" focusable="false">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
                    </svg>
                  }
                  @case ('instagram') {
                    <svg viewBox="-3 -3 30 30" width="20" height="20" fill="currentColor" focusable="false">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069Zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
                    </svg>
                  }
                  @default {}
                }
              </span>
            </button>
          }
        }
      </div>
    </nav>
  `,
})
export class VoiceFab {
  readonly voice = inject(VoiceAssistant);
  readonly ui = inject(UiOverlay);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly leftLinks = SOCIAL_LINKS_LEFT;
  readonly rightLinks = SOCIAL_LINKS_RIGHT;
  readonly geminiLiveEnabled = GEMINI_LIVE_ENABLED;

  private static readonly LONG_PRESS_MS = 600;
  private static readonly MOVE_CANCEL_PX = 10;

  private holdTimer: ReturnType<typeof setTimeout> | null = null;
  private pointerOrigin: { x: number; y: number } | null = null;

  readonly isVoicePulsing = computed(() => {
    const status = this.voice.status();
    return status === 'connecting' || status === 'speaking';
  });

  readonly activeStarScale = computed(() => {
    if (!this.voice.isActive()) return 1;
    if (this.isVoicePulsing()) return 1;
    const level = Math.max(0, Math.min(1, this.voice.micLevel()));
    return +(0.76 + level * 0.24).toFixed(3);
  });

  readonly geminiAriaLabel = computed(() => {
    if (!this.geminiLiveEnabled) {
      return 'Gemini Live (momentáneamente desactivado)';
    }
    return this.voice.isActive()
      ? 'Mantener apretado para desactivar Gemini Live'
      : 'Mantener apretado para activar Gemini Live';
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.cancelHoldTimer());
  }

  safeUrl(item: SocialLinkItem): string | null {
    return getSafeSocialUrl(item.url);
  }

  onSocialClick(item: SocialLinkItem): void {
    const url = getSafeSocialUrl(item.url);
    if (url) return;
    this.ui.mostrarToast(getPendingSocialToastMessage(item), 2400, 'info');
  }

  onGeminiClick(): void {
    if (this.geminiLiveEnabled) return;
    this.ui.mostrarToast(GEMINI_LIVE_DISABLED_TOAST, 2400, 'info');
  }

  onGeminiPointerDown(event: PointerEvent): void {
    if (!this.geminiLiveEnabled || event.button !== 0) return;
    this.startHoldTimer();
    this.pointerOrigin = { x: event.clientX, y: event.clientY };
  }

  onGeminiPointerMove(event: PointerEvent): void {
    if (!this.geminiLiveEnabled || !this.pointerOrigin || this.holdTimer === null) return;
    const dx = event.clientX - this.pointerOrigin.x;
    const dy = event.clientY - this.pointerOrigin.y;
    if (Math.hypot(dx, dy) > VoiceFab.MOVE_CANCEL_PX) {
      this.cancelHoldTimer();
    }
  }

  onGeminiKeyDown(event: KeyboardEvent): void {
    if (!this.geminiLiveEnabled) return;
    if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) {
      this.startHoldTimer();
    }
  }

  cancelHoldTimer(): void {
    if (this.holdTimer !== null) {
      clearTimeout(this.holdTimer);
      this.holdTimer = null;
    }
    this.pointerOrigin = null;
  }

  private startHoldTimer(): void {
    this.cancelHoldTimer();
    if (!isPlatformBrowser(this.platformId)) return;
    this.holdTimer = setTimeout(() => {
      this.holdTimer = null;
      this.pointerOrigin = null;
      this.toggleVoiceSession();
    }, VoiceFab.LONG_PRESS_MS);
  }

  private toggleVoiceSession(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.voice.isActive()) {
      this.voice.stopSession();
    } else {
      void this.voice.startSession();
    }
  }
}
