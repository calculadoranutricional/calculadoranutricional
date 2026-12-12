import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DestroyRef, inject, Injectable, PLATFORM_ID } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class VoiceChoreographer {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private readonly activeHighlights = new Map<HTMLElement, ReturnType<typeof setTimeout>>();

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.clearAllHighlights();
    });
  }

  shouldAnimate(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
      return false;
    }
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return true;
  }

  async pause(ms = 170): Promise<void> {
    if (!this.shouldAnimate() || ms <= 0) return;
    await new Promise<void>((resolve) => {
      setTimeout(resolve, ms);
    });
  }

  highlightById(id: string, durationMs = 850): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.doc.getElementById(id);
    if (!el) return;
    this.highlightElement(el, durationMs);
  }

  highlightElement(el: HTMLElement, durationMs = 850): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const prevTimer = this.activeHighlights.get(el);
    if (prevTimer !== undefined) {
      clearTimeout(prevTimer);
    }

    el.classList.add('voice-choreo-highlight');
    if (typeof el.scrollIntoView === 'function' && this.shouldAnimate()) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    if (!this.shouldAnimate()) {
      const quickTimer = setTimeout(() => {
        el.classList.remove('voice-choreo-highlight');
        this.activeHighlights.delete(el);
      }, 60);
      this.activeHighlights.set(el, quickTimer);
      return;
    }

    const timer = setTimeout(() => {
      el.classList.remove('voice-choreo-highlight');
      this.activeHighlights.delete(el);
    }, durationMs);
    this.activeHighlights.set(el, timer);
  }

  async animateMealInputPreview(comida: string, query: string, gramos: number): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const buscar = this.doc.getElementById(`buscar-${comida}`) as HTMLInputElement | null;
    const peso = this.doc.getElementById(`peso-${comida}`) as HTMLInputElement | null;
    if (!buscar && !peso) return;

    if (buscar) {
      buscar.value = query;
      this.highlightElement(buscar, 700);
    }
    if (peso && Number.isFinite(gramos) && gramos > 0) {
      peso.value = String(Math.round(gramos));
      this.highlightElement(peso, 700);
    }
    await this.pause(180);
  }

  clearMealInputPreview(comida: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const buscar = this.doc.getElementById(`buscar-${comida}`) as HTMLInputElement | null;
    const peso = this.doc.getElementById(`peso-${comida}`) as HTMLInputElement | null;
    if (buscar) buscar.value = '';
    if (peso) peso.value = '';
  }

  clearAllHighlights(): void {
    for (const [el, timer] of this.activeHighlights.entries()) {
      clearTimeout(timer);
      el.classList.remove('voice-choreo-highlight');
    }
    this.activeHighlights.clear();
  }
}
