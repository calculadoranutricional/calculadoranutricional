import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { normalizarTextoBusqueda } from '../../data/foods.data';
import {
  CATEGORIAS_ESTRUCTURA,
  DISTRIBUCION_VDR_BASE,
  NUTRIENTES_POR_NOMBRE,
  VDR_BASE,
} from '../../data/nutrients.data';
import { EditableInput } from '../../directives/editable-input';
import { Alimento, CategoriaGrupo, ComidaItem, ComidaPersonalizada } from '../../models/nutrition.model';
import { FoodWikiCatalog } from '../../services/food-wiki-catalog';
import { FoodsCatalog } from '../../services/foods-catalog';
import { MealsCatalog } from '../../services/meals-catalog';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import {
  ETIQUETAS_COMIDA_PERSONALIZADA,
  expandirItemsComidaPersonalizada,
  formatearCantidadDisplay,
  MAX_PESO_ALIMENTO_G,
  resumirComidaPersonalizada,
  sanitizarDecimalTexto,
} from '../../utils/custom-meal.utils';
import {
  esCategoriaCompatibleConDieta,
  esComidaCompatibleConDieta,
  esSubcategoriaCompatibleConDieta,
  filtrarAlimentosPorDieta,
} from '../../utils/dietary-preference.utils';
import { FoodWikiSummary } from '../../utils/foodwiki.utils';
import { resolverFichaNutriente } from '../../utils/nutriwiki.utils';
import { DonutChart } from '../donut-chart/donut-chart';
import { ManualEditor } from '../manual-editor/manual-editor';
import { NutrientTable } from '../nutrient-table/nutrient-table';

const ES_COLLATOR = new Intl.Collator('es', { sensitivity: 'base' });
const CATEGORIA_ALIMENTOS_Y_COMIDAS = '__alimentos_y_comidas__';
const SUBCATEGORIA_ALIMENTOS_CREADOS = 'Alimentos';

interface ItemDisplay {
  ref: ComidaItem;
  nombre: string;
  cantidad: string | number;
  unidad: string;
}

type SugerenciaBuscador =
  | { tipo: 'alimento'; alimento: Alimento; trackKey: string }
  | { tipo: 'comida'; comida: ComidaPersonalizada; meta: string; trackKey: string };

const MEAL_ACCENT: Record<string, { color: string; icon: string }> = {
  Desayuno: { color: 'blue', icon: 'bakery_dining' },
  Almuerzo: { color: 'red', icon: 'restaurant' },
  Merienda: { color: 'yellow', icon: 'coffee' },
  Cena: { color: 'green', icon: 'dark_mode' },
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-meal-page',
  imports: [EditableInput, DonutChart, NutrientTable, ManualEditor],
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <div
      id="meal-page"
      class="full-page-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-meal-page"
      tabindex="-1"
      [inert]="ui.activePanel() !== null"
    >
      <div class="barra">
        <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrar()">×</button>
        <h2
          id="titulo-meal-page"
          [class]="'barra-titulo barra-titulo-con-icono ' + cargaAccentClass()"
          [attr.aria-label]="comida() + ' de ' + store.tituloCalculadora()"
        >
          <span class="material-symbols-outlined barra-titulo-icono" aria-hidden="true">{{ iconoComida() }}</span>
          <span class="barra-titulo-texto">{{ store.tituloCalculadora() }}</span>
        </h2>
      </div>

      <div class="full-page-body" [id]="'comida-' + comida()">
        <section class="seccion-card seccion-card-carga" [class]="cargaAccentClass()">
          <button
            type="button"
            class="seccion-card-header seccion-card-header-toggle"
            [class.is-collapsed]="cargaColapsada()"
            [attr.aria-expanded]="!cargaColapsada()"
            [attr.aria-controls]="'cuerpo-carga-' + comida()"
            (click)="toggleCargaCard()"
          >
            <span class="seccion-card-title seccion-card-title-with-icon">
              <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">{{ iconoComida() }}</span>
              <span>Nutrientes y Alimentos</span>
            </span>
            <span class="seccion-card-header-right">
              <span class="seccion-card-count">
                {{ itemsDisplay().length === 1 ? '1 cargado' : itemsDisplay().length + ' cargados' }}
              </span>
              <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                {{ cargaColapsada() ? 'expand_more' : 'expand_less' }}
              </span>
            </span>
          </button>

          <div
            [id]="'cuerpo-carga-' + comida()"
            [attr.hidden]="cargaColapsada() ? 'until-found' : null"
            (beforematch)="expandirCargaCard()"
          >
          <search class="meal-search-group">

          <div class="contenedor-select" [class.select-activo]="categoriaSeleccionada() !== ''">
            <span class="material-symbols-outlined select-icon-left" aria-hidden="true">category</span>
            <select
              [id]="'cat-' + comida()"
              class="select-categorias"
              aria-label="Categoría de alimento"
              [value]="categoriaSeleccionada()"
              (change)="onCategoriaChange($event)"
            >
              <option value="">Todas las categorías</option>
              @if (comidasCompatibles().length > 0 || alimentosPersonalizadosCompatibles().length > 0) {
                <option [value]="categoriaAlimentosYComidas">Alimentos y comidas</option>
              }
              @for (c of categorias(); track c) {
                <option [value]="c">{{ c }}</option>
              }
            </select>
            <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
          </div>

          @if (subcategoriasDisponibles().length > 0) {
            <div class="contenedor-select" [class.select-activo]="subcategoriaSeleccionada() !== ''">
              <span class="material-symbols-outlined select-icon-left" aria-hidden="true">label</span>
              <select
                [id]="'subcat-' + comida()"
                class="select-categorias"
                aria-label="Subcategoría de alimento"
                [value]="subcategoriaSeleccionada()"
                (change)="onSubcategoriaChange($event)"
              >
                <option value="">
                  {{
                    categoriaSeleccionada() === categoriaAlimentosYComidas
                      ? (alimentosPersonalizadosCompatibles().length > 0
                          ? 'Todos los alimentos y comidas'
                          : 'Todos los momentos')
                      : 'Todas las subcategorías'
                  }}
                </option>
                @for (sub of subcategoriasDisponibles(); track sub) {
                  <option [value]="sub">{{ sub }}</option>
                }
              </select>
              <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
            </div>
          }

          <div class="fila-comida">
            <div class="contenedor-buscador">
              <span class="material-symbols-outlined buscador-icon" aria-hidden="true">search</span>
              <label class="visually-hidden" [attr.for]="'buscar-' + comida()">Buscar alimento</label>
              <input
                #buscarEl
                [id]="'buscar-' + comida()"
                type="search"
                role="combobox"
                aria-autocomplete="list"
                [attr.aria-expanded]="buscadorActivo()"
                [attr.aria-controls]="'sugerencias-' + comida()"
                appEditableInput
                [esBuscador]="true"
                [maxDigitos]="20"
                class="input-buscador"
                data-max-digitos="20"
                placeholder="Buscar alimento"
                autocomplete="off"
                (focus)="onBuscarFocus()"
                (click)="onBuscarFocus()"
                (keydown.arrowDown)="onBuscarFocus()"
                (input)="onBuscarInput()"
              />
              <ul
                #sugerenciasEl
                [id]="'sugerencias-' + comida()"
                class="sugerencias-lista"
                (scroll)="onSugerenciasScroll()"
              >
                @if (buscadorActivo() && foodsCatalog.cargando() && sugerencias().length === 0) {
                  <li>
                    <button type="button" disabled>Cargando alimentos...</button>
                  </li>
                } @else if (buscadorActivo() && foodsCatalog.error() && sugerencias().length === 0) {
                  <li>
                    <button type="button" (click)="reintentarCargaAlimentos($event)">
                      {{ foodsCatalog.error() }} Reintentar
                    </button>
                  </li>
                } @else {
                  @for (s of sugerencias(); track s.trackKey) {
                    <li>
                      @if (s.tipo === 'comida') {
                        <button
                          type="button"
                          class="sugerencia-comida-btn"
                          (click)="onSugerenciaClick(s, $event)"
                        >
                          <span class="sugerencia-comida-nombre">{{ s.comida.nombre }}</span>
                          <span class="sugerencia-comida-meta">{{ s.meta }}</span>
                        </button>
                      } @else {
                        <button type="button" (click)="onSugerenciaClick(s, $event)">{{ s.alimento.nombre }}</button>
                      }
                    </li>
                  }
                }
              </ul>
            </div>
            <div class="contenedor-peso">
              <span class="etiqueta-peso" aria-hidden="true">g</span>
              <label class="visually-hidden" [attr.for]="'peso-' + comida()">Peso en gramos</label>
              <input
                #pesoEl
                [id]="'peso-' + comida()"
                type="text"
                inputmode="decimal"
                appEditableInput
                [permitirDecimales]="true"
                class="input-peso"
                placeholder="100"
                autocomplete="off"
                (input)="onPesoInput($event)"
              />
            </div>
          </div>
          </search>

          <div [id]="'lista-' + comida()">
            @if (itemsDisplay().length > 0) {
              <div
                #listaScroll
                class="sin-scrollbar lista-comida-scroll"
                [class.has-scroll]="itemsDisplay().length > 5"
              >
                <table>
                  <caption class="visually-hidden">Alimentos agregados en {{ comida() }}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Nutriente / Alimento</th>
                      <th scope="col">Cantidad</th>
                      <th scope="col">Unidad</th>
                      <th scope="col">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (item of itemsDisplay(); track item.ref) {
                      <tr>
                        <td class="celda-nombre-alimento">
                          <button
                            type="button"
                            class="btn-nombre-alimento"
                            [attr.aria-expanded]="estaInfoExpandida(item.ref)"
                            [attr.aria-label]="'Ver información de ' + item.nombre"
                            (click)="toggleInfoItem(item.ref)"
                          >
                            <span class="btn-nombre-alimento-texto">{{ item.nombre }}</span>
                          </button>
                        </td>
                        <td class="celda-cantidad-editable">
                          <input
                            type="text"
                            inputmode="decimal"
                            enterkeyhint="done"
                            appEditableInput
                            [permitirDecimales]="true"
                            class="input-cantidad-item"
                            [attr.aria-label]="'Cantidad de ' + item.nombre + ' en ' + item.unidad"
                            [value]="item.cantidad"
                            (input)="onPesoInput($event)"
                            (change)="onCantidadItemChange($index, $event)"
                            (keydown.enter)="onCantidadItemEnter($index, $event)"
                            (keydown.escape)="onCantidadItemEscape($index, $event)"
                          />
                        </td>
                        <td>{{ item.unidad }}</td>
                        <td>
                          <button
                            type="button"
                            class="btn-eliminar btn-eliminar-item"
                            [attr.aria-label]="'Eliminar ' + item.nombre"
                            (click)="eliminarItem($index)"
                          >
                            <span aria-hidden="true">×</span>
                          </button>
                        </td>
                      </tr>
                      @if (estaInfoExpandida(item.ref)) {
                        @let resumenAlimento = resumenWikiItem(item.ref);
                        @let infoManual = infoNutrienteManual(item);
                        @let fichaNutriente = fichaNutrienteManual(item);
                        <tr class="descripcion-nutriente descripcion-alimento">
                          <td colspan="4" class="descripcion-nutriente-cell">
                            <div class="descripcion-nutriente-wrap descripcion-alimento-wrap">
                              @if (resumenAlimento) {
                                <p class="descripcion-nutriente-texto">{{ resumenAlimento.shortSummary }}</p>
                                @if (resumenAlimento.benefitHighlight) {
                                  <p class="descripcion-alimento-meta">
                                    <strong>Beneficio:</strong> {{ resumenAlimento.benefitHighlight }}
                                  </p>
                                }
                                @if (resumenAlimento.cautionHighlight) {
                                  <p
                                    class="descripcion-alimento-meta"
                                    [class.descripcion-alimento-alerta]="resumenAlimento.cautionLevel !== 'info'"
                                  >
                                    @if (resumenAlimento.cautionLevel !== 'info') {
                                      <span class="material-symbols-outlined fw-warn-icon" aria-hidden="true">warning</span>
                                    }
                                    <span>
                                      <strong>Precaución:</strong> {{ resumenAlimento.cautionHighlight }}
                                    </span>
                                  </p>
                                }
                                @if (resumenAlimento.allergens.length > 0) {
                                  <p class="descripcion-alimento-meta">
                                    <strong>Alérgenos:</strong> {{ resumenAlimento.allergens.join(' · ') }}
                                  </p>
                                }
                                <button
                                  type="button"
                                  class="btn-abrir-ficha-wiki"
                                  (click)="abrirFichaAlimento(item.ref.alimento.id)"
                                >
                                  <span class="material-symbols-outlined" aria-hidden="true">menu_book</span>
                                  <span>Abrir ficha en Wiki</span>
                                </button>
                              } @else if (item.ref.alimento.esManual) {
                                <p class="descripcion-nutriente-texto">
                                  {{ infoManual?.descripcion || 'Aporte manual directo de nutriente agregado a esta comida.' }}
                                </p>
                                @if (infoManual?.beneficio) {
                                  <p class="descripcion-alimento-meta">
                                    <strong>Beneficio:</strong> {{ infoManual!.beneficio }}
                                  </p>
                                }
                                @if (infoManual?.precaucion) {
                                  <p
                                    class="descripcion-alimento-meta"
                                    [class.descripcion-alimento-alerta]="(infoManual!.nivelPrecaucion ?? 'info') !== 'info'"
                                  >
                                    @if ((infoManual!.nivelPrecaucion ?? 'info') !== 'info') {
                                      <span class="material-symbols-outlined fw-warn-icon" aria-hidden="true">warning</span>
                                    }
                                    <span>
                                      <strong>Precaución:</strong> {{ infoManual!.precaucion }}
                                    </span>
                                  </p>
                                }
                                @if (fichaNutriente) {
                                  <button
                                    type="button"
                                    class="btn-abrir-ficha-wiki"
                                    (click)="abrirFichaNutriente(item.nombre)"
                                  >
                                    <span class="material-symbols-outlined" aria-hidden="true">menu_book</span>
                                    <span>Abrir ficha en Wiki</span>
                                  </button>
                                }
                              } @else if (foodWikiCatalog.cargando() && !item.ref.alimento.esPersonalizado) {
                                <p class="descripcion-alimento-meta">Cargando resumen del alimento…</p>
                              } @else if (!item.ref.alimento.esPersonalizado && item.ref.alimento.id) {
                                <p class="descripcion-nutriente-texto">
                                  Información detallada de origen, beneficios, precauciones y fuentes oficiales disponible en la Wiki de Alimentos.
                                </p>
                                <button
                                  type="button"
                                  class="btn-abrir-ficha-wiki"
                                  (click)="abrirFichaAlimento(item.ref.alimento.id)"
                                >
                                  <span class="material-symbols-outlined" aria-hidden="true">menu_book</span>
                                  <span>Abrir ficha en Wiki</span>
                                </button>
                              } @else {
                                <p class="descripcion-nutriente-texto">
                                  Alimento personalizado. Podés consultar su perfil de nutrientes en las tablas de composición inferiores.
                                </p>
                              }
                            </div>
                          </td>
                        </tr>
                      }
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
          @if (items().length > 0) {
            <div class="divisor-box">
              <button
                type="button"
                class="btn-divisor-revertir"
                [disabled]="!tieneDivisionRevertible()"
                title="Revertir última división"
                (click)="revertirDivision()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">undo</span>
                <span>Revertir</span>
              </button>
              <label class="visually-hidden" [attr.for]="'divisor-' + comida()">
                Dividir comida entre
              </label>
              <input
                #divisorEl
                type="text"
                inputmode="decimal"
                appEditableInput
                [soloEnteros]="true"
                [maxDigitos]="3"
                [id]="'divisor-' + comida()"
                class="input-dividir"
                placeholder="Dividir entre..."
                autocomplete="off"
              />
              <button
                type="button"
                class="btn-divisor-aplicar"
                (click)="dividirAlimentos()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">call_split</span>
                <span>Aplicar</span>
              </button>
            </div>

            <div class="meal-secondary-actions">
              <button
                type="button"
                [id]="'btn-guardar-como-comida-' + comida()"
                class="btn-secundario btn-guardar-como-comida"
                (click)="guardarComoComida()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">bookmark_add</span>
                <span>Guardar como comida o alimento</span>
              </button>
              <button
                type="button"
                class="btn-secundario btn-compartir-perfiles"
                (click)="compartirAlimentos()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">group_add</span>
                <span>Compartir comida entre perfiles</span>
              </button>
            </div>

            <div class="vista-toggle-bar">
              <button
                type="button"
                [id]="'btn-grafico-' + comida()"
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
                [id]="'btn-seccion-' + comida()"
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
                [id]="'btn-tabla-' + comida()"
                [class.vista-btn-activo]="tablaVisible()"
                [class.vista-btn-inactivo]="!tablaVisible()"
                [attr.aria-pressed]="tablaVisible()"
                [attr.aria-label]="tablaVisible() ? 'Ocultar tablas' : 'Mostrar tablas'"
                [title]="tablaVisible() ? 'Ocultar tablas' : 'Mostrar tablas'"
                (click)="toggleTabla()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">table_chart</span>
                <span class="btn-label">Tablas</span>
              </button>
            </div>
          }
          </div>
        </section>

        <div class="contenedor0" [class.hidden]="items().length === 0">

          <section
            [id]="'seccion0-' + comida()"
            [class]="'seccion-card seccion-card-grafico ' + cargaAccentClass()"
            [class.hidden]="!graficoVisible()"
          >
            <button
              type="button"
              class="seccion-card-header seccion-card-header-toggle"
              [class.is-collapsed]="graficoColapsado()"
              [attr.aria-expanded]="!graficoColapsado()"
              [attr.aria-controls]="'cuerpo-grafico-' + comida()"
              (click)="toggleGraficoCard()"
            >
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">{{ iconoComida() }}</span>
                <span [id]="'titulo-grafico-' + comida()">Gráfico Nutricional</span>
              </span>
              <span class="seccion-card-header-right">
                <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                  {{ graficoColapsado() ? 'expand_more' : 'expand_less' }}
                </span>
              </span>
            </button>
            <div
              [id]="'cuerpo-grafico-' + comida()"
              [attr.hidden]="graficoColapsado() ? 'until-found' : null"
              (beforematch)="expandirGraficoCard()"
            >
              <app-donut-chart
                [chartKey]="comida()"
                [totales]="totales()"
                [vdr]="vdr()"
                [visible]="items().length > 0 && graficoVisible() && !graficoColapsado()"
              />
            </div>
          </section>

          <section
            [id]="'seccion1-' + comida()"
            class="seccion-tablas-grupo"
            [class.hidden]="!tablaVisible()"
          >
            <div [class]="'tabla-grupo-header ' + cargaAccentClass()">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">{{ iconoComida() }}</span>
                <span [id]="'titulo-tabla-' + comida()" [class.hidden]="modoManual()">
                  Tablas Nutricionales
                </span>
                <span [id]="'titulo-editor-' + comida()" [class.hidden]="!modoManual()">
                  Editor Manual
                </span>
              </span>
              @if (modoManual()) {
                <button
                  type="button"
                  [id]="'btn-volver-tabla-' + comida()"
                  class="tabla-editor-volver"
                  aria-label="Volver a tablas nutricionales"
                  (click)="cerrarModoManual()"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>
                  <span>Tablas</span>
                </button>
              }
            </div>
            @if (!modoManual()) {
              <div class="tabla-actions-bar">
                <button
                  type="button"
                  [id]="'btn-nutrientes-' + comida()"
                  [class.vista-btn-activo]="mostrarTodos()"
                  [class.vista-btn-inactivo]="!mostrarTodos()"
                  [attr.aria-pressed]="mostrarTodos()"
                  [attr.aria-label]="mostrarTodos() ? 'Ocultar nutrientes vacíos' : 'Mostrar todos los nutrientes'"
                  [title]="mostrarTodos() ? 'Ocultar nutrientes vacíos' : 'Mostrar todos los nutrientes'"
                  (click)="toggleNutrientes()"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">checklist</span>
                  <span class="btn-label">Todos</span>
                </button>
                <button
                  type="button"
                  [id]="'btn-aplicar-' + comida()"
                  class="vista-btn-inactivo"
                  aria-label="Agregar nutrientes"
                  title="Agregar nutrientes"
                  (click)="abrirModoManual()"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">edit_note</span>
                  <span class="btn-label">Agregar</span>
                </button>
              </div>
            }
            <div [id]="'tabla-' + comida()" [class.hidden]="modoManual()">
              <app-nutrient-table
                [totales]="totales()"
                [vdr]="vdr()"
                [distribucionVdr]="distribucionVdr()"
                [comida]="comida()"
                [items]="items()"
                [mostrarTodos]="mostrarTodos()"
                [cdrrSodioMax]="store.cdrrSodioActivo()"
                [accentClass]="cargaAccentClass()"
              />
            </div>
            <div [id]="'editor-' + comida()" [class.hidden]="!modoManual()">
              <app-manual-editor
                #manualEditor
                [comida]="comida()"
                [totales]="totales()"
                [vdr]="vdr()"
                [distribucionVdr]="distribucionVdr()"
                [accentClass]="cargaAccentClass()"
                [activo]="modoManual()"
                (aplicarSolicitado)="aplicarDesdeEditor()"
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  `,
})
export class MealPage {
  readonly store = inject(NutritionStore);
  readonly ui = inject(UiOverlay);
  readonly foodsCatalog = inject(FoodsCatalog);
  readonly mealsCatalog = inject(MealsCatalog);
  readonly foodWikiCatalog = inject(FoodWikiCatalog);
  private readonly platformId = inject(PLATFORM_ID);

  readonly categoriaAlimentosYComidas = CATEGORIA_ALIMENTOS_Y_COMIDAS;
  readonly comida = input.required<string>();

  private readonly buscarRef = viewChild<ElementRef<HTMLInputElement>>('buscarEl');
  private readonly sugerenciasRef = viewChild<ElementRef<HTMLUListElement>>('sugerenciasEl');
  private readonly pesoRef = viewChild<ElementRef<HTMLInputElement>>('pesoEl');
  private readonly divisorRef = viewChild<ElementRef<HTMLInputElement>>('divisorEl');
  private readonly listaScrollRef = viewChild<ElementRef<HTMLDivElement>>('listaScroll');
  private readonly manualEditorRef = viewChild<ManualEditor>('manualEditor');

  readonly alimentosCompatibles = computed<Alimento[]>(() =>
    filtrarAlimentosPorDieta(
      this.foodsCatalog.alimentos(),
      this.store.preferenciaDieteticaActiva(),
    ),
  );
  readonly alimentosPersonalizadosCompatibles = computed<Alimento[]>(() =>
    filtrarAlimentosPorDieta(
      this.foodsCatalog.alimentosPersonalizados(),
      this.store.preferenciaDieteticaActiva(),
    ),
  );
  readonly comidasCompatibles = computed<ComidaPersonalizada[]>(() => {
    const pref = this.store.preferenciaDieteticaActiva();
    return this.mealsCatalog.comidas().filter((m) => esComidaCompatibleConDieta(m.items, pref));
  });

  readonly gruposCategorias = computed<CategoriaGrupo[]>(() => {
    const pref = this.store.preferenciaDieteticaActiva();
    const mapa = new Map<string, Set<string>>();
    for (const grupo of CATEGORIAS_ESTRUCTURA) {
      if (!esCategoriaCompatibleConDieta(grupo.categoria, pref)) continue;
      const subsCompatibles = grupo.subcategorias.filter((sub) =>
        esSubcategoriaCompatibleConDieta(grupo.categoria, sub, pref),
      );
      mapa.set(grupo.categoria, new Set(subsCompatibles));
    }
    for (const a of this.alimentosCompatibles()) {
      if (!a.categoria) continue;
      let subs = mapa.get(a.categoria);
      if (!subs) {
        subs = new Set<string>();
        mapa.set(a.categoria, subs);
      }
      if (a.subcategoria) {
        subs.add(a.subcategoria);
      }
    }
    return Array.from(mapa.entries(), ([categoria, subs]) => ({
      categoria,
      subcategorias: Array.from(subs).sort((a, b) => ES_COLLATOR.compare(a, b)),
    })).sort((a, b) => ES_COLLATOR.compare(a.categoria, b.categoria));
  });
  readonly categorias = computed<string[]>(() =>
    this.gruposCategorias().map((g) => g.categoria),
  );
  readonly categoriaSeleccionada = signal<string>('');
  readonly subcategoriaSeleccionada = signal<string>('');
  readonly subcategoriasDisponibles = computed<string[]>(() => {
    const cat = this.categoriaSeleccionada();
    if (!cat) return [];
    if (cat === CATEGORIA_ALIMENTOS_Y_COMIDAS) {
      return this.obtenerSubcategoriasAlimentosYComidas();
    }
    return this.gruposCategorias().find((g) => g.categoria === cat)?.subcategorias ?? [];
  });
  readonly buscadorActivo = signal<boolean>(false);
  private readonly poolSugerencias = signal<SugerenciaBuscador[]>([]);
  private readonly limiteSugerencias = signal<number>(10);
  readonly sugerencias = computed<SugerenciaBuscador[]>(() =>
    this.poolSugerencias().slice(0, this.limiteSugerencias()),
  );

  readonly cargaColapsada = signal<boolean>(false);
  readonly graficoColapsado = signal<boolean>(false);
  readonly graficoVisible = signal<boolean>(true);
  readonly tablaVisible = signal<boolean>(true);
  readonly modoManual = signal<boolean>(false);
  readonly infoExpandidaItems = signal<ReadonlySet<ComidaItem>>(new Set());

  readonly cargaAccentClass = computed(() => {
    const meta = MEAL_ACCENT[this.comida()];
    return meta ? `meal-accent-${meta.color}` : 'meal-accent-blue';
  });

  readonly iconoComida = computed(() => {
    return (MEAL_ACCENT[this.comida()] || { icon: 'restaurant' }).icon;
  });

  constructor() {
    if (isPlatformBrowser(this.platformId) && !this.foodsCatalog.cargado()) {
      void this.foodsCatalog.cargarAlimentos();
    }
    if (isPlatformBrowser(this.platformId) && !this.foodWikiCatalog.cargado()) {
      void this.foodWikiCatalog.cargarResumenes();
    }

    effect(() => {
      const alimentos = this.alimentosCompatibles();
      this.store.preferenciaDieteticaActiva();
      if (alimentos.length === 0) {
        untracked(() => {
          this.poolSugerencias.set([]);
        });
        return;
      }
      untracked(() => {
        const catActual = this.categoriaSeleccionada();
        if (catActual && catActual !== CATEGORIA_ALIMENTOS_Y_COMIDAS) {
          const grupo = this.gruposCategorias().find((g) => g.categoria === catActual);
          if (!grupo) {
            this.categoriaSeleccionada.set('');
            this.subcategoriaSeleccionada.set('');
          } else {
            const subActual = this.subcategoriaSeleccionada();
            if (subActual && !grupo.subcategorias.includes(subActual)) {
              this.subcategoriaSeleccionada.set('');
            }
          }
        } else if (
          catActual === CATEGORIA_ALIMENTOS_Y_COMIDAS &&
          this.comidasCompatibles().length === 0 &&
          this.alimentosPersonalizadosCompatibles().length === 0
        ) {
          this.categoriaSeleccionada.set('');
          this.subcategoriaSeleccionada.set('');
        }
        if (this.buscadorActivo()) {
          const buscar = this.buscarRef()?.nativeElement;
          if (buscar && buscar.value.trim() !== '') {
            this.onBuscarInput();
          } else {
            this.actualizarPoolAleatorio();
          }
        }
      });
    });

    afterRenderEffect(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const count = this.itemsDisplay().length;
      const container = this.listaScrollRef()?.nativeElement;
      if (!container) return;
      if (count <= 5) {
        container.style.maxHeight = '';
        return;
      }
      const table = container.querySelector('table');
      const dataRows = table?.querySelectorAll('tbody tr:not(.descripcion-alimento)');
      const fifthRow = dataRows?.[4];
      if (!table || !fifthRow) return;
      const tableTop = table.getBoundingClientRect().top;
      const fifthBottom = fifthRow.getBoundingClientRect().bottom;
      const exactHeight = fifthBottom - tableTop;
      if (exactHeight > 0) {
        container.style.maxHeight = `${Math.round(exactHeight)}px`;
      }
    });
  }

  estaInfoExpandida(item: ComidaItem): boolean {
    return this.infoExpandidaItems().has(item);
  }

  toggleInfoItem(item: ComidaItem): void {
    this.infoExpandidaItems.update((prev) => {
      const next = new Set(prev);
      if (next.has(item)) next.delete(item);
      else next.add(item);
      return next;
    });
  }

  resumenWikiItem(item: ComidaItem): FoodWikiSummary | null {
    if (item.alimento.esManual || item.alimento.esPersonalizado) return null;
    return this.foodWikiCatalog.obtenerResumen(item.alimento.id);
  }

  infoNutrienteManual(item: ItemDisplay) {
    if (!item.ref.alimento.esManual) return null;
    const nombre = item.nombre.trim();
    return Object.hasOwn(NUTRIENTES_POR_NOMBRE, nombre) ? NUTRIENTES_POR_NOMBRE[nombre] : null;
  }

  fichaNutrienteManual(item: ItemDisplay) {
    if (!item.ref.alimento.esManual) return null;
    return resolverFichaNutriente(item.nombre);
  }

  abrirFichaAlimento(foodId: string | undefined): void {
    if (!foodId) return;
    this.ui.openFoodWiki(foodId, true);
  }

  abrirFichaNutriente(nombre: string): void {
    this.ui.openNutriWiki(nombre, true);
  }

  readonly items = computed(() => {
    return this.store.datosComidas()[this.comida()] || [];
  });

  readonly itemsDisplay = computed<ItemDisplay[]>(() => {
    return this.items().map((entry) => {
      const { alimento, peso } = entry;
      if (alimento?.esManual && alimento.displayManual) {
        const partes = alimento.displayManual.trim().split(' ');
        const unidad = partes.pop() || '';
        const cantidad = partes.pop() || '';
        const nombre = partes.join(' ');
        return { ref: entry, nombre, cantidad, unidad };
      }
      return {
        ref: entry,
        nombre: alimento.nombre,
        cantidad: formatearCantidadDisplay(peso),
        unidad: alimento.unidad || 'g',
      };
    });
  });

  readonly totales = computed(() => {
    this.items();
    return this.store.calcularComida(this.comida());
  });

  readonly vdr = computed(() => {
    return this.store.vdr() || VDR_BASE;
  });

  readonly distribucionVdr = computed(() => {
    return this.store.distribucionVDR() || DISTRIBUCION_VDR_BASE;
  });

  readonly mostrarTodos = computed(() => {
    return !!this.store.mostrarTodosLosNutrientes()[this.comida()];
  });

  readonly tieneDivisionRevertible = computed(() => {
    return (this.store.datosOriginalesActivo()[this.comida()]?.length ?? 0) > 0;
  });

  cerrar(): void {
    this.ui.closePage();
  }

  private obtenerSubcategoriasAlimentosYComidas(): string[] {
    const subs: string[] = [];
    if (this.alimentosPersonalizadosCompatibles().length > 0) {
      subs.push(SUBCATEGORIA_ALIMENTOS_CREADOS);
    }
    const comidas = this.comidasCompatibles();
    for (const tag of ETIQUETAS_COMIDA_PERSONALIZADA) {
      if (comidas.some((m) => m.etiqueta === tag)) {
        subs.push(tag);
      }
    }
    return subs;
  }

  onCategoriaChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.categoriaSeleccionada.set(val);
    const subs =
      val === CATEGORIA_ALIMENTOS_Y_COMIDAS
        ? this.obtenerSubcategoriasAlimentosYComidas()
        : val
          ? (this.gruposCategorias().find((g) => g.categoria === val)?.subcategorias ?? [])
          : [];
    if (!subs.includes(this.subcategoriaSeleccionada())) {
      this.subcategoriaSeleccionada.set('');
    }
    if (
      this.buscadorActivo() ||
      this.poolSugerencias().length > 0 ||
      (this.buscarRef()?.nativeElement.value || '').trim()
    ) {
      this.onBuscarInput();
    }
  }

  onSubcategoriaChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.subcategoriaSeleccionada.set(val);
    if (
      this.buscadorActivo() ||
      this.poolSugerencias().length > 0 ||
      (this.buscarRef()?.nativeElement.value || '').trim()
    ) {
      this.onBuscarInput();
    }
  }

  onBuscarFocus(): void {
    const buscar = this.buscarRef()?.nativeElement;
    if (!buscar) return;
    this.buscadorActivo.set(true);
    if (!this.foodsCatalog.cargado() && !this.foodsCatalog.cargando()) {
      void this.foodsCatalog.cargarAlimentos();
    }
    if (buscar.value.trim() === '' && this.poolSugerencias().length === 0) {
      this.actualizarPoolAleatorio();
    }
  }

  onBuscarInput(): void {
    const buscar = this.buscarRef()?.nativeElement;
    if (!buscar) return;
    this.buscadorActivo.set(true);
    const val = normalizarTextoBusqueda(buscar.value || '');
    const cat = this.categoriaSeleccionada();
    const sub = this.subcategoriaSeleccionada();

    if (val === '') {
      this.actualizarPoolAleatorio();
      return;
    }

    const coincidenComidas: { meal: ComidaPersonalizada; rank: number }[] = [];
    const incluirComidas =
      cat === '' ||
      (cat === CATEGORIA_ALIMENTOS_Y_COMIDAS && sub !== SUBCATEGORIA_ALIMENTOS_CREADOS);
    if (incluirComidas) {
      const mealIdx = this.mealsCatalog.searchIndex();
      for (const m of this.comidasCompatibles()) {
        if (cat === CATEGORIA_ALIMENTOS_Y_COMIDAS && sub && m.etiqueta !== sub) continue;
        const meta = mealIdx.get(m);
        const nombreNorm = meta ? meta.norm : normalizarTextoBusqueda(m.nombre);
        if (!nombreNorm.includes(val)) continue;
        let rank = 2;
        if (nombreNorm.startsWith(val)) {
          rank = 0;
        } else {
          const words = meta ? meta.words : nombreNorm.split(/\s+/);
          for (const palabra of words) {
            if (palabra.startsWith(val)) {
              rank = 1;
              break;
            }
          }
        }
        coincidenComidas.push({ meal: m, rank });
      }
      coincidenComidas.sort((a, b) => {
        const diff = a.rank - b.rank;
        if (diff !== 0) return diff;
        return ES_COLLATOR.compare(a.meal.nombre, b.meal.nombre);
      });
    }

    if (cat === CATEGORIA_ALIMENTOS_Y_COMIDAS && sub !== '' && sub !== SUBCATEGORIA_ALIMENTOS_CREADOS) {
      this.poolSugerencias.set(
        coincidenComidas.map(({ meal }) => this.construirSugerenciaComida(meal)),
      );
      this.limiteSugerencias.set(10);
      const lista = this.sugerenciasRef()?.nativeElement;
      if (lista) lista.scrollTop = 0;
      return;
    }

    // Use precomputed searchIndex + ES_COLLATOR so comparator runs without NFD/split allocations.
    const idx = this.foodsCatalog.searchIndex();
    const rankMap = new Map<Alimento, number>();
    const coinciden: Alimento[] = [];

    for (const a of this.alimentosCompatibles()) {
      if (!this.coincideCategoria(a, cat, sub)) continue;
      const meta = idx.get(a);
      const nombreNorm = meta ? meta.norm : normalizarTextoBusqueda(a.nombre);
      if (!nombreNorm.includes(val)) continue;

      let rank = 2;
      if (nombreNorm.startsWith(val)) {
        rank = 0;
      } else {
        const words = meta ? meta.words : nombreNorm.split(/\s+/);
        for (const palabra of words) {
          if (palabra.startsWith(val)) {
            rank = 1;
            break;
          }
        }
      }
      rankMap.set(a, rank);
      coinciden.push(a);
    }

    coinciden.sort((a, b) => {
      const rangoDiff = (rankMap.get(a) ?? 2) - (rankMap.get(b) ?? 2);
      if (rangoDiff !== 0) return rangoDiff;
      return ES_COLLATOR.compare(a.nombre, b.nombre);
    });

    const combinados: SugerenciaBuscador[] = [
      ...coincidenComidas.map(({ meal }) => this.construirSugerenciaComida(meal)),
      ...coinciden.map((alimento) => this.construirSugerenciaAlimento(alimento)),
    ];

    this.poolSugerencias.set(combinados);
    this.limiteSugerencias.set(10);
    const lista = this.sugerenciasRef()?.nativeElement;
    if (lista) lista.scrollTop = 0;
  }

  reintentarCargaAlimentos(event: MouseEvent): void {
    event.stopPropagation();
    void this.foodsCatalog.cargarAlimentos(true);
  }

  onSugerenciasScroll(): void {
    const lista = this.sugerenciasRef()?.nativeElement;
    if (!lista) return;
    if (
      lista.scrollTop + lista.clientHeight >= lista.scrollHeight - 24 &&
      this.limiteSugerencias() < this.poolSugerencias().length
    ) {
      this.limiteSugerencias.update((n) => n + 10);
    }
  }

  private coincideCategoria(alimento: Alimento, cat: string, sub: string): boolean {
    if (!cat) return true;
    if (cat === CATEGORIA_ALIMENTOS_Y_COMIDAS) {
      if (!alimento.esPersonalizado) return false;
      return sub === '' || sub === SUBCATEGORIA_ALIMENTOS_CREADOS;
    }
    if (alimento.categoria !== cat) return false;
    if (sub) return alimento.subcategoria === sub;
    return true;
  }

  private construirSugerenciaAlimento(alimento: Alimento): SugerenciaBuscador {
    return {
      tipo: 'alimento',
      alimento,
      trackKey: `food:${alimento.id || alimento.nombre}`,
    };
  }

  private construirSugerenciaComida(comida: ComidaPersonalizada): SugerenciaBuscador {
    const r = resumirComidaPersonalizada(comida.items);
    const elem = r.cantidadItems === 1 ? '1 elem.' : `${r.cantidadItems} elem.`;
    return {
      tipo: 'comida',
      comida,
      meta: `Comida · ${elem} · ${r.energiaKcal} kcal`,
      trackKey: `meal:${comida.id}`,
    };
  }

  private actualizarPoolAleatorio(): void {
    const cat = this.categoriaSeleccionada();
    const sub = this.subcategoriaSeleccionada();

    if (cat === CATEGORIA_ALIMENTOS_Y_COMIDAS) {
      const comidasFiltradas =
        sub === SUBCATEGORIA_ALIMENTOS_CREADOS
          ? []
          : this.comidasCompatibles()
              .filter((m) => !sub || m.etiqueta === sub)
              .sort((a, b) => {
                const aMatch = a.etiqueta === this.comida() ? 0 : 1;
                const bMatch = b.etiqueta === this.comida() ? 0 : 1;
                if (aMatch !== bMatch) return aMatch - bMatch;
                return ES_COLLATOR.compare(a.nombre, b.nombre);
              });
      const alimentosFiltrados =
        sub !== '' && sub !== SUBCATEGORIA_ALIMENTOS_CREADOS
          ? []
          : [...this.alimentosPersonalizadosCompatibles()].sort((a, b) =>
              ES_COLLATOR.compare(a.nombre, b.nombre),
            );
      this.poolSugerencias.set([
        ...comidasFiltradas.map((m) => this.construirSugerenciaComida(m)),
        ...alimentosFiltrados.map((a) => this.construirSugerenciaAlimento(a)),
      ]);
      this.limiteSugerencias.set(10);
      const lista = this.sugerenciasRef()?.nativeElement;
      if (lista) lista.scrollTop = 0;
      return;
    }

    const base = this.alimentosCompatibles().filter((a) => this.coincideCategoria(a, cat, sub));
    const mezclados = [...base];
    for (let i = mezclados.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mezclados[i], mezclados[j]] = [mezclados[j], mezclados[i]];
    }

    const comidasDestacadas =
      cat === ''
        ? this.comidasCompatibles()
            .filter((m) => m.etiqueta === this.comida() || m.etiqueta === 'General')
            .map((m) => this.construirSugerenciaComida(m))
        : [];

    this.poolSugerencias.set([
      ...comidasDestacadas,
      ...mezclados.map((a) => this.construirSugerenciaAlimento(a)),
    ]);
    this.limiteSugerencias.set(10);
    const lista = this.sugerenciasRef()?.nativeElement;
    if (lista) lista.scrollTop = 0;
  }

  onSugerenciaClick(sugerencia: SugerenciaBuscador, event: MouseEvent): void {
    event.stopPropagation();
    setTimeout(() => this.seleccionarSugerencia(sugerencia), 0);
  }

  onDocumentClick(e: MouseEvent): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const target = e.target as Node | null;
    const buscar = this.buscarRef()?.nativeElement;
    const sugerencias = this.sugerenciasRef()?.nativeElement;
    const peso = this.pesoRef()?.nativeElement;
    if (!buscar || !sugerencias || !peso || !target) return;

    const clickedInside =
      buscar.contains(target) || sugerencias.contains(target) || peso.contains(target);
    if (!clickedInside) {
      buscar.value = '';
      this.buscadorActivo.set(false);
      this.poolSugerencias.set([]);
      this.limiteSugerencias.set(10);
      peso.value = '';
    }
  }

  onPesoInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const original = input.value;
    const limpio = sanitizarDecimalTexto(original);
    if (limpio !== original) {
      const start = input.selectionStart;
      input.value = limpio;
      if (isPlatformBrowser(this.platformId) && start !== null) {
        const diff = original.length - limpio.length;
        const caret = Math.max(0, Math.min(limpio.length, start - Math.max(0, diff)));
        input.setSelectionRange(caret, caret);
      }
    }
  }

  private seleccionarSugerencia(sugerencia: SugerenciaBuscador): void {
    const buscar = this.buscarRef()?.nativeElement;
    const pesoEl = this.pesoRef()?.nativeElement;
    if (!buscar || !pesoEl) return;

    const pesoTexto = sanitizarDecimalTexto(pesoEl.value.trim());

    if (sugerencia.tipo === 'comida') {
      let pesoObjetivo: number | undefined;
      if (pesoTexto !== '') {
        const parsed = parseFloat(pesoTexto);
        if (!Number.isFinite(parsed) || parsed <= 0 || parsed > MAX_PESO_ALIMENTO_G) {
          this.ui.mostrarToast(
            parsed > MAX_PESO_ALIMENTO_G
              ? 'El peso máximo permitido es de 1.000.000 g (1 tonelada).'
              : 'Peso inválido. Ingresá un valor mayor a 0 o dejalo vacío para usar la porción guardada.',
            3200,
            'error',
          );
          setTimeout(() => pesoEl.focus(), 1000);
          return;
        }
        pesoObjetivo = parsed;
      }

      const expandidos = expandirItemsComidaPersonalizada(sugerencia.comida, pesoObjetivo);
      const res = this.store.agregarItemsDeComida(
        this.comida(),
        expandidos,
        sugerencia.comida.nombre,
      );
      if (!res.ok) return;

      buscar.value = '';
      pesoEl.value = '';
      this.buscadorActivo.set(false);
      this.poolSugerencias.set([]);
      this.limiteSugerencias.set(10);
      const elemLabel = res.agregados === 1 ? '1 elemento' : `${res.agregados} elementos`;
      this.ui.mostrarToast(
        `Comida "${sugerencia.comida.nombre}" agregada`,
        3200,
        'exito',
        `${elemLabel} en ${this.comida()}`,
      );
      return;
    }

    const peso = pesoTexto === '' ? 100 : parseFloat(pesoTexto);
    const res = this.store.agregarAlimento(this.comida(), sugerencia.alimento, peso);

    if (!res.ok) {
      if (res.focusPeso) {
        setTimeout(() => pesoEl.focus(), 1000);
      }
      return;
    }

    buscar.value = '';
    pesoEl.value = '';
    this.buscadorActivo.set(false);
    this.poolSugerencias.set([]);
    this.limiteSugerencias.set(10);
  }

  guardarComoComida(): void {
    const items = this.items();
    if (items.length === 0) return;
    const comidaActual = this.comida();
    this.ui.mostrarConfirmacion(
      `¿Cómo querés guardar los elementos de ${comidaActual}?`,
      undefined,
      undefined,
      {
        titulo: 'Guardar como comida o alimento',
        tipo: 'info',
        icono: 'bookmark_add',
        accionesOpciones: [
          {
            id: 'alerta-opcion-comida',
            label: 'Guardar como comida',
            description: 'Abre Crear comida conservando cada elemento',
            icon: 'restaurant_menu',
            onSelect: () => {
              this.mealsCatalog.prepararBorradorDesdeComida(comidaActual, items);
              this.ui.openPanel('custom-meal');
            },
          },
          {
            id: 'alerta-opcion-alimento',
            label: 'Guardar como alimento',
            description: 'Abre Crear alimento con los nutrientes totales',
            icon: 'add_circle',
            onSelect: () => {
              this.foodsCatalog.prepararBorradorDesdeComida(items);
              this.ui.openPanel('custom-food');
            },
          },
        ],
      },
    );
  }

  eliminarItem(index: number): void {
    this.store.eliminarItem(this.comida(), index);
  }

  onCantidadItemChange(index: number, event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.aplicarCantidadItem(index, inputEl);
  }

  onCantidadItemEnter(index: number, event: Event): void {
    const kb = event as KeyboardEvent;
    if (kb.isComposing) return;
    const inputEl = kb.target as HTMLInputElement;
    this.aplicarCantidadItem(index, inputEl);
    inputEl.blur();
  }

  onCantidadItemEscape(index: number, event: Event): void {
    const kb = event as KeyboardEvent;
    if (kb.isComposing) return;
    kb.preventDefault();
    kb.stopPropagation();
    const inputEl = kb.target as HTMLInputElement;
    const actual = this.itemsDisplay()[index];
    if (actual) {
      inputEl.value = String(actual.cantidad);
    }
    inputEl.blur();
  }

  private aplicarCantidadItem(index: number, inputEl: HTMLInputElement): void {
    const displayActual = this.itemsDisplay()[index];
    if (!displayActual) return;
    const textoActual = String(displayActual.cantidad);
    const raw = sanitizarDecimalTexto(inputEl.value.trim());
    const num = parseFloat(raw);

    if (!Number.isFinite(num) || num <= 0) {
      this.ui.mostrarToast('Ingresá una cantidad mayor a 0.', 3200, 'error');
      inputEl.value = textoActual;
      return;
    }

    const numActual = parseFloat(textoActual);
    if (Number.isFinite(numActual) && Math.abs(num - numActual) < 1e-9) {
      inputEl.value = textoActual;
      return;
    }

    const res = this.store.actualizarCantidadItem(this.comida(), index, num);
    if (!res.ok) {
      inputEl.value = textoActual;
      return;
    }

    const actualizado = this.itemsDisplay()[index];
    if (actualizado) {
      inputEl.value = String(actualizado.cantidad);
    }
  }

  toggleCargaCard(): void {
    this.cargaColapsada.update((v) => !v);
  }

  expandirCargaCard(): void {
    this.cargaColapsada.set(false);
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
    this.tablaVisible.update((v) => !v);
  }

  toggleSeccion(): void {
    const ambasOcultas = !this.graficoVisible() && !this.tablaVisible();
    this.graficoVisible.set(ambasOcultas);
    this.tablaVisible.set(ambasOcultas);
    if (ambasOcultas) this.graficoColapsado.set(false);
  }

  toggleNutrientes(): void {
    this.store.toggleMostrarTodosNutrientes(this.comida());
  }

  abrirModoManual(): void {
    this.manualEditorRef()?.resetear();
    this.modoManual.set(true);
  }

  cerrarModoManual(): void {
    this.manualEditorRef()?.resetear();
    this.modoManual.set(false);
  }

  aplicarDesdeEditor(): void {
    if (!this.modoManual()) return;
    this.manualEditorRef()?.aplicarManual();
    this.modoManual.set(false);
  }

  dividirAlimentos(): void {
    const divisorEl = this.divisorRef()?.nativeElement;
    if (!divisorEl) return;
    const res = this.store.dividirAlimentos(this.comida(), divisorEl.value || '');
    if (!res.ok) {
      setTimeout(() => divisorEl.focus(), 1001);
    } else {
      divisorEl.value = '';
    }
  }

  revertirDivision(): void {
    this.store.revertirDivision(this.comida());
  }

  compartirAlimentos(): void {
    this.store.compartirAlimentos(this.comida());
  }
}
