# Instrucciones de la Wiki de código — Calculadora Nutricional

Este directorio (`documentation/codewiki/`) conforma la base de conocimiento técnica verificada de **Calculadora Nutricional** bajo el formato **OKF v0.2** (*Open Knowledge Format*).

## Principios de Redacción y Estructura

1. **Idioma y etiquetas:** Toda la prosa, títulos y descripciones se redactan en **español** (`language: "es"`). El campo `tags` utiliza identificadores estables en inglés minúscula kebab-case (`angular-zoneless`, `vdr-presets`, `chartjs-theming`).
2. **Taxonomía de 6 dominios:**
   - `architecture/` — Topología de la SPA Angular 21 Zoneless, overlays y servicios reactivos con Signals.
   - `concepts/` — Jerarquía de 51 nutrientes, catálogo + validación bioquímica de alimentos, conversiones/VDR oficiales y tematización + Chart.js.
   - `workflows/` — Flujos de registro de comidas, editor manual, resumen diario, configuración VDR/distribución y drawers móviles.
   - `operations/` — Compilación, linting, configuración de puerto/SSR/entorno y persistencia/migración en `localStorage`.
   - `integrations/` — Endurecimiento de seguridad cliente, visualizador integrado de Wiki de código y ecosistema de skills para agentes.
   - `testing/` — Suites Vitest + jsdom (`app.spec.ts`, `meal-calendar.spec.ts`, `openwiki-modal.spec.ts`, `nutrients.data.spec.ts`, `foods-catalog.spec.ts`, `meals-catalog.spec.ts`, `emoji-rain.spec.ts`, `profile-logic.spec.ts`), pruebas puras `node:test` (`tests/*.test.ts`) y contratos DOM críticos.
3. **Índices deterministas:** Nunca edites manualmente `documentation/codewiki/index.md` ni los `index.md` de subcarpetas. Únicamente `documentation/codewiki/index.md` incluye `okf_version: "0.2"`.
4. **Citas y frescura:** Cada página conceptual debe contar con su sidecar en `documentation/codewiki/.claims/<ruta>.json` respaldado por citas `repo://<archivo>#L<inicio>-L<fin>`.
5. **Mantenimiento:** Consulta y ejecuta `/.agents/skills/openwiki-sync/SKILL.md` mediante:
   - `node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --write`
   - `node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --check --strict`
