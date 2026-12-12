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
    hasWikiSpec: fs.existsSync(path.join(rootDir, 'wiki-spec')),
    hasWikiCode: fs.existsSync(path.join(rootDir, 'wiki-code')),
  };
}

function buildAgentsBlock(lang) {
  const isEs = String(lang).startsWith('es');
  if (isEs) {
    return `${WIKI_BLOCK_START}
## Protocolo Híbrido Factory (\`wiki-code/\` + \`wiki-spec/\` + \`DESIGN.md\`)

1. **Índice de Skills (obligatorio):** Todas las skills locales están indexadas en [\`.agents/skills/index.md\`](./.agents/skills/index.md). Léelo antes de tareas no triviales para descubrir qué \`SKILL.md\` cargar según la fase actual.
2. **Memoria del código (\`wiki-code/\`):** Antes de explorar archivos crudos o redactar especificaciones/propuestas/diseños/tareas, lee [\`wiki-code/quickstart.md\`](./wiki-code/quickstart.md) y [\`wiki-code/index.md\`](./wiki-code/index.md).
3. **Sistema de diseño (\`DESIGN.md\`):** Antes de diseñar o implementar vistas/componentes UI, consulta y mantén actualizado [\`DESIGN.md\`](./DESIGN.md) (tokens YAML + reglas visuales; valida con \`workflow design check\` y exporta con \`workflow design export\`).
4. **Especificaciones y cambios (\`wiki-spec/\`):** Para nuevas funcionalidades o deltas, trabaja sobre \`wiki-spec/\` (\`workflow change new <slug>\`) consumiendo directamente el contexto verificado de \`wiki-code/\` y \`DESIGN.md\`, con TDD (RED -> GREEN) y QA/E2E cuando aplique.
5. **Sincronización y verificación:** Al terminar o archivar (\`workflow archive <slug>\`), actualiza \`wiki-code/\` + \`.claims/*.json\` y ejecuta \`workflow sync --write\` y \`workflow sync --check --strict\`. Consulta [\`setup.md\`](./setup.md) para adaptar la guía de arranque.
${WIKI_BLOCK_END}`;
  }
  return `${WIKI_BLOCK_START}
## Factory Hybrid Protocol (\`wiki-code/\` + \`wiki-spec/\` + \`DESIGN.md\`)

1. **Skills Index (required):** All local skills are indexed in [\`.agents/skills/index.md\`](./.agents/skills/index.md). Read it before non-trivial tasks to pick and load only the matching \`SKILL.md\`.
2. **Code Memory (\`wiki-code/\`):** Read [\`wiki-code/quickstart.md\`](./wiki-code/quickstart.md) and [\`wiki-code/index.md\`](./wiki-code/index.md) before scanning raw files or drafting specs, proposals, designs, or tasks.
3. **Design System (\`DESIGN.md\`):** Before designing or implementing UI screens/components, read and keep [\`DESIGN.md\`](./DESIGN.md) updated (YAML tokens + visual rules; validate with \`workflow design check\` and export via \`workflow design export\`).
4. **Specs & Changes (\`wiki-spec/\`):** Plan new features or deltas under \`wiki-spec/\` (\`workflow change new <slug>\`) grounded directly in \`wiki-code/\` and \`DESIGN.md\`, using TDD (RED -> GREEN) and QA/E2E when applicable.
5. **Sync & Verification:** After finishing or archiving (\`workflow archive <slug>\`), update \`wiki-code/\` + \`.claims/*.json\` and run \`workflow sync --write\` and \`workflow sync --check --strict\`. See [\`setup.md\`](./setup.md) for setup adaptation.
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

function createAgentSymlinkMirrors(rootDir, stats) {
  const agentsDir = path.join(rootDir, '.agents');
  const skillsDir = path.join(agentsDir, 'skills');
  const subAgentsDir = path.join(agentsDir, 'agents');
  const skillNames = fs.existsSync(skillsDir)
    ? fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
    : [];
  const agentFiles = fs.existsSync(subAgentsDir)
    ? fs.readdirSync(subAgentsDir, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name)
    : [];

  for (const tool of ['.claude', '.cursor']) {
    for (const s of skillNames) {
      const linkPath = path.join(rootDir, tool, 'skills', s);
      fs.mkdirSync(path.dirname(linkPath), { recursive: true });
      try {
        fs.lstatSync(linkPath);
        stats.symlinksSkipped++;
      } catch {
        fs.symlinkSync(`../../.agents/skills/${s}`, linkPath);
        stats.symlinksCreated++;
      }
    }
    for (const a of agentFiles) {
      const linkPath = path.join(rootDir, tool, 'agents', a);
      fs.mkdirSync(path.dirname(linkPath), { recursive: true });
      try {
        fs.lstatSync(linkPath);
        stats.symlinksSkipped++;
      } catch {
        fs.symlinkSync(`../../.agents/agents/${a}`, linkPath);
        stats.symlinksCreated++;
      }
    }
  }
}

export function initProject(
  rootDir,
  { lang = 'es', symlinks = false } = {},
) {
  const resolvedRoot = path.resolve(rootDir);
  fs.mkdirSync(resolvedRoot, { recursive: true });
  const detection = detectProject(resolvedRoot);
  const isEs = String(lang).startsWith('es');

  // 1. Copy .agents/{skills, agents, scripts} non-destructively (preserving custom entries)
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

  copyDirMerge(path.join(bundleAgents, 'agents'), path.join(destAgents, 'agents'), { overwrite: false });
  copyDirMerge(path.join(bundleAgents, 'scripts'), path.join(destAgents, 'scripts'), { overwrite: false });

  // 2. Generate .agents/skills/index.md covering bundled + custom skills
  const skillsIndex = generateSkillsIndex(resolvedRoot, { lang, write: true });

  // 3. Copy setup.md to project root if missing and scaffold DESIGN.md from minute zero
  const srcSetup = path.join(PACKAGE_ROOT, 'setup.md');
  const destSetup = path.join(resolvedRoot, 'setup.md');
  if (fs.existsSync(srcSetup) && !fs.existsSync(destSetup)) {
    fs.copyFileSync(srcSetup, destSetup);
  }
  const designMd = scaffoldDesignMd(resolvedRoot, {
    lang,
    projectName: detection.projectName,
    stack: detection.stack,
  });

  // 4. Optional symlinks (.claude / .cursor -> .agents)
  const symlinkStats = { symlinksCreated: 0, symlinksSkipped: 0 };
  if (symlinks) {
    createAgentSymlinkMirrors(resolvedRoot, symlinkStats);
  }

  // 5. Delegated AGENTS.md injection
  const agentsMdStatus = upsertAgentsMd(resolvedRoot, lang);

  // 6. wiki-spec scaffold
  fs.mkdirSync(path.join(resolvedRoot, 'wiki-spec', 'specs'), { recursive: true });
  fs.mkdirSync(path.join(resolvedRoot, 'wiki-spec', 'changes', 'archive'), { recursive: true });
  const wikiSpecConfigPath = path.join(resolvedRoot, 'wiki-spec', 'config.yaml');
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
      '  Agents: .agents/agents/',
      '  Memory: wiki-code/quickstart.md',
      '  Specs: wiki-spec/specs/',
      '',
    ].join('\n');
    writeTextAtomic(wikiSpecConfigPath, configYaml);
  }

  // 7. wiki-code scaffold
  fs.mkdirSync(path.join(resolvedRoot, 'wiki-code', '.claims'), { recursive: true });
  const quickstartPath = path.join(resolvedRoot, 'wiki-code', 'quickstart.md');
  if (!fs.existsSync(quickstartPath)) {
    const stackText = detection.stack.length > 0 ? detection.stack.join(', ') : (isEs ? 'Por detectar' : 'To be detected');
    const quickstart = isEs
      ? `---
type: Guía rápida
title: "Guía rápida del repositorio"
description: "Mapa de navegación inicial hacia especificaciones vivas (wiki-spec/), diseño (DESIGN.md) y memoria verificada del código (wiki-code/)."
tags: [quickstart, onboarding, architecture]
---

# Guía rápida del repositorio

- **Modo detectado:** \`${detection.mode}\`
- **Stack detectado:** ${stackText}

## Cómo navegar este proyecto
1. Consulta [Índice de Wiki Code](./index.md) para ver los dominios técnicos documentados y estándares del stack.
2. Lee [\`DESIGN.md\`](../DESIGN.md) antes de crear o cambiar tokens visuales, tipografía o componentes UI.
3. Usa \`wiki-spec/specs/\` como contrato vivo de requisitos antes de modificar comportamiento.
4. Consulta [\`.agents/skills/index.md\`](../.agents/skills/index.md) para descubrir skills y ejecuta \`workflow sync --write\` tras cada cambio relevante.
`
      : `---
type: Quickstart
title: "Repository Quickstart"
description: "Initial routing map linking living specifications (wiki-spec/), design tokens (DESIGN.md), and verified code memory (wiki-code/)."
tags: [quickstart, onboarding, architecture]
---

# Repository Quickstart

- **Detected mode:** \`${detection.mode}\`
- **Detected stack:** ${stackText}

## How to Navigate This Project
1. Open the [Wiki Code Index](./index.md) to browse documented domains and stack conventions.
2. Read [\`DESIGN.md\`](../DESIGN.md) before creating or modifying visual tokens, typography, or UI components.
3. Check \`wiki-spec/specs/\` for authoritative behavioral specifications before changing features.
4. Read [\`.agents/skills/index.md\`](../.agents/skills/index.md) to discover skills and run \`workflow sync --write\` after significant changes.
`;
    writeTextAtomic(quickstartPath, quickstart);
  }

  // 8. .wikiignore
  const wikiIgnorePath = path.join(resolvedRoot, '.wikiignore');
  if (!fs.existsSync(wikiIgnorePath)) {
    writeTextAtomic(
      wikiIgnorePath,
      ['node_modules/', 'dist/', 'build/', '.git/', 'wiki-code/', '.wiki/', '.env', '.env.*', '!.env.example', 'coverage/', ''].join('\n'),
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
    symlinkStats,
    syncResult,
  };
}
