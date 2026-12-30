import fs from 'node:fs';
import path from 'node:path';
import {
  assertWithinRoot,
  localDateIso,
  sanitizeSlug,
  writeTextAtomic,
} from '../utils/fs-safe.mjs';
import { validateOkfFrontmatter } from '../okf/frontmatter.mjs';
import { applyDeltaToMainSpec, validateDeltaSpec } from './spec-delta.mjs';
import { runSync } from '../sync/engine.mjs';

export function createChange(rootDir, rawSlug, { lang = 'es', skipSpecs = false } = {}) {
  const slug = sanitizeSlug(rawSlug);
  if (!slug || slug.includes('/')) {
    throw new Error(`Invalid change slug: "${rawSlug}". Use kebab-case (e.g. add-auth-flow).`);
  }
  const changeDir = assertWithinRoot(rootDir, path.join(rootDir, 'docs', 'wiki-spec', 'changes', slug));
  if (fs.existsSync(changeDir)) {
    throw new Error(`Change "${slug}" already exists.`);
  }
  fs.mkdirSync(changeDir, { recursive: true });

  const isEs = String(lang).startsWith('es');
  const specYaml = [
    'schema: spec-driven',
    `created: "${localDateIso()}"`,
    `skip_specs: ${skipSpecs ? 'true' : 'false'}`,
    '',
  ].join('\n');
  writeTextAtomic(path.join(changeDir, '.wiki-spec.yaml'), specYaml);

  const proposal = isEs
    ? `---
type: Propuesta
title: "${slug}"
description: "Propuesta de cambio para ${slug}."
status: draft
tags: [wiki-spec, proposal]
---

# Propuesta: ${slug}

## Por qué
<!-- Motivación y problema que resuelve este cambio (fundamentado en docs/wiki-code/) -->

## Qué cambia
<!-- Resumen concreto de capacidades nuevas, modificadas o removidas -->

## Capacidades
### Nuevas capacidades
${skipSpecs ? '- (ninguna — skip_specs: true)' : `- \`${slug}\`: Descripción de la nueva capacidad`}

### Capacidades modificadas
- (ninguna)

## Impacto
<!-- Archivos, módulos, APIs, tests, DESIGN.md (si toca UI) y páginas de docs/wiki-code/ afectadas -->
`
    : `---
type: Proposal
title: "${slug}"
description: "Change proposal for ${slug}."
status: draft
tags: [wiki-spec, proposal]
---

# Proposal: ${slug}

## Why
<!-- Motivation and problem this change solves (grounded in docs/wiki-code/) -->

## What Changes
<!-- Concrete summary of added, modified, or removed capabilities -->

## Capabilities
### New Capabilities
${skipSpecs ? '- (none — skip_specs: true)' : `- \`${slug}\`: Description of new capability`}

### Modified Capabilities
- (none)

## Impact
<!-- Affected code, APIs, tests, DESIGN.md (if UI changes), and docs/wiki-code/ pages -->
`;
  writeTextAtomic(path.join(changeDir, 'proposal.md'), proposal);

  const design = isEs
    ? `---
type: Diseño
title: "Diseño técnico: ${slug}"
description: "Decisiones técnicas, arquitectura y riesgos para ${slug}."
status: draft
tags: [wiki-spec, design]
---

# Diseño: ${slug}

## Contexto
<!-- Estado actual en docs/wiki-code/, tokens/reglas en DESIGN.md (si aplica UI) y restricciones relevantes -->

## Objetivos / No-Objetivos
**Objetivos:**
-

**No-Objetivos:**
-

## Decisiones
<!-- Decisiones clave, alternativas evaluadas y por qué -->

## Riesgos y mitigaciones
- [Riesgo] -> Mitigación
`
    : `---
type: Design
title: "Technical Design: ${slug}"
description: "Technical decisions, architecture, and risks for ${slug}."
status: draft
tags: [wiki-spec, design]
---

# Design: ${slug}

## Context
<!-- Current state from docs/wiki-code/, visual tokens/rules in DESIGN.md (if UI), and constraints -->

## Goals / Non-Goals
**Goals:**
-

**Non-Goals:**
-

## Decisions
<!-- Key technical decisions, rationale, and alternatives considered -->

## Risks / Trade-offs
- [Risk] -> Mitigation
`;
  writeTextAtomic(path.join(changeDir, 'design.md'), design);

  const tasks = isEs
    ? `---
type: Tareas
title: "Lista de tareas: ${slug}"
description: "Plan de implementación verificable, TDD, QA y sincronización para ${slug}."
status: draft
tags: [wiki-spec, tasks]
---

# Tareas: ${slug}

## 1. Preparación y pruebas iniciales (TDD)
- [ ] 1.1 Revisar specs en \`docs/wiki-spec/\`, memoria técnica en \`docs/wiki-code/\`, tokens en \`DESIGN.md\` (si aplica UI) y tests existentes antes de editar
- [ ] 1.2 Escribir prueba(s) que fallen reproduciendo los escenarios clave (RED)

## 2. Implementación
- [ ] 2.1 Implementar la lógica y componentes cumpliendo criterios de aceptación (GREEN)
- [ ] 2.2 Verificar pruebas unitarias, casos límite y ausencia de regresiones

## 3. Verificación, QA y Memoria
- [ ] 3.1 Ejecutar build/lint, \`factory design check\` (si cambió UI), E2E/QA y revisión adversarial
- [ ] 3.2 Actualizar \`DESIGN.md\` (si aplica), \`docs/wiki-code/\` + \`.claims/\` y ejecutar \`factory sync --write\`
`
    : `---
type: Tasks
title: "Implementation Tasks: ${slug}"
description: "Verifiable implementation, TDD, QA, and memory sync tasks for ${slug}."
status: draft
tags: [wiki-spec, tasks]
---

# Tasks: ${slug}

## 1. Preparation & Test-First (TDD)
- [ ] 1.1 Review \`docs/wiki-spec/\` contracts, \`docs/wiki-code/\` architecture, \`DESIGN.md\` tokens (if UI), and existing tests before editing
- [ ] 1.2 Write failing unit tests covering core scenarios (RED)

## 2. Implementation
- [ ] 2.1 Implement core logic and components satisfying acceptance criteria (GREEN)
- [ ] 2.2 Run full unit tests, edge cases, and regression checks

## 3. Verification, QA & Memory
- [ ] 3.1 Run build/lint, \`factory design check\` (if UI changed), E2E/QA, and adversarial review
- [ ] 3.2 Update \`DESIGN.md\` (if applicable), \`docs/wiki-code/\` + \`.claims/\` and run \`factory sync --write\`
`;
  writeTextAtomic(path.join(changeDir, 'tasks.md'), tasks);

  if (!skipSpecs) {
    const specDir = path.join(changeDir, 'specs', slug);
    fs.mkdirSync(specDir, { recursive: true });
    const specDelta = `---
type: Spec Delta
title: "${slug} Delta"
description: "Delta specification for ${slug}."
status: draft
tags: [wiki-spec, delta-spec]
---

# Spec Delta: ${slug}

## Purpose
Define observable requirements and testable scenarios for ${slug}.

## ADDED Requirements

### Requirement: ${slug} core behavior
The system SHALL satisfy the defined requirements for ${slug}.

#### Scenario: Primary flow succeeds
- **WHEN** valid input is provided
- **THEN** the expected outcome occurs cleanly
`;
    writeTextAtomic(path.join(specDir, 'spec.md'), specDelta);
  }

  return { slug, path: path.relative(rootDir, changeDir) };
}

export function listChanges(rootDir) {
  const changesDir = path.join(rootDir, 'docs', 'wiki-spec', 'changes');
  if (!fs.existsSync(changesDir)) return [];
  const items = [];
  for (const entry of fs.readdirSync(changesDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || entry.name === 'archive') continue;
    const changePath = path.join(changesDir, entry.name);
    const tasksPath = path.join(changePath, 'tasks.md');
    let done = 0;
    let total = 0;
    if (fs.existsSync(tasksPath)) {
      for (const line of fs.readFileSync(tasksPath, 'utf8').split(/\r?\n/u)) {
        if (/^\s*-\s*\[[xX\s]\]/u.test(line)) {
          total++;
          if (/^\s*-\s*\[[xX]\]/u.test(line)) done++;
        }
      }
    }
    const specsDir = path.join(changePath, 'specs');
    const hasSpecs = fs.existsSync(specsDir) && fs.readdirSync(specsDir).length > 0;
    items.push({ slug: entry.name, tasksDone: done, tasksTotal: total, hasSpecs });
  }
  return items;
}

function collectDeltaSpecs(changeDir) {
  const specsDir = path.join(changeDir, 'specs');
  if (!fs.existsSync(specsDir)) return [];
  const found = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'spec.md') {
        const cap = path.relative(specsDir, path.dirname(full)).replace(/\\/gu, '/');
        found.push({ capability: cap, filePath: full });
      }
    }
  }
  walk(specsDir);
  return found;
}

export function validateChange(rootDir, rawSlug, { strict = false } = {}) {
  const slug = sanitizeSlug(rawSlug);
  if (!slug) throw new Error(`Invalid change slug: "${rawSlug}"`);
  const changeDir = assertWithinRoot(rootDir, path.join(rootDir, 'docs', 'wiki-spec', 'changes', slug));
  if (!fs.existsSync(changeDir)) {
    throw new Error(`Change "${slug}" does not exist.`);
  }

  const issues = [];
  const warnings = [];
  const yamlPath = fs.existsSync(path.join(changeDir, '.wiki-spec.yaml'))
    ? path.join(changeDir, '.wiki-spec.yaml')
    : path.join(changeDir, '.openspec.yaml');
  let skipSpecs = false;
  if (fs.existsSync(yamlPath)) {
    const yamlText = fs.readFileSync(yamlPath, 'utf8');
    skipSpecs = /^\s*skip_specs:\s*true\b/mu.test(yamlText);
  } else {
    warnings.push('Missing .wiki-spec.yaml metadata file.');
  }

  for (const artifact of ['proposal.md', 'tasks.md']) {
    const p = path.join(changeDir, artifact);
    if (!fs.existsSync(p)) {
      issues.push(`Missing required artifact: ${artifact}`);
    } else {
      const okf = validateOkfFrontmatter(fs.readFileSync(p, 'utf8'));
      if (!okf.valid) {
        issues.push(...okf.issues.map((i) => `${artifact}: ${i.message}`));
      }
    }
  }

  const designPath = path.join(changeDir, 'design.md');
  if (fs.existsSync(designPath)) {
    const okf = validateOkfFrontmatter(fs.readFileSync(designPath, 'utf8'));
    if (!okf.valid) issues.push(...okf.issues.map((i) => `design.md: ${i.message}`));
  }

  const deltas = collectDeltaSpecs(changeDir);
  if (deltas.length === 0 && !skipSpecs) {
    issues.push('No delta specs found under specs/ and skip_specs is not true in .wiki-spec.yaml.');
  }
  for (const delta of deltas) {
    const md = fs.readFileSync(delta.filePath, 'utf8');
    const okf = validateOkfFrontmatter(md);
    if (!okf.valid) issues.push(...okf.issues.map((i) => `specs/${delta.capability}/spec.md: ${i.message}`));
    const deltaRes = validateDeltaSpec(md);
    if (!deltaRes.valid) {
      issues.push(...deltaRes.issues.map((msg) => `specs/${delta.capability}/spec.md: ${msg}`));
    }
  }

  if (strict && warnings.length > 0) issues.push(...warnings);
  return { valid: issues.length === 0, slug, issues, warnings, deltaCount: deltas.length, skipSpecs };
}

export function validateMainSpecs(rootDir) {
  const specsRoot = path.join(rootDir, 'docs', 'wiki-spec', 'specs');
  const issues = [];
  let count = 0;
  if (!fs.existsSync(specsRoot)) return { valid: true, count: 0, issues };

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.md')) {
        count++;
        const rel = path.relative(rootDir, full);
        const content = fs.readFileSync(full, 'utf8');
        const okf = validateOkfFrontmatter(content);
        if (!okf.valid) issues.push(...okf.issues.map((i) => `${rel}: ${i.message}`));
        if (/^##\s+(ADDED|MODIFIED|REMOVED|RENAMED)\s+Requirements\b/mu.test(content)) {
          issues.push(`${rel}: Main spec must not contain delta operation headers.`);
        }
      }
    }
  }
  walk(specsRoot);
  return { valid: issues.length === 0, count, issues };
}

export function syncChangeSpecs(rootDir, rawSlug, { lang = 'es' } = {}) {
  const slug = sanitizeSlug(rawSlug);
  if (!slug) throw new Error(`Invalid change slug: "${rawSlug}"`);
  const changeDir = assertWithinRoot(rootDir, path.join(rootDir, 'docs', 'wiki-spec', 'changes', slug));
  if (!fs.existsSync(changeDir)) throw new Error(`Change "${slug}" does not exist.`);

  const deltas = collectDeltaSpecs(changeDir);
  const synced = [];
  for (const delta of deltas) {
    const mainPath = assertWithinRoot(
      rootDir,
      path.join(rootDir, 'docs', 'wiki-spec', 'specs', delta.capability, 'spec.md'),
    );
    const prevMain = fs.existsSync(mainPath) ? fs.readFileSync(mainPath, 'utf8') : '';
    const deltaMd = fs.readFileSync(delta.filePath, 'utf8');
    const merged = applyDeltaToMainSpec(prevMain, deltaMd, delta.capability, lang);
    writeTextAtomic(mainPath, merged.content);
    synced.push({ capability: delta.capability, summary: merged.summary });
  }
  return synced;
}

export function archiveChange(rootDir, rawSlug, { skipSpecs = false, lang = 'es' } = {}) {
  const validation = validateChange(rootDir, rawSlug);
  if (!validation.valid) {
    throw new Error(`Validation failed for "${validation.slug}":\n- ${validation.issues.join('\n- ')}`);
  }

  let syncedSpecs = [];
  if (!skipSpecs && !validation.skipSpecs && validation.deltaCount > 0) {
    syncedSpecs = syncChangeSpecs(rootDir, validation.slug, { lang });
  }

  const changeDir = path.join(rootDir, 'docs', 'wiki-spec', 'changes', validation.slug);
  const archiveDir = path.join(rootDir, 'docs', 'wiki-spec', 'changes', 'archive');
  fs.mkdirSync(archiveDir, { recursive: true });

  const datePrefix = localDateIso();
  let targetArchive = path.join(archiveDir, `${datePrefix}-${validation.slug}`);
  let suffix = 2;
  while (fs.existsSync(targetArchive)) {
    targetArchive = path.join(archiveDir, `${datePrefix}-${validation.slug}-${suffix++}`);
  }
  fs.renameSync(changeDir, targetArchive);

  const syncReport = runSync(rootDir, { write: true, lang });
  return {
    slug: validation.slug,
    archivedTo: path.relative(rootDir, targetArchive),
    syncedSpecs,
    syncReport,
  };
}
