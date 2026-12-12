---
name: modern-web-guidance
description: Enforce modern, accessible, resilient web platform standards (semantic HTML, native dialog/popover/inert, CSS light-dark(), focus management, responsive touch targets, and reduced-motion respect).
metadata:
  version: "1.0"
---

# Modern Web Guidance

Prefer native browser platform primitives over brittle JavaScript polyfills and inaccessible `div` soup.

## Core Standards

- **Semantic Interactive Controls:** Always use native `<button>`, `<a href>`, `<label>` + `<input>`, `<nav>`, `<main>`, `<header>`, and `<dialog>` (`showModal()`). Never make clickable `<div>`s without native keyboard/role semantics.
- **Accessible Modals & Overlays:** Use `<dialog>` with `::backdrop`, Escape-to-close, `inert` on background when needed, and restore focus to the triggering control on close.
- **Modern CSS Tokens & Theming:** Follow root `DESIGN.md` (`google-labs-code/design.md`) tokens (`workflow design check` / `workflow design export`), use `color-scheme: light dark` and `light-dark(lightVal, darkVal)` for seamless theming, keep at least 4.5:1 contrast for body text, and >= 44x44px touch targets on mobile.
- **Motion & Media Discipline:** Respect `@media (prefers-reduced-motion: reduce)`, animate only `transform`/`opacity`, and use `referrerpolicy="no-referrer"` + `rel="noopener noreferrer"` for external resources/links.
- **Responsive Without Overflow:** Test desktop (`1440x900`) and mobile (`390x844`) viewports to ensure zero unintended horizontal scroll or overlapping controls.
