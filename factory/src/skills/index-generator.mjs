import fs from 'node:fs';
import path from 'node:path';
import { parseOkfFrontmatter } from '../okf/frontmatter.mjs';
import { writeTextAtomic } from '../utils/fs-safe.mjs';

const SKILL_PHASE_GROUPS = [
  {
    id: 'discovery-memory',
    titleEs: '1. Memoria del código (`wiki-code/`) y Exploración',
    titleEn: '1. Code Memory (`wiki-code/`) & Exploration',
    skills: new Set([
      'openwiki-query',
      'openspec-explore',
      'openwiki-plan',
      'openwiki-write',
      'openwiki-claims',
      'openwiki-okf',
      'wiki-sync',
      'mermaid-diagrams',
      'write-connector',
      'explain',
    ]),
  },
  {
    id: 'spec-planning',
    titleEs: '2. Especificación y Planificación (`wiki-spec/`)',
    titleEn: '2. Specification & Planning (`wiki-spec/`)',
    skills: new Set([
      'openspec',
      'enrich-us',
      'openspec-propose',
      'openspec-new-change',
      'openspec-continue-change',
      'openspec-ff-change',
      'openspec-update-change',
      'openspec-sync-specs',
      'openspec-archive-change',
      'openspec-bulk-archive-change',
      'openspec-onboard',
      'quick-change',
      'show-spec-working',
    ]),
  },
  {
    id: 'build-quality',
    titleEs: '3. Implementación, TDD, Seguridad, Performance y QA',
    titleEn: '3. Implementation, TDD, Security, Performance & QA',
    skills: new Set([
      'openspec-apply-change',
      'openspec-verify-change',
      'factory',
      'security-sentinel',
      'performance-bolt',
      'modern-web-guidance',
      'playwright-qa-scenarios',
      'playwright-skill',
      'mutation-testing',
      'adversarial-review',
      'code-auditing',
    ]),
  },
  {
    id: 'git-tooling',
    titleEs: '4. Git, Documentación y Meta-Skills',
    titleEn: '4. Git, Documentation & Meta-Skills',
    skills: new Set([
      'commit',
      'update-docs',
      'using-git-worktrees',
      'sync-agent-symlinks',
      'writing-skills',
      'meta-prompt',
    ]),
  },
];

function cleanDescription(raw, fallbackTitle) {
  const s = typeof raw === 'string' ? raw.replace(/\s+/gu, ' ').trim() : '';
  return s || fallbackTitle;
}

export function generateSkillsIndex(rootDir, { lang = 'es', write = true } = {}) {
  const skillsRoot = path.join(rootDir, '.agents', 'skills');
  if (!fs.existsSync(skillsRoot)) {
    return { path: null, count: 0, updated: false };
  }

  const entries = fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const parsedSkills = [];
  for (const entry of entries) {
    const skillMdPath = path.join(skillsRoot, entry.name, 'SKILL.md');
    if (!fs.existsSync(skillMdPath)) continue;
    const raw = fs.readFileSync(skillMdPath, 'utf8');
    const { data } = parseOkfFrontmatter(raw);
    const name = typeof data.name === 'string' && data.name.trim() ? data.name.trim() : entry.name;
    const description = cleanDescription(data.description, name);
    parsedSkills.push({ dir: entry.name, name, description });
  }

  const isEs = String(lang).startsWith('es');
  const lines = isEs
    ? [
        '# Índice de Skills (`.agents/skills/index.md`)',
        '',
        'Archivo generado automáticamente para descubrimiento rápido (*Progressive Disclosure*). Lee primero la fase aplicable y abre únicamente el `./<skill>/SKILL.md` que necesites.',
        '',
      ]
    : [
        '# Skills Index (`.agents/skills/index.md`)',
        '',
        'Auto-generated index for progressive disclosure. Locate the relevant lifecycle phase below and load only the `./<skill>/SKILL.md` you need.',
        '',
      ];

  const assigned = new Set();
  for (const group of SKILL_PHASE_GROUPS) {
    const matches = parsedSkills.filter((s) => group.skills.has(s.dir));
    if (matches.length === 0) continue;
    lines.push(`## ${isEs ? group.titleEs : group.titleEn}`, '');
    for (const s of matches) {
      assigned.add(s.dir);
      lines.push(`- **[\`${s.name}\`](./${s.dir}/SKILL.md):** ${s.description}`);
    }
    lines.push('');
  }

  const custom = parsedSkills.filter((s) => !assigned.has(s.dir));
  if (custom.length > 0) {
    lines.push(isEs ? '## 5. Skills personalizadas del proyecto' : '## 5. Custom Project Skills', '');
    for (const s of custom) {
      lines.push(`- **[\`${s.name}\`](./${s.dir}/SKILL.md):** ${s.description}`);
    }
    lines.push('');
  }

  const nextContent = lines.join('\n');
  const indexPath = path.join(skillsRoot, 'index.md');
  const prevContent = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
  const changed = nextContent !== prevContent;
  if (write && changed) {
    writeTextAtomic(indexPath, nextContent);
  }
  return {
    path: '.agents/skills/index.md',
    count: parsedSkills.length,
    updated: write && changed,
  };
}
