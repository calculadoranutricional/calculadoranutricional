import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LEGAL_METADATA, LegalTabId } from '../../data/legal-documents.data';
import { NutritionStore } from '../../services/nutrition-store';
import { PwaInstall } from '../../services/pwa-install';
import { UiOverlay } from '../../services/ui-overlay';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-modal',
  template: `
    @if (ui.activePanel() === 'settings') {
      <div
        id="settings"
        class="full-page-overlay full-page-overlay-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-settings"
        tabindex="-1"
        [attr.inert]="ui.legalModalAbierto() ? '' : null"
      >
        <div class="barra">
          <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrar()">×</button>
          <h2 id="titulo-settings" class="barra-titulo">Ajustes</h2>
        </div>

        <div class="full-page-body">
          <section class="seccion-card meal-accent-multi">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">tune</span>
                <span>Valores Diarios (VDR%)</span>
              </span>
            </div>

            <div class="settings-actions-list">
              <button type="button" class="menu-item" (click)="abrirVdr()">
                <span class="material-symbols-outlined" aria-hidden="true">tune</span>
                <span>Personalizar VDR%</span>
              </button>
              <button type="button" class="menu-item" (click)="abrirDistribucion()">
                <span class="material-symbols-outlined" aria-hidden="true">pie_chart</span>
                <span>Distribución VDR% por comida</span>
              </button>
            </div>
          </section>

          <section class="seccion-card meal-accent-multi">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">settings</span>
                <span>Acciones de datos</span>
              </span>
            </div>

            <div class="settings-actions-list">
              <button type="button" class="menu-item" (click)="confirmarRestaurarMetas()">
                <span class="material-symbols-outlined" aria-hidden="true">restart_alt</span>
                <span>Restaurar metas VDR% por defecto</span>
              </button>
              <button type="button" class="menu-item menu-item-danger" (click)="confirmarVaciarComidas()">
                <span class="material-symbols-outlined" aria-hidden="true">delete_sweep</span>
                <span>Vaciar todas las comidas</span>
              </button>
            </div>
          </section>

          <section class="seccion-card meal-accent-multi" aria-label="Aplicación">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">install_mobile</span>
                <span>Aplicación</span>
              </span>
            </div>

            <div class="settings-actions-list">
              @if (pwa.isInstalled()) {
                <div class="menu-item" aria-live="polite">
                  <span class="material-symbols-outlined" aria-hidden="true">check_circle</span>
                  <span>App instalada en este dispositivo</span>
                </div>
              } @else {
                <button
                  type="button"
                  id="btn-settings-instalar-pwa"
                  class="menu-item"
                  (click)="instalarApp()"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">install_mobile</span>
                  <span>
                    {{
                      pwa.isInstallable()
                        ? 'Instalar aplicación'
                        : pwa.isIOS()
                          ? 'Cómo instalar en iPhone o iPad'
                          : 'Cómo instalar en tu teléfono'
                    }}
                  </span>
                </button>
              }
            </div>
          </section>

          <section class="seccion-card meal-accent-multi" aria-label="Legal, privacidad y fuentes">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">policy</span>
                <span>Legal, privacidad y fuentes</span>
              </span>
            </div>

            <div class="settings-actions-list">
              <button
                type="button"
                id="btn-legal-terminos"
                class="menu-item"
                (click)="abrirLegal('terminos')"
              >
                <span class="material-symbols-outlined" aria-hidden="true">description</span>
                <span>Términos y Condiciones</span>
              </button>
              <button
                type="button"
                id="btn-legal-privacidad"
                class="menu-item"
                (click)="abrirLegal('privacidad')"
              >
                <span class="material-symbols-outlined" aria-hidden="true">privacy_tip</span>
                <span>Política de Privacidad</span>
              </button>
              <button
                type="button"
                id="btn-legal-fuentes"
                class="menu-item"
                (click)="abrirLegal('fuentes')"
              >
                <span class="material-symbols-outlined" aria-hidden="true">menu_book</span>
                <span>Fuentes científicas y licencias</span>
              </button>
            </div>

            <p class="settings-legal-meta">
              {{ legalMetadata.titular }} · {{ legalMetadata.ciudad }}, {{ legalMetadata.pais }} · Uso gratuito y almacenamiento local
            </p>
          </section>
        </div>
      </div>
    }
  `,
})
export class SettingsModal {
  readonly ui = inject(UiOverlay);
  readonly store = inject(NutritionStore);
  readonly pwa = inject(PwaInstall);
  readonly legalMetadata = LEGAL_METADATA;

  instalarApp(): void {
    void this.pwa.instalar();
  }

  cerrar(): void {
    this.ui.closePanel('settings');
  }

  abrirVdr(): void {
    this.ui.openPanel('panel');
  }

  abrirDistribucion(): void {
    this.ui.openPanel('panel2');
  }

  abrirLegal(tab: LegalTabId): void {
    this.ui.openLegal(tab);
  }

  confirmarRestaurarMetas(): void {
    this.ui.mostrarConfirmacion(
      '¿Querés restaurar los VDR% y la distribución por defecto?',
      () => {
        this.store.restaurarMetas();
      },
      undefined,
      {
        titulo: 'Restaurar metas',
        tipo: 'restaurar',
        textoAceptar: 'Restaurar',
      },
    );
  }

  confirmarVaciarComidas(): void {
    this.ui.mostrarConfirmacion(
      '¿Querés eliminar todos los alimentos cargados en las 4 comidas?',
      () => {
        this.store.vaciarComidas();
      },
      undefined,
      {
        titulo: 'Vaciar comidas',
        tipo: 'eliminar',
        textoAceptar: 'Vaciar',
      },
    );
  }
}
