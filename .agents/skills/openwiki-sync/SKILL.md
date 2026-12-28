---
name: openwiki-sync
description: >-
  Mantiene sincronizada y verificada criptográficamente la base de conocimiento
  Wiki de código (`documentation/codewiki/`), sus evidencias `.claims/`, los manifiestos OKF v0.2
  y el grafo compilado `public/assets/data/openwiki-graph.json` para Calculadora
  Nutricional dentro de Google AI Studio.
---

# Sincronización de Wiki de código — Calculadora Nutricional (Google AI Studio)

Usa esta skill después de cambios significativos en la arquitectura, servicios, cálculos nutricionales, catálogo de alimentos, componentes UI, seguridad, persistencia o pruebas unitarias, o cuando el usuario solicite actualizar `documentation/codewiki/` y su grafo visualizador.

> **Alcance de entorno (100 % Google AI Studio Build):** En este entorno **no** se usa Git local ni herramientas CLI externas. Toda la detección de deriva por archivo sin Git, verificación de enlaces, diagramas Mermaid, índices deterministas, hashes `repo-lines-v1`, proyección de frontmatter OKF v0.2 y exportación de `public/assets/data/openwiki-graph.json` se ejecuta de forma autónoma con `scripts/sync-and-verify-openwiki.mjs` mediante `run_command`.

## Convenciones del Wiki en Calculadora Nutricional

- **Idioma y etiquetas:** Redacta toda la prosa, títulos y `description` en **español técnico claro** (`language: "es"`). Usa etiquetas (`tags`) estables en **inglés minúscula kebab-case** (por ejemplo: `angular-signals`, `nutrition-engine`, `vdr-presets`, `unit-tests`).
- **Taxonomía fija de 6 dominios** (además de `documentation/codewiki/INSTRUCTIONS.md` y `documentation/codewiki/quickstart.md`):
  1. `documentation/codewiki/architecture/` — Visión general, árbol de componentes, estado reactivo con Signals y flujo de datos.
  2. `documentation/codewiki/concepts/` — Modelo de 51 nutrientes (`solidos_totales` derivado), catálogo + validación bioquímica de alimentos, conversiones/pH/VDR y tematización + Chart.js.
  3. `documentation/codewiki/workflows/` — Registro de comidas + editor manual, resumen total + compartido, panel VDR/distribución y drawers móviles/overlays.
  4. `documentation/codewiki/operations/` — Build/lint/entorno y persistencia `localStorage` + migración `v1 -> v2`.
  5. `documentation/codewiki/integrations/` — Seguridad cliente (OWASP DOM, anti-prototipos), visualizador de Wiki de código y ecosistema de skills/agentes.
  6. `documentation/codewiki/testing/` — Pruebas unitarias Vitest (`app.spec.ts`, `nutrients.data.spec.ts`, `foods-catalog.spec.ts`) y contratos DOM críticos.
- **Formato OKF v0.2:**
  - Solo `documentation/codewiki/index.md` lleva `okf_version: "0.2"`. Los índices de subdirectorio **no** la llevan.
  - Los `index.md` son 100% deterministas (secciones `## Archivos` y `## Directorios`); nunca los edites manualmente fuera del script.
  - Cada página conceptual declara `type`, `title`, `description`, `language: "es"`, `tags`, `updated` y `related`.
  - **Nunca** escribas a mano `sources:`, `generated:` ni `verified:` como fuente de verdad: el script los proyecta desde `documentation/codewiki/.claims/<dominio>/<pagina>.json` y desde los hashes de cuerpo reales.
- **Enlaces y diagramas seguros:**
  - Usa exclusivamente enlaces Markdown relativos verificables (`../concepts/archivo.md#ancla`). Prohibido usar rutas absolutas desde raíz (`/documentation/codewiki/...`).
  - En diagramas `mermaid` (`flowchart`/`graph`), **nunca** uses `end` como ID de nodo ni `;`, `<`, `>` sin escapar dentro de etiquetas `[...]` / `(...)` / `{...}`.

---

## Flujo de Ejecución Paso a Paso

### Fase 1: Diagnóstico incremental (`--diff`)

Antes de leer o editar todo el repositorio, ejecuta el analizador de deriva:

```bash
node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --diff
```

Este comando reporta sin depender de Git:
1. Si cambió el `sourceFingerprint` global (`sourceFingerprintChanged`) respecto a `documentation/codewiki/.page-manifest.json`.
2. La lista exacta de archivos creados (`addedSourceFiles`), modificados con sus páginas de Wiki de código impactadas (`modifiedSourceFiles` → `impactedPages`) y eliminados (`removedSourceFiles`) desde la última sincronización usando el mapa `sourceFiles` guardado en `.page-manifest.json`.
3. Archivos no vacíos bajo `src/` y `tests/` sin cobertura en ninguna evidencia `repo://...` de `documentation/codewiki/.claims/` (`uncoveredCodeAndTestFiles`).
4. Qué páginas presentan `bodyHash` modificado o no coinciden con su `.claims/*.json` (`changedOrUncoveredPages`).
5. Qué citas `repo://<archivo>#L<inicio>-L<fin>` quedaron desplazadas (`relocatedClaims`) o rotas (`staleOrBrokenClaims`).

### Fase 2: Inspección y edición quirúrgica de páginas y `.claims/`

Para cada página afectada por los cambios detectados en Fase 1:

1. **Lee los archivos fuente reales** con `view_file` para verificar comportamiento exacto, nombres de símbolos, fórmulas, claves de almacenamiento y rangos de líneas reales.
2. **Actualiza solo las páginas `.md` impactadas** (sin reescribir páginas intactas para no invalidar sus marcas `generated.at` innecesariamente):
   - Conserva el tono técnico riguroso basado en hechos verificables del código.
   - Si creas una página nueva, actualiza también `documentation/codewiki/INSTRUCTIONS.md` si afecta el mapa de dominios y añade enlaces bidireccionales `related:` / cuerpo donde corresponda.
3. **Actualiza el sidecar `documentation/codewiki/.claims/<dominio>/<pagina>.json`**:
   - Estructura esperada:
     ```json
     {
       "schemaVersion": 1,
       "pageVersion": "sha256:...",
       "claims": [
         {
           "id": "claim-slug-estable",
           "statement": "Proposición técnica atómica verificable en el código.",
           "evidence": [
             {
               "resource": "repo://src/ruta/archivo.ts#L10-L45",
               "version": "pending"
             }
           ]
         }
       ],
       "verification": {
         "by": "openwiki/ai-studio-sync",
         "at": "2026-12-02T00:00:00.000Z"
       }
     }
     ```
   - Cada afirmación factual clave de la página debe tener al menos una evidencia `repo://...` válida. Usa `#L<inicio>-L<fin>` para bloques concretos o archivo completo (`repo://src/...`) cuando aplique a un JSON/configuración entera.
   - Mantén los `id` de `claim` estables al confirmar o refinar afirmaciones existentes; retira solo los que ya no apliquen al código actual.

### Fase 3: Sincronización determinista y compilación del grafo (`--write`)

Ejecuta la escritura determinista:

```bash
node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --write
```

El script realizará en orden estricto:
1. Validación de diagramas Mermaid y enlaces relativos + anclas Unicode estilo GitHub.
2. Resolución y relocalización criptográfica (`repo-lines-v1:sha256:<digest>:<base64url>` con contexto exterior de 3 líneas, o `repo-file-v1:sha256:<digest>`) para todas las evidencias de `.claims/`.
3. Proyección de `sources:`, `verified:` y `generated:` (preservando `generated.at` en páginas sin cambios de cuerpo) en el frontmatter de cada página `.md`.
4. Cálculo del SHA-256 final (`pageVersion`) de cada archivo `.md` ya proyectado y guardado sincronizado en su sidecar `.claims/*.json`.
5. Regeneración determinista de todos los `index.md` (con encabezados `Archivos` y `Directorios`, y `okf_version: "0.2"` únicamente en `documentation/codewiki/index.md`).
6. Actualización de `documentation/codewiki/.page-manifest.json` (incluyendo `sourceFingerprint` y el mapa por archivo `sourceFiles`) y `documentation/codewiki/.last-update.json` (`status: "complete"`, sin campos de Git).
7. Compilación limpia de `public/assets/data/openwiki-graph.json` para el visualizador integrado en el panel lateral izquierdo (`OpenwikiModal`).

### Fase 4: Compuerta de verificación obligatoria (`--check --strict`)

Antes de dar por cerrada la tarea, verifica integridad total de solo lectura y salud de la app en Google AI Studio Build:

```bash
node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --check --strict
```

El flag `--strict` (ejecutado automáticamente por `npm run lint` y `lint_applet` gracias a `strict-drift.mjs`) bloquea el cierre si existen archivos no vacíos bajo `src/` o `tests/` sin cobertura en `.claims/` o si hay cambios de archivos respecto a `sourceFiles` en `.page-manifest.json` sin sincronizar con `--write`.

Luego valida la aplicación Angular con las herramientas de Google AI Studio Build:
- Ejecuta `npx --yes tsx --test tests/*.test.ts` y `npm test -- --watch=false` mediante `run_command` para confirmar cero regresiones.
- Co-ejecuta `compile_applet` y `lint_applet` (que corre `ng lint` + `--check --strict`).
- Ejecuta `restart_dev_server` si cambió `public/assets/data/openwiki-graph.json` o código en tiempo de ejecución.

## Reglas de Integridad

- **Nunca** inventes hashes `pageVersion`, tokens `repo-lines-v1` ni un `gitHead` falso: deja que `sync-and-verify-openwiki.mjs --write` los calcule siempre sobre los archivos reales en disco.
- **Nunca** elimines un archivo `.md` sin eliminar su `.claims/*.json` huérfano ni corregir todos los enlaces entrantes.
- Si `--write`, `--check` o `--check --strict` falla por un claim roto, enlace inválido, diagrama Mermaid inseguro, archivo nuevo sin cobertura o deriva pendiente, actualiza `documentation/codewiki/`, `.claims/`, `AGENTS.md`/`DESIGN.md` (si aplica según `AGENTS.md` §5) y vuelve a ejecutar `--write` y `lint_applet` hasta obtener código de salida `0`.
