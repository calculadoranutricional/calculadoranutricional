import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { normalizarTextoBusqueda } from '../../data/foods.data';
import {
  CATEGORIAS,
  NUTRIENTES,
  NUTRIENTES_PLANOS,
  SUBCATEGORIAS_POR_CATEGORIA,
} from '../../data/nutrients.data';
import { Alimento, NutrienteInfo } from '../../models/nutrition.model';
import { EditableInput } from '../../directives/editable-input';
import { FoodsCatalog } from '../../services/foods-catalog';
import { OpenFoodFacts } from '../../services/open-food-facts';
import { UiOverlay } from '../../services/ui-overlay';
import { convertir, NUTRIENTE_METADATOS_MAP } from '../../utils/nutrition.utils';
import { OpenFoodFactsDraft } from '../../utils/open-food-facts.utils';

interface BarcodeDetectorResultLike {
  rawValue?: string;
}

interface BarcodeDetectorLike {
  detect(source: ImageBitmapSource): Promise<BarcodeDetectorResultLike[]>;
}

type BarcodeDetectorCtorLike = new (options?: { formats?: string[] }) => BarcodeDetectorLike;

interface FilaCustomFood {
  tipo: 'subtitulo' | 'nutriente';
  subtitulo?: string;
  nutriente?: NutrienteInfo;
  unidades: string[];
  unidadActual: string;
  valorTexto: string;
  esCalculada?: boolean;
  valorCalculado?: string;
  placeholderEnergia?: string;
  visibleFiltro: boolean;
}

interface SubTablaCustomFood {
  titulo?: string;
  filas: FilaCustomFood[];
  visibleFiltro: boolean;
}

interface TablaCustomFood {
  categoria: string;
  icono: string;
  subtablas: SubTablaCustomFood[];
  visibleFiltro: boolean;
}

const CATEGORIA_ICONO: Record<string, string> = {
  'Peso Total': 'scale',
  Macronutrientes: 'pie_chart',
  Micronutrientes: 'science',
  'Nutrientes no esenciales': 'shield',
};

function sanitizarDecimalTexto(raw: string): string {
  let texto = raw.replace(/[^0-9.,]/g, '').replace(',', '.');
  const partes = texto.split('.');
  if (partes.length > 2) {
    texto = `${partes[0]}.${partes.slice(1).join('')}`;
  }
  const [enteros = '', decimales] = texto.split('.');
  const ent = enteros.slice(0, 7);
  if (decimales !== undefined) {
    return `${ent}.${decimales.slice(0, 4)}`;
  }
  return ent;
}

function formatearNumeroInput(valor: number): string {
  if (!Number.isFinite(valor) || valor < 0) return '';
  if (valor === 0) return '0';
  return parseFloat(valor.toFixed(4)).toString();
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-custom-food-modal',
  imports: [EditableInput],
  template: `
    @if (ui.activePanel() === 'custom-food') {
      <div
        id="custom-food"
        class="full-page-overlay full-page-overlay-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-custom-food"
        tabindex="-1"
      >
        <div class="barra">
          <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrar()">×</button>
          <h2 id="titulo-custom-food" class="barra-titulo">
            {{ editandoId() ? 'Editar alimento' : 'Crear alimento' }}
          </h2>
          <button
            type="button"
            class="icon-button btn-guardar-icono"
            aria-label="Guardar alimento"
            title="Guardar alimento"
            (click)="guardarAlimento()"
          >
            <span class="material-symbols-outlined icon" aria-hidden="true">save</span>
          </button>
        </div>

        <div
          #customFoodBody
          class="full-page-body custom-food-body"
          (focusin)="onFormFocusIn($event)"
          (focusout)="onFormFocusOut()"
        >
          @if (foodsCatalog.alimentosPersonalizados().length > 0) {
            <section class="seccion-card meal-accent-multi">
              <button
                type="button"
                class="seccion-card-header seccion-card-header-toggle"
                [class.is-collapsed]="listaGuardadosColapsada()"
                [attr.aria-expanded]="!listaGuardadosColapsada()"
                (click)="toggleListaGuardados()"
              >
                <span class="seccion-card-title seccion-card-title-with-icon">
                  <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                    inventory_2
                  </span>
                  <span>Alimentos creados</span>
                </span>
                <span class="seccion-card-header-right">
                  <span class="seccion-card-count">
                    {{
                      foodsCatalog.alimentosPersonalizados().length === 1
                        ? '1 alimento'
                        : foodsCatalog.alimentosPersonalizados().length + ' alimentos'
                    }}
                  </span>
                  <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                    {{ listaGuardadosColapsada() ? 'expand_more' : 'expand_less' }}
                  </span>
                </span>
              </button>

              <div
                [attr.hidden]="listaGuardadosColapsada() ? 'until-found' : null"
                (beforematch)="listaGuardadosColapsada.set(false)"
              >
                <div class="custom-food-saved-list">
                  @for (item of foodsCatalog.alimentosPersonalizados(); track item.id || item.nombre) {
                    <div
                      class="custom-food-saved-item"
                      [class.is-editing]="editandoId() === item.id"
                    >
                      <div class="custom-food-saved-info">
                        <div class="custom-food-saved-name">{{ item.nombre }}</div>
                        <div class="custom-food-saved-meta">
                          {{ item.categoria || 'Sin categoría' }}@if (item.subcategoria) { · {{ item.subcategoria }} } ·
                          {{ formatearKcalResumen(item) }} kcal / 100 g ·
                          {{ contarNutrientes(item) }} nutrientes
                        </div>
                      </div>
                      <div class="custom-food-saved-actions">
                        <button
                          type="button"
                          class="custom-food-icon-btn"
                          [attr.aria-label]="'Editar ' + item.nombre"
                          [title]="'Editar ' + item.nombre"
                          (click)="cargarParaEditar(item)"
                        >
                          <span class="material-symbols-outlined" aria-hidden="true">edit</span>
                        </button>
                        <button
                          type="button"
                          class="custom-food-icon-btn custom-food-icon-btn-danger"
                          [attr.aria-label]="'Eliminar ' + item.nombre"
                          [title]="'Eliminar ' + item.nombre"
                          (click)="confirmarEliminar(item)"
                        >
                          <span class="material-symbols-outlined" aria-hidden="true">delete</span>
                        </button>
                      </div>
                    </div>
                  }
                </div>
              </div>
            </section>
          }

          @if (!editandoId()) {
            <section class="seccion-card meal-accent-multi custom-food-off-card">
              <div class="seccion-card-header">
                <span class="seccion-card-title seccion-card-title-with-icon">
                  <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                    qr_code_scanner
                  </span>
                  <span>Código de barras</span>
                </span>
                <span class="seccion-card-count">Open Food Facts</span>
              </div>

              <div class="custom-food-off-controls">
                <div class="custom-food-off-input-wrap">
                  <label class="visually-hidden" for="custom-food-barcode">
                    Código de barras (EAN o UPC)
                  </label>
                  <input
                    id="custom-food-barcode"
                    type="text"
                    inputmode="numeric"
                    maxlength="14"
                    class="custom-food-input custom-food-off-barcode-input"
                    placeholder="Código de barras (ej. 3017620422003)"
                    autocomplete="off"
                    [value]="codigoBarras()"
                    (input)="onBarcodeInput($event)"
                    (keydown.enter)="buscarCodigoBarras()"
                  />
                </div>

                <div class="custom-food-off-actions">
                  <button
                    id="btn-buscar-barcode"
                    type="button"
                    class="btn-secundario custom-food-off-btn"
                    [disabled]="offCargando()"
                    (click)="buscarCodigoBarras()"
                  >
                    <span class="material-symbols-outlined" aria-hidden="true">
                      {{ offCargando() ? 'hourglass_top' : 'search' }}
                    </span>
                    <span>{{ offCargando() ? 'Buscando...' : 'Buscar' }}</span>
                  </button>

                  <button
                    id="btn-escanear-camara"
                    type="button"
                    class="btn-secundario custom-food-off-btn"
                    [attr.aria-pressed]="camaraActiva()"
                    [disabled]="offCargando()"
                    (click)="toggleEscanerCamara()"
                  >
                    <span class="material-symbols-outlined" aria-hidden="true">
                      {{ camaraActiva() ? 'stop_circle' : 'photo_camera' }}
                    </span>
                    <span>{{ camaraActiva() ? 'Detener' : 'Cámara' }}</span>
                  </button>

                  @if (soportaBarcodeDetector) {
                    <button
                      id="btn-foto-barcode"
                      type="button"
                      class="btn-secundario custom-food-off-btn"
                      [disabled]="offCargando()"
                      (click)="abrirSelectorFotoBarcode()"
                    >
                      <span class="material-symbols-outlined" aria-hidden="true">image_search</span>
                      <span>Foto</span>
                    </button>
                  }
                </div>
              </div>

              <input
                #barcodeFileInputEl
                type="file"
                accept="image/*"
                capture="environment"
                class="visually-hidden"
                aria-label="Seleccionar foto de código de barras"
                (change)="onBarcodeFotoSelected($event)"
              />

              @if (camaraActiva()) {
                <div class="custom-food-off-camera-wrap">
                  <video
                    #barcodeVideoEl
                    class="custom-food-off-video"
                    autoplay
                    playsinline
                    muted
                    aria-label="Vista previa de cámara para escanear código de barras"
                  ></video>
                  <div class="custom-food-off-camera-guide" aria-hidden="true"></div>
                  <p class="custom-food-hint custom-food-hint-compact">
                    Apuntá al código de barras del envase con buena luz.
                  </p>
                </div>
              }

              @if (camaraError()) {
                <div class="custom-food-error" role="status">
                  <span class="material-symbols-outlined" aria-hidden="true">videocam_off</span>
                  <span>{{ camaraError() }}</span>
                </div>
              }

              @if (offError()) {
                <div class="custom-food-error" role="alert">
                  <span class="material-symbols-outlined" aria-hidden="true">error</span>
                  <span>{{ offError() }}</span>
                </div>
              }

              @if (offResultado(); as draft) {
                <div class="custom-food-off-banner" role="status">
                  <div class="custom-food-off-banner-head">
                    <span class="material-symbols-outlined" aria-hidden="true">check_circle</span>
                    <div class="custom-food-off-banner-title">
                      <strong>{{ draft.nombre }}</strong>
                      <span>
                        Código {{ draft.codigo }}@if (draft.cantidadEnvase) { · Envase {{ draft.cantidadEnvase }} } ·
                        {{ draft.nutrientesDetectados }}
                        {{ draft.nutrientesDetectados === 1 ? 'nutriente importado' : 'nutrientes importados' }}
                        (por 100 g)
                      </span>
                    </div>
                  </div>

                  @for (adv of draft.advertencias; track adv) {
                    <p class="custom-food-off-note custom-food-off-note-warn">
                      <span class="material-symbols-outlined" aria-hidden="true">warning</span>
                      <span>{{ adv }}</span>
                    </p>
                  }

                  @for (nota of draft.notas; track nota) {
                    <p class="custom-food-off-note">
                      <span class="material-symbols-outlined" aria-hidden="true">info</span>
                      <span>{{ nota }}</span>
                    </p>
                  }

                  @if (draft.omitidos.length > 0) {
                    <p class="custom-food-off-note">
                      <span class="material-symbols-outlined" aria-hidden="true">filter_alt</span>
                      <span>Omitidos fuera del esquema: {{ draft.omitidos.join(', ') }}.</span>
                    </p>
                  }
                </div>
              } @else if (!camaraActiva() && !offError() && !camaraError()) {
                <p class="custom-food-hint">
                  Buscá un producto por código de barras para pre-cargar nombre y nutrientes desde Open Food Facts y revisarlos antes de guardar.
                </p>
              }
            </section>
          }

          <section class="seccion-card meal-accent-multi">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                  add_circle
                </span>
                <span>{{ editandoId() ? 'Editando alimento' : 'Datos del alimento' }}</span>
              </span>
              @if (editandoId()) {
                <button
                  type="button"
                  class="custom-food-inline-link"
                  (click)="cancelarEdicion()"
                >
                  Nuevo alimento
                </button>
              }
            </div>

            <div class="custom-food-form-grid">
              <div class="custom-food-field">
                <label class="custom-food-label" for="custom-food-nombre">Nombre del alimento</label>
                <input
                  #nombreInputEl
                  id="custom-food-nombre"
                  type="text"
                  class="custom-food-input"
                  maxlength="80"
                  placeholder="Ej. Leche en polvo fortificada"
                  autocomplete="off"
                  [value]="nombre()"
                  (input)="onNombreInput($event)"
                />
              </div>

              <div class="custom-food-field">
                <label class="custom-food-label" for="custom-food-porcion">Porción de la etiqueta (g)</label>
                <div class="custom-food-portion-wrap">
                  <input
                    id="custom-food-porcion"
                    type="text"
                    inputmode="decimal"
                    class="custom-food-input custom-food-input-num"
                    placeholder="100"
                    [value]="porcionTexto()"
                    (input)="onPorcionInput($event)"
                  />
                  <span class="custom-food-portion-unit">g</span>
                </div>
              </div>

              <div class="custom-food-field-full custom-food-form-subgrid">
                <div class="custom-food-field">
                  <label class="custom-food-label" for="custom-food-categoria">Categoría</label>
                  <div class="contenedor-select custom-food-select-wrap" [class.select-activo]="categoria() !== ''">
                    <span class="material-symbols-outlined select-icon-left" aria-hidden="true">category</span>
                    <select
                      id="custom-food-categoria"
                      class="select-categorias"
                      [value]="categoria()"
                      (change)="onCategoriaChange($event)"
                    >
                      <option value="" [selected]="categoria() === ''">Seleccioná una categoría</option>
                      @for (cat of categorias; track cat) {
                        <option [value]="cat" [selected]="cat === categoria()">{{ cat }}</option>
                      }
                    </select>
                    <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
                  </div>
                </div>

                <div class="custom-food-field">
                  <label class="custom-food-label" for="custom-food-subcategoria">Subcategoría (opcional)</label>
                  <div
                    class="contenedor-select custom-food-select-wrap"
                    [class.select-activo]="subcategoria() !== ''"
                  >
                    <span class="material-symbols-outlined select-icon-left" aria-hidden="true">label</span>
                    <select
                      id="custom-food-subcategoria"
                      class="select-categorias"
                      [disabled]="subcategoriasDisponibles().length === 0"
                      [value]="subcategoria()"
                      (change)="onSubcategoriaChange($event)"
                    >
                      <option value="" [selected]="subcategoria() === ''">
                        {{
                          subcategoriasDisponibles().length === 0
                            ? 'Elegí primero una categoría'
                            : 'General (sin subcategoría)'
                        }}
                      </option>
                      @for (sub of subcategoriasDisponibles(); track sub) {
                        <option [value]="sub" [selected]="sub === subcategoria()">{{ sub }}</option>
                      }
                    </select>
                    <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
                  </div>
                </div>
              </div>
            </div>

            <p class="custom-food-hint">
              @if (porcionNumero() === 100) {
                Ingresá los nutrientes por cada 100 g de alimento.
              } @else {
                Ingresá los valores de tu porción de {{ porcionTexto() }} g; se guardarán normalizados cada 100 g.
              }
            </p>

            @if (errorMensaje()) {
              <div class="custom-food-error" role="alert">
                <span class="material-symbols-outlined" aria-hidden="true">error</span>
                <span>{{ errorMensaje() }}</span>
              </div>
            }
          </section>

          <section class="seccion-card meal-accent-multi">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                  analytics
                </span>
                <span>Nutrientes por 100 g</span>
              </span>
              <span class="seccion-card-count">
                {{ resumen().cargados }} / {{ totalNutrientesEditables }} nutrientes
              </span>
            </div>

            <div class="custom-food-summary-grid custom-meal-summary-grid">
              <div class="custom-food-summary-stat">
                <span class="custom-food-summary-label">Energía total</span>
                <strong class="custom-food-summary-value">{{ resumen().energiaKcal }} kcal</strong>
              </div>
              <div class="custom-food-summary-stat">
                <span class="custom-food-summary-label">Proteínas</span>
                <strong class="custom-food-summary-value">{{ resumen().proteinasG }} g</strong>
              </div>
              <div class="custom-food-summary-stat">
                <span class="custom-food-summary-label">Carbohidratos</span>
                <strong class="custom-food-summary-value">{{ resumen().carbohidratosG }} g</strong>
              </div>
              <div class="custom-food-summary-stat">
                <span class="custom-food-summary-label">Grasas</span>
                <strong class="custom-food-summary-value">{{ resumen().grasasG }} g</strong>
              </div>
            </div>

            @if (mostrarBotonCalcularEnergia()) {
              <button
                type="button"
                class="btn-secundario custom-food-calc-btn"
                (click)="autocalcularEnergia()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">calculate</span>
                <span>Usar energía calculada ({{ energiaEstimadaPorPorcion() }} kcal por porción)</span>
              </button>
            }
          </section>

          <section class="seccion-tablas-grupo custom-food-manual-section">
            <div class="tabla-grupo-header meal-accent-multi">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                  edit_note
                </span>
                <span>Editor Manual</span>
              </span>
            </div>

          <search class="editor-search-wrap">
            <span class="material-symbols-outlined editor-search-icon" aria-hidden="true">search</span>
            <label class="visually-hidden" for="buscar-nutriente-custom-food">Buscar nutriente</label>
            <input
              #filtroInputEl
              id="buscar-nutriente-custom-food"
              type="search"
              class="editor-search-input"
              [value]="filtroTexto()"
              placeholder="Buscar nutriente"
              autocomplete="off"
              (input)="onFiltroInput($event)"
              (keydown.escape)="limpiarFiltro(true)"
            />
            @if (filtroTexto()) {
              <button
                type="button"
                class="editor-search-clear custom-food-search-clear"
                aria-label="Limpiar búsqueda"
                title="Limpiar búsqueda"
                (click)="limpiarFiltro(true)"
              >
                <span class="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            }
          </search>

          @if (tieneFiltroActivo() && !hayCoincidencias()) {
            <div class="editor-search-empty">
              <p>No se encontraron nutrientes para «{{ filtroTexto().trim() }}».</p>
              <button type="button" class="btn-secundario" (click)="limpiarFiltro(true)">
                Mostrar todos
              </button>
            </div>
          }

          @for (tabla of tablas(); track tabla.categoria) {
            <section
              class="seccion-card meal-accent-multi"
              [class.hidden]="!tabla.visibleFiltro"
            >
              <button
                type="button"
                class="seccion-card-header seccion-card-header-toggle"
                [class.is-collapsed]="!tieneFiltroActivo() && cardsColapsadas()[tabla.categoria]"
                [attr.aria-expanded]="tieneFiltroActivo() || !cardsColapsadas()[tabla.categoria]"
                (click)="toggleCard(tabla.categoria)"
              >
                <span class="seccion-card-title seccion-card-title-with-icon">
                  <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                    {{ tabla.icono }}
                  </span>
                  <span>{{ tabla.categoria }}</span>
                </span>
                <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                  {{
                    !tieneFiltroActivo() && cardsColapsadas()[tabla.categoria]
                      ? 'expand_more'
                      : 'expand_less'
                  }}
                </span>
              </button>

              <div
                [attr.hidden]="!tieneFiltroActivo() && cardsColapsadas()[tabla.categoria] ? 'until-found' : null"
                (beforematch)="expandirCard(tabla.categoria)"
              >
                @for (sub of tabla.subtablas; track sub.titulo || $index) {
                  <table class="custom-food-table" [class.hidden]="!sub.visibleFiltro">
                    <caption class="visually-hidden">
                      {{ sub.titulo ? tabla.categoria + ' — ' + sub.titulo : tabla.categoria }}
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Nutriente</th>
                        <th scope="col">Cantidad</th>
                        <th scope="col">Unidad</th>
                      </tr>
                    </thead>
                    <tbody>
                      @if (sub.titulo) {
                        <tr>
                          <td colspan="3" class="tabla-categoria">
                            <button
                              type="button"
                              class="tabla-categoria-btn"
                              [attr.aria-expanded]="
                                tieneFiltroActivo() ||
                                !subColapsadas()[tabla.categoria + ':' + sub.titulo]
                              "
                              (click)="toggleSubtabla(tabla.categoria + ':' + sub.titulo)"
                            >
                              <span>{{ sub.titulo }}</span>
                              <span class="material-symbols-outlined tabla-sub-chevron" aria-hidden="true">
                                {{
                                  !tieneFiltroActivo() &&
                                  subColapsadas()[tabla.categoria + ':' + sub.titulo]
                                    ? 'expand_more'
                                    : 'expand_less'
                                }}
                              </span>
                            </button>
                          </td>
                        </tr>
                      }
                      @for (
                        fila of sub.filas;
                        track fila.tipo === 'subtitulo' ? 's:' + fila.subtitulo : 'n:' + fila.nutriente!.nombre
                      ) {
                        @if (fila.tipo === 'subtitulo') {
                          <tr
                            [class.hidden]="
                              !fila.visibleFiltro ||
                              (!tieneFiltroActivo() &&
                                !!sub.titulo &&
                                !!subColapsadas()[tabla.categoria + ':' + sub.titulo])
                            "
                          >
                            <td colspan="3" class="tabla-subcategoria">
                              {{ fila.subtitulo }}
                            </td>
                          </tr>
                        } @else if (fila.nutriente; as n) {
                          <tr
                            [class.hidden]="
                              !fila.visibleFiltro ||
                              (!tieneFiltroActivo() &&
                                !!sub.titulo &&
                                !!subColapsadas()[tabla.categoria + ':' + sub.titulo])
                            "
                          >
                            <td>{{ n.nombre }}</td>
                            <td>
                              @if (fila.esCalculada) {
                                <div
                                  class="w-full editor-celda-calculada"
                                  [attr.data-nutriente-calculado]="n.nombre"
                                  title="Se calcula automáticamente como porción menos agua"
                                >
                                  {{ fila.valorCalculado }}
                                </div>
                              } @else {
                                <input
                                  type="text"
                                  inputmode="decimal"
                                  enterkeyhint="next"
                                  appEditableInput
                                  [permitirDecimales]="true"
                                  class="tabla-num-input"
                                  [attr.data-nutriente]="n.nombre"
                                  [attr.aria-label]="n.nombre + ' por porción'"
                                  [placeholder]="fila.placeholderEnergia || '0.00'"
                                  [value]="fila.valorTexto"
                                  (input)="onValorInput($event, n)"
                                />
                              }
                            </td>
                            <td>
                              <select
                                class="select-editor"
                                [attr.aria-label]="'Unidad de ' + n.nombre"
                                [attr.data-unidad]="n.nombre"
                                [value]="fila.unidadActual"
                                (change)="onUnidadChange($event, n)"
                              >
                                @for (u of fila.unidades; track u) {
                                  <option [value]="u" [selected]="u === fila.unidadActual">{{ u }}</option>
                                }
                              </select>
                            </td>
                          </tr>
                        }
                      }
                    </tbody>
                  </table>
                }
              </div>
            </section>
          }
          </section>

        </div>

        <div
          class="editor-floating-dock custom-food-floating-dock"
          [class.is-visible]="mostrarDock()"
          [attr.aria-hidden]="!mostrarDock()"
          [style.transform]="dockTransform()"
          role="region"
          aria-label="Acciones rápidas del creador de alimentos"
        >
          <div class="editor-dock-info">
            <div class="editor-dock-title">
              @if (resumen().cargados > 0) {
                {{
                  resumen().cargados === 1
                    ? '1 nutriente cargado'
                    : resumen().cargados + ' nutrientes cargados'
                }}
              } @else if (nutrienteEnfocado()) {
                {{ nutrienteEnfocado() }}
              } @else if (nombre().trim()) {
                {{ nombre().trim() }}
              } @else {
                {{ editandoId() ? 'Editando alimento' : 'Nuevo alimento' }}
              }
            </div>
            <div class="editor-dock-subtitle">
              @if (resumen().cargados > 0 || resumen().energiaPor100 > 0) {
                {{ resumen().energiaPor100 }} kcal · {{ resumen().solidosPor100 }} g sólidos / 100 g
              } @else if (nutrienteEnfocado()) {
                Ingresá el valor por porción de {{ porcionNumero() }} g
              } @else {
                Completá los datos para guardar
              }
            </div>
          </div>

          <div class="editor-dock-actions">
            @if (tieneCambios()) {
              <button
                type="button"
                class="editor-dock-btn-clear"
                [attr.aria-label]="editandoId() ? 'Cancelar edición' : 'Limpiar formulario'"
                [title]="editandoId() ? 'Cancelar edición' : 'Limpiar formulario'"
                (mousedown)="$event.preventDefault()"
                (click)="editandoId() ? cancelarEdicion() : resetearFormulario()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            }
            <button
              id="btn-guardar-custom-food"
              type="button"
              class="editor-dock-btn-apply"
              [disabled]="!tieneCambios()"
              (mousedown)="$event.preventDefault()"
              (click)="guardarAlimento()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">check</span>
              <span>{{ editandoId() ? 'Actualizar' : 'Guardar' }}</span>
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class CustomFoodModal {
  readonly ui = inject(UiOverlay);
  readonly foodsCatalog = inject(FoodsCatalog);
  private readonly off = inject(OpenFoodFacts);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private readonly bodyRef = viewChild<ElementRef<HTMLDivElement>>('customFoodBody');
  private readonly nombreInputRef = viewChild<ElementRef<HTMLInputElement>>('nombreInputEl');
  private readonly filtroInputRef = viewChild<ElementRef<HTMLInputElement>>('filtroInputEl');
  private readonly videoRef = viewChild<ElementRef<HTMLVideoElement>>('barcodeVideoEl');
  private readonly barcodeFileInputRef = viewChild<ElementRef<HTMLInputElement>>('barcodeFileInputEl');

  readonly soportaBarcodeDetector =
    isPlatformBrowser(this.platformId) &&
    typeof window !== 'undefined' &&
    'BarcodeDetector' in window;

  readonly categorias = CATEGORIAS;
  readonly totalNutrientesEditables = NUTRIENTES_PLANOS.filter(
    (n) => n.nombre !== 'Sólidos totales',
  ).length;

  readonly editandoId = signal<string | null>(null);
  readonly nombre = signal<string>('');
  readonly categoria = signal<string>('');
  readonly subcategoria = signal<string>('');
  readonly subcategoriasDisponibles = computed<string[]>(
    () => SUBCATEGORIAS_POR_CATEGORIA[this.categoria()] || [],
  );
  readonly porcionTexto = signal<string>('100');
  readonly valoresTexto = signal<Record<string, string>>({});
  readonly unidadesSeleccionadas = signal<Record<string, string>>({});
  readonly filtroTexto = signal<string>('');
  readonly errorMensaje = signal<string>('');
  readonly listaGuardadosColapsada = signal<boolean>(false);
  readonly cardsColapsadas = signal<Record<string, boolean>>({});
  readonly subColapsadas = signal<Record<string, boolean>>({});
  readonly formularioEnfocado = signal<boolean>(false);
  readonly nutrienteEnfocado = signal<string>('');
  readonly keyboardOffset = signal<number>(0);

  readonly codigoBarras = signal<string>('');
  readonly offCargando = signal<boolean>(false);
  readonly offError = signal<string>('');
  readonly offResultado = signal<OpenFoodFactsDraft | null>(null);
  readonly camaraActiva = signal<boolean>(false);
  readonly camaraError = signal<string>('');

  private blurTimer: ReturnType<typeof setTimeout> | null = null;
  private scanTimer: ReturnType<typeof setTimeout> | null = null;
  private mediaStream: MediaStream | null = null;
  private detectorInstance: BarcodeDetectorLike | null = null;

  private readonly onViewportResize = () => {
    this.actualizarKeyboardOffset();
  };

  constructor() {
    if (isPlatformBrowser(this.platformId) && window.visualViewport) {
      window.visualViewport.addEventListener('resize', this.onViewportResize, { passive: true });
      window.visualViewport.addEventListener('scroll', this.onViewportResize, { passive: true });
      this.destroyRef.onDestroy(() => {
        window.visualViewport?.removeEventListener('resize', this.onViewportResize);
        window.visualViewport?.removeEventListener('scroll', this.onViewportResize);
      });
    }

    this.destroyRef.onDestroy(() => {
      if (this.blurTimer !== null) {
        clearTimeout(this.blurTimer);
        this.blurTimer = null;
      }
      this.detenerEscanerCamara();
      this.off.cancelarBusqueda();
    });

    effect(() => {
      if (this.ui.activePanel() === 'custom-food') {
        untracked(() => {
          const draft = this.foodsCatalog.consumirBorrador();
          if (draft) {
            this.editandoId.set(null);
            this.nombre.set('');
            this.categoria.set('');
            this.subcategoria.set('');
            this.porcionTexto.set(formatearNumeroInput(draft.porcionReferenciaG) || '100');
            const nuevosValores: Record<string, string> = {};
            for (const [clave, valor] of Object.entries(draft.composicionPorPorcion)) {
              if (clave === 'Sólidos totales') continue;
              if (typeof valor === 'number' && Number.isFinite(valor) && valor > 0) {
                nuevosValores[clave] = formatearNumeroInput(valor);
              }
            }
            this.valoresTexto.set(nuevosValores);
            this.unidadesSeleccionadas.set({});
            this.filtroTexto.set('');
            this.errorMensaje.set('');
            this.limpiarEstadoOpenFoodFacts();
            setTimeout(() => this.nombreInputRef()?.nativeElement.focus(), 40);
          }
        });
      } else {
        if (this.blurTimer !== null) {
          clearTimeout(this.blurTimer);
          this.blurTimer = null;
        }
        this.detenerEscanerCamara();
        this.off.cancelarBusqueda();
        this.offCargando.set(false);
        this.errorMensaje.set('');
        this.formularioEnfocado.set(false);
        this.nutrienteEnfocado.set('');
        this.keyboardOffset.set(0);
      }
    });
  }

  readonly porcionNumero = computed<number>(() => {
    const parsed = parseFloat(this.porcionTexto());
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 100;
  });

  readonly terminoFiltro = computed(() => normalizarTextoBusqueda(this.filtroTexto()));
  readonly tieneFiltroActivo = computed(() => this.terminoFiltro().length > 0);

  readonly energiaEstimadaPorPorcion = computed<number>(() => {
    const valores = this.valoresTexto();
    const unidades = this.unidadesSeleccionadas();
    const aGramos = (nombre: string): number => {
      const n = parseFloat(valores[nombre] || '');
      if (!Number.isFinite(n) || n <= 0) return 0;
      return convertir(n, unidades[nombre] || 'g', 'g');
    };
    const carb = aGramos('Carbohidratos');
    const fib = Math.min(carb, aGramos('Fibra total'));
    const carbDisp = Math.max(0, carb - fib);
    const kcal =
      aGramos('Proteínas') * 4 +
      carbDisp * 4 +
      fib * 2 +
      aGramos('Grasas totales') * 9 +
      aGramos('Alcohol (etanol)') * 7;
    return parseFloat(kcal.toFixed(1));
  });

  readonly mostrarBotonCalcularEnergia = computed<boolean>(() => {
    const energiaTexto = (this.valoresTexto()['Energía'] || '').trim();
    return energiaTexto === '' && this.energiaEstimadaPorPorcion() > 0;
  });

  readonly resumen = computed(() => {
    const porcion = this.porcionNumero();
    const factor = 100 / porcion;
    const valores = this.valoresTexto();
    const unidades = this.unidadesSeleccionadas();

    let cargados = 0;
    for (const n of NUTRIENTES_PLANOS) {
      if (n.nombre === 'Sólidos totales') continue;
      const txt = (valores[n.nombre] || '').trim();
      if (txt !== '' && Number.isFinite(parseFloat(txt))) {
        cargados += 1;
      }
    }

    const aguaTxt = (valores['Agua'] || '').trim();
    const aguaVal = parseFloat(aguaTxt);
    const aguaBase =
      aguaTxt !== '' && Number.isFinite(aguaVal) && aguaVal >= 0
        ? convertir(aguaVal, unidades['Agua'] || 'g', 'g', 'Agua')
        : 0;
    const solidosPor100 = Math.max(0, 100 - aguaBase * factor);

    const energiaTxt = (valores['Energía'] || '').trim();
    const energiaVal = parseFloat(energiaTxt);
    const energiaPorPorcion =
      energiaTxt !== '' && Number.isFinite(energiaVal) && energiaVal >= 0
        ? convertir(energiaVal, unidades['Energía'] || 'kcal', 'kcal')
        : this.energiaEstimadaPorPorcion();
    const energiaPor100 = energiaPorPorcion * factor;

    const aGramosPor100 = (nombre: string): number => {
      const txt = (valores[nombre] || '').trim();
      const val = parseFloat(txt);
      if (txt === '' || !Number.isFinite(val) || val < 0) return 0;
      const un = unidades[nombre] || 'g';
      return convertir(val, un, 'g', nombre) * factor;
    };

    const proteinasPor100 = aGramosPor100('Proteínas');
    const carbohidratosPor100 = aGramosPor100('Carbohidratos');
    const grasasPor100 = aGramosPor100('Grasas totales');

    return {
      energiaKcal: Math.round(energiaPor100),
      proteinasG: parseFloat(proteinasPor100.toFixed(1)),
      carbohidratosG: parseFloat(carbohidratosPor100.toFixed(1)),
      grasasG: parseFloat(grasasPor100.toFixed(1)),
      energiaPor100: parseFloat(energiaPor100.toFixed(1)),
      solidosPor100: parseFloat(solidosPor100.toFixed(2)),
      cargados,
    };
  });

  readonly tablas = computed<TablaCustomFood[]>(() => {
    const valores = this.valoresTexto();
    const unidades = this.unidadesSeleccionadas();
    const termino = this.terminoFiltro();
    const porcion = this.porcionNumero();
    const aguaVal = parseFloat(valores['Agua'] || '');
    const aguaBaseG =
      Number.isFinite(aguaVal) && aguaVal >= 0
        ? convertir(aguaVal, unidades['Agua'] || 'g', 'g', 'Agua')
        : 0;
    const solidosBaseG = Math.max(0, porcion - aguaBaseG);
    const energiaPlaceholder =
      this.energiaEstimadaPorPorcion() > 0 ? String(this.energiaEstimadaPorPorcion()) : '0.00';

    const construirFilas = (nodo: unknown): FilaCustomFood[] => {
      const filas: FilaCustomFood[] = [];

      if (Array.isArray(nodo)) {
        (nodo as NutrienteInfo[]).forEach((n) => {
          const meta = NUTRIENTE_METADATOS_MAP[n.nombre];
          const listaUnidades = meta?.unidadesCustomFood ?? [n.unidad];

          const unidadActual = unidades[n.nombre] || n.unidad;
          const esCalculada = n.nombre === 'Sólidos totales';
          const valorCalculado = esCalculada
            ? formatearNumeroInput(convertir(solidosBaseG, 'g', unidadActual))
            : undefined;

          filas.push({
            tipo: 'nutriente',
            nutriente: n,
            unidades: listaUnidades,
            unidadActual,
            valorTexto: valores[n.nombre] ?? '',
            esCalculada,
            valorCalculado,
            placeholderEnergia: n.nombre === 'Energía' ? energiaPlaceholder : undefined,
            visibleFiltro:
              !termino ||
              (meta ? meta.normNombre : normalizarTextoBusqueda(n.nombre)).includes(termino),
          });
        });
      } else if (nodo && typeof nodo === 'object') {
        for (const [sub, subn] of Object.entries(nodo as Record<string, unknown>)) {
          const subFilas = construirFilas(subn);
          const subCoincide = subFilas.some((f) => f.tipo === 'nutriente' && f.visibleFiltro);
          filas.push({
            tipo: 'subtitulo',
            subtitulo: sub,
            unidades: [],
            unidadActual: '',
            valorTexto: '',
            visibleFiltro: !termino || subCoincide,
          });
          filas.push(...subFilas);
        }
      }

      return filas;
    };

    const res: TablaCustomFood[] = [];
    for (const [cat, contn] of Object.entries(NUTRIENTES)) {
      const subtablas: SubTablaCustomFood[] = [];
      if (contn && typeof contn === 'object' && !Array.isArray(contn)) {
        for (const [subCat, subCont] of Object.entries(contn as Record<string, unknown>)) {
          const filas = construirFilas(subCont);
          if (filas.length > 0) {
            subtablas.push({
              titulo: subCat,
              filas,
              visibleFiltro: !termino || filas.some((f) => f.tipo === 'nutriente' && f.visibleFiltro),
            });
          }
        }
      } else {
        const filas = construirFilas(contn);
        if (filas.length > 0) {
          subtablas.push({
            filas,
            visibleFiltro: !termino || filas.some((f) => f.tipo === 'nutriente' && f.visibleFiltro),
          });
        }
      }

      if (subtablas.length > 0) {
        res.push({
          categoria: cat,
          icono: CATEGORIA_ICONO[cat] || 'science',
          subtablas,
          visibleFiltro: !termino || subtablas.some((sub) => sub.visibleFiltro),
        });
      }
    }
    return res;
  });

  readonly hayCoincidencias = computed(() => this.tablas().some((t) => t.visibleFiltro));

  readonly tieneCambios = computed<boolean>(() => {
    return (
      this.editandoId() !== null ||
      this.nombre().trim().length > 0 ||
      this.categoria() !== '' ||
      this.subcategoria() !== '' ||
      this.porcionTexto().trim() !== '100' ||
      this.resumen().cargados > 0
    );
  });

  readonly mostrarDock = computed(
    () =>
      this.ui.activePanel() === 'custom-food' &&
      (this.formularioEnfocado() || this.tieneCambios()),
  );

  readonly dockTransform = computed(() =>
    this.mostrarDock()
      ? `translate3d(0, -${this.keyboardOffset()}px, 0)`
      : 'translate3d(0, calc(100% + 24px), 0)',
  );

  private actualizarKeyboardOffset(): void {
    // Skip viewport measurements unless custom-food modal is open.
    if (this.ui.activePanel() !== 'custom-food' || !isPlatformBrowser(this.platformId)) return;
    const vv = window.visualViewport;
    if (!vv) {
      this.keyboardOffset.set(0);
      return;
    }
    const offset = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
    this.keyboardOffset.set(offset > 60 ? Math.round(offset) : 0);
  }

  onFormFocusIn(event: FocusEvent): void {
    if (this.blurTimer !== null) {
      clearTimeout(this.blurTimer);
      this.blurTimer = null;
    }
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target.id === 'buscar-nutriente-custom-food') return;
    if (
      target.matches(
        'input[data-nutriente], #custom-food-nombre, #custom-food-categoria, #custom-food-subcategoria, #custom-food-porcion',
      )
    ) {
      this.formularioEnfocado.set(true);
      this.nutrienteEnfocado.set(target.dataset['nutriente'] || '');
      this.actualizarKeyboardOffset();
    }
  }

  onFormFocusOut(): void {
    if (this.blurTimer !== null) {
      clearTimeout(this.blurTimer);
    }
    this.blurTimer = setTimeout(() => {
      this.blurTimer = null;
      if (!isPlatformBrowser(this.platformId)) return;
      const body = this.bodyRef()?.nativeElement;
      const active = document.activeElement;
      if (
        body &&
        active &&
        body.contains(active) &&
        active.id !== 'buscar-nutriente-custom-food' &&
        active.matches(
          'input[data-nutriente], #custom-food-nombre, #custom-food-categoria, #custom-food-subcategoria, #custom-food-porcion',
        )
      ) {
        return;
      }
      this.formularioEnfocado.set(false);
      this.nutrienteEnfocado.set('');
      this.keyboardOffset.set(0);
    }, 120);
  }

  cerrar(): void {
    this.detenerEscanerCamara();
    this.off.cancelarBusqueda();
    this.offCargando.set(false);
    this.errorMensaje.set('');
    this.ui.closePanel('custom-food');
  }

  onBarcodeInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const digitsOnly = inputEl.value.replace(/[^0-9]/g, '').slice(0, 14);
    if (inputEl.value !== digitsOnly) {
      inputEl.value = digitsOnly;
    }
    this.codigoBarras.set(digitsOnly);
    if (this.offError()) this.offError.set('');
    if (this.camaraError()) this.camaraError.set('');
  }

  async buscarCodigoBarras(): Promise<void> {
    if (this.offCargando()) return;
    this.offError.set('');
    this.camaraError.set('');
    this.offCargando.set(true);

    const res = await this.off.buscarPorCodigo(this.codigoBarras());
    this.offCargando.set(false);

    if (!res.ok) {
      this.offResultado.set(null);
      this.offError.set(res.error);
      return;
    }

    this.aplicarBorradorOpenFoodFacts(res.draft);
  }

  private aplicarBorradorOpenFoodFacts(draft: OpenFoodFactsDraft): void {
    this.codigoBarras.set(draft.codigo);
    this.editandoId.set(null);
    this.nombre.set(draft.nombre);
    this.categoria.set(draft.categoria);
    this.subcategoria.set(draft.subcategoria);
    this.porcionTexto.set(formatearNumeroInput(draft.porcionReferenciaG) || '100');

    const nuevosValores: Record<string, string> = {};
    for (const [clave, valor] of Object.entries(draft.composicionPor100g)) {
      if (clave === 'Sólidos totales') continue;
      if (typeof valor === 'number' && Number.isFinite(valor) && valor >= 0) {
        nuevosValores[clave] = formatearNumeroInput(valor);
      }
    }
    this.valoresTexto.set(nuevosValores);
    this.unidadesSeleccionadas.set({});
    this.errorMensaje.set('');
    this.offError.set('');
    this.offResultado.set(draft);

    if (draft.nutrientesDetectados > 0) {
      this.ui.mostrarToast(
        `Importado: ${draft.nombre}`,
        3200,
        'exito',
        `${draft.nutrientesDetectados} nutrientes cargados (revisá antes de guardar)`,
      );
    } else {
      this.ui.mostrarToast(
        `Producto encontrado: ${draft.nombre}`,
        3200,
        'info',
        'Sin tabla nutricional en Open Food Facts',
      );
    }
  }

  async toggleEscanerCamara(): Promise<void> {
    if (this.camaraActiva()) {
      this.detenerEscanerCamara();
      return;
    }

    this.camaraError.set('');
    this.offError.set('');

    if (!isPlatformBrowser(this.platformId)) return;

    const detector = this.obtenerBarcodeDetector();
    if (!detector) {
      this.camaraError.set(
        'Tu navegador no soporta detección automática por cámara (disponible en Chrome o Edge Android). Ingresá los dígitos arriba.',
      );
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      this.camaraError.set(
        'No se pudo acceder a la cámara en este dispositivo. Ingresá el código manualmente arriba.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      if (this.ui.activePanel() !== 'custom-food') {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      this.mediaStream = stream;
      this.camaraActiva.set(true);

      // Wait one microtask/frame for the @if (camaraActiva()) <video> element to mount
      setTimeout(() => {
        const videoEl = this.videoRef()?.nativeElement;
        if (!videoEl || !this.mediaStream) {
          this.detenerEscanerCamara();
          return;
        }
        videoEl.srcObject = this.mediaStream;
        void videoEl.play().catch(() => undefined);
        this.programarLecturaFrame(detector);
      }, 40);
    } catch (err) {
      this.detenerEscanerCamara();
      const denied = err instanceof DOMException && err.name === 'NotAllowedError';
      this.camaraError.set(
        denied
          ? 'Permiso de cámara denegado. Habilitalo en el navegador, probá con "Foto" o ingresá el código manualmente.'
          : 'No se encontró una cámara disponible. Probá con "Foto" o ingresá el código manualmente.',
      );
    }
  }

  abrirSelectorFotoBarcode(): void {
    this.camaraError.set('');
    this.offError.set('');
    this.barcodeFileInputRef()?.nativeElement.click();
  }

  async onBarcodeFotoSelected(event: Event): Promise<void> {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (!file) return;

    const detector = this.obtenerBarcodeDetector();
    if (!detector || typeof createImageBitmap !== 'function') {
      this.camaraError.set(
        'Tu navegador no admite decodificar códigos de barras desde fotos. Ingresá los dígitos arriba.',
      );
      return;
    }

    let bitmap: ImageBitmap | null = null;
    try {
      bitmap = await createImageBitmap(file);
      const resultados = await detector.detect(bitmap);
      const valido = resultados
        .map((r) => (r.rawValue || '').replace(/[^0-9]/g, ''))
        .find((code) => code.length >= 8 && code.length <= 14);

      if (!valido) {
        this.camaraError.set(
          'No se detectó ningún código de barras legible en la foto. Probá con mejor luz o ingresalo manualmente.',
        );
        return;
      }

      this.detenerEscanerCamara();
      this.codigoBarras.set(valido);
      await this.buscarCodigoBarras();
    } catch {
      this.camaraError.set('No se pudo procesar la foto del código de barras.');
    } finally {
      bitmap?.close();
    }
  }

  private obtenerBarcodeDetector(): BarcodeDetectorLike | null {
    if (!this.soportaBarcodeDetector) return null;
    if (this.detectorInstance) return this.detectorInstance;
    try {
      const ctor = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtorLike })
        .BarcodeDetector;
      if (!ctor) return null;
      this.detectorInstance = new ctor({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'],
      });
      return this.detectorInstance;
    } catch {
      return null;
    }
  }

  private programarLecturaFrame(detector: BarcodeDetectorLike): void {
    if (!this.camaraActiva()) return;
    // Throttle frame barcode detection to ~220ms instead of 60fps rAF to save mobile CPU/battery.
    this.scanTimer = setTimeout(() => {
      void this.leerFrameCamara(detector);
    }, 220);
  }

  private async leerFrameCamara(detector: BarcodeDetectorLike): Promise<void> {
    if (!this.camaraActiva()) return;
    const videoEl = this.videoRef()?.nativeElement;
    if (!videoEl || videoEl.readyState < 2) {
      this.programarLecturaFrame(detector);
      return;
    }

    try {
      const resultados = await detector.detect(videoEl);
      const valido = resultados
        .map((r) => (r.rawValue || '').replace(/[^0-9]/g, ''))
        .find((code) => code.length >= 8 && code.length <= 14);

      if (valido) {
        this.detenerEscanerCamara();
        this.codigoBarras.set(valido);
        await this.buscarCodigoBarras();
        return;
      }
    } catch {
      // Ignore transient frame decode errors while camera focuses
    }

    this.programarLecturaFrame(detector);
  }

  detenerEscanerCamara(): void {
    if (this.scanTimer !== null) {
      clearTimeout(this.scanTimer);
      this.scanTimer = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
    const videoEl = this.videoRef()?.nativeElement;
    if (videoEl) {
      videoEl.srcObject = null;
    }
    this.camaraActiva.set(false);
  }

  private limpiarEstadoOpenFoodFacts(): void {
    this.detenerEscanerCamara();
    this.codigoBarras.set('');
    this.offCargando.set(false);
    this.offError.set('');
    this.offResultado.set(null);
    this.camaraError.set('');
  }

  toggleListaGuardados(): void {
    this.listaGuardadosColapsada.update((v) => !v);
  }

  toggleCard(categoria: string): void {
    if (this.tieneFiltroActivo()) return;
    this.cardsColapsadas.update((map) => ({
      ...map,
      [categoria]: !map[categoria],
    }));
  }

  expandirCard(categoria: string): void {
    this.cardsColapsadas.update((map) => ({
      ...map,
      [categoria]: false,
    }));
  }

  toggleSubtabla(key: string): void {
    if (this.tieneFiltroActivo()) return;
    this.subColapsadas.update((map) => ({
      ...map,
      [key]: !map[key],
    }));
  }

  onNombreInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.nombre.set(val);
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  onCategoriaChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.categoria.set(val);
    const subs = SUBCATEGORIAS_POR_CATEGORIA[val] || [];
    if (!subs.includes(this.subcategoria())) {
      this.subcategoria.set('');
    }
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  onSubcategoriaChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.subcategoria.set(val);
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  onPorcionInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const limpio = sanitizarDecimalTexto(inputEl.value);
    if (inputEl.value !== limpio) {
      inputEl.value = limpio;
    }
    this.porcionTexto.set(limpio);
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  onFiltroInput(event: Event): void {
    this.filtroTexto.set((event.target as HTMLInputElement).value);
  }

  limpiarFiltro(enfocar = false): void {
    this.filtroTexto.set('');
    if (enfocar) {
      this.filtroInputRef()?.nativeElement.focus();
    }
  }

  onValorInput(event: Event, n: NutrienteInfo): void {
    const inputEl = event.target as HTMLInputElement;
    const limpio = sanitizarDecimalTexto(inputEl.value);
    if (inputEl.value !== limpio) {
      inputEl.value = limpio;
    }
    this.valoresTexto.update((map) => ({
      ...map,
      [n.nombre]: limpio,
    }));
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  onUnidadChange(event: Event, n: NutrienteInfo): void {
    const nuevaUnidad = (event.target as HTMLSelectElement).value;
    const unidadAnterior = this.unidadesSeleccionadas()[n.nombre] || n.unidad;
    if (nuevaUnidad === unidadAnterior) return;

    this.unidadesSeleccionadas.update((map) => ({
      ...map,
      [n.nombre]: nuevaUnidad,
    }));

    if (n.nombre === 'Sólidos totales') {
      return;
    }

    const txtActual = (this.valoresTexto()[n.nombre] || '').trim();
    if (txtActual === '') return;

    const num = parseFloat(txtActual);
    if (!Number.isFinite(num)) return;

    const convertido = convertir(num, unidadAnterior, nuevaUnidad, n.nombre === 'Agua' ? 'Agua' : '');
    this.valoresTexto.update((map) => ({
      ...map,
      [n.nombre]: formatearNumeroInput(convertido),
    }));
  }

  autocalcularEnergia(): void {
    const kcal = this.energiaEstimadaPorPorcion();
    const unidadEnergia = this.unidadesSeleccionadas()['Energía'] || 'kcal';
    const valorEnUnidad = convertir(kcal, 'kcal', unidadEnergia);
    this.valoresTexto.update((map) => ({
      ...map,
      Energía: formatearNumeroInput(valorEnUnidad),
    }));
  }

  cargarParaEditar(alimento: Alimento): void {
    this.limpiarEstadoOpenFoodFacts();
    this.editandoId.set(alimento.id ?? null);
    this.nombre.set(alimento.nombre);
    this.categoria.set(alimento.categoria || '');
    this.subcategoria.set(alimento.subcategoria || '');
    this.porcionTexto.set('100');

    const nuevosValores: Record<string, string> = {};
    for (const [clave, valor] of Object.entries(alimento.composicion || {})) {
      if (clave === 'Sólidos totales') continue;
      if (typeof valor === 'number' && Number.isFinite(valor)) {
        nuevosValores[clave] = formatearNumeroInput(valor);
      }
    }
    this.valoresTexto.set(nuevosValores);
    this.unidadesSeleccionadas.set({});
    this.errorMensaje.set('');
    this.nombreInputRef()?.nativeElement.focus();
  }

  cancelarEdicion(): void {
    this.resetearFormulario();
  }

  confirmarEliminar(alimento: Alimento): void {
    if (!alimento.id) return;
    const id = alimento.id;
    this.ui.mostrarConfirmacion(
      `¿Querés eliminar "${alimento.nombre}" de tus alimentos creados?`,
      () => {
        const eliminado = this.foodsCatalog.eliminarAlimentoPersonalizado(id);
        if (eliminado) {
          if (this.editandoId() === id) {
            this.resetearFormulario();
          }
          this.ui.mostrarToast(`Alimento "${alimento.nombre}" eliminado.`, 3200, 'exito');
        }
      },
      undefined,
      {
        titulo: 'Eliminar alimento',
        tipo: 'eliminar',
        textoAceptar: 'Eliminar',
      },
    );
  }

  resetearFormulario(): void {
    this.limpiarEstadoOpenFoodFacts();
    this.editandoId.set(null);
    this.nombre.set('');
    this.categoria.set('');
    this.subcategoria.set('');
    this.porcionTexto.set('100');
    this.valoresTexto.set({});
    this.unidadesSeleccionadas.set({});
    this.filtroTexto.set('');
    this.errorMensaje.set('');
  }

  guardarAlimento(): void {
    const porcionRaw = (this.porcionTexto() || '').trim();
    const porcion = porcionRaw === '' ? 100 : parseFloat(porcionRaw);

    const valores = this.valoresTexto();
    const unidades = this.unidadesSeleccionadas();
    const composicionPorPorcion: Record<string, number> = {};

    for (const n of NUTRIENTES_PLANOS) {
      if (n.nombre === 'Sólidos totales') continue;
      const txt = (valores[n.nombre] || '').trim();
      if (txt === '') continue;

      const parsed = parseFloat(txt);
      if (!Number.isFinite(parsed) || parsed < 0) {
        const msg = `El valor de "${n.nombre}" debe ser un número válido.`;
        this.errorMensaje.set(msg);
        this.ui.mostrarToast(msg, 3200, 'error');
        return;
      }

      const unidadActual = unidades[n.nombre] || n.unidad;
      composicionPorPorcion[n.nombre] = convertir(
        parsed,
        unidadActual,
        n.unidad,
        n.nombre === 'Agua' ? 'Agua' : '',
      );
    }

    const editId = this.editandoId();
    const res = editId
      ? this.foodsCatalog.actualizarAlimentoPersonalizado(editId, {
          nombre: this.nombre(),
          categoria: this.categoria(),
          subcategoria: this.subcategoria(),
          porcionReferenciaG: porcion,
          composicionPorPorcion,
        })
      : this.foodsCatalog.agregarAlimentoPersonalizado({
          nombre: this.nombre(),
          categoria: this.categoria(),
          subcategoria: this.subcategoria(),
          porcionReferenciaG: porcion,
          composicionPorPorcion,
        });

    if (!res.ok) {
      this.errorMensaje.set(res.error);
      this.ui.mostrarToast(res.error, 3200, 'error');
      return;
    }

    const mensaje = editId
      ? `Alimento actualizado: ${res.alimento.nombre}`
      : `Alimento guardado: ${res.alimento.nombre}`;
    const destino = res.alimento.subcategoria
      ? `${res.alimento.categoria} · ${res.alimento.subcategoria}`
      : res.alimento.categoria;
    const subtitulo = destino ? `Disponible en ${destino}` : '';

    this.resetearFormulario();
    this.ui.closePanel('custom-food');
    this.ui.mostrarToast(mensaje, 3200, 'exito', subtitulo);
  }

  formatearKcalResumen(alimento: Alimento): string {
    const kcal = alimento.composicion['Energía'];
    if (typeof kcal !== 'number' || !Number.isFinite(kcal)) return '0';
    return String(Math.round(kcal));
  }

  contarNutrientes(alimento: Alimento): number {
    return Object.keys(alimento.composicion || {}).length;
  }
}
