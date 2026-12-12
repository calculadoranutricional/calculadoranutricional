import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DestroyRef, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { UiOverlay } from './ui-overlay';

export interface DrawerElements {
  sidebar: HTMLElement;
  sidebarInner: HTMLElement | null;
  sidebarShadow: HTMLElement | null;
  rightSidebar: HTMLElement;
  rightSidebarInner: HTMLElement | null;
  rightSidebarShadow: HTMLElement | null;
  envoltorio: HTMLElement;
  overlay: HTMLElement;
  openBtn: HTMLElement;
  openRightBtn: HTMLElement;
}

interface DrawerFrame {
  displacementX: number;
  menuTranslateX: number;
  innerTranslateX: number;
  innerWidth: number;
  menuWidth: number;
  rightValueShiftX: number;
  sidebarProfileWidth: number;
  rightDrawerWidth: number;
  overlayProgress: number;
  phase: 'slide' | 'resize';
}

type DrawerSide = 'left' | 'right';

const PARTIAL_WIDTH = 290;
const SENSITIVITY = 50;
const DESKTOP_BREAKPOINT = 768;
const DIRECTION_LOCK_THRESHOLD = 4;
const TRANSITION_MS = 250;
const TRANSITION = '0.25s cubic-bezier(0.22, 1, 0.36, 1)';

@Injectable({
  providedIn: 'root',
})
export class DrawerController {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ui = inject(UiOverlay);

  private els: DrawerElements | null = null;
  private initialized = false;

  readonly leftOpen = signal(false);
  readonly rightOpen = signal(false);

  private menuState = 0;
  private rightMenuState = 0;
  private isDragging = false;
  private isClosing = false;
  private isRightClosing = false;
  private tracking = false;
  private activeDragSide: DrawerSide | null = null;
  private lastAnimatedSide: DrawerSide = 'left';
  private startState = 0;
  private startX = 0;
  private startY = 0;
  private currentX = 0;
  private dragStartDisplacementX: number | null = null;
  private direction: 'undecided' | 'horizontal' | 'vertical' = 'undecided';
  private lastFrame: DrawerFrame | null = null;
  private restTimer: ReturnType<typeof setTimeout> | null = null;
  private dragRafId: number | null = null;
  private pendingDeltaX = 0;
  private cachedViewportWidth = 0;
  private cachedRightSummaryValues: HTMLElement[] | null = null;

  private lastOverlayOpacity = '';
  private lastOverlayVisibility = '';
  private lastSidebarPointerEvents = '';
  private lastRightSidebarPointerEvents = '';
  private lastRightValueShift = '';
  private lastLeftInnerTransform = '';
  private lastLeftInnerWidth = '';
  private lastSidebarProfileWidth = '';
  private lastSidebarProfileDuration = '';
  private lastRightDrawerWidth = '';
  private lastRightDrawerDuration = '';
  private lastTransitionMode: 'none' | 'animate' | null = null;

  private readonly onOverlayClick = () => {
    if (!this.isMobileViewport()) return;
    if (
      this.rightMenuState !== 0 ||
      this.isRightClosing ||
      (this.lastAnimatedSide === 'right' && this.lastFrame && this.lastFrame.displacementX < 0)
    ) {
      this.setMenuState('right', 0);
    } else {
      this.setMenuState('left', 0);
    }
  };

  private readonly onWrapperTransitionEnd = (event: TransitionEvent) => {
    if (!this.els) return;
    if (
      event.target === this.els.envoltorio &&
      event.propertyName === 'transform' &&
      this.isMobileViewport() &&
      !this.isDragging &&
      !this.tracking
    ) {
      this.clearRestTimer();
      if (this.menuState === 0 && this.rightMenuState === 0) {
        this.resetWrapperToRest();
      } else {
        this.setScrollLock(true);
      }
    }
  };

  private readonly onTouchStart = (event: TouchEvent) => {
    if (!this.isMobileViewport() || !this.els) return;
    if (this.hasBlockingOverlayOpen()) {
      this.resetTouchTracking();
      return;
    }

    if (event.touches.length !== 1) {
      if (this.tracking) {
        this.finishActiveDrag();
      } else {
        this.resetTouchTracking();
      }
      return;
    }

    const targetEl = event.target instanceof HTMLElement ? event.target : null;
    if (
      targetEl?.closest(
        '#sidebar-lista-usuarios .sidebar-perfil-item:not(.add), .drag-fallback, .sortable-fallback',
      ) ||
      this.hasHorizontallyScrollableAncestor(event.target)
    ) {
      this.resetTouchTracking();
      return;
    }

    this.clearRestTimer();
    this.cancelDragRaf();
    const touch = event.touches[0];
    this.tracking = true;
    this.startX = touch.clientX;
    this.startY = touch.clientY;
    this.currentX = touch.clientX;
    this.pendingDeltaX = 0;
    this.cachedViewportWidth = window.innerWidth;
    this.dragStartDisplacementX = null;
    this.direction = 'undecided';

    if (this.menuState !== 0) {
      this.activeDragSide = 'left';
      this.startState = this.menuState;
    } else if (this.rightMenuState !== 0) {
      this.activeDragSide = 'right';
      this.startState = this.rightMenuState;
    } else {
      this.activeDragSide = null;
      this.startState = 0;
    }

    if (this.lastTransitionMode === 'animate') {
      const visualX = this.readCurrentWrapperDisplacementX();
      const midSide: DrawerSide | null =
        this.activeDragSide !== null
          ? this.activeDragSide
          : visualX < 0
            ? 'right'
            : visualX > 0
              ? 'left'
              : this.isRightClosing
                ? 'right'
                : this.isClosing
                  ? 'left'
                  : null;

      if (midSide !== null && Math.abs(visualX) > 0) {
        this.activeDragSide = midSide;
        const frozen = this.computeDragFrame(
          this.startState,
          0,
          this.cachedViewportWidth,
          visualX,
          midSide,
        );
        this.dragStartDisplacementX = frozen.displacementX;
        this.applyFrame(midSide, frozen, true, false, true);
      }
    }
  };

  private readonly onTouchMove = (event: TouchEvent) => {
    if (!this.tracking || !this.isMobileViewport()) return;

    if (event.touches.length !== 1) {
      this.finishActiveDrag();
      return;
    }

    const touch = event.touches[0];
    const deltaX = touch.clientX - this.startX;
    const deltaY = touch.clientY - this.startY;

    if (this.direction === 'undecided') {
      const detected = this.detectSwipeDirection(deltaX, deltaY);
      if (detected === 'undecided') return;
      if (detected === 'vertical') {
        if (this.dragStartDisplacementX !== null && this.activeDragSide !== null) {
          this.setMenuState(
            this.activeDragSide,
            this.activeDragSide === 'right' ? this.rightMenuState : this.menuState,
          );
        }
        this.resetTouchTracking();
        return;
      }
      this.clearRestTimer();
      this.direction = 'horizontal';
      if (this.activeDragSide === null) {
        this.activeDragSide = deltaX >= 0 ? 'left' : 'right';
      }
      this.isDragging = true;
    }

    if (event.cancelable) {
      event.preventDefault();
    }

    this.currentX = touch.clientX;
    this.pendingDeltaX = deltaX;

    if (typeof requestAnimationFrame === 'function') {
      if (this.dragRafId === null) {
        this.dragRafId = requestAnimationFrame(() => {
          this.dragRafId = null;
          if (!this.tracking || !this.isDragging || this.activeDragSide === null) return;
          const viewportWidth = this.cachedViewportWidth || window.innerWidth;
          const frame = this.computeDragFrame(
            this.startState,
            this.pendingDeltaX,
            viewportWidth,
            this.dragStartDisplacementX,
            this.activeDragSide,
          );
          this.applyFrame(this.activeDragSide, frame, true, false, false);
        });
      }
    } else {
      const side = this.activeDragSide || 'left';
      const viewportWidth = this.cachedViewportWidth || window.innerWidth;
      const frame = this.computeDragFrame(
        this.startState,
        deltaX,
        viewportWidth,
        this.dragStartDisplacementX,
        side,
      );
      this.applyFrame(side, frame, true, false, false);
    }
  };

  private readonly onTouchEnd = () => {
    if (!this.tracking) return;
    this.finishActiveDrag();
  };

  private readonly onViewportChange = () => {
    if (!this.els) return;
    this.cachedViewportWidth = window.innerWidth;
    if (!this.isMobileViewport()) {
      this.resetTouchTracking();
      this.applyDesktopMode();
      return;
    }
    if (!this.isDragging) {
      this.cancelDragRaf();
      const side: DrawerSide = this.rightMenuState !== 0 ? 'right' : 'left';
      const state = side === 'right' ? this.rightMenuState : this.menuState;
      this.syncAccessibilityAndScroll();
      this.applyFrame(
        side,
        this.computeStateFrame(state, this.cachedViewportWidth, side),
        false,
        false,
        true,
      );
    }
  };

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.cleanup();
    });
  }

  init(elements: DrawerElements): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.initialized) {
      this.cleanup();
    }

    this.els = elements;
    this.initialized = true;

    elements.overlay.addEventListener('click', this.onOverlayClick);
    elements.envoltorio.addEventListener('transitionend', this.onWrapperTransitionEnd);
    this.doc.addEventListener('touchstart', this.onTouchStart, { passive: true });
    this.doc.addEventListener('touchmove', this.onTouchMove, { passive: false });
    this.doc.addEventListener('touchend', this.onTouchEnd, { passive: true });
    this.doc.addEventListener('touchcancel', this.onTouchEnd, { passive: true });
    window.addEventListener('resize', this.onViewportChange, { passive: true });
    window.addEventListener('orientationchange', this.onViewportChange, { passive: true });

    this.onViewportChange();
  }

  isDesktopDocked(): boolean {
    return isPlatformBrowser(this.platformId) && !this.isMobileViewport();
  }

  toggleLeft(): void {
    if (!this.isMobileViewport()) return;
    this.setMenuState('left', this.menuState === 0 ? 1 : 0);
  }

  openLeft(): boolean {
    if (!this.isMobileViewport()) return false;
    this.setMenuState('left', 1);
    return true;
  }

  closeLeft(): boolean {
    if (!this.isMobileViewport()) return false;
    this.setMenuState('left', 0);
    return true;
  }

  toggleRight(): void {
    if (!this.isMobileViewport()) return;
    this.setMenuState('right', this.rightMenuState === 0 ? 1 : 0);
  }

  openRight(): boolean {
    if (!this.isMobileViewport()) return false;
    this.setMenuState('right', 1);
    return true;
  }

  closeRight(): boolean {
    if (!this.isMobileViewport()) return false;
    this.setMenuState('right', 0);
    return true;
  }

  closeAll(): void {
    if (!this.isMobileViewport()) return;
    if (this.rightMenuState !== 0 || this.isRightClosing) {
      this.setMenuState('right', 0);
    } else if (this.menuState !== 0 || this.isClosing) {
      this.setMenuState('left', 0);
    }
  }

  private cleanup(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.clearRestTimer();
    this.cancelDragRaf();
    if (this.els) {
      this.els.overlay.removeEventListener('click', this.onOverlayClick);
      this.els.envoltorio.removeEventListener('transitionend', this.onWrapperTransitionEnd);
    }
    this.doc.removeEventListener('touchstart', this.onTouchStart);
    this.doc.removeEventListener('touchmove', this.onTouchMove);
    this.doc.removeEventListener('touchend', this.onTouchEnd);
    this.doc.removeEventListener('touchcancel', this.onTouchEnd);
    window.removeEventListener('resize', this.onViewportChange);
    window.removeEventListener('orientationchange', this.onViewportChange);
    this.setScrollLock(false);
    this.leftOpen.set(false);
    this.rightOpen.set(false);
    this.cachedRightSummaryValues = null;
    this.initialized = false;
    this.els = null;
  }

  private hasBlockingOverlayOpen(): boolean {
    return (
      this.ui.activePanel() !== null ||
      this.ui.activePage() !== null ||
      this.ui.confirmacion().visible ||
      this.ui.toastVisible()
    );
  }

  private isMobileViewport(): boolean {
    return isPlatformBrowser(this.platformId) && window.innerWidth < DESKTOP_BREAKPOINT;
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }

  private getEffectivePartialWidth(viewportWidth: number): number {
    if (viewportWidth <= 0) return PARTIAL_WIDTH;
    return Math.min(PARTIAL_WIDTH, viewportWidth);
  }

  private detectSwipeDirection(deltaX: number, deltaY: number): 'undecided' | 'horizontal' | 'vertical' {
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    if (absX >= 2 && absX > absY * 1.5) return 'horizontal';
    if (Math.max(absX, absY) < DIRECTION_LOCK_THRESHOLD) return 'undecided';
    return absY > absX ? 'vertical' : 'horizontal';
  }

  private buildFrame(
    displacementMagnitude: number,
    effectivePartial: number,
    fullWidth: number,
    phase: 'slide' | 'resize',
    side: DrawerSide,
  ): DrawerFrame {
    const overlayProgress =
      effectivePartial > 0 ? this.clamp(displacementMagnitude / effectivePartial, 0, 1) : 0;
    const innerWidth = Math.max(effectivePartial, displacementMagnitude);

    const usablePartial = Math.max(0, effectivePartial - 21);
    const usableFull = Math.max(0, fullWidth - 21);
    const w4 = Math.max(44, (usablePartial - 12) / 4);
    const w5 = Math.max(44, (usableFull - 16) / 5);
    const resizeSpan = fullWidth - effectivePartial;
    const resizeProgress =
      resizeSpan > 0
        ? this.clamp((displacementMagnitude - effectivePartial) / resizeSpan, 0, 1)
        : 1;
    const sidebarProfileWidth = Number((w4 + (w5 - w4) * resizeProgress).toFixed(2));

    if (side === 'right') {
      const rightValueShiftX =
        phase === 'resize'
          ? displacementMagnitude - fullWidth
          : effectivePartial - fullWidth;
      return {
        displacementX: displacementMagnitude === 0 ? 0 : -displacementMagnitude,
        menuTranslateX: fullWidth - displacementMagnitude,
        innerTranslateX: 0,
        innerWidth: fullWidth,
        menuWidth: fullWidth,
        rightValueShiftX,
        sidebarProfileWidth,
        rightDrawerWidth: Number(innerWidth.toFixed(2)),
        overlayProgress,
        phase,
      };
    }

    return {
      displacementX: displacementMagnitude,
      menuTranslateX: displacementMagnitude - fullWidth,
      innerTranslateX: fullWidth - innerWidth,
      innerWidth,
      menuWidth: fullWidth,
      rightValueShiftX: 0,
      sidebarProfileWidth,
      rightDrawerWidth: Number(effectivePartial.toFixed(2)),
      overlayProgress,
      phase,
    };
  }

  private computeStateFrame(
    state: number,
    viewportWidth: number,
    side: DrawerSide,
  ): DrawerFrame {
    const effectivePartial = this.getEffectivePartialWidth(viewportWidth);
    const fullWidth = Math.max(effectivePartial, viewportWidth);

    if (state === 0) {
      return this.buildFrame(0, effectivePartial, fullWidth, 'slide', side);
    }

    if (state === 1) {
      return this.buildFrame(effectivePartial, effectivePartial, fullWidth, 'slide', side);
    }

    return this.buildFrame(fullWidth, effectivePartial, fullWidth, 'resize', side);
  }

  private computeDragFrame(
    state: number,
    deltaX: number,
    viewportWidth: number,
    startDisplacementX: number | null,
    side: DrawerSide,
  ): DrawerFrame {
    const effectivePartial = this.getEffectivePartialWidth(viewportWidth);
    const fullWidth = Math.max(effectivePartial, viewportWidth);
    const defaultBase = state === 0 ? 0 : state === 1 ? effectivePartial : fullWidth;

    if (side === 'right') {
      const baseMag =
        startDisplacementX !== null && startDisplacementX !== undefined
          ? Math.max(0, -startDisplacementX)
          : defaultBase;
      const rawMag = baseMag - deltaX;

      if (state === 0 || (state === 1 && rawMag < effectivePartial)) {
        const mag = this.clamp(rawMag, 0, effectivePartial);
        return this.buildFrame(mag, effectivePartial, fullWidth, 'slide', 'right');
      }

      const mag = this.clamp(rawMag, effectivePartial, fullWidth);
      return this.buildFrame(mag, effectivePartial, fullWidth, 'resize', 'right');
    }

    const base =
      startDisplacementX !== null && startDisplacementX !== undefined ? startDisplacementX : defaultBase;
    const raw = base + deltaX;

    if (state === 0 || (state === 1 && raw < effectivePartial)) {
      const displacementX = this.clamp(raw, 0, effectivePartial);
      return this.buildFrame(displacementX, effectivePartial, fullWidth, 'slide', 'left');
    }

    const displacementX = this.clamp(raw, effectivePartial, fullWidth);
    return this.buildFrame(displacementX, effectivePartial, fullWidth, 'resize', 'left');
  }

  private resolveSnapState(params: {
    startState: number;
    displacementX: number;
    deltaX: number;
    currentX: number;
    viewportWidth: number;
    side: DrawerSide;
  }): number {
    const effectivePartial = this.getEffectivePartialWidth(params.viewportWidth);
    const fullWidth = Math.max(effectivePartial, params.viewportWidth);

    if (params.side === 'right') {
      const mag = Math.max(0, -params.displacementX);

      if ((params.startState === 1 || params.startState === 2) && mag >= effectivePartial) {
        const midpoint = (fullWidth + effectivePartial) / 2;
        return mag >= midpoint ? 2 : 1;
      }

      if (params.startState === 1 && mag < effectivePartial) {
        return params.deltaX > SENSITIVITY ? 0 : 1;
      }

      if (params.startState === 0) {
        const distFromRight = params.viewportWidth - params.currentX;
        return params.deltaX < -SENSITIVITY && distFromRight > SENSITIVITY ? 1 : 0;
      }

      return params.startState;
    }

    if (
      (params.startState === 1 || params.startState === 2) &&
      params.displacementX >= effectivePartial
    ) {
      const midpoint = (fullWidth + effectivePartial) / 2;
      return params.displacementX >= midpoint ? 2 : 1;
    }

    if (params.startState === 1 && params.displacementX < effectivePartial) {
      return params.deltaX < -SENSITIVITY ? 0 : 1;
    }

    if (params.startState === 0) {
      return params.deltaX > SENSITIVITY && params.currentX > SENSITIVITY ? 1 : 0;
    }

    return params.startState;
  }

  private isElementHorizontallyScrollable(el: HTMLElement): boolean {
    if (el.scrollWidth <= el.clientWidth + 1) return false;
    const style = window.getComputedStyle(el);
    return style.overflowX === 'auto' || style.overflowX === 'scroll';
  }

  private hasHorizontallyScrollableAncestor(target: EventTarget | null): boolean {
    let node = target instanceof HTMLElement ? target : null;
    while (node && node !== this.doc.body && node !== this.doc.documentElement) {
      if (this.isElementHorizontallyScrollable(node)) {
        return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  private cancelDragRaf(): void {
    if (this.dragRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.dragRafId);
    }
    this.dragRafId = null;
  }

  private clearRestTimer(): void {
    if (this.restTimer !== null) {
      clearTimeout(this.restTimer);
      this.restTimer = null;
    }
  }

  private readCurrentWrapperDisplacementX(): number {
    if (!this.els) return 0;
    const transform = window.getComputedStyle(this.els.envoltorio).transform;
    if (!transform || transform === 'none') {
      return 0;
    }
    if (typeof DOMMatrixReadOnly !== 'undefined') {
      return new DOMMatrixReadOnly(transform).m41;
    }
    const translateMatch = /translateX\(([-\d.]+)px\)/.exec(transform);
    if (translateMatch) {
      return Number(translateMatch[1]) || 0;
    }
    const matrixMatch = /matrix\(([^)]+)\)/.exec(transform);
    if (matrixMatch) {
      const parts = matrixMatch[1].split(',');
      return Number(parts[4]) || 0;
    }
    return 0;
  }

  private getRightSummaryValues(): HTMLElement[] {
    if (!this.els) return [];
    if (!this.cachedRightSummaryValues || this.cachedRightSummaryValues.length === 0) {
      this.cachedRightSummaryValues = Array.from(
        this.els.rightSidebar.querySelectorAll<HTMLElement>('.right-summary-row strong'),
      );
    }
    return this.cachedRightSummaryValues;
  }

  private clearStyleCaches(): void {
    this.lastOverlayOpacity = '';
    this.lastOverlayVisibility = '';
    this.lastSidebarPointerEvents = '';
    this.lastRightSidebarPointerEvents = '';
    this.lastRightValueShift = '';
    this.lastLeftInnerTransform = '';
    this.lastLeftInnerWidth = '';
    this.lastSidebarProfileWidth = '';
    this.lastSidebarProfileDuration = '';
    this.lastRightDrawerWidth = '';
    this.lastRightDrawerDuration = '';
    this.lastTransitionMode = null;
  }

  private setScrollLock(locked: boolean): void {
    this.doc.documentElement.classList.toggle('drawer-scroll-locked', locked);
    this.doc.body.classList.toggle('drawer-scroll-locked', locked);
  }

  private resetWrapperToRest(): void {
    if (!this.els) return;
    const {
      envoltorio,
      sidebar,
      sidebarInner,
      sidebarShadow,
      rightSidebar,
      rightSidebarInner,
      rightSidebarShadow,
      overlay,
    } = this.els;

    this.isClosing = false;
    this.isRightClosing = false;
    this.setScrollLock(false);
    this.syncAccessibilityAndScroll();
    envoltorio.style.transition = 'none';
    envoltorio.style.transform = 'none';
    sidebar.style.transition = 'none';
    this.lastSidebarProfileDuration = '0s';
    sidebar.style.setProperty('--sidebar-profile-duration', '0s');
    if (sidebarInner) sidebarInner.style.transition = 'none';
    if (sidebarShadow) sidebarShadow.style.transition = 'none';
    rightSidebar.style.transition = 'none';
    this.lastRightDrawerDuration = '0s';
    rightSidebar.style.setProperty('--right-drawer-duration', '0s');
    if (this.rightMenuState === 0) {
      rightSidebar.style.width = '';
      rightSidebar.style.transform = 'translateX(100%)';
    }
    for (const valEl of this.getRightSummaryValues()) {
      valEl.style.transition = 'none';
      if (this.rightMenuState === 0) {
        valEl.style.transform = '';
      }
    }
    if (this.rightMenuState === 0) {
      this.lastRightValueShift = '';
    }
    if (rightSidebarInner) rightSidebarInner.style.transition = 'none';
    if (rightSidebarShadow) rightSidebarShadow.style.transition = 'none';
    overlay.style.transition = 'none';
    this.lastTransitionMode = 'none';
  }

  private applyDesktopMode(): void {
    if (!this.els) return;
    const {
      sidebar,
      sidebarInner,
      sidebarShadow,
      rightSidebar,
      rightSidebarInner,
      rightSidebarShadow,
      envoltorio,
      overlay,
      openBtn,
      openRightBtn,
    } = this.els;

    this.clearRestTimer();
    this.clearStyleCaches();
    this.menuState = 0;
    this.rightMenuState = 0;
    this.isDragging = false;
    this.isClosing = false;
    this.isRightClosing = false;
    this.lastFrame = null;

    sidebar.style.transform = '';
    sidebar.style.transition = '';
    sidebar.style.pointerEvents = '';
    sidebar.style.removeProperty('--sidebar-profile-width');
    sidebar.style.removeProperty('--sidebar-profile-duration');
    if (sidebarInner) {
      sidebarInner.style.transform = '';
      sidebarInner.style.width = '';
      sidebarInner.style.transition = '';
    }
    if (sidebarShadow) {
      sidebarShadow.style.transform = '';
      sidebarShadow.style.opacity = '';
      sidebarShadow.style.transition = '';
    }
    sidebar.setAttribute('data-state', 'desktop');
    sidebar.setAttribute('aria-hidden', 'false');
    sidebar.removeAttribute('inert');

    rightSidebar.style.transform = '';
    rightSidebar.style.width = '';
    rightSidebar.style.transition = '';
    rightSidebar.style.pointerEvents = '';
    rightSidebar.style.removeProperty('--right-drawer-width');
    rightSidebar.style.removeProperty('--right-drawer-duration');
    for (const valEl of this.getRightSummaryValues()) {
      valEl.style.transform = '';
      valEl.style.transition = '';
    }
    if (rightSidebarInner) {
      rightSidebarInner.style.transform = '';
      rightSidebarInner.style.width = '';
      rightSidebarInner.style.transition = '';
    }
    if (rightSidebarShadow) {
      rightSidebarShadow.style.transform = '';
      rightSidebarShadow.style.opacity = '';
      rightSidebarShadow.style.transition = '';
    }
    rightSidebar.setAttribute('data-state', 'desktop');
    rightSidebar.setAttribute('aria-hidden', 'false');
    rightSidebar.removeAttribute('inert');

    envoltorio.style.transform = '';
    envoltorio.style.transition = '';

    overlay.style.opacity = '';
    overlay.style.visibility = '';
    overlay.style.pointerEvents = '';
    overlay.style.transition = '';

    openBtn.setAttribute('aria-expanded', 'false');
    openRightBtn.setAttribute('aria-expanded', 'false');
    this.leftOpen.set(false);
    this.rightOpen.set(false);
    this.setScrollLock(false);
  }

  private applyFrame(
    side: DrawerSide,
    frame: DrawerFrame,
    dragging: boolean,
    keepZeroTransform: boolean,
    immediate: boolean,
  ): void {
    if (!this.els) return;
    const {
      sidebar,
      sidebarInner,
      sidebarShadow,
      rightSidebar,
      rightSidebarInner,
      rightSidebarShadow,
      envoltorio,
      overlay,
    } = this.els;

    this.lastFrame = frame;
    const activeState = side === 'right' ? this.rightMenuState : this.menuState;
    const interactive = activeState !== 0 || dragging;
    const progress = frame.overlayProgress;
    const reducedMotion = this.prefersReducedMotion();
    const transitionMode: 'none' | 'animate' =
      reducedMotion || dragging || immediate || (activeState === 0 && !keepZeroTransform)
        ? 'none'
        : 'animate';

    if (transitionMode !== this.lastTransitionMode) {
      this.lastTransitionMode = transitionMode;
      if (transitionMode === 'none') {
        envoltorio.style.transition = 'none';
        sidebar.style.transition = 'none';
        if (sidebarInner) sidebarInner.style.transition = 'none';
        if (sidebarShadow) sidebarShadow.style.transition = 'none';
        rightSidebar.style.transition = 'none';
        for (const valEl of this.getRightSummaryValues()) {
          valEl.style.transition = 'none';
        }
        if (rightSidebarInner) rightSidebarInner.style.transition = 'none';
        if (rightSidebarShadow) rightSidebarShadow.style.transition = 'none';
        overlay.style.transition = 'none';
      } else {
        envoltorio.style.transition = `transform ${TRANSITION}`;
        sidebar.style.transition = `transform ${TRANSITION}`;
        if (sidebarInner) {
          sidebarInner.style.transition = `transform ${TRANSITION}, width ${TRANSITION}`;
        }
        if (sidebarShadow) {
          sidebarShadow.style.transition = `transform ${TRANSITION}, opacity ${TRANSITION}`;
        }
        rightSidebar.style.transition = `transform ${TRANSITION}`;
        for (const valEl of this.getRightSummaryValues()) {
          valEl.style.transition = `transform ${TRANSITION}`;
        }
        if (rightSidebarInner) {
          rightSidebarInner.style.transition = 'none';
        }
        if (rightSidebarShadow) {
          rightSidebarShadow.style.transition = `transform ${TRANSITION}, opacity ${TRANSITION}`;
        }
        overlay.style.transition = `opacity ${TRANSITION}, visibility ${TRANSITION}`;
      }
    }

    const wrapTransform =
      frame.displacementX === 0 && !dragging && !keepZeroTransform
        ? 'none'
        : `translateX(${frame.displacementX}px)`;
    envoltorio.style.transform = wrapTransform;

    const nextOpacity = progress > 0 ? String(progress) : '0';
    const nextPointerEvents = interactive ? 'auto' : 'none';

    const nextProfileDuration = transitionMode === 'animate' ? '0.25s' : '0s';
    if (nextProfileDuration !== this.lastSidebarProfileDuration) {
      this.lastSidebarProfileDuration = nextProfileDuration;
      sidebar.style.setProperty('--sidebar-profile-duration', nextProfileDuration);
    }
    if (nextProfileDuration !== this.lastRightDrawerDuration) {
      this.lastRightDrawerDuration = nextProfileDuration;
      rightSidebar.style.setProperty('--right-drawer-duration', nextProfileDuration);
    }

    const nextRightDrawerWidth = `${frame.rightDrawerWidth}px`;
    if (nextRightDrawerWidth !== this.lastRightDrawerWidth) {
      this.lastRightDrawerWidth = nextRightDrawerWidth;
      rightSidebar.style.setProperty('--right-drawer-width', nextRightDrawerWidth);
    }

    if (side === 'left') {
      sidebar.style.transform = `translateX(${frame.menuTranslateX}px)`;
      const nextProfileWidth = `${frame.sidebarProfileWidth}px`;
      if (nextProfileWidth !== this.lastSidebarProfileWidth) {
        this.lastSidebarProfileWidth = nextProfileWidth;
        sidebar.style.setProperty('--sidebar-profile-width', nextProfileWidth);
      }
      if (sidebarInner) {
        const nextInnerTransform = `translateX(${frame.innerTranslateX}px)`;
        const nextInnerWidth = `${frame.innerWidth}px`;
        if (nextInnerTransform !== this.lastLeftInnerTransform) {
          this.lastLeftInnerTransform = nextInnerTransform;
          sidebarInner.style.transform = nextInnerTransform;
        }
        if (nextInnerWidth !== this.lastLeftInnerWidth) {
          this.lastLeftInnerWidth = nextInnerWidth;
          sidebarInner.style.width = nextInnerWidth;
        }
      }
      if (sidebarShadow) {
        sidebarShadow.style.transform = `translateX(${frame.displacementX}px)`;
        sidebarShadow.style.opacity = nextOpacity;
      }
      if (nextPointerEvents !== this.lastSidebarPointerEvents) {
        this.lastSidebarPointerEvents = nextPointerEvents;
        sidebar.style.pointerEvents = nextPointerEvents;
      }

      rightSidebar.style.transform = 'translateX(100%)';
      rightSidebar.style.width = '';
      if (this.lastRightValueShift !== '') {
        this.lastRightValueShift = '';
        for (const valEl of this.getRightSummaryValues()) {
          valEl.style.transform = '';
        }
      }
      if (rightSidebarInner) {
        rightSidebarInner.style.transform = '';
        rightSidebarInner.style.width = '';
      }
      if (rightSidebarShadow) {
        rightSidebarShadow.style.transform = 'translateX(0px)';
        rightSidebarShadow.style.opacity = '0';
      }
      if (this.lastRightSidebarPointerEvents !== 'none') {
        this.lastRightSidebarPointerEvents = 'none';
        rightSidebar.style.pointerEvents = 'none';
      }
    } else {
      rightSidebar.style.transform = `translateX(${frame.menuTranslateX}px)`;
      const nextShift = `translateX(${frame.rightValueShiftX}px)`;
      if (nextShift !== this.lastRightValueShift) {
        this.lastRightValueShift = nextShift;
        for (const valEl of this.getRightSummaryValues()) {
          valEl.style.transform = nextShift;
        }
      }
      if (rightSidebarInner) {
        rightSidebarInner.style.transform = '';
        rightSidebarInner.style.width = '';
      }
      if (rightSidebarShadow) {
        rightSidebarShadow.style.transform = `translateX(${frame.displacementX}px)`;
        rightSidebarShadow.style.opacity = nextOpacity;
      }
      if (nextPointerEvents !== this.lastRightSidebarPointerEvents) {
        this.lastRightSidebarPointerEvents = nextPointerEvents;
        rightSidebar.style.pointerEvents = nextPointerEvents;
      }

      sidebar.style.transform = 'translateX(-100%)';
      if (sidebarInner) {
        if (this.lastLeftInnerTransform !== 'translateX(0px)') {
          this.lastLeftInnerTransform = 'translateX(0px)';
          sidebarInner.style.transform = 'translateX(0px)';
        }
        if (this.lastLeftInnerWidth !== '') {
          this.lastLeftInnerWidth = '';
          sidebarInner.style.width = '';
        }
      }
      if (sidebarShadow) {
        sidebarShadow.style.transform = 'translateX(0px)';
        sidebarShadow.style.opacity = '0';
      }
      if (this.lastSidebarPointerEvents !== 'none') {
        this.lastSidebarPointerEvents = 'none';
        sidebar.style.pointerEvents = 'none';
      }
    }

    if (nextOpacity !== this.lastOverlayOpacity) {
      this.lastOverlayOpacity = nextOpacity;
      overlay.style.opacity = nextOpacity;
    }

    const nextVisibility = progress > 0 ? 'visible' : 'hidden';
    if (nextVisibility !== this.lastOverlayVisibility) {
      this.lastOverlayVisibility = nextVisibility;
      overlay.style.visibility = nextVisibility;
      overlay.style.pointerEvents = progress > 0 ? 'auto' : 'none';
    }
  }

  private syncAccessibilityAndScroll(): void {
    if (!this.els) return;
    const { sidebar, rightSidebar, openBtn, openRightBtn } = this.els;

    const isClosed = this.menuState === 0 && !this.isClosing;
    sidebar.setAttribute('data-state', String(this.menuState));
    sidebar.setAttribute('aria-hidden', String(isClosed));
    if (isClosed) {
      sidebar.setAttribute('inert', '');
    } else {
      sidebar.removeAttribute('inert');
    }
    openBtn.setAttribute('aria-expanded', String(this.menuState !== 0));

    const isRightClosed = this.rightMenuState === 0 && !this.isRightClosing;
    rightSidebar.setAttribute('data-state', String(this.rightMenuState));
    rightSidebar.setAttribute('aria-hidden', String(isRightClosed));
    if (isRightClosed) {
      rightSidebar.setAttribute('inert', '');
    } else {
      rightSidebar.removeAttribute('inert');
    }
    openRightBtn.setAttribute('aria-expanded', String(this.rightMenuState !== 0));
    this.leftOpen.set(this.menuState !== 0);
    this.rightOpen.set(this.rightMenuState !== 0);
  }

  private setMenuState(side: DrawerSide, nextState: number): void {
    if (!this.isMobileViewport()) {
      this.applyDesktopMode();
      return;
    }
    this.clearRestTimer();
    this.cancelDragRaf();
    const wasOpen = side === 'right' ? this.rightMenuState !== 0 : this.menuState !== 0;
    const viewportWidth = window.innerWidth;
    const wasMoved =
      wasOpen ||
      (this.lastFrame && Math.abs(this.lastFrame.displacementX) > 0) ||
      this.dragStartDisplacementX !== null;
    const animateBackToZero = nextState === 0 && !!wasMoved;

    this.lastAnimatedSide = side;
    this.isDragging = false;
    if (side === 'right') {
      this.menuState = 0;
      this.isClosing = false;
      this.rightMenuState = nextState;
      this.isRightClosing = nextState === 0 && wasOpen;
    } else {
      this.rightMenuState = 0;
      this.isRightClosing = false;
      this.menuState = nextState;
      this.isClosing = nextState === 0 && wasOpen;
    }
    this.syncAccessibilityAndScroll();

    const frame = this.computeStateFrame(nextState, viewportWidth, side);
    this.applyFrame(side, frame, false, animateBackToZero, false);

    const restDelayMs = this.prefersReducedMotion() ? 0 : TRANSITION_MS + 30;
    if (animateBackToZero) {
      this.restTimer = setTimeout(() => {
        if (
          this.isMobileViewport() &&
          this.menuState === 0 &&
          this.rightMenuState === 0 &&
          !this.isDragging &&
          !this.tracking
        ) {
          this.resetWrapperToRest();
        }
      }, restDelayMs);
    } else if (nextState === 0) {
      this.setScrollLock(false);
    } else {
      this.restTimer = setTimeout(() => {
        if (
          this.isMobileViewport() &&
          (this.menuState !== 0 || this.rightMenuState !== 0) &&
          !this.isDragging &&
          !this.tracking
        ) {
          this.setScrollLock(true);
        }
      }, restDelayMs);
    }
  }

  private prefersReducedMotion(): boolean {
    if (!isPlatformBrowser(this.platformId) || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private resetTouchTracking(): void {
    this.cancelDragRaf();
    this.tracking = false;
    this.activeDragSide = null;
    this.startX = 0;
    this.startY = 0;
    this.currentX = 0;
    this.pendingDeltaX = 0;
    this.dragStartDisplacementX = null;
    this.direction = 'undecided';
  }

  private finishActiveDrag(): void {
    this.cancelDragRaf();
    if (this.direction === 'horizontal' && this.isDragging && this.activeDragSide !== null) {
      const side = this.activeDragSide;
      const deltaX = this.currentX - this.startX;
      const viewportWidth = this.cachedViewportWidth || window.innerWidth;
      const frame = this.computeDragFrame(
        this.startState,
        deltaX,
        viewportWidth,
        this.dragStartDisplacementX,
        side,
      );
      const nextState = this.resolveSnapState({
        startState: this.startState,
        displacementX: frame.displacementX,
        deltaX,
        currentX: this.currentX,
        viewportWidth,
        side,
      });
      this.setMenuState(side, nextState);
    } else {
      this.isDragging = false;
      if (this.dragStartDisplacementX !== null && this.activeDragSide !== null) {
        this.setMenuState(
          this.activeDragSide,
          this.activeDragSide === 'right' ? this.rightMenuState : this.menuState,
        );
      } else {
        this.syncAccessibilityAndScroll();
      }
    }
    this.resetTouchTracking();
  }
}
