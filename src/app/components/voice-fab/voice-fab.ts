import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { UiOverlay } from '../../services/ui-overlay';
import { VoiceAssistant } from '../../services/voice-assistant';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-voice-fab',
  template: `
    <div
      class="voice-fab-root"
      [class.voice-fab-active]="voice.isActive()"
      [class.voice-fab-lifted]="panelNeedsDockClearance()"
      [attr.inert]="ui.confirmacion().visible ? '' : null"
    >
      @if (voice.isActive()) {
        @if (showTranscript()) {
          <section
            id="voice-transcript-popover"
            class="voice-transcript-popover"
            aria-label="Registro de voz en vivo"
          >
            <header class="voice-transcript-header">
              <span class="voice-transcript-title">
                <span class="material-symbols-outlined" aria-hidden="true">graphic_eq</span>
                Gemini Live
              </span>
              <button
                type="button"
                class="voice-icon-mini-btn"
                aria-label="Ocultar registro de voz"
                (click)="toggleTranscript()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </header>

            <div class="voice-transcript-list" role="log" aria-live="polite">
              @if (voice.transcriptItems().length === 0) {
                <p class="voice-transcript-empty">
                  Decí por ejemplo: «Abrí el desayuno», «Agregale 100 gramos de huevo entero crudo» o «Creá un perfil».
                </p>
              } @else {
                @for (item of voice.transcriptItems(); track item.id) {
                  <div class="voice-transcript-row" [attr.data-role]="item.role">
                    <span class="voice-transcript-badge">
                      @if (item.role === 'usuario') {
                        Vos
                      } @else if (item.role === 'gemini') {
                        Gemini
                      } @else {
                        Acción
                      }
                    </span>
                    <span class="voice-transcript-text">{{ item.text }}</span>
                  </div>
                }
              }
            </div>
          </section>
        }

        <div
          id="voice-live-dock"
          class="voice-live-dock"
          role="region"
          aria-label="Controles de Gemini Live"
          [attr.data-status]="voice.status()"
        >
          <div class="voice-live-status">
            <span
              class="voice-live-dot"
              [class.connecting]="voice.status() === 'connecting'"
              [class.listening]="voice.status() === 'listening' && !voice.muted()"
              [class.speaking]="voice.status() === 'speaking'"
              [class.muted]="voice.muted()"
              [style.--mic-level]="voice.micLevel()"
              aria-hidden="true"
            ></span>
            <div class="voice-live-labels">
              <strong class="voice-live-state">{{ statusLabel() }}</strong>
              @if (voice.lastActionSummary()) {
                <span class="voice-live-sub">{{ voice.lastActionSummary() }}</span>
              }
            </div>
          </div>

          <div class="voice-live-actions">
            <button
              id="btn-voice-mute"
              type="button"
              class="voice-dock-btn"
              [class.active-muted]="voice.muted()"
              [attr.aria-label]="voice.muted() ? 'Reactivar micrófono' : 'Silenciar micrófono'"
              [attr.aria-pressed]="voice.muted()"
              (click)="voice.toggleMute()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">
                {{ voice.muted() ? 'mic_off' : 'mic' }}
              </span>
            </button>

            <button
              id="btn-voice-transcript"
              type="button"
              class="voice-dock-btn"
              [class.active-toggle]="showTranscript()"
              [attr.aria-label]="showTranscript() ? 'Ocultar transcripción' : 'Ver transcripción y acciones'"
              [attr.aria-expanded]="showTranscript()"
              aria-controls="voice-transcript-popover"
              (click)="toggleTranscript()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">subtitles</span>
            </button>

            <button
              id="btn-voice-stop"
              type="button"
              class="voice-dock-btn danger"
              aria-label="Finalizar Gemini Live"
              (click)="stopLive()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">call_end</span>
            </button>
          </div>
        </div>
      } @else {
        @if (voice.status() === 'error' && voice.errorMessage()) {
          <button
            type="button"
            class="voice-error-chip"
            aria-label="Cerrar aviso de error de voz"
            (click)="voice.dismissError()"
          >
            <span class="material-symbols-outlined" aria-hidden="true">error_outline</span>
            <span>{{ voice.errorMessage() }}</span>
          </button>
        }

        <button
          id="voice-fab-btn"
          type="button"
          class="voice-fab-btn"
          [attr.data-state]="voice.status()"
          aria-label="Activar asistente de voz Gemini Live"
          title="Activar asistente de voz Gemini Live"
          (click)="onFabClick()"
        >
          <span class="material-symbols-outlined voice-fab-icon" aria-hidden="true">mic</span>
        </button>
      }
    </div>
  `,
})
export class VoiceFab {
  readonly voice = inject(VoiceAssistant);
  readonly ui = inject(UiOverlay);
  private readonly platformId = inject(PLATFORM_ID);

  readonly showTranscript = signal(false);

  readonly statusLabel = computed(() => {
    if (this.voice.muted()) return 'Micrófono silenciado';
    switch (this.voice.status()) {
      case 'connecting':
        return 'Conectando Gemini Live...';
      case 'speaking':
        return 'Gemini hablando';
      case 'listening':
        return 'Escuchando';
      default:
        return 'Gemini Live';
    }
  });

  readonly panelNeedsDockClearance = computed(() => {
    const panel = this.ui.activePanel();
    return panel === 'custom-food' || panel === 'custom-meal';
  });

  onFabClick(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.voice.isActive()) return;
    void this.voice.startSession();
  }

  toggleTranscript(): void {
    this.showTranscript.update((v) => !v);
  }

  stopLive(): void {
    this.showTranscript.set(false);
    this.voice.stopSession();
  }
}
