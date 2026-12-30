import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { DISTRIBUCION_VDR_BASE, VDR_BASE } from '../../data/nutrients.data';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import { DonutChart } from '../donut-chart/donut-chart';
import { NutrientTable } from '../nutrient-table/nutrient-table';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-total-page',
  imports: [DonutChart, NutrientTable],
  template: `
    <div
      id="total-page"
      class="full-page-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-total-page"
      tabindex="-1"
      [inert]="ui.activePanel() !== null"
    >
      <div class="barra">
        <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrar()">×</button>
        <h2
          id="titulo-total-page"
          class="barra-titulo barra-titulo-con-icono"
          [attr.aria-label]="'Resumen total de ' + store.tituloCalculadora()"
        >
          <span class="material-symbols-outlined barra-titulo-icono" aria-hidden="true">fact_check</span>
          <span class="barra-titulo-texto">{{ store.tituloCalculadora() }}</span>
        </h2>
      </div>

      <div class="full-page-body" id="total-body">
        @if (store.totalItemsActivo().length === 0) {
          <p class="total-empty-hint">
            Agrega alimentos en Desayuno, Almuerzo, Merienda o Cena para ver el análisis diario completo.
          </p>
        }

        <div class="vista-toggle-bar">
          <button
            type="button"
            id="btn-grafico-total"
            [class.vista-btn-activo]="graficoVisible()"
            [class.vista-btn-inactivo]="!graficoVisible()"
            [attr.aria-pressed]="graficoVisible()"
            [attr.aria-label]="graficoVisible() ? 'Ocultar gráfico' : 'Mostrar gráfico'"
            [title]="graficoVisible() ? 'Ocultar gráfico' : 'Mostrar gráfico'"
            (click)="toggleGrafico()"
          >
            <span class="material-symbols-outlined" aria-hidden="true">donut_large</span>
            <span class="btn-label">Gráfico</span>
          </button>
          <button
            type="button"
            id="btn-seccion-total"
            [class.vista-btn-inactivo]="!graficoVisible() && !tablaVisible()"
            [attr.aria-label]="!graficoVisible() && !tablaVisible() ? 'Mostrar gráfico y tablas' : 'Ocultar gráfico y tablas'"
            [title]="!graficoVisible() && !tablaVisible() ? 'Mostrar gráfico y tablas' : 'Ocultar gráfico y tablas'"
            (click)="toggleSeccion()"
          >
            <span class="material-symbols-outlined" aria-hidden="true">
              {{ !graficoVisible() && !tablaVisible() ? 'visibility' : 'visibility_off' }}
            </span>
            <span class="btn-label">Todo</span>
          </button>
          <button
            type="button"
            id="btn-tabla-total"
            [class.vista-btn-activo]="tablaVisible()"
            [class.vista-btn-inactivo]="!tablaVisible()"
            [attr.aria-pressed]="tablaVisible()"
            [attr.aria-label]="tablaLabel()"
            [title]="tablaLabel()"
            (click)="toggleTabla()"
          >
            <span class="material-symbols-outlined" aria-hidden="true">table_chart</span>
            <span class="btn-label">Tablas</span>
          </button>
        </div>

        <div class="total-share-actions contenedor0">
          <button
            type="button"
            class="btn-compartir"
            [attr.data-copied]="copiadoReciente() ? 'true' : null"
            (click)="compartirResultados()"
          >
            <span class="material-symbols-outlined" aria-hidden="true">
              {{ copiadoReciente() ? 'check' : 'share' }}
            </span>
            <span class="btn-label">{{ copiadoReciente() ? 'Copiado' : 'Compartir' }}</span>
          </button>
          <span class="visually-hidden" role="status">{{ estadoCopiaTexto() }}</span>
        </div>

        <section id="seccion0-total" class="seccion-card seccion-card-grafico meal-accent-multi" [class.hidden]="!graficoVisible()">
          <button
            type="button"
            class="seccion-card-header seccion-card-header-toggle"
            [class.is-collapsed]="graficoColapsado()"
            [attr.aria-expanded]="!graficoColapsado()"
            aria-controls="cuerpo-grafico-total"
            (click)="toggleGraficoCard()"
          >
            <span class="seccion-card-title seccion-card-title-with-icon">
              <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">fact_check</span>
              <span id="titulo-grafico-total">Gráfico Nutricional</span>
            </span>
            <span class="seccion-card-header-right">
              <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                {{ graficoColapsado() ? 'expand_more' : 'expand_less' }}
              </span>
            </span>
          </button>
          <div
            id="cuerpo-grafico-total"
            [attr.hidden]="graficoColapsado() ? 'until-found' : null"
            (beforematch)="expandirGraficoCard()"
          >
            <app-donut-chart
              chartKey="total"
              [totales]="totales()"
              [vdr]="vdr()"
              [visible]="graficoVisible() && !graficoColapsado()"
            />
          </div>
        </section>

        <section
          id="seccion1-total"
          class="contenedor0 seccion-tablas-grupo"
          [class.hidden]="!tablaVisible()"
        >
          <div class="tabla-grupo-header">
            <span class="seccion-card-title seccion-card-title-with-icon">
              <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">table_chart</span>
              <span id="titulo-tabla-total">Tablas Nutricionales</span>
            </span>
          </div>
          <div id="tabla-total">
            <app-nutrient-table
              [totales]="totales()"
              [vdr]="vdr()"
              [distribucionVdr]="distribucionVdr()"
              comida="total"
              [items]="store.totalItemsActivo()"
              [mostrarTodos]="false"
              [cdrrSodioMax]="store.cdrrSodioActivo()"
              accentClass="meal-accent-multi"
            />
          </div>
        </section>
      </div>
    </div>
  `,
})
export class TotalPage {
  readonly store = inject(NutritionStore);
  readonly ui = inject(UiOverlay);
  private readonly destroyRef = inject(DestroyRef);

  readonly graficoColapsado = signal<boolean>(false);
  readonly graficoVisible = signal<boolean>(true);
  readonly tablaVisible = signal<boolean>(true);
  readonly copiadoReciente = signal<boolean>(false);
  readonly estadoCopiaTexto = signal<string>('');
  private readonly tablaFueToggled = signal<boolean>(false);
  private copyTimerId: ReturnType<typeof setTimeout> | null = null;

  readonly totales = computed(() => {
    this.store.datosComidas();
    return this.store.calcularComida('total');
  });

  readonly vdr = computed(() => {
    return this.store.vdr() || VDR_BASE;
  });

  readonly distribucionVdr = computed(() => {
    return this.store.distribucionVDR() || DISTRIBUCION_VDR_BASE;
  });

  readonly tablaLabel = computed(() => {
    if (!this.tablaFueToggled() && !this.tablaVisible()) {
      return 'Mostrar tabla';
    }
    return this.tablaVisible() ? 'Ocultar tablas' : 'Mostrar tablas';
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.copyTimerId !== null) {
        clearTimeout(this.copyTimerId);
        this.copyTimerId = null;
      }
    });

    effect(() => {
      const req = this.ui.totalFocusRequest();
      if (!req) return;
      this.tablaFueToggled.set(true);
      this.graficoVisible.set(true);
      this.graficoColapsado.set(false);
      this.tablaVisible.set(true);
    });
  }

  cerrar(): void {
    this.ui.closePage();
  }

  toggleGraficoCard(): void {
    this.graficoColapsado.update((v) => !v);
  }

  expandirGraficoCard(): void {
    this.graficoColapsado.set(false);
  }

  toggleGrafico(): void {
    const next = !this.graficoVisible();
    this.graficoVisible.set(next);
    if (next) this.graficoColapsado.set(false);
  }

  toggleTabla(): void {
    this.tablaFueToggled.set(true);
    this.tablaVisible.update((v) => !v);
  }

  toggleSeccion(): void {
    this.tablaFueToggled.set(true);
    const ambasOcultas = !this.graficoVisible() && !this.tablaVisible();
    this.graficoVisible.set(ambasOcultas);
    this.tablaVisible.set(ambasOcultas);
    if (ambasOcultas) this.graficoColapsado.set(false);
  }

  compartirResultados(): void {
    this.store.compartirResultados('total');
    if (this.copyTimerId !== null) {
      clearTimeout(this.copyTimerId);
    }
    this.copiadoReciente.set(true);
    this.estadoCopiaTexto.set('Resumen nutricional copiado al portapapeles');
    this.copyTimerId = setTimeout(() => {
      this.copiadoReciente.set(false);
      this.estadoCopiaTexto.set('');
      this.copyTimerId = null;
    }, 2200);
  }
}
