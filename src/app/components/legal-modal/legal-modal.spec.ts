import { TestBed } from '@angular/core/testing';
import foodsJson from '../../../../public/assets/data/foods.json';
import { App } from '../../app';
import { parseFoodsJson } from '../../data/foods.data';
import { FoodsCatalog } from '../../services/foods-catalog';
import { UiOverlay } from '../../services/ui-overlay';

const ALIMENTOS = parseFoodsJson(foodsJson);

describe('LegalModal and VDR healthy-population disclaimer', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
    TestBed.inject(FoodsCatalog).setAlimentos(ALIMENTOS);
  });

  it('should surface Legal, privacidad y fuentes card in Settings and open LegalModal on the requested tab', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const ui = TestBed.inject(UiOverlay);

    ui.openPanel('settings');
    fixture.detectChanges();

    const settingsEl = host.querySelector('#settings') as HTMLElement;
    expect(settingsEl).toBeTruthy();
    expect(settingsEl.querySelectorAll('.seccion-card').length).toBe(4);
    expect(settingsEl.textContent).toContain('Aplicación');
    expect(settingsEl.textContent).toContain('Legal, privacidad y fuentes');
    expect(settingsEl.querySelector('.settings-legal-meta')?.textContent).toContain(
      'Agustín Alejandro Díaz',
    );

    const btnPrivacidad = host.querySelector('#btn-legal-privacidad') as HTMLButtonElement;
    expect(btnPrivacidad).toBeTruthy();
    btnPrivacidad.click();
    fixture.detectChanges();

    expect(ui.legalModalAbierto()).toBe(true);
    expect(ui.legalTab()).toBe('privacidad');
    expect(settingsEl.hasAttribute('inert')).toBe(true);

    const legalModal = host.querySelector('#legal-modal') as HTMLElement;
    expect(legalModal).toBeTruthy();
    expect(legalModal.textContent).toContain('Agustín Alejandro Díaz');
    expect(legalModal.textContent).toContain('calculadoranutricional@gmail.com');
    expect(legalModal.textContent).toContain('AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA');
    expect(legalModal.textContent).toContain('calculadora_nutricional_state_v2');
    expect(legalModal.textContent).toContain('emojibase_es_18_0_0_local_v1');

    const tabTerminos = host.querySelector('#legal-tab-terminos') as HTMLButtonElement;
    const tabPrivacidad = host.querySelector('#legal-tab-privacidad') as HTMLButtonElement;
    const tabFuentes = host.querySelector('#legal-tab-fuentes') as HTMLButtonElement;
    expect(tabTerminos.getAttribute('aria-selected')).toBe('false');
    expect(tabPrivacidad.getAttribute('aria-selected')).toBe('true');
    expect(tabFuentes.getAttribute('aria-selected')).toBe('false');

    const panelTerminos = host.querySelector('#legal-panel-terminos') as HTMLElement;
    const panelPrivacidad = host.querySelector('#legal-panel-privacidad') as HTMLElement;
    const panelFuentes = host.querySelector('#legal-panel-fuentes') as HTMLElement;
    expect(panelTerminos.getAttribute('hidden')).toBe('until-found');
    expect(panelPrivacidad.hasAttribute('hidden')).toBe(false);
    expect(panelFuentes.getAttribute('hidden')).toBe('until-found');

    tabPrivacidad.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(ui.legalTab()).toBe('fuentes');
    expect(tabFuentes.getAttribute('aria-selected')).toBe('true');
    expect(panelFuentes.hasAttribute('hidden')).toBe(false);
    expect(panelFuentes.textContent).toContain('OpenFoodFacts');

    tabFuentes.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(ui.legalTab()).toBe('terminos');
    expect(tabTerminos.getAttribute('aria-selected')).toBe('true');
    expect(panelTerminos.textContent).toContain('No-SaMD');

    ui.closeTopOverlay();
    fixture.detectChanges();
    expect(ui.legalModalAbierto()).toBe(false);
    expect(ui.activePanel()).toBe('settings');
    expect(host.querySelector('#legal-modal')).toBeNull();
    expect((host.querySelector('#settings') as HTMLElement).hasAttribute('inert')).toBe(false);
  });

  it('should show healthy-population disclaimer in VdrPanel without official endorsement icon and open LegalModal from VDR', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const ui = TestBed.inject(UiOverlay);

    ui.openPanel('panel');
    fixture.detectChanges();

    const refCard = host.querySelector('#panel .vdr-ref-card') as HTMLElement;
    expect(refCard).toBeTruthy();
    expect(refCard.textContent).toContain('Referencias poblacionales (DRI · OMS · EFSA)');
    expect(refCard.textContent).toContain('Cargar referencia poblacional');
    expect(refCard.textContent).toContain('Fuentes científicas de referencia');

    const refHeaderIcon = refCard.querySelector('.seccion-card-header .seccion-meal-icon')?.textContent?.trim();
    const sourcesIcon = refCard.querySelector('.vdr-ref-sources-title .material-symbols-outlined')?.textContent?.trim();
    expect(refHeaderIcon).toBe('clinical_notes');
    expect(sourcesIcon).toBe('menu_book');

    const disclaimer = refCard.querySelector('.vdr-ref-disclaimer') as HTMLElement;
    expect(disclaimer).toBeTruthy();
    expect(disclaimer.textContent).toContain('población general sana');
    expect(disclaimer.textContent).toContain('sin afiliación ni respaldo oficial');

    const legalBtn = refCard.querySelector('#btn-vdr-ver-legal') as HTMLButtonElement;
    expect(legalBtn).toBeTruthy();
    legalBtn.click();
    fixture.detectChanges();

    expect(ui.legalModalAbierto()).toBe(true);
    expect(ui.legalTab()).toBe('terminos');
    expect((host.querySelector('#panel') as HTMLElement).hasAttribute('inert')).toBe(true);

    ui.closeTopOverlay();
    fixture.detectChanges();
    expect(ui.legalModalAbierto()).toBe(false);
    expect(ui.activePanel()).toBe('panel');
    expect((host.querySelector('#panel') as HTMLElement).hasAttribute('inert')).toBe(false);
  });
});
