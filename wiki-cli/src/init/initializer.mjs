import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { copyDirMerge, jsonParseSafe, writeTextAtomic } from '../utils/fs-safe.mjs';
import { runSync } from '../sync/engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PACKAGE_ROOT = path.resolve(__dirname, '..', '..');

const WIKI_BLOCK_START = '<!-- WIKI:START -->';
const WIKI_BLOCK_END = '<!-- WIKI:END -->';

export function detectProject(rootDir) {
  const indicators = [];
  const stack = new Set();
  const hasPkg = fs.existsSync(path.join(rootDir, 'package.json'));
  if (hasPkg) {
    indicators.push('package.json');
    try {
      const pkg = jsonParseSafe(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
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
    stack: [...stack],
    hasAgentsMd: fs.existsSync(path.join(rootDir, 'AGENTS.md')),
    hasOpenSpec: fs.existsSync(path.join(rootDir, 'openspec')),
    hasOpenWiki: fs.existsSync(path.join(rootDir, 'openwiki')),
    hasDocs: fs.existsSync(path.join(rootDir, 'docs')),
  };
}

function buildAgentsBlock(lang) {
  const isEs = String(lang).startsWith('es');
  if (isEs) {
    return `${WIKI_BLOCK_START}
## Protocolo Híbrido Workflow (OpenSpec + SDD + OpenWiki)

1. **Memoria verificada (\`openwiki/\`):** Antes de explorar archivos crudos, lee \`openwiki/quickstart.md\` y \`openwiki/index.md\` (\`openwiki-query\`).
2. **Antes y durante (\`openspec/\` + \`docs/\`):** Para nuevas funcionalidades o cambios de comportamiento, usa \`openspec-propose\` / \`workflow change new <slug>\`, aplica TDD (RED -> GREEN), QA/E2E y revisa \`docs/base-standards.md\`.
3. **Después y verificación (\`workflow sync\`):** Al terminar o archivar (\`workflow archive <slug>\`), actualiza \`openwiki/\` y \`.claims/*.json\` y ejecuta \`workflow sync --write\` y \`workflow sync --check --strict\`.
4. **Skills y agentes:** Todas las skills, agentes y scripts viven en \`.agents/\`. Consulta \`setup.md\` si necesitas adaptar estándares del proyecto.
${WIKI_BLOCK_END}`;
  }
  return `${WIKI_BLOCK_START}
## Workflow Hybrid Lifecycle (OpenSpec + SDD + OpenWiki)

1. **Wiki-first memory (\`openwiki/\`):** Read \`openwiki/quickstart.md\` and \`openwiki/index.md\` (\`openwiki-query\`) before scanning raw files.
2. **Before & during (\`openspec/\` + \`docs/\`):** Use \`openspec-propose\` / \`workflow change new <slug>\`, TDD (RED -> GREEN), QA/E2E, and \`docs/base-standards.md\`.
3. **After & verification (\`workflow sync\`):** When archiving (\`workflow archive <slug>\`) or finishing changes, update \`openwiki/\` + \`.claims/*.json\` and run \`workflow sync --write\` and \`workflow sync --check --strict\`.
4. **Skills & agents:** All canonical skills, agents, and scripts live in \`.agents/\`. See \`setup.md\` for target-project adaptation.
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
  { lang = 'es', withDocs = false, symlinks = false } = {},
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

  // 2. Optionally scaffold docs/ + setup.md
  if (withDocs) {
    const srcDocs = path.join(PACKAGE_ROOT, 'templates', 'docs');
    if (fs.existsSync(srcDocs)) {
      copyDirMerge(srcDocs, path.join(resolvedRoot, 'docs'), { overwrite: false });
    }
    const srcSetup = path.join(PACKAGE_ROOT, 'setup.md');
    const destSetup = path.join(resolvedRoot, 'setup.md');
    if (fs.existsSync(srcSetup) && !fs.existsSync(destSetup)) {
      fs.copyFileSync(srcSetup, destSetup);
    }
  }

  // 3. Optional symlinks (.claude / .cursor -> .agents)
  const symlinkStats = { symlinksCreated: 0, symlinksSkipped: 0 };
  if (symlinks) {
    createAgentSymlinkMirrors(resolvedRoot, symlinkStats);
  }

  // 4. AGENTS.md safe injection
  const agentsMdStatus = upsertAgentsMd(resolvedRoot, lang);

  // 5. OpenSpec scaffold
  fs.mkdirSync(path.join(resolvedRoot, 'openspec', 'specs'), { recursive: true });
  fs.mkdirSync(path.join(resolvedRoot, 'openspec', 'changes', 'archive'), { recursive: true });
  const openSpecConfigPath = path.join(resolvedRoot, 'openspec', 'config.yaml');
  if (!fs.existsSync(openSpecConfigPath)) {
    const stackLabel = detection.stack.length > 0 ? detection.stack.join(', ') : 'General';
    const configYaml = [
      'schema: spec-driven',
      `language: "${lang}"`,
      'okf_version: "0.2"',
      'context: |',
      `  Mode: ${detection.mode}`,
      `  Stack: ${stackLabel}`,
      '  Skills: .agents/skills/',
      '  Agents: .agents/agents/',
      '  Standards: docs/base-standards.md',
      '  Memory: openwiki/quickstart.md',
      '',
    ].join('\n');
    writeTextAtomic(openSpecConfigPath, configYaml);
  }

  // 6. OpenWiki scaffold
  fs.mkdirSync(path.join(resolvedRoot, 'openwiki', '.claims'), { recursive: true });
  const quickstartPath = path.join(resolvedRoot, 'openwiki', 'quickstart.md');
  if (!fs.existsSync(quickstartPath)) {
    const stackText = detection.stack.length > 0 ? detection.stack.join(', ') : (isEs ? 'Por detectar' : 'To be detected');
    const quickstart = isEs
      ? `---
type: Guía rápida
title: "Guía rápida del repositorio"
description: "Mapa de navegación inicial hacia especificaciones vivas (openspec/), documentación verificada (openwiki/) y estándares técnicos."
tags: [quickstart, onboarding, architecture]
---

# Guía rápida del repositorio

- **Modo detectado:** \`${detection.mode}\`
- **Stack detectado:** ${stackText}

## Cómo navegar este proyecto
1. Consulta [Índice de OpenWiki](./index.md) para ver los dominios documentados.
2. Usa \`openspec/specs/\` como fuente de verdad de requisitos antes de modificar comportamiento.
3. Usa \`workflow status\` y \`workflow sync --write\` tras cada cambio relevante.
`
      : `---
type: Quickstart
title: "Repository Quickstart"
description: "Initial routing map linking living specifications (openspec/), verified documentation (openwiki/), and engineering standards."
tags: [quickstart, onboarding, architecture]
---

# Repository Quickstart

- **Detected mode:** \`${detection.mode}\`
- **Detected stack:** ${stackText}

## How to Navigate This Project
1. Open the [OpenWiki Index](./index.md) to browse documented domains.
2. Check \`openspec/specs/\` for authoritative behavioral specifications before changing features.
3. Run \`workflow status\` and \`workflow sync --write\` after significant changes.
`;
    writeTextAtomic(quickstartPath, quickstart);
  }

  // 7. .wikiignore
  const wikiIgnorePath = path.join(resolvedRoot, '.wikiignore');
  if (!fs.existsSync(wikiIgnorePath)) {
    writeTextAtomic(
      wikiIgnorePath,
      ['node_modules/', 'dist/', 'build/', '.git/', '.env', '.env.*', '!.env.example', 'coverage/', ''].join('\n'),
    );
  }

  // 8. Initial deterministic sync
  const syncResult = runSync(resolvedRoot, { write: true, lang });

  return {
    root: resolvedRoot,
    detection,
    agentsMdStatus,
    skillsReport,
    symlinkStats,
    syncResult,
  };
}
