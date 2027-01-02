import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import foodsJson from '../../public/assets/data/foods.json';
import { App } from './app';
import { parseFoodsJson } from './data/foods.data';
import { DrawerController } from './services/drawer-controller';
import { EmojiCatalog } from './services/emoji-catalog';
import { EmojiRain } from './services/emoji-rain';
import { FoodsCatalog } from './services/foods-catalog';
import { MealsCatalog } from './services/meals-catalog';
import { NutritionStore } from './services/nutrition-store';
import { UiOverlay } from './services/ui-overlay';

const ALIMENTOS = parseFoodsJson(foodsJson);

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
    TestBed.inject(FoodsCatalog).setAlimentos(ALIMENTOS);
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should open each meal and total card in a separate full-screen page', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const ui = TestBed.inject(UiOverlay);

    expect(host.querySelector('#meal-page')).toBeNull();
    expect(host.querySelector('#total-page')).toBeNull();

    const desayunoCard = host.querySelector('#card-Desayuno') as HTMLElement;
    expect(desayunoCard).toBeTruthy();
    desayunoCard.click();
    fixture.detectChanges();

    expect(ui.activePage()).toBe('Desayuno');
    expect(host.querySelector('#meal-page')).toBeTruthy();
    expect(host.querySelector('#meal-page .card')).toBeNull();
    expect(host.querySelector('#meal-page .divisor-box')).toBeNull();
    expect(host.querySelector('#meal-page .btn-compartir-perfiles')).toBeNull();
    expect(desayunoCard.querySelector('#meal-page')).toBeNull();

    const backBtn = host.querySelector('#meal-page .cerrar') as HTMLButtonElement;
    expect(backBtn.textContent?.trim()).toBe('×');
    const mealHeaderButtons = Array.from(host.querySelectorAll('#meal-page .barra button'));
    expect(mealHeaderButtons.some((btn) => btn.textContent?.includes('VDR%'))).toBe(false);
    backBtn.click();
    fixture.detectChanges();

    expect(ui.activePage()).toBeNull();
    expect(host.querySelector('#meal-page')).toBeNull();
    expect(host.querySelector('#card-total')).toBeNull();

    ui.openTotalPage();
    fixture.detectChanges();

    expect(ui.activePage()).toBe('total');
    expect(host.querySelector('#total-page')).toBeTruthy();
    expect(host.querySelector('#total-page .barra .cerrar')?.textContent?.trim()).toBe('×');
    const totalHeaderButtons = Array.from(host.querySelectorAll('#total-page .barra button'));
    expect(totalHeaderButtons.some((btn) => btn.textContent?.includes('Dist. VDR%'))).toBe(false);
    expect(host.querySelector('#total-page .card')).toBeNull();
    expect(host.querySelector('#total-page #btn-perfiles-total')).toBeNull();
    expect(host.querySelector('#total-page app-body-systems')).toBeNull();
  });

  it('should render profile strip in LeftSidebar without legacy #panel1 or #editor-usuario overlays', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('#sidebar-lista-usuarios')).toBeTruthy();
    expect(host.querySelector('#btn-crear-perfil-sidebar')).toBeTruthy();
    expect(host.querySelector('#panel1')).toBeNull();
    expect(host.querySelector('#lista-usuarios')).toBeNull();
    expect(host.querySelector('#editor-usuario')).toBeNull();
  });

  it('should render floppy disk save icon buttons in VDR and distribution panels', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const vdrSaveIcon = host.querySelector('#panel .btn-guardar-icono .material-symbols-outlined');
    const distSaveIcon = host.querySelector('#panel2 .btn-guardar-icono .material-symbols-outlined');

    expect(vdrSaveIcon?.textContent?.trim()).toBe('save');
    expect(distSaveIcon?.textContent?.trim()).toBe('save');
  });

  it('should alternate Tabla Nutricional and Editor Manual titles when toggling manual mode', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const tituloTabla = host.querySelector('#titulo-tabla-Desayuno') as HTMLElement;
    const tituloEditor = host.querySelector('#titulo-editor-Desayuno') as HTMLElement;

    expect(tituloTabla.classList.contains('hidden')).toBe(false);
    expect(tituloEditor.classList.contains('hidden')).toBe(true);
    expect(host.querySelector('#btn-aplicar-Desayuno')).toBeTruthy();
    expect(host.querySelector('#btn-volver-tabla-Desayuno')).toBeNull();

    (host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(tituloTabla.classList.contains('hidden')).toBe(true);
    expect(tituloEditor.classList.contains('hidden')).toBe(false);
    expect(host.querySelector('#btn-aplicar-Desayuno')).toBeNull();

    const btnVolver = host.querySelector('#btn-volver-tabla-Desayuno') as HTMLButtonElement;
    expect(btnVolver).toBeTruthy();
    btnVolver.click();
    fixture.detectChanges();

    expect(tituloTabla.classList.contains('hidden')).toBe(false);
    expect(tituloEditor.classList.contains('hidden')).toBe(true);
    expect(host.querySelector('#btn-aplicar-Desayuno')).toBeTruthy();
  });

  it('should render header buttons as icon-buttons with proper accessible labels', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const leftBtn = host.querySelector('#openSidebar') as HTMLButtonElement;
    const rightBtn = host.querySelector('#openRightSidebar') as HTMLButtonElement;

    expect(leftBtn).toBeTruthy();
    expect(leftBtn.classList.contains('icon-button')).toBe(true);
    expect(rightBtn).toBeTruthy();
    expect(rightBtn.classList.contains('icon-button')).toBe(true);

    const headerTitle = host.querySelector('header .header-content > h1') as HTMLHeadingElement;
    expect(headerTitle).toBeTruthy();
    expect(headerTitle.textContent?.trim()).toBe('Calculadora Nutricional');
    expect(headerTitle.closest('button')).toBeNull();
    expect(host.querySelector('#btn-header-perfiles')).toBeNull();
    expect(host.querySelector('.header-profile-trigger')).toBeNull();
    expect(host.querySelector('.header-profile-icon')).toBeNull();
    expect(host.querySelector('.header-profile-emoji')).toBeNull();
  });

  it('should display card percentages with one decimal place (0.0%)', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const desayunoPercentage = host.querySelector('#card-Desayuno .percentage');

    expect(desayunoPercentage?.textContent?.trim()).toBe('0.0%');
    expect(host.querySelector('#card-total')).toBeNull();
  });

  it('should compute Sólidos totales below Agua and render Peso Total, Macronutrientes, and Micronutrientes in separate cards', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    const huevo = ALIMENTOS[0];
    store.agregarAlimento('Desayuno', huevo, 100);
    store.agregarItemManual('Desayuno', 'Agua', 50, 'ml', 50);
    fixture.detectChanges();

    const totales = store.calcularComida('Desayuno');
    expect(totales['Agua']).toBeCloseTo(126.15, 2);
    expect(totales['Sólidos totales']).toBeCloseTo(23.85, 2);

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    expect(host.querySelector('#meal-page .seccion-card-carga .vista-toggle-bar')).toBeTruthy();

    let cards = Array.from(host.querySelectorAll('#tabla-Desayuno .seccion-card'));
    expect(cards.length).toBe(4);
    expect(cards[0].querySelector('.seccion-card-title')?.textContent).toContain('Peso Total');
    expect(cards[0].querySelector('.seccion-card-count')?.textContent?.trim()).toBe('150 g');

    const pesoRows = Array.from(cards[0].querySelectorAll('tbody tr:not(.descripcion-nutriente)'));
    expect(pesoRows[0].textContent).toContain('Agua');
    expect(pesoRows[0].textContent).toContain('126.15');
    expect(pesoRows[1].textContent).toContain('Sólidos totales');
    expect(pesoRows[1].textContent).toContain('23.85');
    expect(pesoRows[1].querySelectorAll('td')[3].textContent?.trim()).toBe('—');
    expect(host.querySelector('#tabla-Desayuno .tabla-descripcion-hint')).toBeNull();

    expect(cards[1].querySelector('.seccion-card-title')?.textContent).toContain('Macronutrientes');
    expect(cards[2].querySelector('.seccion-card-title')?.textContent).toContain('Micronutrientes');
    expect(cards[3].querySelector('.seccion-card-title')?.textContent).toContain(
      'Nutrientes no esenciales',
    );
    expect(cards[2].textContent).toContain('Colina');
    expect(cards[2].textContent).not.toContain('Molibdeno (Mo)');
    expect(cards[3].textContent).toContain('Grasas saturadas');

    (host.querySelector('#btn-nutrientes-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();

    cards = Array.from(host.querySelectorAll('#tabla-Desayuno .seccion-card'));
    expect(cards.length).toBe(4);
    expect(cards[2].querySelector('.seccion-card-title')?.textContent).toContain('Micronutrientes');
    expect(cards[2].textContent).toContain('Molibdeno (Mo)');
    expect(cards[2].textContent).not.toContain('L-Carnitina');
    expect(cards[3].textContent).toContain('Azúcares añadidos');
    expect(cards[3].textContent).not.toContain('Purinas');
    expect(cards[3].textContent).not.toContain('Oxalatos');

    const findNutrientRow = (nombre: string) =>
      Array.from(cards[2].querySelectorAll('tbody tr:not(.descripcion-nutriente)')).find(
        (tr) => tr.querySelector('.nombre-nutriente button')?.textContent?.trim() === nombre,
      );
    const moCells = Array.from(findNutrientRow('Molibdeno (Mo)')?.querySelectorAll('td') ?? []);
    expect(moCells[1]?.textContent?.trim()).toBe('—');
    expect(moCells[3]?.textContent?.trim()).toBe('Sin dato');
    const vitCCells = Array.from(findNutrientRow('Vitamina C')?.querySelectorAll('td') ?? []);
    expect(vitCCells[1]?.textContent?.trim()).toBe('0.00');
    expect(vitCCells[3]?.textContent?.trim()).toBe('—');
    expect(host.querySelector('#tabla-Desayuno .tabla-cobertura-resumen')?.textContent).toContain(
      'Molibdeno (Mo)',
    );

    const macroTables = Array.from(cards[1].querySelectorAll('table'));
    expect(macroTables.length).toBe(4);
    expect(
      macroTables.map((t) =>
        t.querySelector('.tabla-categoria-btn span:first-child')?.textContent?.trim(),
      ),
    ).toEqual([
      'Principales',
      'Componentes de proteínas',
      'Componentes de grasas totales',
      'Componentes de carbohidratos',
    ]);
    macroTables.forEach((t) => {
      const headers = Array.from(t.querySelectorAll('thead th')).map((th) => th.textContent?.trim());
      expect(headers).toEqual(['Nutriente', 'Cantidad', 'Unidad', 'VDR%']);
    });
    expect(macroTables[0].textContent).toContain('Energía');
    expect(macroTables[0].textContent).toContain('Proteínas');
    expect(macroTables[0].textContent).toContain('Carbohidratos');
    expect(macroTables[0].textContent).toContain('Grasas totales');
    expect(macroTables[1].textContent).toContain('Aminoácidos esenciales');
    expect(macroTables[1].textContent).toContain('Metionina + Cisteína');
    expect(macroTables[1].textContent).toContain('Fenilalanina + Tirosina');
    expect(macroTables[1].textContent).not.toContain('Glutamina');
    expect(macroTables[2].textContent).toContain('Ácidos grasos esenciales');
    expect(macroTables[2].textContent).toContain('Ácidos grasos omega-3 de cadena larga');
    expect(macroTables[2].textContent).toContain('EPA + DHA');
    expect(macroTables[2].textContent).toContain('mg');
    expect(macroTables[3].textContent).toContain('Fibra total');

    const microTables = Array.from(cards[2].querySelectorAll('table'));
    expect(microTables.length).toBe(3);
    expect(
      microTables.map((t) =>
        t.querySelector('.tabla-categoria-btn span:first-child')?.textContent?.trim(),
      ),
    ).toEqual([
      'Vitaminas',
      'Minerales',
      'Nutriente esencial tipo vitamina',
    ]);
    microTables.forEach((t) => {
      const headers = Array.from(t.querySelectorAll('thead th')).map((th) => th.textContent?.trim());
      expect(headers).toEqual(['Nutriente', 'Cantidad', 'Unidad', 'VDR%']);
    });
    expect(microTables[0].textContent).toContain('Vitaminas liposolubles');
    expect(microTables[0].textContent).toContain('Vitaminas hidrosolubles');
    expect(microTables[0].textContent).toContain('Vitamina B9 (folato)');
    expect(microTables[0].textContent).not.toContain('Colina');
    expect(microTables[1].textContent).toContain('Macrominerales');
    expect(microTables[1].textContent).toContain('Oligoelementos');
    expect(microTables[1].textContent).toContain('Cloruro (Cl)');
    expect(microTables[2].textContent).toContain('Colina');

    const cardToggle = cards[1].querySelector('.seccion-card-header-toggle') as HTMLButtonElement;
    cardToggle.click();
    fixture.detectChanges();
    expect(cardToggle.classList.contains('is-collapsed')).toBe(true);
    expect(cards[1].children[1].getAttribute('hidden')).toBe('until-found');
    cardToggle.click();
    fixture.detectChanges();
    expect(cardToggle.classList.contains('is-collapsed')).toBe(false);

    const subToggle = macroTables[0].querySelector('.tabla-categoria-btn') as HTMLButtonElement;
    const firstDescRow = macroTables[0].querySelector('tbody tr.descripcion-nutriente') as HTMLElement;
    expect(firstDescRow.classList.contains('hidden')).toBe(true);
    const firstNutrientBtn = macroTables[0].querySelector('tbody td.nombre-nutriente button') as HTMLButtonElement;
    firstNutrientBtn.click();
    fixture.detectChanges();
    expect(firstDescRow.classList.contains('hidden')).toBe(false);
    expect(firstDescRow.textContent).toContain('Beneficio:');
    expect(firstDescRow.textContent).toContain('Precaución:');
    expect(firstDescRow.querySelector('.descripcion-alimento-alerta')).toBeTruthy();
    expect(firstDescRow.querySelector('.fw-warn-icon')?.textContent?.trim()).toBe('warning');
    firstNutrientBtn.click();
    fixture.detectChanges();
    expect(firstDescRow.classList.contains('hidden')).toBe(true);

    subToggle.click();
    fixture.detectChanges();
    const firstMacroRow = macroTables[0].querySelectorAll('tbody tr')[1];
    expect(firstMacroRow.classList.contains('hidden')).toBe(true);

    const editorCards = Array.from(host.querySelectorAll('#editor-Desayuno .seccion-card'));
    expect(editorCards.length).toBe(4);
    expect(editorCards[1].querySelectorAll('table').length).toBe(4);
    expect(editorCards[2].querySelectorAll('table').length).toBe(3);
    expect(editorCards[3].querySelectorAll('table').length).toBe(3);
    expect(
      host.querySelector('#vdr-Desayuno-Sólidos\\ totales')?.textContent?.trim(),
    ).toBe('—');

    store.actualizarVDR({
      'Sólidos totales': 100,
      'Vitamina C': 90,
      'Molibdeno (Mo)': 45,
    });
    fixture.detectChanges();
    const updatedPesoRows = Array.from(
      host.querySelectorAll('#tabla-Desayuno .seccion-card')[0].querySelectorAll('tbody tr:not(.descripcion-nutriente)'),
    );
    expect(updatedPesoRows[1].querySelectorAll('td')[3].textContent?.trim()).toBe('23.9%');
    expect(updatedPesoRows[0].querySelectorAll('td')[3].textContent?.trim()).toBe('—');
    expect(
      host.querySelector('#vdr-Desayuno-Sólidos\\ totales')?.textContent?.trim(),
    ).toBe('23.9%');
    const updatedMicroRows = Array.from(
      host.querySelectorAll('#tabla-Desayuno .seccion-card')[2].querySelectorAll('tbody tr:not(.descripcion-nutriente)'),
    );
    const updatedMo = updatedMicroRows.find(
      (tr) => tr.querySelector('.nombre-nutriente button')?.textContent?.trim() === 'Molibdeno (Mo)',
    );
    const updatedVitC = updatedMicroRows.find(
      (tr) => tr.querySelector('.nombre-nutriente button')?.textContent?.trim() === 'Vitamina C',
    );
    expect(updatedMo?.querySelectorAll('td')[3].textContent?.trim()).toBe('Sin dato');
    expect(updatedVitC?.querySelectorAll('td')[3].textContent?.trim()).toBe('0.0%');
  });

  it('should show up to 10 random food suggestions on search focus and default weight to 100g when empty', async () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const buscar = host.querySelector('#buscar-Desayuno') as HTMLInputElement;
    const peso = host.querySelector('#peso-Desayuno') as HTMLInputElement;
    expect(host.querySelector('.contenedor-buscador .buscador-icon')?.textContent?.trim()).toBe('search');
    expect(peso.getAttribute('placeholder')).toBe('100');

    buscar.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();

    const sugerencias = Array.from(host.querySelectorAll('#sugerencias-Desayuno li button'));
    expect(sugerencias.length).toBe(Math.min(10, ALIMENTOS.length));

    expect(host.querySelector('#cat-Desayuno optgroup')).toBeNull();
    expect(host.querySelector('#subcat-Desayuno')).toBeNull();

    const catOptions = Array.from(host.querySelectorAll('#cat-Desayuno option'))
      .slice(1)
      .map((opt) => opt.textContent?.trim() || '');
    expect(catOptions.length).toBe(21);
    expect(catOptions).toEqual(
      [...catOptions].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })),
    );

    const catSelect = host.querySelector('#cat-Desayuno') as HTMLSelectElement;
    catSelect.value = 'Carnes';
    catSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const subcatSelect = host.querySelector('#subcat-Desayuno') as HTMLSelectElement;
    expect(subcatSelect).toBeTruthy();
    const subcatOptions = Array.from(subcatSelect.querySelectorAll('option'))
      .slice(1)
      .map((opt) => opt.textContent?.trim() || '');
    expect(subcatOptions).toEqual(
      [...subcatOptions].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })),
    );
    expect(subcatOptions).toContain('Vacuno');
    expect(subcatOptions).toContain('Aves');

    subcatSelect.value = 'Aves';
    subcatSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    const avesSugerencias = Array.from(
      host.querySelectorAll('#sugerencias-Desayuno li button'),
    ).map((btn) => btn.textContent?.trim() || '');
    expect(avesSugerencias).toContain('Pollo cocido');

    subcatSelect.value = 'Vacuno';
    subcatSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(host.querySelectorAll('#sugerencias-Desayuno li button').length).toBe(0);

    catSelect.value = '';
    catSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(host.querySelector('#subcat-Desayuno')).toBeNull();

    buscar.value = 'a';
    buscar.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const sugerenciasA = Array.from(host.querySelectorAll('#sugerencias-Desayuno li button')).map(
      (btn) => btn.textContent?.trim() || '',
    );
    expect(sugerenciasA.slice(0, 3)).toEqual([
      'Aceite de hígado de bacalao (Oilnat)',
      'Aceite de oliva',
      'Aceite de oliva virgen',
    ]);

    buscar.value = '';
    buscar.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (host.querySelectorAll('#sugerencias-Desayuno li button')[0] as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve, 20));
    fixture.detectChanges();

    const items = store.datosComidas()['Desayuno'];
    expect(items.length).toBe(1);
    expect(items[0].alimento.esManual).toBeFalsy();
    expect(items[0].peso).toBe(100);

    // Decimal weight support (both dot and comma separators, e.g., 1.625 g nori)
    peso.value = '1.625';
    peso.dispatchEvent(new Event('input'));
    buscar.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(peso.value).toBe('1.625');
    (host.querySelectorAll('#sugerencias-Desayuno li button')[0] as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve, 20));
    fixture.detectChanges();
    expect(store.datosComidas()['Desayuno'].length).toBe(2);
    expect(store.datosComidas()['Desayuno'][1].peso).toBe(1.625);

    peso.value = '1,625';
    peso.dispatchEvent(new Event('input'));
    buscar.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(peso.value).toBe('1.625');
    (host.querySelectorAll('#sugerencias-Desayuno li button')[0] as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve, 20));
    fixture.detectChanges();
    expect(store.datosComidas()['Desayuno'].length).toBe(3);
    expect(store.datosComidas()['Desayuno'][2].peso).toBe(1.625);

    // Inline editing inside #lista-Desayuno (weight 1.625 -> 1.5, comma 2,5 -> 2.5, invalid 0 rollback)
    const qtyInputs = host.querySelectorAll(
      '#lista-Desayuno input.input-cantidad-item',
    ) as NodeListOf<HTMLInputElement>;
    expect(qtyInputs.length).toBe(3);
    qtyInputs[1].value = '1.5';
    qtyInputs[1].dispatchEvent(new Event('input'));
    qtyInputs[1].dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(store.datosComidas()['Desayuno'][1].peso).toBe(1.5);

    const qtyInputsAfter1 = host.querySelectorAll(
      '#lista-Desayuno input.input-cantidad-item',
    ) as NodeListOf<HTMLInputElement>;
    qtyInputsAfter1[2].value = '2,5';
    qtyInputsAfter1[2].dispatchEvent(new Event('input'));
    qtyInputsAfter1[2].dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(store.datosComidas()['Desayuno'][2].peso).toBe(2.5);

    const qtyInputsAfter2 = host.querySelectorAll(
      '#lista-Desayuno input.input-cantidad-item',
    ) as NodeListOf<HTMLInputElement>;
    qtyInputsAfter2[2].value = '0';
    qtyInputsAfter2[2].dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(store.datosComidas()['Desayuno'][2].peso).toBe(2.5);
    expect(
      (
        host.querySelectorAll('#lista-Desayuno input.input-cantidad-item')[2] as HTMLInputElement
      ).value,
    ).toBe('2.5');

    // Escape cancels inline edit without bubbling to close #meal-page
    const qtyInputEsc = host.querySelectorAll(
      '#lista-Desayuno input.input-cantidad-item',
    )[2] as HTMLInputElement;
    qtyInputEsc.value = '99';
    qtyInputEsc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(TestBed.inject(UiOverlay).activePage()).toBe('Desayuno');
    expect(qtyInputEsc.value).toBe('2.5');
    expect(store.datosComidas()['Desayuno'][2].peso).toBe(2.5);
  });

  it('should render VdrPanel cards with Proteínas and Sólidos totales inputs and validate 100% sum in DistributionPanel', async () => {
    const fixture = TestBed.createComponent(App);
    const ui = TestBed.inject(UiOverlay);
    const store = TestBed.inject(NutritionStore);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    ui.openPanel('panel');
    fixture.detectChanges();

    expect(host.querySelectorAll('#tabla-vdr .seccion-card').length).toBe(5);
    const vdrEnergia = host.querySelector(
      '#tabla-vdr input[data-nutriente="Energía"]',
    ) as HTMLInputElement;
    const vdrProteinas = host.querySelector(
      '#tabla-vdr input[data-nutriente="Proteínas"]',
    ) as HTMLInputElement;
    const vdrCarbohidratos = host.querySelector(
      '#tabla-vdr input[data-nutriente="Carbohidratos"]',
    ) as HTMLInputElement;
    const vdrGrasas = host.querySelector(
      '#tabla-vdr input[data-nutriente="Grasas totales"]',
    ) as HTMLInputElement;
    const vdrSolidos = host.querySelector(
      '#tabla-vdr input[data-nutriente="Sólidos totales"]',
    ) as HTMLInputElement;
    expect(vdrEnergia).toBeTruthy();
    expect(vdrProteinas).toBeTruthy();
    expect(vdrCarbohidratos).toBeTruthy();
    expect(vdrGrasas).toBeTruthy();
    expect(vdrSolidos).toBeTruthy();
    expect(vdrProteinas.getAttribute('placeholder')).toBe('0.00');
    expect(vdrSolidos.getAttribute('placeholder')).toBe('0.00');

    vdrProteinas.value = '15000';
    vdrProteinas.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(vdrProteinas.value).toBe('1500');
    expect(vdrProteinas.closest('tr')?.querySelectorAll('td')[3].textContent?.trim()).toBe('100%');

    vdrProteinas.value = '150.5';
    vdrProteinas.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(vdrProteinas.value).toBe('1505');

    const vdrB12 = host.querySelector(
      '#tabla-vdr input[data-nutriente="Vitamina B12 (cobalamina)"]',
    ) as HTMLInputElement;
    expect(vdrB12).toBeTruthy();
    vdrB12.value = '2.4';
    vdrB12.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(vdrB12.value).toBe('2.4');

    vdrB12.value = '12345.67';
    vdrB12.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(vdrB12.value).toBe('1234.67');

    ui.openPanel('panel2');
    fixture.detectChanges();

    const distHeaders = Array.from(
      host.querySelectorAll('#tabla-distribucion-vdr thead th'),
    ).map((th) => th.textContent?.trim());
    expect(distHeaders).toEqual(['Comida', 'Cantidad', 'Unidad', 'VDR%']);
    const firstDistRowCells = Array.from(
      host.querySelectorAll('#tabla-distribucion-vdr tbody tr:first-child td'),
    );
    expect(firstDistRowCells[1].textContent?.trim()).toBe('—');
    expect(firstDistRowCells[2].textContent?.trim()).toBe('—');

    const desayunoInput = host.querySelector(
      '#tabla-distribucion-vdr input[data-comida="Desayuno"]',
    ) as HTMLInputElement;
    expect(desayunoInput).toBeTruthy();
    expect(desayunoInput.value).toBe('25');

    desayunoInput.value = '2';
    desayunoInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(host.querySelector('#tabla-distribucion-vdr .seccion-card-count')?.textContent).toContain(
      '77% de 100%',
    );

    (host.querySelector('#panel2 .btn-guardar-icono') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(ui.confirmacion().visible).toBe(true);
    expect(ui.confirmacion().soloAviso).toBe(true);
    expect(ui.confirmacion().tipo).toBe('alerta');
    expect(ui.confirmacion().mensaje).toContain('100%');
    expect(host.querySelector('#alerta-cancelar')).toBeNull();
    expect(host.querySelector('#alerta-aceptar')?.textContent?.trim()).toBe('Entendido');
    expect(store.distribucionVDR()['Desayuno']).toBe(25);
    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();
    expect(ui.confirmacion().visible).toBe(false);

    (host.querySelector('#tabla-distribucion-vdr .btn-secundario') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(desayunoInput.value).toBe('25');
    expect(host.querySelector('#tabla-distribucion-vdr .seccion-card-count')?.textContent).toContain(
      'Total: 100%',
    );

    store.compartirResultados('Desayuno');
    fixture.detectChanges();
    expect(ui.toastVisible()).toBe(true);
    expect(ui.toastTipo()).toBe('copiado');
    expect(host.querySelector('#toast .toast-tipo-copiado .toast-subtitulo')).toBeTruthy();
  });

  it('should keep Sólidos totales read-only and auto-calculated in real time in ManualEditor', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    store.agregarAlimento('Desayuno', ALIMENTOS[0], 100);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const btnAplicar = host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement;
    btnAplicar.click();
    fixture.detectChanges();

    expect(
      host.querySelector('#editor-Desayuno input[data-nutriente="Sólidos totales"]'),
    ).toBeNull();

    const celdaEnergia = host.querySelector(
      '#editor-Desayuno [data-nutriente-calculado="Energía"]',
    ) as HTMLElement;
    const celdaSolidos = host.querySelector(
      '#editor-Desayuno [data-nutriente-calculado="Sólidos totales"]',
    ) as HTMLElement;
    expect(celdaEnergia).toBeTruthy();
    expect(celdaEnergia.hasAttribute('contenteditable')).toBe(false);
    expect(celdaEnergia.textContent?.trim()).toBe('0.00');
    expect(celdaSolidos).toBeTruthy();
    expect(celdaSolidos.hasAttribute('contenteditable')).toBe(false);
    expect(celdaSolidos.textContent?.trim()).toBe('0.00');

    const inputMacro = (nombre: string, valor: string) => {
      const cel = host.querySelector(
        `#editor-Desayuno input[data-nutriente="${nombre}"]`,
      ) as HTMLInputElement;
      cel.value = valor;
      cel.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    inputMacro('Agua', '50');
    expect(celdaSolidos.textContent?.trim()).toBe('0.00');

    inputMacro('Proteínas', '25');
    inputMacro('Carbohidratos', '10');
    inputMacro('Grasas totales', '5');
    expect(celdaEnergia.textContent?.trim()).toBe('185');
    expect(celdaSolidos.textContent?.trim()).toBe('40');

    inputMacro('Metionina + Cisteína', '500');
    inputMacro('Fibra total', '4');
    inputMacro('EPA + DHA', '250');
    // Carbohidratos (10 g) > Fibra total (4 g), Grasas totales (5 g) > EPA+DHA (0.25 g), Proteínas (25 g) > Met+Cis (0.5 g) => solidos stays 40 g
    expect(celdaSolidos.textContent?.trim()).toBe('40');

    const selSolidos = host.querySelector(
      '#editor-Desayuno select[data-unidad="Sólidos totales"]',
    ) as HTMLSelectElement;
    selSolidos.value = 'mg';
    selSolidos.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(celdaSolidos.textContent?.trim()).toBe('40000');

    const energiaAntes = store.calcularComida('Desayuno')['Energía'] || 0;
    const solidosAntes = store.calcularComida('Desayuno')['Sólidos totales'] || 0;
    (host.querySelector('#editor-Desayuno .editor-dock-btn-apply') as HTMLButtonElement).click();
    fixture.detectChanges();

    const totalesDespues = store.calcularComida('Desayuno');
    expect(totalesDespues['Energía']).toBeCloseTo(energiaAntes + 185, 2);
    expect(totalesDespues['Sólidos totales']).toBeCloseTo(solidosAntes + 40, 2);
    expect(totalesDespues['Proteínas']).toBeCloseTo(12.56 + 25, 2);
    expect(totalesDespues['Carbohidratos']).toBeCloseTo(0.72 + 10, 2);
    expect(totalesDespues['Grasas totales']).toBeCloseTo(9.51 + 5, 2);
    expect(totalesDespues['EPA + DHA']).toBeCloseTo(58 + 250, 2);
    expect(celdaEnergia.textContent?.trim()).toBe('0.00');
    expect(celdaSolidos.textContent?.trim()).toBe('0.00');
    expect(selSolidos.value).toBe('g');

    (host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();
    inputMacro('Vitamina C', '500');
    expect(celdaSolidos.textContent?.trim()).toBe('0.5');

    const itemsAntes = store.datosComidas()['Desayuno'].length;
    (host.querySelector('#editor-Desayuno .editor-dock-btn-apply') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(store.datosComidas()['Desayuno'].length).toBe(itemsAntes + 2);
    expect(store.calcularComida('Desayuno')['Energía']).toBeCloseTo(energiaAntes + 185, 2);
    expect(store.calcularComida('Desayuno')['Sólidos totales']).toBeCloseTo(
      solidosAntes + 40.5,
      2,
    );
  });

  it('should enforce 1-ton food weight limit, daily 7-digit nutrient cap, and share Sólidos totales VDR%', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    fixture.detectChanges();

    const manzana = ALIMENTOS.find((a) => a.nombre === 'Manzana cruda')!;
    expect(store.agregarAlimento('Desayuno', manzana, 1000001).ok).toBe(false);
    expect(store.agregarAlimento('Desayuno', manzana, 1000000).ok).toBe(true);

    expect(store.agregarItemManual('Desayuno', 'Agua', 6000000, 'g', 6000000)).toBe(true);
    expect(store.agregarItemManual('Almuerzo', 'Agua', 4000000, 'g', 4000000)).toBe(false);

    store.actualizarVDR({ 'Sólidos totales': 1000 });
    store.vaciarComidas();
    store.agregarAlimento('Desayuno', ALIMENTOS[0], 100);
    const compartido = store.compartirResultados('Desayuno');
    expect(compartido).toContain('Sólidos totales: 23.85 g (2.4%)');
  });

  it('should simulate full user workflows (supplement scoop + 1-ton school canteen + anti-overflow guards)', async () => {
    const fixture = TestBed.createComponent(App);
    const ui = TestBed.inject(UiOverlay);
    const store = TestBed.inject(NutritionStore);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;

    // 1. Personalizar VDR% via UI
    ui.openPanel('panel');
    fixture.detectChanges();

    const setVdrCell = (nombre: string, valor: string) => {
      const cel = host.querySelector(
        `#tabla-vdr input[data-nutriente="${nombre}"]`,
      ) as HTMLInputElement;
      cel.value = valor;
      cel.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    setVdrCell('Energía', '2000');
    setVdrCell('Proteínas', '150');
    setVdrCell('Carbohidratos', '250');
    setVdrCell('Grasas totales', '70');
    setVdrCell('Sólidos totales', '500');
    setVdrCell('Vitamina B12 (cobalamina)', '2,4'); // comma converted -> 2.4

    (host.querySelector('#panel .btn-guardar-icono') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 220));
    fixture.detectChanges();
    expect(ui.confirmacion().visible).toBe(true);
    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();

    expect(store.vdr()['Energía']).toBe(2000);
    expect(store.vdr()['Proteínas']).toBe(150);
    expect(store.vdr()['Carbohidratos']).toBe(250);
    expect(store.vdr()['Grasas totales']).toBe(70);
    expect(store.vdr()['Sólidos totales']).toBe(500);
    expect(store.vdr()['Vitamina B12 (cobalamina)']).toBe(2.4);

    // 2. Desayuno: suplemento de proteína en Editor Manual
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    (host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();

    const setManualCell = (nombre: string, valor: string) => {
      const cel = host.querySelector(
        `#editor-Desayuno input[data-nutriente="${nombre}"]`,
      ) as HTMLInputElement;
      cel.value = valor;
      cel.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    setManualCell('Proteínas', '25');
    setManualCell('EPA + DHA', '250');
    setManualCell('Agua', '250');
    setManualCell('Vitamina B12 (cobalamina)', '2.4');

    const celSolidos = host.querySelector(
      '#editor-Desayuno [data-nutriente-calculado="Sólidos totales"]',
    ) as HTMLElement;
    expect(celSolidos.textContent?.trim()).toBe('25.25');

    // Guard: converting 50000 g to mg would exceed 7 digits in cell
    setManualCell('Proteínas', '50000');
    const selProt = host.querySelector(
      '#editor-Desayuno select[data-unidad="Proteínas"]',
    ) as HTMLSelectElement;
    selProt.value = 'mg';
    selProt.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(selProt.value).toBe('g');
    setManualCell('Proteínas', '25');

    (host.querySelector('#editor-Desayuno .editor-dock-btn-apply') as HTMLButtonElement).click();
    fixture.detectChanges();

    const totalesDesayuno = store.calcularComida('Desayuno');
    expect(totalesDesayuno['Proteínas']).toBeCloseTo(25, 2);
    expect(totalesDesayuno['Energía']).toBeCloseTo(100, 2);
    expect(totalesDesayuno['Sólidos totales']).toBeCloseTo(25.25, 2);
    expect(totalesDesayuno['Agua']).toBeCloseTo(250, 2);
    expect(totalesDesayuno['EPA + DHA']).toBeCloseTo(250, 2);
    expect(totalesDesayuno['Vitamina B12 (cobalamina)']).toBeCloseTo(2.4, 2);
    expect(store.compartirResultados('Desayuno')).toContain('Sólidos totales: 25.25 g (5.1%)');

    (host.querySelector('#meal-page .cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();

    // 3. Almuerzo: simulación de comedor (1 tonelada ok, >1 tonelada bloqueado, tope diario)
    (host.querySelector('#card-Almuerzo') as HTMLElement).click();
    fixture.detectChanges();

    const pesoAlmuerzo = host.querySelector('#peso-Almuerzo') as HTMLInputElement;
    const buscarAlmuerzo = host.querySelector('#buscar-Almuerzo') as HTMLInputElement;
    const arroz = ALIMENTOS.find((a) => a.nombre === 'Arroz blanco cocido')!;

    pesoAlmuerzo.value = '1000001';
    pesoAlmuerzo.dispatchEvent(new Event('input'));
    buscarAlmuerzo.value = 'Arroz';
    buscarAlmuerzo.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (host.querySelector('#sugerencias-Almuerzo li button') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();
    expect(store.datosComidas()['Almuerzo'].length).toBe(0);

    pesoAlmuerzo.value = '1000000';
    pesoAlmuerzo.dispatchEvent(new Event('input'));
    buscarAlmuerzo.value = 'Arroz';
    buscarAlmuerzo.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (host.querySelector('#sugerencias-Almuerzo li button') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();

    expect(store.datosComidas()['Almuerzo'].length).toBe(1);
    expect(store.calcularComida('Almuerzo')['Energía']).toBeCloseTo(arroz.composicion['Energía'] * 10000, 1);

    (host.querySelector('#meal-page .cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();

    // 4. Total diario consolidado accesible desde la quinta tarjeta multicolor y desde el menú izquierdo
    expect(store.mostrarResumenTotal()).toBe(true);
    const cardTotal = host.querySelector('#card-total') as HTMLElement;
    expect(cardTotal).toBeTruthy();
    expect(cardTotal.classList.contains('multi')).toBe(true);
    expect(cardTotal.classList.contains('full')).toBe(true);
    expect(cardTotal.querySelector('h2')?.textContent).toContain('Resumen Total');
    const resumenBtn = Array.from(host.querySelectorAll('#sidebar .menu-item')).find((btn) =>
      btn.textContent?.includes('Resumen total'),
    ) as HTMLButtonElement;
    expect(resumenBtn).toBeTruthy();
    cardTotal.click();
    fixture.detectChanges();
    expect(host.querySelector('#total-page')).toBeTruthy();
    expect(host.querySelector('#tabla-total .seccion-card')).toBeTruthy();
    const totalDia = store.totalesTotalActivo();
    expect(totalDia['Energía']).toBeCloseTo(1300100, 1);
  });

  it('should resize right drawer with zero width changes using pure GPU transforms and fixed summary values', async () => {
    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 375 });

    try {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      await fixture.whenStable();
      await new Promise((r) => setTimeout(r, 20));

      const host: HTMLElement = fixture.nativeElement;
      const rightSidebar = host.querySelector('#rightSidebar') as HTMLElement;
      const rightInner = host.querySelector('#rightSidebarInner') as HTMLElement;
      const summaryVal = host.querySelector('#rightSidebar .right-summary-row strong') as HTMLElement;
      const openRightBtn = host.querySelector('#openRightSidebar') as HTMLButtonElement;

      // 1. Open right drawer from 0 -> 290px (85px off-screen on 375px viewport)
      openRightBtn.click();
      fixture.detectChanges();
      expect(rightSidebar.getAttribute('data-state')).toBe('1');
      expect(rightSidebar.style.width).toBe('');
      expect(rightSidebar.style.transform).toBe('translateX(85px)');
      expect(rightSidebar.style.getPropertyValue('--right-drawer-width')).toBe('290px');
      expect(rightSidebar.style.getPropertyValue('--right-drawer-duration')).toBe('0.25s');
      expect(summaryVal.style.transform).toBe('translateX(-85px)');
      expect(rightInner.style.width).toBe('');
      expect(rightInner.style.transform).toBe('');

      // 2. Touch drag left from 290px toward fullscreen (deltaX = -60 -> mag = 350 -> shift +/-25px)
      const makeTouchEvent = (type: string, clientX: number, clientY: number) => {
        const evt = new Event(type, { bubbles: true, cancelable: true }) as unknown as TouchEvent;
        Object.defineProperty(evt, 'touches', {
          value: type === 'touchend' ? [] : [{ clientX, clientY }],
        });
        return evt;
      };

      document.dispatchEvent(makeTouchEvent('touchstart', 150, 200));
      document.dispatchEvent(makeTouchEvent('touchmove', 90, 200));
      await new Promise((r) => requestAnimationFrame(() => r(undefined)));
      await new Promise((r) => setTimeout(r, 20));

      expect(rightSidebar.style.width).toBe('');
      expect(rightSidebar.style.transform).toBe('translateX(25px)');
      expect(rightSidebar.style.getPropertyValue('--right-drawer-width')).toBe('350px');
      expect(rightSidebar.style.getPropertyValue('--right-drawer-duration')).toBe('0s');
      expect(summaryVal.style.transform).toBe('translateX(-25px)');
      expect(rightInner.style.width).toBe('');
      expect(rightInner.style.transform).toBe('');

      // 3. Release snaps cleanly to State 2 (375px fullscreen -> 0px / 0px)
      document.dispatchEvent(makeTouchEvent('touchend', 90, 200));
      fixture.detectChanges();
      expect(rightSidebar.getAttribute('data-state')).toBe('2');
      expect(rightSidebar.style.width).toBe('');
      expect(rightSidebar.style.transform).toBe('translateX(0px)');
      expect(rightSidebar.style.getPropertyValue('--right-drawer-width')).toBe('375px');
      expect(rightSidebar.style.getPropertyValue('--right-drawer-duration')).toBe('0.25s');
      expect(summaryVal.style.transform).toBe('translateX(0px)');

      // 4. Clicking an action in RightSidebar closes from fullscreen via pure transform then resets
      (host.querySelector('#rightSidebar .menu-item') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(rightSidebar.getAttribute('data-state')).toBe('0');
      expect(rightSidebar.style.width).toBe('');
      expect(rightSidebar.style.transform).toBe('translateX(375px)');
      expect(rightSidebar.style.getPropertyValue('--right-drawer-width')).toBe('290px');
      expect(summaryVal.style.transform).toBe('translateX(-85px)');

      await new Promise((r) => setTimeout(r, 300));
      expect(rightSidebar.style.width).toBe('');
      expect(rightSidebar.style.transform).toBe('translateX(100%)');
      expect(rightSidebar.style.getPropertyValue('--right-drawer-duration')).toBe('0s');
      expect(summaryVal.style.transform).toBe('');

      // 5. Resizing back to desktop clears mobile drawer CSS custom properties
      Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1024 });
      window.dispatchEvent(new Event('resize'));
      fixture.detectChanges();
      expect(rightSidebar.getAttribute('data-state')).toBe('desktop');
      expect(rightSidebar.style.getPropertyValue('--right-drawer-width')).toBe('');
      expect(rightSidebar.style.getPropertyValue('--right-drawer-duration')).toBe('');
    } finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: originalInnerWidth,
      });
    }
  });

  it('should filter nutrients in ManualEditor without losing inputs and apply directly from the floating dock', async () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    store.agregarAlimento('Desayuno', ALIMENTOS[0], 100);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    (host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();

    const dock = host.querySelector('#editor-Desayuno .editor-floating-dock') as HTMLElement;
    expect(dock).toBeTruthy();
    expect(dock.classList.contains('is-visible')).toBe(false);

    // 1. Focus Proteínas cell -> dock appears showing focused nutrient
    const protCell = host.querySelector(
      '#editor-Desayuno input[data-nutriente="Proteínas"]',
    ) as HTMLInputElement;
    protCell.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    fixture.detectChanges();

    expect(dock.classList.contains('is-visible')).toBe(true);
    expect(dock.querySelector('.editor-dock-title')?.textContent?.trim()).toBe('Proteínas');
    expect((dock.querySelector('.editor-dock-btn-apply') as HTMLButtonElement).disabled).toBe(true);

    // Enter 25 g Proteínas -> dock shows live summary & enables Aplicar
    protCell.value = '25';
    protCell.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(dock.querySelector('.editor-dock-title')?.textContent?.trim()).toBe('1 nutriente listo');
    expect(dock.querySelector('.editor-dock-subtitle')?.textContent?.trim()).toContain('+100 kcal');
    expect((dock.querySelector('.editor-dock-btn-apply') as HTMLButtonElement).disabled).toBe(false);

    // 2. Search "b12" -> hides Proteínas visually while preserving its value, shows Vitamina B12
    const searchInput = host.querySelector('#buscar-manual-Desayuno') as HTMLInputElement;
    expect(searchInput.getAttribute('placeholder')).toBe('Buscar nutriente');
    searchInput.value = 'b12';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const protRow = protCell.closest('tr') as HTMLElement;
    const b12Cell = host.querySelector(
      '#editor-Desayuno input[data-nutriente="Vitamina B12 (cobalamina)"]',
    ) as HTMLInputElement;
    const b12Row = b12Cell.closest('tr') as HTMLElement;

    expect(protRow.classList.contains('hidden')).toBe(true);
    expect(b12Row.classList.contains('hidden')).toBe(false);
    expect(host.querySelector('#editor-Desayuno .editor-search-empty')).toBeNull();

    b12Cell.value = '2.4';
    b12Cell.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(dock.querySelector('.editor-dock-title')?.textContent?.trim()).toBe('2 nutrientes listos');

    // 3. No-match query shows empty state and "Mostrar todos" restores list
    searchInput.value = 'zzzznoexiste';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const emptyState = host.querySelector('#editor-Desayuno .editor-search-empty') as HTMLElement;
    expect(emptyState).toBeTruthy();
    (emptyState.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(searchInput.value).toBe('');
    expect(protRow.classList.contains('hidden')).toBe(false);

    // 4. Apply directly from floating dock -> adds both Proteínas & B12 + calculated Energía/Sólidos and closes editor
    const energiaAntes = store.calcularComida('Desayuno')['Energía'] || 0;
    const b12Antes = store.calcularComida('Desayuno')['Vitamina B12 (cobalamina)'] || 0;

    (dock.querySelector('.editor-dock-btn-apply') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(host.querySelector('#titulo-tabla-Desayuno')?.classList.contains('hidden')).toBe(false);
    expect(host.querySelector('#titulo-editor-Desayuno')?.classList.contains('hidden')).toBe(true);
    expect(store.calcularComida('Desayuno')['Energía']).toBeCloseTo(energiaAntes + 100, 2);
    expect(store.calcularComida('Desayuno')['Vitamina B12 (cobalamina)']).toBeCloseTo(
      b12Antes + 2.4,
      2,
    );
  });

  it('should create custom food from RightSidebar, normalize portion to 100g, use it in a meal, edit and delete it', async () => {
    const fixture = TestBed.createComponent(App);
    const ui = TestBed.inject(UiOverlay);
    const store = TestBed.inject(NutritionStore);
    const catalog = TestBed.inject(FoodsCatalog);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('#sidebar #btn-crear-alimento')).toBeNull();
    const rightItems = Array.from(host.querySelectorAll('#rightSidebar .menu-item')).map((el) =>
      el.textContent?.trim(),
    );
    expect(rightItems[0]).toContain('Distribución VDR%');
    expect(rightItems[1]).toContain('Personalizar VDR%');
    expect(rightItems[2]).toContain('Crear alimento');

    const crearBtn = host.querySelector('#rightSidebar #btn-crear-alimento') as HTMLButtonElement;
    expect(crearBtn).toBeTruthy();
    expect(crearBtn.textContent).toContain('Crear alimento');

    crearBtn.click();
    fixture.detectChanges();
    expect(ui.activePanel()).toBe('custom-food');
    expect(host.querySelector('#custom-food')).toBeTruthy();
    expect(host.querySelector('#custom-food .custom-food-footer-actions')).toBeNull();
    const customDock = host.querySelector('#custom-food .custom-food-floating-dock') as HTMLElement;
    expect(customDock).toBeTruthy();
    expect(customDock.classList.contains('is-visible')).toBe(false);

    const histidinaRow = host
      .querySelector('#custom-food input[data-nutriente="Histidina"]')
      ?.closest('tr') as HTMLElement;
    const epaRow = host
      .querySelector('#custom-food input[data-nutriente="EPA + DHA"]')
      ?.closest('tr') as HTMLElement;
    expect(histidinaRow?.classList.contains('hidden')).toBe(false);
    expect(epaRow?.classList.contains('hidden')).toBe(false);

    const formFields = Array.from(
      host.querySelectorAll('#custom-food .custom-food-form-grid > .custom-food-field, #custom-food .custom-food-form-subgrid > .custom-food-field'),
    );
    expect(formFields.length).toBe(4);
    expect(host.querySelector('#custom-food .custom-food-form-subgrid #custom-food-categoria')).toBeTruthy();
    expect(host.querySelector('#custom-food .custom-food-form-subgrid #custom-food-subcategoria')).toBeTruthy();
    const customFoodIcons = Array.from(host.querySelectorAll('#custom-food .seccion-meal-icon'));
    expect(customFoodIcons.length).toBeGreaterThanOrEqual(5);
    expect(customFoodIcons.some((el) => el.classList.contains('google-gradient'))).toBe(false);

    const customSummaryLabels = Array.from(
      host.querySelectorAll('#custom-food .custom-meal-summary-grid .custom-food-summary-label'),
    ).map((el) => el.textContent?.trim());
    expect(customSummaryLabels).toEqual(['Energía total', 'Proteínas', 'Carbohidratos', 'Grasas']);
    const customManualHeader = host.querySelector(
      '#custom-food .custom-food-manual-section.seccion-tablas-grupo .tabla-grupo-header .seccion-card-title',
    );
    expect(customManualHeader?.textContent).toContain('Editor Manual');

    const nombreInput = host.querySelector('#custom-food-nombre') as HTMLInputElement;
    const catSelect = host.querySelector('#custom-food-categoria') as HTMLSelectElement;
    const subcatSelect = host.querySelector('#custom-food-subcategoria') as HTMLSelectElement;
    const porcionInput = host.querySelector('#custom-food-porcion') as HTMLInputElement;

    expect(subcatSelect.disabled).toBe(true);

    nombreInput.value = 'Leche en polvo fortificada';
    nombreInput.dispatchEvent(new Event('input'));
    catSelect.value = 'Lácteos';
    catSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(subcatSelect.disabled).toBe(false);
    subcatSelect.value = 'Leches';
    subcatSelect.dispatchEvent(new Event('change'));
    porcionInput.value = '25';
    porcionInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(customDock.classList.contains('is-visible')).toBe(true);

    const setNutrient = (nombre: string, valor: string) => {
      const input = host.querySelector(
        `#custom-food input[data-nutriente="${nombre}"]`,
      ) as HTMLInputElement;
      input.value = valor;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    setNutrient('Agua', '0.75');
    setNutrient('Energía', '124');
    setNutrient('Proteínas', '6.5');
    setNutrient('Carbohidratos', '9.5');
    setNutrient('Grasas totales', '6.5');
    setNutrient('Calcio (Ca)', '250');

    const customSummaryValues = Array.from(
      host.querySelectorAll('#custom-food .custom-meal-summary-grid .custom-food-summary-value'),
    ).map((el) => el.textContent?.trim());
    expect(customSummaryValues).toEqual(['496 kcal', '26 g', '38 g', '26 g']);

    // Also test searching micronutrients and changing unit
    const searchNut = host.querySelector('#buscar-nutriente-custom-food') as HTMLInputElement;
    searchNut.value = 'vitamina d';
    searchNut.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    setNutrient('Vitamina D', '2.5');
    searchNut.value = '';
    searchNut.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(customDock.querySelector('.editor-dock-title')?.textContent?.trim()).toBe(
      '7 nutrientes cargados',
    );
    expect(customDock.querySelector('.editor-dock-subtitle')?.textContent?.trim()).toContain(
      '496 kcal',
    );

    (host.querySelector('#btn-guardar-custom-food') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(ui.activePanel()).toBeNull();
    expect(catalog.alimentosPersonalizados().length).toBe(1);
    const leche = catalog.alimentosPersonalizados()[0];
    expect(leche.categoria).toBe('Lácteos');
    expect(leche.subcategoria).toBe('Leches');
    expect(leche.composicion['Energía']).toBeCloseTo(496, 2);
    expect(leche.composicion['Calcio (Ca)']).toBeCloseTo(1000, 2);
    expect(leche.composicion['Vitamina D']).toBeCloseTo(10, 2);

    // Search and add in Desayuno filtered by Lácteos -> Leches
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const catDesayuno = host.querySelector('#cat-Desayuno') as HTMLSelectElement;
    catDesayuno.value = 'Lácteos';
    catDesayuno.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const subcatDesayuno = host.querySelector('#subcat-Desayuno') as HTMLSelectElement;
    expect(subcatDesayuno).toBeTruthy();
    subcatDesayuno.value = 'Leches';
    subcatDesayuno.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const buscarDesayuno = host.querySelector('#buscar-Desayuno') as HTMLInputElement;
    const pesoDesayuno = host.querySelector('#peso-Desayuno') as HTMLInputElement;
    pesoDesayuno.value = '25';
    pesoDesayuno.dispatchEvent(new Event('input'));
    buscarDesayuno.value = 'Leche';
    buscarDesayuno.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const sugerencia = Array.from(host.querySelectorAll('#sugerencias-Desayuno li button')).find(
      (btn) => btn.textContent?.includes('Leche en polvo fortificada'),
    ) as HTMLButtonElement;
    expect(sugerencia).toBeTruthy();
    sugerencia.click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();

    const totalesDesayuno = store.calcularComida('Desayuno');
    expect(totalesDesayuno['Energía']).toBeCloseTo(124, 1);
    expect(totalesDesayuno['Proteínas']).toBeCloseTo(6.5, 1);
    expect(totalesDesayuno['Calcio (Ca)']).toBeCloseTo(250, 1);
    expect(totalesDesayuno['Vitamina D']).toBeCloseTo(2.5, 1);
    expect(totalesDesayuno['Sólidos totales']).toBeCloseTo(24.25, 2);

    (host.querySelector('#meal-page .cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();

    // Reopen Crear alimento -> delete via confirmation modal
    crearBtn.click();
    fixture.detectChanges();
    const deleteBtn = host.querySelector(
      '#custom-food button[aria-label="Eliminar Leche en polvo fortificada"]',
    ) as HTMLButtonElement;
    expect(deleteBtn).toBeTruthy();
    deleteBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();
    expect(ui.confirmacion().visible).toBe(true);
    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();
    expect(catalog.alimentosPersonalizados().length).toBe(0);
  });

  it('should load official DRI/NASEM 2023/WHO VDRs with age/sex/PAL, expose official links, keep Nutrientes no esenciales clean, evaluate Sodium dual-band, and enforce 0-limits', async () => {
    const fixture = TestBed.createComponent(App);
    const ui = TestBed.inject(UiOverlay);
    const store = TestBed.inject(NutritionStore);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;

    // Seed active profile age (35 años -> auto-maps to 31-50y) without mutating profile biological sex
    store.guardarPerfil({
      nombreInput: 'Laura',
      emoji: '👩',
      fechaNacimiento: '15/06/1991',
      edad: 35,
      peso: 60,
      altura: 165,
      editandoKey: null,
    });
    fixture.detectChanges();

    // 1. Open VdrPanel -> verify header reference card, clean Nutrientes no esenciales (no presets), Límite% headers, and links
    ui.openPanel('panel');
    fixture.detectChanges();

    const vdrCards = Array.from(host.querySelectorAll('#tabla-vdr .seccion-card'));
    expect(vdrCards.length).toBe(5);
    expect(
      vdrCards.some((card) => card.querySelector('.seccion-meal-icon')?.classList.contains('google-gradient')),
    ).toBe(false);
    expect(vdrCards[0].classList.contains('vdr-ref-card')).toBe(true);
    expect(vdrCards[4].querySelector('.seccion-card-title')?.textContent).toContain(
      'Nutrientes no esenciales',
    );
    expect(vdrCards[4].querySelector('.vdr-presets-box')).toBeNull();

    const nonEssHeaders = Array.from(vdrCards[4].querySelectorAll('table thead th:last-child')).map(
      (th) => th.textContent?.trim(),
    );
    expect(nonEssHeaders).toEqual(['Límite%', 'Límite%', 'Límite%']);

    // Verify official links use safe external attributes
    const sourceLinks = Array.from(host.querySelectorAll('#tabla-vdr .vdr-ref-source-link'));
    expect(sourceLinks.length).toBeGreaterThanOrEqual(6);
    for (const a of sourceLinks) {
      expect(a.getAttribute('href')).toMatch(/^https:\/\//);
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toBe('noopener noreferrer');
    }

    // Age 35 auto-mapped to 31-50y; select Femenino + Activo -> click "Cargar recomendación oficial"
    const grupoSel = host.querySelector('#vdr-ref-grupo') as HTMLSelectElement;
    expect(grupoSel.value).toBe('31-50y');

    (host.querySelector('#vdr-ref-sexo-f') as HTMLButtonElement).click();
    (host.querySelector('#tabla-vdr button[data-pal="activo"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    (host.querySelector('#btn-cargar-vdr-oficial') as HTMLButtonElement).click();
    fixture.detectChanges();

    const vdrEnergia = host.querySelector(
      '#tabla-vdr input[data-nutriente="Energía"]',
    ) as HTMLInputElement;
    const vdrHierro = host.querySelector(
      '#tabla-vdr input[data-nutriente="Hierro (Fe)"]',
    ) as HTMLInputElement;
    const vdrSodio = host.querySelector(
      '#tabla-vdr input[data-nutriente="Sodio (Na)"]',
    ) as HTMLInputElement;
    const vdrAlcohol = host.querySelector(
      '#tabla-vdr input[data-nutriente="Alcohol (etanol)"]',
    ) as HTMLInputElement;
    const vdrTrans = host.querySelector(
      '#tabla-vdr input[data-nutriente="Grasas trans"]',
    ) as HTMLInputElement;
    const vdrSat = host.querySelector(
      '#tabla-vdr input[data-nutriente="Grasas saturadas"]',
    ) as HTMLInputElement;

    expect(Number(vdrEnergia.value)).toBeGreaterThan(1900);
    expect(vdrHierro.value.trim()).toBe('18');
    expect(vdrSodio.value.trim()).toBe('1500');
    expect(vdrAlcohol.value.trim()).toBe('0');
    expect(vdrAlcohol.closest('tr')?.querySelectorAll('td')[3].textContent?.trim()).toBe('Lím. 0');

    // Explicit 0 limit for Grasas trans while preserving Grasas saturadas limit = 20
    vdrTrans.value = '0';
    vdrTrans.dispatchEvent(new Event('input'));
    vdrSat.value = '20';
    vdrSat.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(vdrTrans.closest('tr')?.querySelectorAll('td')[3].textContent?.trim()).toBe('Lím. 0');

    (host.querySelector('#panel .btn-guardar-icono') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 220));
    fixture.detectChanges();
    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();

    expect(store.vdr()['Hierro (Fe)']).toBe(18);
    expect(store.vdr()['Sodio (Na)']).toBe(1500);
    expect(store.vdr()['Grasas trans']).toBe(0);
    expect(store.vdr()['Grasas saturadas']).toBe(20);
    expect(store.vdr()['Alcohol (etanol)']).toBe(0);

    // 2. Eat 100g arroz blanco cocido (Sodio = 1 mg -> low healthy sodium must stay green!)
    const arroz = ALIMENTOS.find((a) => a.id === 'arroz_blanco_cocido')!;
    store.agregarAlimento('Desayuno', arroz, 100);
    fixture.detectChanges();

    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const rowPorNombreEn = (card: HTMLElement, nombre: string) =>
      Array.from(card.querySelectorAll('tbody tr:not(.descripcion-nutriente)')).find(
        (tr) => tr.querySelector('.nombre-nutriente button')?.textContent?.trim() === nombre,
      ) as HTMLElement;

    const microCard = Array.from(host.querySelectorAll('#tabla-Desayuno .seccion-card')).find((c) =>
      c.querySelector('.seccion-card-title')?.textContent?.includes('Micronutrientes'),
    ) as HTMLElement;
    const sodiumLowRow = rowPorNombreEn(microCard, 'Sodio (Na)');
    expect(sodiumLowRow).toBeTruthy();
    expect(sodiumLowRow.querySelectorAll('td')[3].getAttribute('style')).toContain('var(--green)');

    // 3. Add manual sodium exceeding meal CDRR share (Desayuno 25% of 2300 mg = 575 mg): +700 mg -> red!
    store.agregarItemManual('Desayuno', 'Sodio (Na)', 700, 'mg', 700);
    fixture.detectChanges();
    const sodiumHighRow = rowPorNombreEn(microCard, 'Sodio (Na)');
    expect(sodiumHighRow.querySelectorAll('td')[3].getAttribute('style')).toContain('var(--red)');

    // 4. Eat 100g huevo entero crudo (Grasas trans = 0.038 g -> Excedido red against 0 limit)
    const nonEssCard = Array.from(host.querySelectorAll('#tabla-Desayuno .seccion-card')).find(
      (c) => c.querySelector('.seccion-card-title')?.textContent?.includes('Nutrientes no esenciales'),
    ) as HTMLElement;
    store.agregarAlimento('Desayuno', ALIMENTOS[0], 100);
    fixture.detectChanges();

    const transRowHuevo = rowPorNombreEn(nonEssCard, 'Grasas trans');
    expect(transRowHuevo.querySelectorAll('td')[3].textContent?.trim()).toBe('Excedido');
    expect(transRowHuevo.querySelectorAll('td')[3].getAttribute('style')).toContain('var(--red)');

    const compartido = store.compartirResultados('Desayuno');
    expect(compartido).toContain('❌ Sodio (Na):');
    expect(compartido).toContain('❌ Grasas trans:');

    // 5. Test yellow approaching threshold (90-100% of meal share = 22.5%-25% for Desayuno) and 7 kcal/g alcohol in ManualEditor
    store.vaciarComidas();
    // 4.8 g sat fat / 20 g = 24.0% (between 22.5% and 25% -> yellow)
    store.agregarItemManual('Desayuno', 'Grasas saturadas', 4.8, 'g', 4.8);
    fixture.detectChanges();

    const satYellowRow = rowPorNombreEn(nonEssCard, 'Grasas saturadas');
    expect(satYellowRow.querySelectorAll('td')[3].textContent?.trim()).toBe('24.0%');
    expect(satYellowRow.querySelectorAll('td')[3].getAttribute('style')).toContain('var(--yellow)');

    // Alcohol 7 kcal/g in ManualEditor
    (host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();
    const alcCell = host.querySelector(
      '#editor-Desayuno input[data-nutriente="Alcohol (etanol)"]',
    ) as HTMLInputElement;
    alcCell.value = '10';
    alcCell.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const celdaEnergia = host.querySelector(
      '#editor-Desayuno [data-nutriente-calculado="Energía"]',
    ) as HTMLElement;
    expect(celdaEnergia.textContent?.trim()).toBe('70');
  });

  it('should create, switch, reorder, edit, delete profiles, split/revert meals, and share foods across profiles', async () => {
    const fixture = TestBed.createComponent(App);
    const ui = TestBed.inject(UiOverlay);
    const store = TestBed.inject(NutritionStore);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(store.tituloCalculadora()).toBe('Calculadora Nutricional');
    expect(host.querySelector('header h1')?.textContent?.trim()).toBe('Calculadora Nutricional');
    expect(store.esPerfilHumanoActivo()).toBe(false);

    // Seed a meal in ghost mode first; creating the first human profile clears ghost meals
    store.agregarAlimento('Desayuno', ALIMENTOS[0], 100);
    expect(store.obtenerItemsComida('Desayuno').length).toBe(1);

    // Click "+ Crear perfil" inside LeftSidebar
    (host.querySelector('#btn-crear-perfil-sidebar') as HTMLElement).click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();
    expect(host.querySelector('#sidebar-profile-creator')).toBeTruthy();

    // Fill Nombre + Edad + Peso + Altura
    const nombreInput = host.querySelector('#sidebar-input-nombre-usuario') as HTMLInputElement;
    const edadInput = host.querySelector('#sidebar-input-edad') as HTMLInputElement;
    const pesoInput = host.querySelector('#sidebar-input-peso') as HTMLInputElement;
    const alturaInput = host.querySelector('#sidebar-input-altura') as HTMLInputElement;

    expect(host.querySelector('#sidebar-input-fecha')).toBeTruthy();
    nombreInput.value = 'Ana';
    edadInput.value = '30';
    pesoInput.value = '60';
    alturaInput.value = '165';
    fixture.detectChanges();
    expect(edadInput.value).toBe('30');

    // Save profile + confirm AlertModal
    (host.querySelector('#sidebar-btn-guardar-perfil') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 220));
    fixture.detectChanges();
    expect(ui.confirmacion().visible).toBe(true);
    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();

    expect(store.esPerfilHumanoActivo()).toBe(true);
    expect(store.tituloCalculadora()).toBe('Ana');
    expect(host.querySelector('header h1')?.textContent?.trim()).toBe('Ana');
    expect(host.querySelector('header .header-profile-emoji')).toBeNull();
    expect(store.perfilesHumanos().length).toBe(1);
    expect(store.usuarioActualObj()?.edad).toBe(30);
    expect(store.obtenerItemsComida('Desayuno', 'Calculadora Nutricional').length).toBe(0);

    // Create a second profile "Beto" via store
    store.guardarPerfil({
      nombreInput: 'Beto',
      emoji: '🥗',
      fechaNacimiento: '',
      edad: 25,
      peso: 72,
      altura: 175,
    });
    fixture.detectChanges();

    expect(store.tituloCalculadora()).toBe('Beto');
    expect(host.querySelector('header h1')?.textContent?.trim()).toBe('Beto');
    const rightPerfilValue = Array.from(host.querySelectorAll('#rightSidebar .right-summary-row'))
      .find((row) => row.querySelector('span')?.textContent?.trim() === 'Perfil')
      ?.querySelector('strong')?.textContent?.trim();
    expect(rightPerfilValue).toBe('Beto');
    expect(store.perfilesHumanos().map((p) => p.nombre)).toEqual(['Ana', 'Beto']);

    // Verify LeftSidebar profile strip structure and scrollLeft stability on reorder
    const listaUsuarios = host.querySelector('#sidebar-lista-usuarios') as HTMLElement;
    const firstCard = listaUsuarios.querySelector('.sidebar-perfil-item:not(.add)') as HTMLElement;
    expect(firstCard).toBeTruthy();
    listaUsuarios.scrollLeft = 48;

    // Reorder profiles [Beto, Ana]
    store.actualizarOrdenUsuarios(['Beto', 'Ana']);
    fixture.detectChanges();
    expect(store.perfilesHumanos().map((p) => p.nombre)).toEqual(['Beto', 'Ana']);
    expect(listaUsuarios.scrollLeft).toBe(48);
    fixture.detectChanges();

    // Add normal + manual food to Beto's Desayuno, open Desayuno page, split by 2 and revert
    const arroz = ALIMENTOS.find((a) => a.id === 'arroz_blanco_cocido')!;
    store.agregarAlimento('Desayuno', arroz, 200);
    store.agregarItemManual('Desayuno', 'Vitamina C', 100, 'mg', 100);
    fixture.detectChanges();

    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const divisorInput = host.querySelector('#divisor-Desayuno') as HTMLInputElement;
    expect(divisorInput).toBeTruthy();
    const shareProfilesBtn = host.querySelector('#meal-page .btn-compartir-perfiles') as HTMLButtonElement;
    expect(shareProfilesBtn).toBeTruthy();
    expect(shareProfilesBtn.textContent).toContain('Compartir comida entre perfiles');

    divisorInput.value = '2';
    (host.querySelector('#meal-page .btn-divisor-aplicar') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(store.obtenerItemsComida('Desayuno')[0].peso).toBe(100);
    expect(store.obtenerItemsComida('Desayuno')[1].alimento.displayManual).toBe('Vitamina C 50 mg');

    (host.querySelector('#meal-page .btn-divisor-revertir') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(store.obtenerItemsComida('Desayuno')[0].peso).toBe(200);
    expect(store.obtenerItemsComida('Desayuno')[1].alimento.displayManual).toBe('Vitamina C 100 mg');

    // Flush profile creation toasts before asserting share toasts
    ui.cerrarToastActual();
    await new Promise((r) => setTimeout(r, 220));
    ui.cerrarToastActual();
    await new Promise((r) => setTimeout(r, 220));

    // Share Beto's Desayuno with Ana via AlertModal checkboxes (blue accent)
    (host.querySelector('#meal-page .btn-compartir-perfiles') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(ui.confirmacion().visible).toBe(true);
    expect(ui.confirmacion().tipo).toBe('info');
    expect(ui.confirmacion().checkboxColor).toBe('blue');
    expect(host.querySelector('#alerta-modal .compartir-opciones')?.getAttribute('data-color')).toBe('blue');
    expect(host.querySelector('#alerta-modal .alerta-tipo-info .alerta-icono')).toBeTruthy();
    expect(host.querySelector('#alerta-modal .compartir-emoji')).toBeNull();
    expect(host.querySelector('#alerta-modal .compartir-label')?.textContent?.trim()).toBe('Ana');
    expect(ui.confirmacion().checkboxOpciones?.length).toBe(1);
    expect(ui.confirmacion().checkboxOpciones?.[0].value).toBe('Ana');
    expect(ui.confirmacion().checkboxOpciones?.[0].emoji).toBeUndefined();

    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();

    expect(store.obtenerItemsComida('Desayuno', 'Ana').length).toBe(2);
    expect(ui.toastMensaje()).toBe('Alimentos compartidos con:');
    expect(ui.toastItems()).toEqual(['Ana']);

    // Verify Merienda (yellow) and Cena (green) checkbox colors
    store.agregarAlimento('Merienda', arroz, 100, 'Beto');
    store.compartirAlimentos('Merienda', 'Beto');
    fixture.detectChanges();
    expect(ui.confirmacion().checkboxColor).toBe('yellow');
    expect(host.querySelector('#alerta-modal .compartir-opciones')?.getAttribute('data-color')).toBe('yellow');
    (host.querySelector('#alerta-cancelar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();

    store.agregarAlimento('Cena', arroz, 100, 'Beto');
    store.compartirAlimentos('Cena', 'Beto');
    fixture.detectChanges();
    expect(ui.confirmacion().checkboxColor).toBe('green');
    expect(host.querySelector('#alerta-modal .compartir-opciones')?.getAttribute('data-color')).toBe('green');
    (host.querySelector('#alerta-cancelar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();

    // Exceeding 7 digits blocks sharing to Ana (Almuerzo -> red accent)
    store.agregarAlimento('Almuerzo', { nombre: 'Concentrado A', composicion: { Energía: 500000 } }, 400, 'Ana');
    store.agregarAlimento('Almuerzo', { nombre: 'Concentrado B', composicion: { Energía: 900000 } }, 900, 'Beto');

    store.compartirAlimentos('Almuerzo', 'Beto');
    fixture.detectChanges();
    expect(ui.confirmacion().checkboxColor).toBe('red');
    expect(host.querySelector('#alerta-modal .compartir-opciones')?.getAttribute('data-color')).toBe('red');
    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    ui.cerrarToastActual();
    await new Promise((r) => setTimeout(r, 220));
    fixture.detectChanges();

    expect(store.obtenerItemsComida('Almuerzo', 'Ana').length).toBe(1);
    expect(ui.toastMensaje()).toBe('No se pudo compartir alimentos con:');
    expect(ui.toastItems()[0]).toContain('Ana');

    // Switch to Ana and edit profile name, then delete Ana and Beto -> returns to Ghost
    store.seleccionarUsuario('Ana');
    expect(store.tituloCalculadora()).toBe('Ana');
    store.guardarPerfil({
      nombreInput: 'Ana Editada',
      emoji: '🥑',
      fechaNacimiento: '',
      edad: 31,
      peso: 59,
      altura: 165,
      editandoKey: 'Ana',
    });
    expect(store.tituloCalculadora()).toBe('Ana Editada');
    fixture.detectChanges();
    expect(host.querySelector('header h1')?.textContent?.trim()).toBe('Ana Editada');

    store.eliminarUsuario('Ana');
    await new Promise((r) => setTimeout(r, 20));
    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));

    expect(store.perfilesHumanos().map((p) => p.nombre)).toEqual(['Beto']);

    store.eliminarUsuario('Beto');
    await new Promise((r) => setTimeout(r, 20));
    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();

    expect(store.perfilesHumanos().length).toBe(0);
    expect(store.usuarioActivo()).toBe('Calculadora Nutricional');
    expect(store.tituloCalculadora()).toBe('Calculadora Nutricional');
    expect(host.querySelector('header h1')?.textContent?.trim()).toBe('Calculadora Nutricional');
  });

  it('should migrate single-user v2 and legacy v1 multi-profile storage safely and ignore prototype-pollution keys', () => {
    const arroz = ALIMENTOS.find((a) => a.id === 'arroz_blanco_cocido')!;

    // 1. Migrate legacy single-user v2 state into ghost profile
    localStorage.setItem(
      'calculadora_nutricional_state_v2',
      JSON.stringify({
        vdr: { Energía: 2500 },
        distribucionVDR: { Desayuno: 40, Almuerzo: 20, Merienda: 20, Cena: 20, Total: 100 },
        datosComidas: { Desayuno: [{ alimento: arroz, peso: 120 }] },
      }),
    );

    const storeV2 = TestBed.inject(NutritionStore);
    expect(storeV2.usuarioActivo()).toBe('Calculadora Nutricional');
    expect(storeV2.vdr()['Energía']).toBe(2500);
    expect(storeV2.obtenerItemsComida('Desayuno').length).toBe(1);

    // 2. Test v1 multi-profile payload with malicious __proto__ keys rejected
    TestBed.resetTestingModule();
    localStorage.clear();
    localStorage.setItem(
      'calculadora_nutricional_state_v1',
      JSON.stringify({
        usuariosMap: {
          __proto__: { polluted: true },
          Lucia: {
            nombre: 'Lucia',
            nombreVisual: 'Lucía',
            emoji: '🍊',
            fantasma: false,
            vdr: { Energía: 1900 },
            distribucionVDR: { Desayuno: 25, Almuerzo: 25, Merienda: 25, Cena: 25, Total: 100 },
          },
        },
        ordenUsuarios: ['__proto__', 'Lucia'],
        usuarioActivo: 'Lucia',
        datosComidas: {
          'Lucia-Desayuno': [{ alimento: arroz, peso: 80 }],
          '__proto__-Desayuno': [{ alimento: arroz, peso: 50 }],
        },
        datosOriginales: {},
      }),
    );

    TestBed.configureTestingModule({ imports: [App] });
    const storeV1 = TestBed.inject(NutritionStore);
    expect(storeV1.usuarioActivo()).toBe('Lucia');
    expect(storeV1.tituloCalculadora()).toBe('Lucía');
    expect(Object.hasOwn(storeV1.usuariosMap(), '__proto__')).toBe(false);
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
    expect(storeV1.obtenerItemsComida('Desayuno').length).toBe(1);
    expect(storeV1.obtenerItemsComida('Desayuno')[0].peso).toBe(80);
  });

  it('should show fifth multicolor Resumen Total card only when at least two meals have foods and hide it otherwise', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    const host: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    // 0 meals: hidden
    expect(store.comidasConAlimentosCount()).toBe(0);
    expect(store.mostrarResumenTotal()).toBe(false);
    expect(host.querySelector('#card-total')).toBeNull();

    // 1 meal: still hidden
    const alimento = ALIMENTOS[0];
    store.agregarAlimento('Desayuno', alimento, 100);
    fixture.detectChanges();
    expect(store.comidasConAlimentosCount()).toBe(1);
    expect(store.mostrarResumenTotal()).toBe(false);
    expect(host.querySelector('#card-total')).toBeNull();

    // 2 meals: visible with multicolor styling and correct data
    store.agregarAlimento('Almuerzo', alimento, 150);
    fixture.detectChanges();
    expect(store.comidasConAlimentosCount()).toBe(2);
    expect(store.mostrarResumenTotal()).toBe(true);

    const cardTotal = host.querySelector('#card-total') as HTMLElement;
    expect(cardTotal).toBeTruthy();
    expect(cardTotal.classList.contains('multi')).toBe(true);
    expect(cardTotal.classList.contains('full')).toBe(true);
    expect(cardTotal.querySelector('h2')?.textContent).toContain('Resumen Total');
    expect(cardTotal.querySelector('.google-gradient')?.textContent).toContain('fact_check');

    // Remove foods from Almuerzo -> drops back to 1 meal -> hides again
    store.eliminarItem('Almuerzo', 0);
    fixture.detectChanges();
    expect(store.comidasConAlimentosCount()).toBe(1);
    expect(store.mostrarResumenTotal()).toBe(false);
    expect(host.querySelector('#card-total')).toBeNull();
  });

  it('should render profile first name and surname on separate lines, edit on name click, open main view on emoji click, and keep edit icon monochrome', async () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    const drawer = TestBed.inject(DrawerController);
    store.guardarPerfil({
      nombreInput: 'Alejandro Díaz',
      emoji: '🧊',
      fechaNacimiento: '',
      edad: 28,
      peso: 72,
      altura: 175,
    });
    store.guardarPerfil({
      nombreInput: 'Sofía Gómez',
      emoji: '🥑',
      fechaNacimiento: '',
      edad: 25,
      peso: 60,
      altura: 165,
    });
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const sidebarLines = Array.from(
      host.querySelectorAll('#sidebar-lista-usuarios .sidebar-perfil-item:not(.add) .perfil-nombre-linea'),
    ).map((el) => el.textContent?.trim());
    expect(sidebarLines).toEqual(['Alejandro', 'Díaz', 'Sofía', 'Gómez']);

    // El botón separado "Editar perfil" fue eliminado
    expect(host.querySelector('#sidebar-btn-editar-perfiles')).toBeNull();

    // Tocar el nombre de Alejandro (cuando Sofía estaba activa) selecciona a Alejandro y abre Editar perfil
    expect(store.usuarioActivo()).toBe('Sofía Gómez');
    const alejandroItem = host.querySelector(
      '#sidebar-lista-usuarios .sidebar-perfil-item[data-nombre="Alejandro Díaz"]',
    ) as HTMLElement;
    const alejandroNombreBtn = alejandroItem.querySelector(
      '.sidebar-perfil-nombre-btn',
    ) as HTMLButtonElement;
    expect(alejandroNombreBtn).toBeTruthy();

    const closeAllSpy = vi.spyOn(drawer, 'closeAll');
    alejandroNombreBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();

    expect(store.usuarioActivo()).toBe('Alejandro Díaz');
    expect(closeAllSpy).not.toHaveBeenCalled();
    expect(host.querySelector('#sidebar-profile-creator')).toBeTruthy();
    expect(
      (host.querySelector('#sidebar-input-nombre-usuario') as HTMLInputElement).value,
    ).toBe('Alejandro Díaz');

    const editCardIcon = host.querySelector(
      '#sidebar-profile-creator .sidebar-profile-card .seccion-meal-icon',
    ) as HTMLElement;
    expect(editCardIcon).toBeTruthy();
    expect(editCardIcon.textContent?.trim()).toBe('edit');
    expect(editCardIcon.classList.contains('google-gradient')).toBe(false);

    // Tocar nuevamente el nombre de Alejandro cierra la tarjeta de edición (toggle)
    alejandroNombreBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();
    expect(host.querySelector('#sidebar-profile-creator')).toBeNull();

    // Tocar el nombre de Alejandro otra vez la vuelve a abrir
    alejandroNombreBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();
    expect(host.querySelector('#sidebar-profile-creator')).toBeTruthy();

    // Tocar el emoji de Sofía selecciona a Sofía, cierra el editor y abre su vista principal
    const sofiaEmojiBtn = host.querySelector(
      '#sidebar-lista-usuarios .sidebar-perfil-item[data-nombre="Sofía Gómez"] .sidebar-perfil-emoji-btn',
    ) as HTMLButtonElement;
    expect(sofiaEmojiBtn).toBeTruthy();
    sofiaEmojiBtn.click();
    fixture.detectChanges();

    expect(store.usuarioActivo()).toBe('Sofía Gómez');
    expect(host.querySelector('#sidebar-profile-creator')).toBeNull();
    expect(closeAllSpy).toHaveBeenCalledTimes(1);
  });

  it('should interpolate left drawer profile width monotonically without bounce between 290px and fullscreen', async () => {
    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 390 });

    try {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      await fixture.whenStable();

      const host: HTMLElement = fixture.nativeElement;
      const sidebar = host.querySelector('#sidebar') as HTMLElement;
      const openBtn = host.querySelector('#openSidebar') as HTMLButtonElement;

      // 1. Open left drawer to partial width (290px -> state 1)
      openBtn.click();
      fixture.detectChanges();
      expect(sidebar.getAttribute('data-state')).toBe('1');
      const widthAt290 = parseFloat(sidebar.style.getPropertyValue('--sidebar-profile-width'));
      expect(widthAt290).toBeCloseTo(64.25, 1);

      // 2. Touch drag right past midpoint (deltaX = +60 -> displacement 350 -> monotonic growth, never shrinks)
      const makeTouchEvent = (type: string, clientX: number, clientY: number) => {
        const evt = new Event(type, { bubbles: true, cancelable: true }) as unknown as TouchEvent;
        Object.defineProperty(evt, 'touches', {
          value: type === 'touchend' ? [] : [{ clientX, clientY }],
        });
        return evt;
      };

      document.dispatchEvent(makeTouchEvent('touchstart', 100, 200));
      document.dispatchEvent(makeTouchEvent('touchmove', 160, 200));
      await new Promise((r) => requestAnimationFrame(() => r(undefined)));
      await new Promise((r) => setTimeout(r, 20));

      const widthMidDrag = parseFloat(sidebar.style.getPropertyValue('--sidebar-profile-width'));
      expect(widthMidDrag).toBeGreaterThan(widthAt290);
      expect(sidebar.style.getPropertyValue('--sidebar-profile-duration')).toBe('0s');

      // 3. Release snaps to state 2 (390px fullscreen -> 70.6px, strictly >= mid-drag width)
      document.dispatchEvent(makeTouchEvent('touchend', 160, 200));
      fixture.detectChanges();
      expect(sidebar.getAttribute('data-state')).toBe('2');
      const widthAtFull = parseFloat(sidebar.style.getPropertyValue('--sidebar-profile-width'));
      expect(widthAtFull).toBeCloseTo(70.6, 1);
      expect(widthAtFull).toBeGreaterThanOrEqual(widthMidDrag);
    } finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: originalInnerWidth,
      });
    }
  });

  it('should render EmojiPicker with windowed DOM nodes and delegated selection in sidebar editor', async () => {
    const catalog = TestBed.inject(EmojiCatalog);
    const makeGroup = (g: number, sg: number, count: number) => ({
      group: g,
      groupName: `Grupo ${g}`,
      subgroup: sg,
      subgroupKey: `sg-${sg}`,
      nombre: `Cat ${sg}`,
      emojis: Array.from({ length: count }, (_, idx) => ({
        emoji: idx === 0 ? '🍎' : '🍏',
        label: `Emoji ${sg}-${idx}`,
        hexcode: `1F34${sg}`,
        group: g,
        subgroup: sg,
        order: sg * 100 + idx,
        skins: [],
      })),
    });
    catalog.categorias.set(Array.from({ length: 12 }, (_, idx) => makeGroup(4, idx, 30)));
    (catalog as unknown as { loaded: boolean }).loaded = true;
    vi.spyOn(catalog, 'ensureLoaded').mockResolvedValue();
    vi.spyOn(catalog, 'isEmojiSupported').mockReturnValue(true);

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const crearBtn = host.querySelector('#btn-crear-perfil-sidebar') as HTMLElement;
    crearBtn.click();
    fixture.detectChanges();
    expect(crearBtn.classList.contains('active')).toBe(false);
    await fixture.whenStable();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 40));
    fixture.detectChanges();

    const lista = host.querySelector('#sidebar-lista-emojis') as HTMLElement;
    expect(lista).toBeTruthy();
    const sections = lista.querySelectorAll('.emoji-seccion');
    expect(sections.length).toBe(12);

    const renderedSpans = lista.querySelectorAll('.fila-emoji > span[data-emoji]');
    expect(renderedSpans.length).toBeGreaterThan(0);
    expect(renderedSpans.length).toBeLessThanOrEqual(192);
    expect(renderedSpans.length).toBeLessThan(360);

    (renderedSpans[0] as HTMLElement).click();
    fixture.detectChanges();
    expect(host.querySelector('#sidebar-avatar-preview .emoji')?.textContent?.trim()).toBe('🍎');
  });

  it('should collapse and expand main emoji category groups with beforematch support in sidebar editor', async () => {
    const catalog = TestBed.inject(EmojiCatalog);
    const makeGroup = (g: number, groupName: string, sg: number) => ({
      group: g,
      groupName,
      subgroup: sg,
      subgroupKey: `sg-${g}-${sg}`,
      nombre: `Sub ${g}-${sg}`,
      emojis: Array.from({ length: 4 }, (_, idx) => ({
        emoji: g === 4 && idx === 0 ? '🍎' : '😀',
        label: `Emoji ${g}-${sg}-${idx}`,
        hexcode: `1F60${idx}`,
        group: g,
        subgroup: sg,
        order: g * 100 + sg * 10 + idx,
        skins: [],
      })),
    });
    catalog.categorias.set([
      makeGroup(0, 'Emoticones y emociones', 0),
      makeGroup(0, 'Emoticones y emociones', 1),
      makeGroup(3, 'Animales y naturaleza', 2),
      makeGroup(3, 'Animales y naturaleza', 3),
      makeGroup(4, 'Comida y bebida', 4),
      makeGroup(4, 'Comida y bebida', 5),
      makeGroup(4, 'Comida y bebida', 6),
      makeGroup(4, 'Comida y bebida', 7),
      makeGroup(4, 'Comida y bebida', 8),
      makeGroup(4, 'Comida y bebida', 9),
      makeGroup(4, 'Comida y bebida', 10),
      makeGroup(4, 'Comida y bebida', 11),
    ]);
    (catalog as unknown as { loaded: boolean }).loaded = true;
    vi.spyOn(catalog, 'ensureLoaded').mockResolvedValue();
    vi.spyOn(catalog, 'isEmojiSupported').mockReturnValue(true);

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#btn-crear-perfil-sidebar') as HTMLElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 40));
    fixture.detectChanges();

    const lista = host.querySelector('#sidebar-lista-emojis') as HTMLElement;
    const toggles = lista.querySelectorAll<HTMLButtonElement>('button.emoji-grupo-toggle');
    expect(toggles.length).toBe(3);
    expect(lista.querySelectorAll('.emoji-seccion').length).toBe(12);
    for (const toggle of Array.from(toggles)) {
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      expect(toggle.querySelector('.emoji-grupo-chevron')?.textContent?.trim()).toBe('expand_less');
    }

    const firstToggle = toggles[0];
    const firstBodyId = firstToggle.getAttribute('aria-controls')!;
    const firstBody = document.getElementById(firstBodyId) as HTMLDivElement;
    expect(firstBody).toBeTruthy();

    firstToggle.click();
    expect(firstToggle.classList.contains('is-collapsed')).toBe(true);
    expect(firstToggle.getAttribute('aria-expanded')).toBe('false');
    expect(firstToggle.querySelector('.emoji-grupo-chevron')?.textContent?.trim()).toBe('expand_more');
    expect(firstBody.getAttribute('hidden')).toBe('until-found');
    expect(lista.querySelectorAll('.emoji-seccion').length).toBe(12);

    // Browser find-in-page beforematch auto-expands the collapsed group body
    firstBody.dispatchEvent(new Event('beforematch', { bubbles: true }));
    expect(firstToggle.classList.contains('is-collapsed')).toBe(false);
    expect(firstToggle.getAttribute('aria-expanded')).toBe('true');
    expect(firstToggle.querySelector('.emoji-grupo-chevron')?.textContent?.trim()).toBe('expand_less');
    expect(firstBody.hasAttribute('hidden')).toBe(false);

    // Clicking again collapses and clicking once more expands cleanly
    firstToggle.click();
    expect(firstBody.getAttribute('hidden')).toBe('until-found');
    firstToggle.click();
    expect(firstBody.hasAttribute('hidden')).toBe(false);
    expect(firstToggle.getAttribute('aria-expanded')).toBe('true');
  });

  it('should reorder profiles end-to-end in 290px sidebar when touch pointer overshoots right edge', async () => {
    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 390 });

    try {
      const fixture = TestBed.createComponent(App);
      const store = TestBed.inject(NutritionStore);
      const nombres = ['Agustín Díaz', 'Mariana Suárez', 'Alejandro Díaz', 'Luciana Díaz', 'Carlos Ruiz'];
      for (const nombre of nombres) {
        store.guardarPerfil({
          nombreInput: nombre,
          emoji: '🍎',
          fechaNacimiento: '',
          edad: 28,
          peso: 70,
          altura: 170,
        });
      }
      fixture.detectChanges();
      await fixture.whenStable();

      const host: HTMLElement = fixture.nativeElement;
      const openBtn = host.querySelector('#openSidebar') as HTMLButtonElement;
      openBtn.click();
      fixture.detectChanges();

      const sidebar = host.querySelector('#sidebar') as HTMLElement;
      expect(sidebar.getAttribute('data-state')).toBe('1');

      const container = host.querySelector('#sidebar-lista-usuarios') as HTMLDivElement;
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 270 });
      Object.defineProperty(container, 'scrollWidth', { configurable: true, value: 404 });
      vi.spyOn(container, 'getBoundingClientRect').mockReturnValue({
        left: 10,
        right: 280,
        top: 40,
        bottom: 112,
        width: 270,
        height: 72,
        x: 10,
        y: 40,
        toJSON: () => ({}),
      });

      const leftSidebar = fixture.debugElement.children[0]?.componentInstance?.leftSidebarRef?.() ??
        (fixture.debugElement.query((d) => d.name === 'app-left-sidebar').componentInstance as {
          sortableInstance: { options: { onStart?: (e: unknown) => void; onEnd?: (e: unknown) => void } } | null;
          checkScroll: (now?: number) => void;
          onPointerMove: (e: unknown) => void;
        });

      const firstCard = container.querySelector('.sidebar-perfil-item:not(.add)') as HTMLElement;
      expect(firstCard.getAttribute('data-nombre')).toBe('Agustín Díaz');

      leftSidebar.sortableInstance?.options.onStart?.({ item: firstCard });
      expect(container.classList.contains('is-sorting-profiles')).toBe(true);

      // Overshoot right edge of 290px drawer (container.right = 280, pointerX = 295)
      leftSidebar.onPointerMove({ clientX: 295, clientY: 75 });
      for (const t of [100, 420, 740, 1060, 1380]) {
        leftSidebar.checkScroll(t);
      }

      await new Promise((r) => setTimeout(r, 360));
      expect(container.scrollLeft).toBeGreaterThan(0);

      leftSidebar.sortableInstance?.options.onEnd?.({ item: firstCard });
      fixture.detectChanges();

      expect(container.classList.contains('is-sorting-profiles')).toBe(false);
      expect(store.perfilesHumanos().map((p) => p.nombre)).toEqual([
        'Mariana Suárez',
        'Alejandro Díaz',
        'Luciana Díaz',
        'Carlos Ruiz',
        'Agustín Díaz',
      ]);
    } finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: originalInnerWidth,
      });
    }
  });

  it('should open 6-tone EmojiPicker clamped inside 290px sidebar bounds without overflowing right edge', async () => {
    const catalog = TestBed.inject(EmojiCatalog);
    catalog.categorias.set([
      {
        group: 1,
        groupName: 'Personas y cuerpo',
        subgroup: 10,
        subgroupKey: 'hand-fingers-open',
        nombre: 'Signos de mano',
        emojis: [
          {
            emoji: '🖐️',
            label: 'mano abierta',
            hexcode: '1F590',
            group: 1,
            subgroup: 10,
            order: 1,
            skins: ['🖐🏻', '🖐🏼', '🖐🏽', '🖐🏾', '🖐🏿'],
          },
        ],
      },
    ]);
    (catalog as unknown as { loaded: boolean }).loaded = true;
    vi.spyOn(catalog, 'ensureLoaded').mockResolvedValue();
    vi.spyOn(catalog, 'isEmojiSupported').mockReturnValue(true);

    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 360 });

    try {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      await fixture.whenStable();

      const host: HTMLElement = fixture.nativeElement;
      (host.querySelector('#btn-crear-perfil-sidebar') as HTMLElement).click();
      fixture.detectChanges();
      await new Promise((r) => setTimeout(r, 40));
      fixture.detectChanges();

      const sidebarInner = host.querySelector('#sidebarInner') as HTMLElement;
      vi.spyOn(sidebarInner, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        right: 290,
        top: 0,
        bottom: 844,
        width: 290,
        height: 844,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });

      const emojiSpan = host.querySelector('#sidebar-lista-emojis .fila-emoji > span[data-emoji]') as HTMLElement;
      expect(emojiSpan).toBeTruthy();
      vi.spyOn(emojiSpan, 'getBoundingClientRect').mockReturnValue({
        left: 225,
        right: 269,
        top: 260,
        bottom: 304,
        width: 44,
        height: 44,
        x: 225,
        y: 260,
        toJSON: () => ({}),
      });

      emojiSpan.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
      const picker = document.body.querySelector('.tone-picker') as HTMLElement;
      expect(picker).toBeTruthy();
      expect(picker.querySelectorAll('.tone-btn').length).toBe(6);

      vi.spyOn(picker, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        right: 272,
        top: 0,
        bottom: 52,
        width: 272,
        height: 52,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });

      await new Promise((r) => requestAnimationFrame(() => r(undefined)));
      const clampedLeft = parseFloat(picker.style.left);
      expect(clampedLeft).toBe(9);
      expect(clampedLeft + 272).toBeLessThanOrEqual(281);
    } finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: originalInnerWidth,
      });
    }
  });

  it('should select and clear birth date via Material multi-year calendar with left calendar button and right clear button', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const store = TestBed.inject(NutritionStore);

    (host.querySelector('#btn-crear-perfil-sidebar') as HTMLElement).click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.querySelector('#sidebar-calendar-mode')).toBeNull();

    const wrap = host.querySelector('.sidebar-date-input-wrap') as HTMLElement;
    expect(wrap).toBeTruthy();
    const openBtn = wrap.querySelector('#sidebar-date-open-material') as HTMLButtonElement;
    const matInput = wrap.querySelector('#sidebar-input-fecha') as HTMLInputElement;
    const edadInput = host.querySelector('#sidebar-input-edad') as HTMLInputElement;
    expect(openBtn).toBeTruthy();
    expect(matInput).toBeTruthy();
    expect(openBtn.compareDocumentPosition(matInput) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(wrap.querySelector('#sidebar-date-clear-material')).toBeNull();

    const selectDateViaMaterial = async () => {
      openBtn.click();
      fixture.detectChanges();
      await new Promise((r) => setTimeout(r, 50));
      fixture.detectChanges();

      const cellsYear = Array.from(
        document.body.querySelectorAll<HTMLButtonElement>('.mat-calendar-body-cell'),
      );
      const y1997 = cellsYear.find((c) => c.textContent?.trim() === '1997');
      expect(y1997).toBeTruthy();
      y1997!.click();
      fixture.detectChanges();
      await fixture.whenStable();

      const cellsMonth = Array.from(
        document.body.querySelectorAll<HTMLButtonElement>('.mat-calendar-body-cell'),
      );
      const jan = cellsMonth.find((c) => /ene/i.test(c.textContent || ''));
      expect(jan).toBeTruthy();
      jan!.click();
      fixture.detectChanges();
      await fixture.whenStable();

      const cellsDay = Array.from(
        document.body.querySelectorAll<HTMLButtonElement>('.mat-calendar-body-cell'),
      );
      const day14 = cellsDay.find((c) => c.textContent?.trim() === '14');
      expect(day14).toBeTruthy();
      day14!.click();
      fixture.detectChanges();
      await new Promise((r) => setTimeout(r, 250));
      fixture.detectChanges();
    };

    await selectDateViaMaterial();
    expect(matInput.value).toBe('14/01/1997');
    expect(Number(edadInput.value)).toBeGreaterThanOrEqual(28);

    const clearBtn = wrap.querySelector('#sidebar-date-clear-material') as HTMLButtonElement;
    expect(clearBtn).toBeTruthy();
    expect(matInput.compareDocumentPosition(clearBtn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    clearBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(matInput.value).toBe('');
    expect(edadInput.value).toBe('');
    expect(wrap.querySelector('#sidebar-date-clear-material')).toBeNull();

    await selectDateViaMaterial();
    expect(matInput.value).toBe('14/01/1997');

    const nombreInput = host.querySelector('#sidebar-input-nombre-usuario') as HTMLInputElement;
    nombreInput.value = 'Lucía';
    (host.querySelector('#sidebar-btn-guardar-perfil') as HTMLButtonElement).click();
    fixture.detectChanges();

    const confirmAccept = host.querySelector('#alerta-aceptar') as HTMLButtonElement;
    confirmAccept.click();
    await new Promise((r) => setTimeout(r, 150));
    fixture.detectChanges();

    expect(store.usuariosMap()['Lucía']?.fechaNacimiento).toBe('14/01/1997');
  });

  it('should trigger food emoji rain only once and keep it unstopped over overlays, meal navigation, deletions, and reload', () => {
    const rain = TestBed.inject(EmojiRain);
    const rainSpy = vi.spyOn(rain, 'verificarLluvia').mockImplementation(() => undefined);
    const stopSpy = vi.spyOn(rain, 'detenerLluvia').mockImplementation(() => undefined);

    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    const ui = TestBed.inject(UiOverlay);
    fixture.detectChanges();

    const arroz = ALIMENTOS.find((a) => a.id === 'arroz_blanco_cocido')!;

    // 1. Completar las 4 comidas incluso dentro de una página de comida -> dispara la lluvia una única vez sin detenerse por el overlay
    ui.openMealPage('Cena');
    fixture.detectChanges();
    stopSpy.mockClear();

    store.agregarAlimento('Desayuno', arroz, 100);
    store.agregarAlimento('Almuerzo', arroz, 100);
    store.agregarAlimento('Merienda', arroz, 100);
    expect(rainSpy).not.toHaveBeenCalledWith(true);

    stopSpy.mockClear();
    store.agregarAlimento('Cena', arroz, 100);
    expect(rainSpy.mock.calls.filter(([activar]) => activar === true).length).toBe(1);
    expect(stopSpy).not.toHaveBeenCalled();

    // 2. Navegar a otra comida, paneles y volver -> no se detiene ni se vuelve a iniciar
    ui.openMealPage('Almuerzo');
    fixture.detectChanges();
    ui.openPanel('panel');
    fixture.detectChanges();
    ui.closePanel('panel');
    ui.closePage();
    fixture.detectChanges();
    expect(stopSpy).not.toHaveBeenCalled();
    expect(rainSpy.mock.calls.filter(([activar]) => activar === true).length).toBe(1);

    // 3. Borrar dos comidas y volver a agregarlas -> no se vuelve a iniciar
    store.eliminarItem('Almuerzo', 0);
    store.eliminarItem('Merienda', 0);
    store.agregarAlimento('Almuerzo', arroz, 100);
    store.agregarAlimento('Merienda', arroz, 100);
    expect(rainSpy.mock.calls.filter(([activar]) => activar === true).length).toBe(1);

    // 4. Recargar la página (nueva instancia desde localStorage) -> no se vuelve a iniciar
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [App] });
    const reloadedRain = TestBed.inject(EmojiRain);
    const reloadedRainSpy = vi.spyOn(reloadedRain, 'verificarLluvia').mockImplementation(() => undefined);
    TestBed.inject(NutritionStore);
    expect(reloadedRainSpy).not.toHaveBeenCalledWith(true);
  });

  it('triggers irAHoy from the Historial de Comidas title without a separate Hoy button and renders full meal names in calendar legend', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const store = TestBed.inject(NutritionStore);

    const headerRow = fixture.nativeElement.querySelector(
      '#rightSidebar .menu-calendar-section .menu-section-header-row',
    ) as HTMLElement;
    expect(headerRow).toBeTruthy();
    expect(headerRow.querySelector('.cal-today-action')).toBeNull();
    expect(
      fixture.nativeElement.querySelector('#rightSidebar .meal-calendar-root .cal-today-action'),
    ).toBeNull();

    const legendItems = Array.from(
      fixture.nativeElement.querySelectorAll('#rightSidebar .cal-legend-item'),
    ).map((el) => (el as HTMLElement).textContent?.trim());
    expect(legendItems).toEqual(['Desayuno', 'Almuerzo', 'Merienda', 'Cena']);

    const titleBtn = headerRow.querySelector('.menu-section-title-action') as HTMLButtonElement;
    expect(titleBtn).toBeTruthy();
    expect(titleBtn.tagName).toBe('BUTTON');
    expect(titleBtn.textContent?.trim()).toBe('Historial de Comidas');
    expect(titleBtn.disabled).toBe(false);

    const monthTitleEl = () =>
      fixture.nativeElement.querySelector('#rightSidebar .cal-month-title') as HTMLElement;
    const todayMonthTitle = monthTitleEl().textContent?.trim();

    const prevMonthBtn = fixture.nativeElement.querySelector(
      '#rightSidebar .cal-nav-btn[aria-label="Mes anterior"]',
    ) as HTMLButtonElement;
    prevMonthBtn.click();
    fixture.detectChanges();
    expect(monthTitleEl().textContent?.trim()).not.toBe(todayMonthTitle);

    store.seleccionarFecha('2026-10-05');
    fixture.detectChanges();
    expect(store.fechaActiva()).toBe('2026-10-05');

    titleBtn.click();
    fixture.detectChanges();
    expect(store.fechaActiva()).toBe(store.fechaHoy());
    expect(monthTitleEl().textContent?.trim()).toBe(todayMonthTitle);
  });

  it('toggles Perfiles title button without an eye icon button to hide create button and other profiles while centering active profile', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const store = TestBed.inject(NutritionStore);

    expect(fixture.nativeElement.querySelector('.sidebar-profiles-eye-btn')).toBeNull();

    const profilesTitleBtn = () =>
      fixture.nativeElement.querySelector('#btn-toggle-vista-perfiles') as HTMLButtonElement;
    const lista = () =>
      fixture.nativeElement.querySelector('#sidebar-lista-usuarios') as HTMLElement;
    const crearBtn = () =>
      fixture.nativeElement.querySelector('#btn-crear-perfil-sidebar') as HTMLElement | null;
    const visibleProfiles = () =>
      Array.from(
        fixture.nativeElement.querySelectorAll(
          '#sidebar-lista-usuarios .sidebar-perfil-item:not(.add)',
        ),
      ).map((el) => (el as HTMLElement).getAttribute('data-nombre'));

    // Sin perfiles humanos creados: el título Perfiles está deshabilitado
    expect(profilesTitleBtn()).toBeTruthy();
    expect(profilesTitleBtn().tagName).toBe('BUTTON');
    expect(profilesTitleBtn().textContent?.trim()).toBe('Perfiles');
    expect(profilesTitleBtn().disabled).toBe(true);
    expect(crearBtn()).toBeTruthy();

    // Con 1 perfil creado (Ana): ocultar botón crear y centrar el perfil actual
    store.guardarPerfil({
      nombreInput: 'Ana',
      emoji: '🙂',
      fechaNacimiento: '',
      edad: null,
      peso: null,
      altura: null,
      editandoKey: null,
    });
    fixture.detectChanges();
    expect(profilesTitleBtn().disabled).toBe(false);
    expect(visibleProfiles()).toEqual(['Ana']);
    expect(crearBtn()).toBeTruthy();

    profilesTitleBtn().click();
    fixture.detectChanges();
    expect(profilesTitleBtn().getAttribute('aria-pressed')).toBe('true');
    expect(profilesTitleBtn().textContent?.trim()).toBe('Perfiles');
    expect(crearBtn()).toBeNull();
    expect(lista().classList.contains('solo-perfil')).toBe(true);
    expect(visibleProfiles()).toEqual(['Ana']);

    // Volver a mostrar todos
    profilesTitleBtn().click();
    fixture.detectChanges();
    expect(profilesTitleBtn().getAttribute('aria-pressed')).toBe('false');
    expect(profilesTitleBtn().textContent?.trim()).toBe('Perfiles');
    expect(crearBtn()).toBeTruthy();
    expect(lista().classList.contains('solo-perfil')).toBe(false);

    // Con 2 perfiles (Ana y Luis, Luis activo): ocultar otros perfiles y el botón crear
    store.guardarPerfil({
      nombreInput: 'Luis',
      emoji: '😎',
      fechaNacimiento: '',
      edad: null,
      peso: null,
      altura: null,
      editandoKey: null,
    });
    fixture.detectChanges();
    expect(visibleProfiles()).toEqual(['Ana', 'Luis']);
    expect(store.usuarioActivo()).toBe('Luis');

    profilesTitleBtn().click();
    fixture.detectChanges();
    expect(crearBtn()).toBeNull();
    expect(lista().classList.contains('solo-perfil')).toBe(true);
    expect(visibleProfiles()).toEqual(['Luis']);

    // Si se eliminan los perfiles hasta volver al perfil fantasma, se restaura Crear perfil
    store.eliminarUsuario('Ana');
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 20));
    (fixture.nativeElement.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();
    expect(visibleProfiles()).toEqual(['Luis']);

    store.eliminarUsuario('Luis');
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 20));
    (fixture.nativeElement.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();
    expect(store.esPerfilHumanoActivo()).toBe(false);
    expect(profilesTitleBtn().disabled).toBe(true);
    expect(crearBtn()).toBeTruthy();
    expect(lista().classList.contains('solo-perfil')).toBe(false);
  });

  it('does not auto-focus the name input when clicking Crear perfil or editing a profile in sidebar or profiles panel', async () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    store.guardarPerfil({
      nombreInput: 'Ana',
      emoji: '🙂',
      fechaNacimiento: '',
      edad: 28,
      peso: 60,
      altura: 165,
      editandoKey: null,
    });
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const crearSidebarBtn = host.querySelector('#btn-crear-perfil-sidebar') as HTMLElement;
    expect(crearSidebarBtn).toBeTruthy();

    crearSidebarBtn.focus();
    crearSidebarBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    const sidebarNombreInput = host.querySelector('#sidebar-input-nombre-usuario') as HTMLInputElement;
    expect(sidebarNombreInput).toBeTruthy();
    expect(document.activeElement).not.toBe(sidebarNombreInput);
    expect(sidebarNombreInput.closest('#sidebar-profile-creator')?.contains(document.activeElement)).toBe(false);

    // Switch to editing Ana via profile name button -> populates fields without focusing input
    const anaNombreBtn = host.querySelector(
      '#sidebar-lista-usuarios .sidebar-perfil-item[data-nombre="Ana"] .sidebar-perfil-nombre-btn',
    ) as HTMLButtonElement;
    anaNombreBtn.focus();
    anaNombreBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();
    expect(sidebarNombreInput.value).toBe('Ana');
    expect(document.activeElement).not.toBe(sidebarNombreInput);
    expect(sidebarNombreInput.closest('#sidebar-profile-creator')?.contains(document.activeElement)).toBe(false);

    crearSidebarBtn.focus();
    crearSidebarBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();
    expect(sidebarNombreInput.value).toBe('');
    expect(document.activeElement).not.toBe(sidebarNombreInput);
  });

  it('displays active profile name with the corresponding meal or total icon in MealPage and TotalPage headers', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    const ui = TestBed.inject(UiOverlay);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;

    // Ghost mode -> Calculadora Nutricional + Desayuno icon
    ui.openMealPage('Desayuno');
    fixture.detectChanges();
    let mealTitle = host.querySelector('#titulo-meal-page') as HTMLElement;
    expect(mealTitle.querySelector('.barra-titulo-texto')?.textContent?.trim()).toBe(
      'Calculadora Nutricional',
    );
    expect(mealTitle.querySelector('.barra-titulo-icono')?.textContent?.trim()).toBe('bakery_dining');
    expect(mealTitle.classList.contains('meal-accent-blue')).toBe(true);
    ui.closePage();
    fixture.detectChanges();

    // Create and activate human profile "Lucía" with >= 2 meals so Resumen total is available
    store.guardarPerfil({
      nombreInput: 'Lucía',
      emoji: '🥑',
      fechaNacimiento: '',
      edad: 30,
      peso: 62,
      altura: 168,
      editandoKey: null,
    });
    store.agregarAlimento('Desayuno', { nombre: 'Avena', composicion: { Energía: 350 } }, 50);
    store.agregarAlimento('Almuerzo', { nombre: 'Arroz', composicion: { Energía: 360 } }, 100);
    fixture.detectChanges();

    const expectedMeals: { comida: string; icon: string; accent: string }[] = [
      { comida: 'Desayuno', icon: 'bakery_dining', accent: 'meal-accent-blue' },
      { comida: 'Almuerzo', icon: 'restaurant', accent: 'meal-accent-red' },
      { comida: 'Merienda', icon: 'coffee', accent: 'meal-accent-yellow' },
      { comida: 'Cena', icon: 'dark_mode', accent: 'meal-accent-green' },
    ];

    for (const item of expectedMeals) {
      ui.openMealPage(item.comida);
      fixture.detectChanges();
      mealTitle = host.querySelector('#titulo-meal-page') as HTMLElement;
      expect(mealTitle.querySelector('.barra-titulo-texto')?.textContent?.trim()).toBe('Lucía');
      expect(mealTitle.querySelector('.barra-titulo-icono')?.textContent?.trim()).toBe(item.icon);
      expect(mealTitle.classList.contains(item.accent)).toBe(true);
      expect(host.querySelector('#meal-page .btn-compartir')).toBeNull();
      ui.closePage();
      fixture.detectChanges();
    }

    ui.openPanel('panel2');
    fixture.detectChanges();
    const distIcon = host.querySelector('#panel2 .seccion-meal-icon') as HTMLElement;
    expect(distIcon).toBeTruthy();
    expect(distIcon.classList.contains('google-gradient')).toBe(false);
    ui.closePanel('panel2');
    fixture.detectChanges();

    ui.openTotalPage();
    fixture.detectChanges();
    const totalTitle = host.querySelector('#titulo-total-page') as HTMLElement;
    expect(totalTitle.querySelector('.barra-titulo-texto')?.textContent?.trim()).toBe('Lucía');
    const totalIcon = totalTitle.querySelector('.barra-titulo-icono') as HTMLElement;
    expect(totalIcon.textContent?.trim()).toBe('fact_check');
    expect(totalIcon.classList.contains('google-gradient')).toBe(false);
    const totalSectionIcons = Array.from(host.querySelectorAll('#total-page .seccion-meal-icon'));
    expect(totalSectionIcons.length).toBeGreaterThanOrEqual(4);
    expect(totalSectionIcons.some((el) => el.classList.contains('google-gradient'))).toBe(false);
    expect(host.querySelector('#total-page .btn-compartir')).toBeTruthy();
  });

  it('should create meals with food search and always-visible manual editor, surface custom foods and meals under Alimentos y comidas, edit, and delete while keeping 21 categories when empty', async () => {
    const fixture = TestBed.createComponent(App);
    const ui = TestBed.inject(UiOverlay);
    const store = TestBed.inject(NutritionStore);
    const mealsCatalog = TestBed.inject(MealsCatalog);
    const foodsCatalog = TestBed.inject(FoodsCatalog);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;

    // 1. Before saving any custom meal or custom food, #cat-Desayuno has exactly 21 base categories and no "Alimentos y comidas"
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();
    const catAntes = host.querySelector('#cat-Desayuno') as HTMLSelectElement;
    expect(Array.from(catAntes.options).some((o) => o.value === '__alimentos_y_comidas__')).toBe(
      false,
    );
    expect(Array.from(catAntes.options).slice(1).length).toBe(21);
    expect(host.querySelector('#btn-guardar-como-comida-Desayuno')).toBeNull();
    // MealPage Card 1 title follows "Nutrientes y Alimentos"
    const mealCard1Title = host
      .querySelector('#meal-page .seccion-card .seccion-card-title')
      ?.textContent?.replace(/\s+/g, ' ')
      .trim();
    expect(mealCard1Title).toContain('Nutrientes y Alimentos');

    (host.querySelector('#meal-page .cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();

    // Also create a custom food to verify it surfaces inside "Alimentos y comidas" alongside custom meals
    const customFoodRes = foodsCatalog.agregarAlimentoPersonalizado({
      nombre: 'Batido casero avena',
      categoria: 'Bebidas',
      porcionReferenciaG: 100,
      composicionPorPorcion: {
        Agua: 72,
        Proteínas: 6,
        Carbohidratos: 16,
        'Grasas totales': 2.2,
      },
    });
    expect(customFoodRes.ok).toBe(true);
    fixture.detectChanges();

    // 2. Open Crear comida from RightSidebar below Crear alimento
    const rightItems = Array.from(host.querySelectorAll('#rightSidebar .menu-item'));
    expect(rightItems[2]?.id).toBe('btn-crear-alimento');
    expect(rightItems[3]?.id).toBe('btn-crear-comida');
    (rightItems[3] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(ui.activePanel()).toBe('custom-meal');
    expect(host.querySelector('#custom-meal')).toBeTruthy();

    // Verify Suplementos tab/dropdown and old toggle button were removed, and ManualEditor is directly mounted
    expect(host.querySelector('#custom-meal-tab-suplemento')).toBeNull();
    expect(host.querySelector('#custom-meal-nutriente')).toBeNull();
    expect(host.querySelector('#btn-custom-meal-manual')).toBeNull();
    expect(host.querySelector('#custom-meal #editor-custom-meal')).toBeTruthy();
    const manualCardTitles = Array.from(
      host.querySelectorAll('#custom-meal #editor-custom-meal .seccion-card-title'),
    ).map((el) => el.textContent?.replace(/\s+/g, ' ').trim());
    expect(manualCardTitles).toEqual([
      expect.stringContaining('Peso Total'),
      expect.stringContaining('Macronutrientes'),
      expect.stringContaining('Micronutrientes'),
      expect.stringContaining('Nutrientes no esenciales'),
    ]);

    const cardTitles = Array.from(
      host.querySelectorAll('#custom-meal > .custom-food-body > .seccion-card > .seccion-card-header .seccion-card-title'),
    ).map((el) => el.textContent?.replace(/\s+/g, ' ').trim());
    expect(cardTitles).toEqual([
      expect.stringContaining('Datos de la comida'),
      expect.stringContaining('Agregar alimentos'),
      expect.stringContaining('Nutrientes y Alimentos'),
    ]);
    const customMealIcons = Array.from(host.querySelectorAll('#custom-meal .seccion-meal-icon'));
    expect(customMealIcons.length).toBeGreaterThanOrEqual(7);
    expect(customMealIcons.some((el) => el.classList.contains('google-gradient'))).toBe(false);

    // Verify Card 3 shows 4 separate macro + energy stat boxes
    const summaryLabels = Array.from(
      host.querySelectorAll('#custom-meal .custom-meal-summary-grid .custom-food-summary-label'),
    ).map((el) => el.textContent?.trim());
    expect(summaryLabels).toEqual(['Energía total', 'Proteínas', 'Carbohidratos', 'Grasas']);

    const mealNameInput = host.querySelector('#custom-meal-nombre') as HTMLInputElement;
    mealNameInput.value = 'Desayuno proteico';
    mealNameInput.dispatchEvent(new Event('input'));

    const etiquetaSelect = host.querySelector('#custom-meal-etiqueta') as HTMLSelectElement;
    etiquetaSelect.value = 'Desayuno';
    etiquetaSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    // Add a catalog food (Arroz blanco cocido 150 g)
    const mealFoodWeight = host.querySelector('#custom-meal-peso') as HTMLInputElement;
    mealFoodWeight.value = '150';
    mealFoodWeight.dispatchEvent(new Event('input'));
    const mealFoodSearch = host.querySelector('#custom-meal-buscar') as HTMLInputElement;
    mealFoodSearch.value = 'Arroz blanco cocido';
    mealFoodSearch.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const firstFoodSuggestion = host.querySelector(
      '#custom-meal-sugerencias li button',
    ) as HTMLButtonElement;
    expect(firstFoodSuggestion).toBeTruthy();
    firstFoodSuggestion.click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();

    // Enter Proteínas 5 g directly in ManualEditor: verify ManualEditor dock activates and CustomMealModal dock hides (no overlap)
    const protManualInput = host.querySelector(
      '#custom-meal .editor-manual-root input[data-nutriente="Proteínas"]',
    ) as HTMLInputElement;
    expect(protManualInput).toBeTruthy();
    protManualInput.focus();
    protManualInput.value = '5';
    protManualInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(
      host.querySelector('#custom-meal .editor-manual-root .editor-floating-dock.is-visible'),
    ).toBeTruthy();
    expect(
      host.querySelector('#custom-meal .custom-food-floating-dock.is-visible'),
    ).toBeNull();

    const applyManualBtn = host.querySelector(
      '#custom-meal .editor-manual-root .editor-dock-btn-apply',
    ) as HTMLButtonElement;
    expect(applyManualBtn).toBeTruthy();
    expect(applyManualBtn.disabled).toBe(false);
    applyManualBtn.click();
    fixture.detectChanges();

    // Proteínas 5 g creates Proteínas 5 g, Energía 20 kcal, and Sólidos totales 5 g (matching MealPage)
    const draftNamesAfterProt = Array.from(
      host.querySelectorAll('#custom-meal .custom-meal-draft-item .custom-food-saved-name'),
    ).map((el) => el.textContent?.trim());
    expect(draftNamesAfterProt).toEqual([
      'Arroz blanco cocido',
      'Proteínas',
      'Energía',
      'Sólidos totales',
    ]);
    // After Apply, ManualEditor dock hides and CustomMealModal Guardar dock reappears
    expect(
      host.querySelector('#custom-meal .editor-manual-root .editor-floating-dock.is-visible'),
    ).toBeNull();
    expect(
      host.querySelector('#custom-meal .custom-food-floating-dock.is-visible'),
    ).toBeTruthy();

    // Add Vitamina C 500 mg via the always-visible ManualEditor -> adds Vitamina C 500 mg + Sólidos totales 0.5 g
    const vitCManualInput = host.querySelector(
      '#custom-meal .editor-manual-root input[data-nutriente="Vitamina C"]',
    ) as HTMLInputElement;
    expect(vitCManualInput).toBeTruthy();
    vitCManualInput.value = '500';
    vitCManualInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    applyManualBtn.click();
    fixture.detectChanges();

    expect(host.querySelectorAll('#custom-meal .custom-meal-draft-item').length).toBe(6);

    // Save custom meal
    (host.querySelector('#btn-guardar-custom-meal') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(ui.activePanel()).toBeNull();
    expect(mealsCatalog.comidas().length).toBe(1);
    expect(localStorage.getItem('calculadora_nutricional_custom_meals_v1')).toContain(
      'Desayuno proteico',
    );

    // 3. Open Desayuno, check both custom food and saved meal under "Alimentos y comidas", then expand saved meal
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const catDesayuno = host.querySelector('#cat-Desayuno') as HTMLSelectElement;
    const alimentosYComidasOpt = Array.from(catDesayuno.options).find(
      (o) => o.value === '__alimentos_y_comidas__',
    );
    expect(alimentosYComidasOpt).toBeTruthy();
    expect(alimentosYComidasOpt?.textContent?.trim()).toBe('Alimentos y comidas');
    catDesayuno.value = '__alimentos_y_comidas__';
    catDesayuno.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const subcatDesayuno = host.querySelector('#subcat-Desayuno') as HTMLSelectElement;
    expect(subcatDesayuno).toBeTruthy();
    expect(Array.from(subcatDesayuno.options).some((o) => o.value === 'Alimentos')).toBe(true);
    expect(Array.from(subcatDesayuno.options).some((o) => o.value === 'Desayuno')).toBe(true);

    // Verify custom food appears when filtering subcat "Alimentos"
    subcatDesayuno.value = 'Alimentos';
    subcatDesayuno.dispatchEvent(new Event('change'));
    const buscarDesayuno = host.querySelector('#buscar-Desayuno') as HTMLInputElement;
    buscarDesayuno.value = 'Batido casero';
    buscarDesayuno.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const customFoodBtn = host.querySelector(
      '#sugerencias-Desayuno li button',
    ) as HTMLButtonElement;
    expect(customFoodBtn?.textContent).toContain('Batido casero avena');

    // Filter subcat "Desayuno" and expand saved meal
    subcatDesayuno.value = 'Desayuno';
    subcatDesayuno.dispatchEvent(new Event('change'));
    buscarDesayuno.value = 'proteico';
    buscarDesayuno.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const mealSuggestion = host.querySelector(
      '#sugerencias-Desayuno li button.sugerencia-comida-btn',
    ) as HTMLButtonElement;
    expect(mealSuggestion).toBeTruthy();
    mealSuggestion.click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();

    // Verify all foods and manual nutrient items (including Proteínas 5 g, Energía 20 kcal, Sólidos totales, Vitamina C 500 mg) expand into #lista-Desayuno
    const desItems = store.obtenerItemsComida('Desayuno');
    expect(desItems.length).toBe(6);
    expect(desItems.map((i) => i.alimento.displayManual || i.alimento.nombre)).toEqual([
      'Arroz blanco cocido',
      'Proteínas 5 g',
      'Energía 20 kcal',
      'Sólidos totales 5 g',
      'Vitamina C 500 mg',
      'Sólidos totales 0.5 g',
    ]);
    expect(host.querySelectorAll('#lista-Desayuno tbody tr').length).toBe(6);
    expect(host.querySelector('#lista-Desayuno thead th')?.textContent?.trim()).toBe(
      'Nutriente / Alimento',
    );
    const vitCRow = Array.from(
      host.querySelectorAll('#tabla-Desayuno tbody tr:not(.descripcion-nutriente)'),
    ).find((tr) => tr.querySelector('.nombre-nutriente button')?.textContent?.trim() === 'Vitamina C');
    expect(vitCRow).toBeTruthy();
    expect(vitCRow?.querySelectorAll('td')[1].textContent?.trim()).toBe('500');

    // Verify secondary action button order: "Guardar como comida o alimento" first, "Compartir comida entre perfiles" second
    const secondaryActionBtns = Array.from(
      host.querySelectorAll('#meal-page .meal-secondary-actions > button'),
    ) as HTMLButtonElement[];
    expect(secondaryActionBtns.length).toBe(2);
    expect(secondaryActionBtns[0]?.id).toBe('btn-guardar-como-comida-Desayuno');
    expect(secondaryActionBtns[0]?.textContent).toContain('Guardar como comida o alimento');
    expect(secondaryActionBtns[1]?.classList.contains('btn-compartir-perfiles')).toBe(true);
    expect(secondaryActionBtns[1]?.textContent).toContain('Compartir comida entre perfiles');

    // Click "Guardar como comida o alimento" -> opens choice modal asking Comida vs Alimento
    secondaryActionBtns[0].click();
    fixture.detectChanges();

    expect(ui.activePanel()).toBeNull();
    expect(ui.confirmacion().visible).toBe(true);
    expect(host.querySelector('#alerta-aceptar')).toBeNull();
    expect(host.querySelector('#alerta-cancelar')).toBeTruthy();

    const opcionComidaBtn = host.querySelector('#alerta-opcion-comida') as HTMLButtonElement;
    const opcionAlimentoBtn = host.querySelector('#alerta-opcion-alimento') as HTMLButtonElement;
    expect(opcionComidaBtn).toBeTruthy();
    expect(opcionAlimentoBtn).toBeTruthy();

    // Branch A: Choose "Guardar como alimento" -> opens #custom-food pre-filled with meal's totals
    opcionAlimentoBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();

    expect(ui.activePanel()).toBe('custom-food');
    expect(host.querySelector('#custom-food')).toBeTruthy();
    const vitCInputCustomFood = host.querySelector(
      '#custom-food input[data-nutriente="Vitamina C"]',
    ) as HTMLInputElement;
    expect(vitCInputCustomFood?.value).toBe('500');
    expect(parseFloat((host.querySelector('#custom-food-porcion') as HTMLInputElement).value)).toBeGreaterThan(0);

    // Close #custom-food and re-open choice modal from Desayuno
    (host.querySelector('#custom-food .cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(ui.activePanel()).toBeNull();

    (host.querySelector('#btn-guardar-como-comida-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();

    // Branch B: Choose "Guardar como comida" -> opens #custom-meal with 6 items and Desayuno tag
    (host.querySelector('#alerta-opcion-comida') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();

    expect(ui.activePanel()).toBe('custom-meal');
    expect((host.querySelector('#custom-meal-etiqueta') as HTMLSelectElement).value).toBe('Desayuno');
    expect(host.querySelectorAll('#custom-meal .custom-meal-draft-item').length).toBe(6);

    // Delete "Desayuno proteico" from saved list inside #custom-meal
    const delBtn = host.querySelector(
      '#custom-meal button[aria-label="Eliminar Desayuno proteico"]',
    ) as HTMLButtonElement;
    expect(delBtn).toBeTruthy();
    delBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();
    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();
    expect(mealsCatalog.comidas().length).toBe(0);
  });

  it('should keep #total-page .btn-compartir visible when tables are hidden and export full food list, total weight, and clinical summary', async () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    const ui = TestBed.inject(UiOverlay);
    fixture.detectChanges();

    store.guardarPerfil({
      nombreInput: 'Sofía',
      emoji: '🙂',
      fechaNacimiento: '',
      edad: 29,
      peso: 60,
      altura: 168,
    });
    store.actualizarVDR({
      Energía: 2000,
      Proteínas: 75,
      Carbohidratos: 250,
      'Grasas totales': 65,
    });

    const avena = ALIMENTOS[0];
    const manzana = ALIMENTOS.find((a) => a.nombre === 'Manzana cruda') || ALIMENTOS[1];
    store.agregarAlimento('Desayuno', avena, 80);
    store.agregarAlimento('Almuerzo', manzana, 150);
    fixture.detectChanges();

    // Flush creation/VDR toasts before testing Compartir toast
    for (let i = 0; i < 4 && ui.toastVisible(); i++) {
      ui.cerrarToastActual();
      await new Promise((r) => setTimeout(r, 220));
    }

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-total') as HTMLElement).click();
    fixture.detectChanges();

    const shareBtn = host.querySelector('#total-page .btn-compartir') as HTMLButtonElement;
    expect(shareBtn).toBeTruthy();

    // Toggling off tables keeps Share button accessible
    (host.querySelector('#btn-tabla-total') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect((host.querySelector('#seccion1-total') as HTMLElement).classList.contains('hidden')).toBe(true);
    expect(host.querySelector('#total-page .btn-compartir')).toBeTruthy();

    shareBtn.click();
    fixture.detectChanges();

    expect(shareBtn.getAttribute('data-copied')).toBe('true');
    expect(shareBtn.querySelector('.btn-label')?.textContent?.trim()).toBe('Copiado');
    expect(host.querySelector('#total-page [role="status"]')?.textContent?.trim()).toContain(
      'Resumen nutricional copiado al portapapeles',
    );
    expect(ui.toastVisible()).toBe(true);
    expect(ui.toastTipo()).toBe('copiado');

    const reporte = store.compartirResultados('total');
    expect(reporte).toContain('Resultados Totales de Sofía');
    expect(reporte).toContain('Edad: 29 años');
    expect(reporte).toContain('Peso corporal: 60 kg | Altura: 168 cm');
    expect(reporte).toContain('Peso total de alimentos: 230 g (2 alimentos en 2 comidas)');
    expect(reporte).toContain(`- ${avena.nombre}: 80 g`);
    expect(reporte).toContain(`- ${manzana.nombre}: 150 g`);
    expect(reporte).toContain('Distribución calórica (macros):');
    expect(reporte).toContain('Totales nutricionales (vs. VDR diario):');
  });

  it('should collapse and expand Nutrientes y Alimentos and Gráfico Nutricional cards in MealPage and TotalPage', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    const ui = TestBed.inject(UiOverlay);
    store.agregarAlimento('Desayuno', ALIMENTOS[0], 100);
    store.agregarAlimento('Almuerzo', ALIMENTOS[0], 100);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    ui.openMealPage('Desayuno');
    fixture.detectChanges();

    const cargaToggle = host.querySelector(
      '#meal-page .seccion-card-carga .seccion-card-header-toggle',
    ) as HTMLButtonElement;
    const cargaBody = host.querySelector('#cuerpo-carga-Desayuno') as HTMLElement;
    expect(cargaToggle.getAttribute('aria-expanded')).toBe('true');
    expect(cargaBody.getAttribute('hidden')).toBeNull();

    cargaToggle.click();
    fixture.detectChanges();
    expect(cargaToggle.classList.contains('is-collapsed')).toBe(true);
    expect(cargaToggle.getAttribute('aria-expanded')).toBe('false');
    expect(cargaBody.getAttribute('hidden')).toBe('until-found');

    cargaBody.dispatchEvent(new Event('beforematch'));
    fixture.detectChanges();
    expect(cargaToggle.getAttribute('aria-expanded')).toBe('true');
    expect(cargaBody.getAttribute('hidden')).toBeNull();

    const graficoToggle = host.querySelector(
      '#seccion0-Desayuno .seccion-card-header-toggle',
    ) as HTMLButtonElement;
    const graficoBody = host.querySelector('#cuerpo-grafico-Desayuno') as HTMLElement;
    graficoToggle.click();
    fixture.detectChanges();
    expect(graficoToggle.getAttribute('aria-expanded')).toBe('false');
    expect(graficoBody.getAttribute('hidden')).toBe('until-found');

    // Hiding and re-showing chart resets collapse state
    const btnGrafico = host.querySelector('#btn-grafico-Desayuno') as HTMLButtonElement;
    btnGrafico.click();
    fixture.detectChanges();
    btnGrafico.click();
    fixture.detectChanges();
    expect(graficoToggle.getAttribute('aria-expanded')).toBe('true');
    expect(graficoBody.getAttribute('hidden')).toBeNull();

    ui.openTotalPage();
    fixture.detectChanges();
    const totalGraficoToggle = host.querySelector(
      '#seccion0-total .seccion-card-header-toggle',
    ) as HTMLButtonElement;
    const totalGraficoBody = host.querySelector('#cuerpo-grafico-total') as HTMLElement;
    totalGraficoToggle.click();
    fixture.detectChanges();
    expect(totalGraficoToggle.getAttribute('aria-expanded')).toBe('false');
    expect(totalGraficoBody.getAttribute('hidden')).toBe('until-found');

    totalGraficoBody.dispatchEvent(new Event('beforematch'));
    fixture.detectChanges();
    expect(totalGraficoToggle.getAttribute('aria-expanded')).toBe('true');
    expect(totalGraficoBody.getAttribute('hidden')).toBeNull();
  });
});
