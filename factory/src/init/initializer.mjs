import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { copyDirMerge, jsonParseSafe, writeTextAtomic } from '../utils/fs-safe.mjs';
import { generateSkillsIndex } from '../skills/index-generator.mjs';
import { scaffoldDesignMd } from '../design/design-md.mjs';
import { runSync } from '../sync/engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PACKAGE_ROOT = path.resolve(__dirname, '..', '..');

const WIKI_BLOCK_START = '<!-- WIKI:START -->';
const WIKI_BLOCK_END = '<!-- WIKI:END -->';

export function detectProject(rootDir) {
  const indicators = [];
  const stack = new Set();
  let projectName = path.basename(rootDir) || 'My Project';
  const hasPkg = fs.existsSync(path.join(rootDir, 'package.json'));
  if (hasPkg) {
    indicators.push('package.json');
    try {
      const pkg = jsonParseSafe(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
      if (typeof pkg.name === 'string' && pkg.name.trim()) {
        projectName = pkg.name.replace(/^@[^/]+\//u, '').trim();
      }
      const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
      if (deps['@angular/core']) stack.add('Angular');
      if (deps.react) stack.add('React');
      if (deps.next) stack.add('Next.js');
      if (deps.vue) stack.add('Vue');
      if (deps.express) stack.add('Express');
      if (deps.typescript) stack.add('TypeScript');
      if (deps.vitest) stack.add('Vitest');
      if (deps.jest) stack.add('Jest');
      if (deps['@playwright/test'] || deps.playwright) stack.add('Playwright');
    } catch {
      // ignore invalid package.json
    }
  }
  for (const marker of ['pyproject.toml', 'requirements.txt', 'go.mod', 'Cargo.toml', 'Gemfile', 'src']) {
    if (fs.existsSync(path.join(rootDir, marker))) indicators.push(marker);
  }
  const hasExistingCode = indicators.length > 0;
  return {
    mode: hasExistingCode ? 'brownfield' : 'greenfield',
    projectName,
    stack: [...stack],
    hasAgentsMd: fs.existsSync(path.join(rootDir, 'AGENTS.md')),
    hasDesignMd: fs.existsSync(path.join(rootDir, 'DESIGN.md')),
    hasWikiSpec: fs.existsSync(path.join(rootDir, 'docs', 'wiki-spec')),
    hasWikiCode: fs.existsSync(path.join(rootDir, 'docs', 'wiki-code')),
  };
}

function buildAgentsBlock(lang) {
  const isEs = String(lang).startsWith('es');
  if (isEs) {
    return `${WIKI_BLOCK_START}
## Protocolo Híbrido Factory (\`docs/wiki-code/\` + \`docs/wiki-spec/\` + \`DESIGN.md\`)

0. **Alineamiento inicial (\`factory-align\`, minuto cero):** En proyectos nuevos, recién importados o al cambiar de entorno (ej. Google AI Studio Build), carga primero [\`.agents/skills/factory-align/SKILL.md\`](./.agents/skills/factory-align/SKILL.md) para alinear herramientas, skills nativas del entorno, directrices de sandbox y skills locales antes de diseñar o programar.
1. **Índice de Skills (obligatorio):** Todas las skills locales están indexadas en [\`.agents/skills/index.md\`](./.agents/skills/index.md). Léelo antes de tareas no triviales para descubrir qué \`SKILL.md\` cargar según la fase actual.
2. **Memoria del código (\`docs/wiki-code/\`):** Antes de explorar archivos crudos o redactar especificaciones/propuestas/diseños/tareas, lee [\`docs/wiki-code/quickstart.md\`](./docs/wiki-code/quickstart.md) y [\`docs/wiki-code/index.md\`](./docs/wiki-code/index.md).
3. **Sistema de diseño (\`DESIGN.md\`):** Antes de diseñar o implementar vistas/componentes UI, consulta y mantén actualizado [\`DESIGN.md\`](./DESIGN.md) (tokens YAML + reglas visuales; valida con \`factory design check\` y exporta con \`factory design export\`).
4. **Especificaciones y cambios (\`docs/wiki-spec/\`):** Para nuevas funcionalidades o deltas, trabaja sobre \`docs/wiki-spec/\` (\`factory change new <slug>\`) consumiendo directamente el contexto verificado de \`docs/wiki-code/\` y \`DESIGN.md\`, con TDD (RED -> GREEN) y QA/E2E cuando aplique.
5. **Sincronización y verificación:** Al terminar o archivar (\`factory archive <slug>\`), actualiza \`docs/wiki-code/\` + \`.claims/*.json\` y ejecuta \`factory sync --write\` y \`factory sync --check --strict\`. Consulta [\`SETUP.md\`](./SETUP.md) para adaptar la guía de arranque.
${WIKI_BLOCK_END}`;
  }
  return `${WIKI_BLOCK_START}
## Factory Hybrid Protocol (\`docs/wiki-code/\` + \`docs/wiki-spec/\` + \`DESIGN.md\`)

0. **Initial alignment (\`factory-align\`, minute zero):** On new/greenfield projects, freshly imported repos, or host environment changes (e.g. Google AI Studio Build), load [\`.agents/skills/factory-align/SKILL.md\`](./.agents/skills/factory-align/SKILL.md) first to align host tools, built-in system skills, sandbox rules, and local Factory skills before designing or coding.
1. **Skills Index (required):** All local skills are indexed in [\`.agents/skills/index.md\`](./.agents/skills/index.md). Read it before non-trivial tasks to pick and load only the matching \`SKILL.md\`.
2. **Code Memory (\`docs/wiki-code/\`):** Read [\`docs/wiki-code/quickstart.md\`](./docs/wiki-code/quickstart.md) and [\`docs/wiki-code/index.md\`](./docs/wiki-code/index.md) before scanning raw files or drafting specs, proposals, designs, or tasks.
3. **Design System (\`DESIGN.md\`):** Before designing or implementing UI screens/components, read and keep [\`DESIGN.md\`](./DESIGN.md) updated (YAML tokens + visual rules; validate with \`factory design check\` and export via \`factory design export\`).
4. **Specs & Changes (\`docs/wiki-spec/\`):** Plan new features or deltas under \`docs/wiki-spec/\` (\`factory change new <slug>\`) grounded directly in \`docs/wiki-code/\` and \`DESIGN.md\`, using TDD (RED -> GREEN) and QA/E2E when applicable.
5. **Sync & Verification:** After finishing or archiving (\`factory archive <slug>\`), update \`docs/wiki-code/\` + \`.claims/*.json\` and run \`factory sync --write\` and \`factory sync --check --strict\`. See [\`SETUP.md\`](./SETUP.md) for setup adaptation.
${WIKI_BLOCK_END}`;
}

function upsertAgentsMd(rootDir, lang) {
  const agentsPath = path.join(rootDir, 'AGENTS.md');
  const block = buildAgentsBlock(lang);
  if (!fs.existsSync(agentsPath)) {
    writeTextAtomic(agentsPath, `# AGENTS.md\n\n${block}\n`);
    return 'created';
  }
  const existing = fs.readFileSync(agentsPath, 'utf8');
  const startIdx = existing.indexOf(WIKI_BLOCK_START);
  const endIdx = existing.indexOf(WIKI_BLOCK_END);
  if (startIdx !== -1 && endIdx > startIdx) {
    const updated =
      existing.slice(0, startIdx) +
      block +
      existing.slice(endIdx + WIKI_BLOCK_END.length);
    if (updated !== existing) {
      writeTextAtomic(agentsPath, updated);
      return 'updated';
    }
    return 'unchanged';
  }
  writeTextAtomic(agentsPath, `${existing.trimEnd()}\n\n${block}\n`);
  return 'appended';
}

export function initProject(
  rootDir,
  { lang = 'es' } = {},
) {
  const resolvedRoot = path.resolve(rootDir);
  fs.mkdirSync(resolvedRoot, { recursive: true });
  const detection = detectProject(resolvedRoot);
  const isEs = String(lang).startsWith('es');

  // 1. Copy .agents/skills non-destructively (preserving custom entries)
  const bundleAgents = path.join(PACKAGE_ROOT, '.agents');
  const destAgents = path.join(resolvedRoot, '.agents');
  const skillsReport = { installed: 0, preserved: 0 };

  const srcSkillsDir = path.join(bundleAgents, 'skills');
  const destSkillsDir = path.join(destAgents, 'skills');
  fs.mkdirSync(destSkillsDir, { recursive: true });
  const existingCustomSkills = new Set(
    fs.readdirSync(destSkillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name),
  );
  for (const entry of fs.readdirSync(srcSkillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    copyDirMerge(path.join(srcSkillsDir, entry.name), path.join(destSkillsDir, entry.name), { overwrite: true });
    skillsReport.installed++;
    existingCustomSkills.delete(entry.name);
  }
  skillsReport.preserved = existingCustomSkills.size;

  // 2. Generate .agents/skills/index.md covering bundled + custom skills
  const skillsIndex = generateSkillsIndex(resolvedRoot, { lang, write: true });

  // 3. Copy SETUP.md to project root if missing and scaffold DESIGN.md from minute zero
  const srcSetup = path.join(PACKAGE_ROOT, 'SETUP.md');
  const destSetup = path.join(resolvedRoot, 'SETUP.md');
  if (fs.existsSync(srcSetup) && !fs.existsSync(destSetup)) {
    fs.copyFileSync(srcSetup, destSetup);
  }
  const designMd = scaffoldDesignMd(resolvedRoot, {
    lang,
    projectName: detection.projectName,
    stack: detection.stack,
  });

  // 4. Delegated AGENTS.md injection
  const agentsMdStatus = upsertAgentsMd(resolvedRoot, lang);

  // 6. docs/wiki-spec scaffold
  fs.mkdirSync(path.join(resolvedRoot, 'docs', 'wiki-spec', 'specs'), { recursive: true });
  fs.mkdirSync(path.join(resolvedRoot, 'docs', 'wiki-spec', 'changes', 'archive'), { recursive: true });
  const wikiSpecConfigPath = path.join(resolvedRoot, 'docs', 'wiki-spec', 'config.yaml');
  if (!fs.existsSync(wikiSpecConfigPath)) {
    const stackLabel = detection.stack.length > 0 ? detection.stack.join(', ') : 'General';
    const configYaml = [
      'schema: spec-driven',
      `language: "${lang}"`,
      'okf_version: "0.2"',
      'context: |',
      `  Mode: ${detection.mode}`,
      `  Stack: ${stackLabel}`,
      '  DesignSystem: DESIGN.md',
      '  SkillsIndex: .agents/skills/index.md',
      '  Skills: .agents/skills/',
      '  Memory: docs/wiki-code/quickstart.md',
      '  Specs: docs/wiki-spec/specs/',
      '',
    ].join('\n');
    writeTextAtomic(wikiSpecConfigPath, configYaml);
  }

  // 7. docs/wiki-code scaffold
  fs.mkdirSync(path.join(resolvedRoot, 'docs', 'wiki-code', '.claims'), { recursive: true });
  const quickstartPath = path.join(resolvedRoot, 'docs', 'wiki-code', 'quickstart.md');
  if (!fs.existsSync(quickstartPath)) {
    const stackText = detection.stack.length > 0 ? detection.stack.join(', ') : (isEs ? 'Por detectar' : 'To be detected');
    const quickstart = isEs
      ? `---
type: Guía rápida
title: "Guía rápida del repositorio"
description: "Mapa de navegación inicial hacia especificaciones vivas (docs/wiki-spec/), diseño (DESIGN.md) y memoria verificada del código (docs/wiki-code/)."
tags: [quickstart, onboarding, architecture]
---

# Guía rápida del repositorio

- **Modo detectado:** \`${detection.mode}\`
- **Stack detectado:** ${stackText}

## Cómo navegar este proyecto
1. Consulta [Índice de Wiki Code](./index.md) para ver los dominios técnicos documentados y estándares del stack.
2. Lee [\`DESIGN.md\`](../../DESIGN.md) antes de crear o cambiar tokens visuales, tipografía o componentes UI.
3. Usa \`docs/wiki-spec/specs/\` como contrato vivo de requisitos antes de modificar comportamiento.
4. Consulta [\`.agents/skills/index.md\`](../../.agents/skills/index.md) para descubrir skills y ejecuta \`factory sync --write\` tras cada cambio relevante.
`
      : `---
type: Quickstart
title: "Repository Quickstart"
description: "Initial routing map linking living specifications (docs/wiki-spec/), design tokens (DESIGN.md), and verified code memory (docs/wiki-code/)."
tags: [quickstart, onboarding, architecture]
---

# Repository Quickstart

- **Detected mode:** \`${detection.mode}\`
- **Detected stack:** ${stackText}

## How to Navigate This Project
1. Open the [Wiki Code Index](./index.md) to browse documented domains and stack conventions.
2. Read [\`DESIGN.md\`](../../DESIGN.md) before creating or modifying visual tokens, typography, or UI components.
3. Check \`docs/wiki-spec/specs/\` for authoritative behavioral specifications before changing features.
4. Read [\`.agents/skills/index.md\`](../../.agents/skills/index.md) to discover skills and run \`factory sync --write\` after significant changes.
`;
    writeTextAtomic(quickstartPath, quickstart);
  }

  // 8. .wikiignore
  const wikiIgnorePath = path.join(resolvedRoot, '.wikiignore');
  if (!fs.existsSync(wikiIgnorePath)) {
    writeTextAtomic(
      wikiIgnorePath,
      ['node_modules/', 'dist/', 'build/', '.git/', 'docs/wiki-code/', '.wiki/', '.env', '.env.*', '!.env.example', 'coverage/', ''].join('\n'),
    );
  }

  // 9. Initial deterministic sync
  const syncResult = runSync(resolvedRoot, { write: true, lang });

  return {
    root: resolvedRoot,
    detection,
    designMd,
    agentsMdStatus,
    skillsReport,
    skillsIndex,
    syncResult,
  };
}
