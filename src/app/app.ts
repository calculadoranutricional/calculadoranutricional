import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  PLATFORM_ID,
  viewChild,
} from '@angular/core';
import { AlertModal } from './components/alert-modal/alert-modal';
import { CustomFoodModal } from './components/custom-food-modal/custom-food-modal';
import { CustomMealModal } from './components/custom-meal-modal/custom-meal-modal';
import { DistributionPanel } from './components/distribution-panel/distribution-panel';
import { FoodCompareModal } from './components/food-compare-modal/food-compare-modal';
import { LeftSidebar } from './components/left-sidebar/left-sidebar';
import { LegalModal } from './components/legal-modal/legal-modal';
import { MealPage } from './components/meal-page/meal-page';
import { MealSection } from './components/meal-section/meal-section';
import { OpenwikiModal } from './components/openwiki-modal/openwiki-modal';
import { RightSidebar } from './components/right-sidebar/right-sidebar';
import { SettingsModal } from './components/settings-modal/settings-modal';
import { Toast } from './components/toast/toast';
import { TotalPage } from './components/total-page/total-page';
import { TotalSection } from './components/total-section/total-section';
import { VdrPanel } from './components/vdr-panel/vdr-panel';
import { VoiceFab } from './components/voice-fab/voice-fab';
import { COMIDAS } from './data/nutrients.data';
import { DrawerController } from './services/drawer-controller';
import { NutritionStore } from './services/nutrition-store';
import { PwaInstall } from './services/pwa-install';
import { UiOverlay } from './services/ui-overlay';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  host: {
    '(document:keydown.escape)': 'ui.closeTopOverlay()',
  },
  imports: [
    LeftSidebar,
    RightSidebar,
    VdrPanel,
    DistributionPanel,
    SettingsModal,
    LegalModal,
    CustomFoodModal,
    CustomMealModal,
    FoodCompareModal,
    MealSection,
    TotalSection,
    MealPage,
    TotalPage,
    OpenwikiModal,
    AlertModal,
    Toast,
    VoiceFab,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly ui = inject(UiOverlay);
  readonly drawer = inject(DrawerController);
  readonly store = inject(NutritionStore);
  readonly pwa = inject(PwaInstall);
  private readonly platformId = inject(PLATFORM_ID);

  readonly comidas = COMIDAS;

  private readonly sidebarRef = viewChild<ElementRef<HTMLElement>>('sidebarEl');
  private readonly sidebarInnerRef = viewChild<ElementRef<HTMLElement>>('sidebarInnerEl');
  private readonly sidebarShadowRef = viewChild<ElementRef<HTMLElement>>('sidebarShadowEl');
  private readonly rightSidebarRef = viewChild<ElementRef<HTMLElement>>('rightSidebarEl');
  private readonly rightSidebarInnerRef =
    viewChild<ElementRef<HTMLElement>>('rightSidebarInnerEl');
  private readonly rightSidebarShadowRef =
    viewChild<ElementRef<HTMLElement>>('rightSidebarShadowEl');
  private readonly envoltorioRef = viewChild<ElementRef<HTMLElement>>('envoltorioEl');
  private readonly overlayRef = viewChild<ElementRef<HTMLElement>>('overlayEl');
  private readonly openBtnRef = viewChild<ElementRef<HTMLElement>>('openBtnEl');
  private readonly openRightBtnRef = viewChild<ElementRef<HTMLElement>>('openRightBtnEl');

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const sidebar = this.sidebarRef()?.nativeElement;
      const rightSidebar = this.rightSidebarRef()?.nativeElement;
      const envoltorio = this.envoltorioRef()?.nativeElement;
      const overlay = this.overlayRef()?.nativeElement;
      const openBtn = this.openBtnRef()?.nativeElement;
      const openRightBtn = this.openRightBtnRef()?.nativeElement;
      if (!sidebar || !rightSidebar || !envoltorio || !overlay || !openBtn || !openRightBtn) {
        return;
      }

      this.drawer.init({
        sidebar,
        sidebarInner: this.sidebarInnerRef()?.nativeElement ?? null,
        sidebarShadow: this.sidebarShadowRef()?.nativeElement ?? null,
        rightSidebar,
        rightSidebarInner: this.rightSidebarInnerRef()?.nativeElement ?? null,
        rightSidebarShadow: this.rightSidebarShadowRef()?.nativeElement ?? null,
        envoltorio,
        overlay,
        openBtn,
        openRightBtn,
      });
    });
  }
}
