import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  assertWithinRoot,
  jsonParseSafe,
  sanitizeSlug,
  sha256,
  splitLinesWithEndings,
} from '../src/utils/fs-safe.mjs';
import { initProject, PACKAGE_ROOT } from '../src/init/initializer.mjs';
import { applyDeltaToMainSpec } from '../src/openspec/spec-delta.mjs';
import { archiveChange, createChange, validateChange } from '../src/openspec/lifecycle.mjs';
import { runSync } from '../src/sync/engine.mjs';
import { startVisualizerServer } from '../src/visualize/server.mjs';
import {
  computeContrastRatio,
  exportDesignTokens,
  scaffoldDesignMd,
  validateDesignMd,
} from '../src/design/design-md.mjs';

function mkTempProject() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'factory-cli-test-'));
}

test('security guards block prototype keys, path traversal, and invalid slugs', () => {
  assert.throws(() => jsonParseSafe('{"__proto__":{"polluted":true}}'), /prototype-pollution/i);
  assert.throws(() => jsonParseSafe('{"nested":{"constructor":"bad"}}'), /prototype-pollution/i);
  assert.equal(sanitizeSlug('../etc/passwd'), null);
  assert.equal(sanitizeSlug('/absolute/path'), null);
  assert.equal(sanitizeSlug('a\\b'), null);
  assert.equal(sanitizeSlug('Auth Flow!'), 'auth-flow');

  const root = mkTempProject();
  try {
    assert.throws(() => assertWithinRoot(root, path.join(root, '..', 'outside.txt')), /escapes/i);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('bundle includes all 35 skills, skills index.md, 3 agents, scripts, SETUP.md, and no legacy templates, symlink, worktrees or connector skills', () => {
  const pkg = jsonParseSafe(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.name, '@calculadoranutricional/factory');
  assert.equal(pkg.bin?.factory, 'bin/factory.mjs');
  assert.equal(pkg.bin?.workflow, undefined);
  assert.ok(pkg.files.includes('SETUP.md'));
  assert.equal(pkg.files.includes('setup.md'), false);

  const skillsDir = path.join(PACKAGE_ROOT, '.agents', 'skills');
  const skills = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

  const expected = [
    // OpenSpec (13)
    'openspec',
    'openspec-apply-change',
    'openspec-archive-change',
    'openspec-bulk-archive-change',
    'openspec-continue-change',
    'openspec-explore',
    'openspec-ff-change',
    'openspec-new-change',
    'openspec-onboard',
    'openspec-propose',
    'openspec-sync-specs',
    'openspec-update-change',
    'openspec-verify-change',
    // LIDR-Specboot unique (12 — sync-agent-symlinks, using-git-worktrees, update-docs, playwright-skill removed)
    'adversarial-review',
    'code-auditing',
    'commit',
    'enrich-us',
    'explain',
    'factory',
    'meta-prompt',
    'mutation-testing',
    'playwright-qa-scenarios',
    'quick-change',
    'show-spec-working',
    'writing-skills',
    // OpenWiki (1 existing + 5 distilled from prompts = 6)
    'mermaid-diagrams',
    'openwiki-plan',
    'openwiki-write',
    'openwiki-claims',
    'openwiki-query',
    'openwiki-okf',
    // Hybrid & Engineering (4)
    'wiki-sync',
    'security-sentinel',
    'performance-bolt',
    'modern-web-guidance',
  ];

  assert.equal(skills.length, 35);
  assert.equal(skills.includes('sync-agent-symlinks'), false);
  assert.equal(skills.includes('playwright-skill'), false);
  assert.equal(skills.includes('using-git-worktrees'), false);
  assert.equal(skills.includes('write-connector'), false);
  assert.equal(skills.includes('update-docs'), false);
  for (const name of expected) {
    assert.ok(skills.includes(name), `Missing skill: ${name}`);
    const skillMd = path.join(skillsDir, name, 'SKILL.md');
    assert.ok(fs.existsSync(skillMd), `Missing SKILL.md for ${name}`);
  }

  const skillsIndexPath = path.join(skillsDir, 'index.md');
  assert.ok(fs.existsSync(skillsIndexPath), 'Missing .agents/skills/index.md');
  const skillsIndex = fs.readFileSync(skillsIndexPath, 'utf8');
  assert.doesNotMatch(skillsIndex, /sync-agent-symlinks/);
  assert.doesNotMatch(skillsIndex, /playwright-skill/);
  assert.doesNotMatch(skillsIndex, /using-git-worktrees/);
  assert.doesNotMatch(skillsIndex, /write-connector/);
  assert.doesNotMatch(skillsIndex, /update-docs/);
  for (const name of expected) {
    assert.match(skillsIndex, new RegExp(`\\[\\x60${name}\\x60\\]\\(\\./${name}/SKILL\\.md\\)`));
  }

  for (const agent of ['backend-developer.md', 'frontend-developer.md', 'product-strategy-analyst.md']) {
    assert.ok(fs.existsSync(path.join(PACKAGE_ROOT, '.agents', 'agents', agent)));
  }
  assert.ok(fs.existsSync(path.join(PACKAGE_ROOT, '.agents', 'scripts', 'code_review.sh')));
  assert.equal(fs.existsSync(path.join(PACKAGE_ROOT, 'templates')), false);
  assert.equal(fs.existsSync(path.join(PACKAGE_ROOT, 'setup.md')), false);
  assert.ok(fs.existsSync(path.join(PACKAGE_ROOT, 'SETUP.md')));
});

test('greenfield hybrid workflow: init (with DESIGN.md) -> change -> validate -> archive -> sync --check --strict', () => {
  const root = mkTempProject();
  try {
    // Seed a custom skill and custom AGENTS.md beforehand to ensure non-destructive merge
    fs.mkdirSync(path.join(root, '.agents', 'skills', 'my-custom-skill'), { recursive: true });
    fs.writeFileSync(
      path.join(root, '.agents', 'skills', 'my-custom-skill', 'SKILL.md'),
      '---\nname: my-custom-skill\ndescription: Custom project workflow helper.\n---\n\n# Custom\n',
    );
    fs.writeFileSync(path.join(root, 'AGENTS.md'), '# My Rules\n\nKeep code clean.\n');

    const initRes = initProject(root, { lang: 'es' });
    assert.equal(initRes.skillsReport.installed, 35);
    assert.equal(initRes.skillsReport.preserved, 1);
    assert.equal(initRes.skillsIndexCount ?? initRes.skillsIndex.count, 36);
    assert.equal(initRes.agentsMdStatus, 'appended');
    assert.equal(initRes.designMd.status, 'created');
    assert.equal(fs.existsSync(path.join(root, 'docs')), false, 'docs/ must not be created');
    assert.equal(fs.existsSync(path.join(root, '.claude')), false, '.claude/ must not be created');
    assert.equal(fs.existsSync(path.join(root, '.cursor')), false, '.cursor/ must not be created');
    assert.equal(fs.existsSync(path.join(root, 'setup.md')), false, 'lowercase setup.md must not be created');
    assert.ok(fs.existsSync(path.join(root, 'SETUP.md')), 'SETUP.md must always be copied on init');
    assert.ok(fs.existsSync(path.join(root, 'DESIGN.md')), 'DESIGN.md must be created from minute zero');
    assert.ok(fs.existsSync(path.join(root, 'wiki-code', 'quickstart.md')));
    assert.ok(fs.existsSync(path.join(root, 'wiki-spec', 'config.yaml')));

    const designCheck = validateDesignMd(root);
    assert.equal(designCheck.valid, true, `Expected valid DESIGN.md, got: ${designCheck.errors.join('; ')}`);
    assert.equal(designCheck.warnings.length, 0, `Expected 0 contrast/heading warnings, got: ${designCheck.warnings.join('; ')}`);

    const skillsIndexText = fs.readFileSync(path.join(root, '.agents', 'skills', 'index.md'), 'utf8');
    assert.match(skillsIndexText, /\[`my-custom-skill`\]\(\.\/my-custom-skill\/SKILL\.md\):\*\* Custom project workflow helper\./);
    assert.match(skillsIndexText, /\[`wiki-sync`\]\(\.\/wiki-sync\/SKILL\.md\)/);

    const agentsText = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8');
    assert.match(agentsText, /Keep code clean\./);
    assert.match(agentsText, /<!-- WIKI:START -->/);
    assert.match(agentsText, /\.agents\/skills\/index\.md/);
    assert.match(agentsText, /DESIGN\.md/);
    assert.match(agentsText, /wiki-code\/quickstart\.md/);
    assert.match(agentsText, /wiki-spec\//);
    assert.match(agentsText, /SETUP\.md/);
    assert.match(agentsText, /factory sync --write/);
    assert.doesNotMatch(agentsText, /workflow /);

    const ch = createChange(root, 'auth-flow', { lang: 'es' });
    assert.equal(ch.slug, 'auth-flow');
    assert.ok(fs.existsSync(path.join(root, 'wiki-spec', 'changes', 'auth-flow', '.wiki-spec.yaml')));
    const proposalText = fs.readFileSync(path.join(root, 'wiki-spec', 'changes', 'auth-flow', 'proposal.md'), 'utf8');
    assert.match(proposalText, /wiki-code\//);
    assert.match(proposalText, /DESIGN\.md/);
    assert.doesNotMatch(proposalText, /openwiki\//);

    const val = validateChange(root, 'auth-flow', { strict: true });
    assert.equal(val.valid, true, `Expected valid change, got: ${val.issues.join('; ')}`);

    const arch = archiveChange(root, 'auth-flow', { lang: 'es' });
    assert.equal(arch.syncedSpecs.length, 1);
    assert.ok(fs.existsSync(path.join(root, 'wiki-spec', 'specs', 'auth-flow', 'spec.md')));

    const check = runSync(root, { check: true, strict: true, lang: 'es' });
    assert.equal(check.ok, true, `Expected strict sync ok, got: ${check.errors.join('; ')}`);
    assert.equal(check.specs, 1);
    assert.equal(check.wikiPages, 1);
    assert.equal(check.designMd.valid, true);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('DESIGN.md validator catches broken refs & WCAG contrast, preserves existing file, and exports CSS/Tailwind/DTCG', () => {
  const root = mkTempProject();
  try {
    // 1. Preserve custom DESIGN.md when already present
    const existing = `---
version: alpha
name: Existing Brand
description: Preserved custom design system
colors:
  primary: "#1558d6"
  surface: "#ffffff"
  muted: "#cccccc"
typography:
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
spacing:
  unit: 4px
rounded:
  card: 12px
components:
  good-card:
    backgroundColor: "{colors.surface}"
    textColor: "#111827"
    typography: "{typography.body}"
  low-contrast-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
---

# Existing Brand

## Overview
Preserved overview.

## Colors
Preserved colors.

## Typography
Preserved typography.
`;
    fs.writeFileSync(path.join(root, 'DESIGN.md'), existing);
    const res = scaffoldDesignMd(root, { lang: 'es', projectName: 'Other' });
    assert.equal(res.status, 'preserved');
    assert.match(fs.readFileSync(path.join(root, 'DESIGN.md'), 'utf8'), /Existing Brand/);

    // 2. Contrast check catches #cccccc on #ffffff (< 4.5:1)
    assert.ok(computeContrastRatio('#ffffff', '#cccccc') < 2);
    const check = validateDesignMd(root);
    assert.equal(check.valid, true);
    assert.equal(check.warnings.length, 1);
    assert.match(check.warnings[0], /WCAG contrast warning/i);

    // 3. Export CSS, Tailwind v4, and W3C DTCG JSON
    const css = exportDesignTokens(root, { format: 'css' });
    assert.match(css, /--color-primary: #1558d6;/);
    const tw = exportDesignTokens(root, { format: 'tailwind' });
    assert.match(tw, /@theme \{/);
    assert.match(tw, /--radius-card: 12px;/);
    const dtcg = jsonParseSafe(exportDesignTokens(root, { format: 'json' }));
    assert.equal(dtcg.color.primary.$value, '#1558d6');

    // 4. Broken token reference fails validation
    fs.writeFileSync(
      path.join(root, 'DESIGN.md'),
      existing.replace('"{typography.body}"', '"{typography.missing}"'),
    );
    const broken = validateDesignMd(root);
    assert.equal(broken.valid, false);
    assert.match(broken.errors[0], /typography\.missing/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('repo-lines-v1 auto-relocates claim lines when comments are inserted above cited code', () => {
  const root = mkTempProject();
  try {
    initProject(root, { lang: 'en' });
    fs.mkdirSync(path.join(root, 'src'), { recursive: true });
    const srcFile = path.join(root, 'src', 'calc.js');
    fs.writeFileSync(
      srcFile,
      [
        'export function add(a, b) {',
        '  return a + b;',
        '}',
        '',
        'export function mul(a, b) {',
        '  return a * b;',
        '}',
        'export const VERSION = 1;',
        '',
      ].join('\n'),
    );

    const claimFile = path.join(root, 'wiki-code', '.claims', 'quickstart.json');
    fs.writeFileSync(
      claimFile,
      JSON.stringify(
        {
          claims: [
            {
              id: 'claim-mul',
              statement: 'mul multiplies two numbers',
              evidence: [{ resource: 'repo://src/calc.js#L5-L7' }],
            },
          ],
        },
        null,
        2,
      ),
    );

    // Stamp initial hash via sync --write
    const first = runSync(root, { write: true });
    assert.equal(first.ok, true);

    // Insert 4 lines above mul() without changing mul() or its 3-line following context
    fs.writeFileSync(
      srcFile,
      [
        '// header 1',
        '// header 2',
        '// header 3',
        '// header 4',
        'export function add(a, b) {',
        '  return a + b;',
        '}',
        '',
        'export function mul(a, b) {',
        '  return a * b;',
        '}',
        'export const VERSION = 1;',
        '',
      ].join('\n'),
    );

    const reloc = runSync(root, { write: true });
    assert.equal(reloc.ok, true, `Errors: ${reloc.errors.join('; ')}`);
    assert.equal(reloc.claims.relocated, 1);

    const updatedClaim = jsonParseSafe(fs.readFileSync(claimFile, 'utf8'));
    assert.equal(updatedClaim.claims[0].evidence[0].resource, 'repo://src/calc.js#L9-L11');

    // Also verify CRLF line ending parity
    const crlfLines = splitLinesWithEndings('a\r\nb\r\n');
    assert.equal(sha256(crlfLines.join('')), sha256('a\r\nb\r\n'));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('applyDeltaToMainSpec handles MODIFIED, RENAMED, and REMOVED while keeping OKF header', () => {
  const main = `---
type: Specification
title: Auth Spec
description: Existing auth spec
tags: [wiki-spec]
---

# Auth Specification

## Purpose
Control access.

## Requirements

### Requirement: Login
The system SHALL log users in.

#### Scenario: Valid user
- **WHEN** valid credentials
- **THEN** session starts

### Requirement: Legacy Token
The system SHALL support v1 tokens.

#### Scenario: Legacy
- **WHEN** v1 token sent
- **THEN** accepted
`;

  const delta = `---
type: Spec Delta
title: Auth Update
---

# Spec Delta

## MODIFIED Requirements

### Requirement: Sign In
The system SHALL log users in with rate limiting.

#### Scenario: Rate limited
- **WHEN** too many attempts
- **THEN** return 429

## REMOVED Requirements

### Requirement: Legacy Token

## RENAMED Requirements
- FROM: \`### Requirement: Login\`
- TO: \`### Requirement: Sign In\`
`;

  const res = applyDeltaToMainSpec(main, delta, 'auth', 'en');
  assert.match(res.content, /^---\ntype: Specification/m);
  assert.doesNotMatch(res.content, /Legacy Token/);
  assert.match(res.content, /### Requirement: Sign In/);
  assert.match(res.content, /rate limiting/);
});

test('visualize HTTP server exposes unified graph, doc API (including DESIGN.md, blocking traversal), and HTML', async () => {
  const root = mkTempProject();
  let srv;
  try {
    initProject(root, { lang: 'es' });
    srv = await startVisualizerServer(root, { port: 0 });
    const graphRes = await fetch(`${srv.url}/api/graph`);
    assert.equal(graphRes.status, 200);
    const graph = await graphRes.json();
    assert.equal(graph.stats.wikiPages, 1);
    assert.equal(graph.stats.designMdPresent, true);
    assert.equal(graph.stats.designMdValid, true);

    const docRes = await fetch(`${srv.url}/api/doc?path=${encodeURIComponent('wiki-code/quickstart.md')}`);
    assert.equal(docRes.status, 200);
    const docJson = await docRes.json();
    assert.match(docJson.content, /Guía rápida/);

    const designDocRes = await fetch(`${srv.url}/api/doc?path=${encodeURIComponent('DESIGN.md')}`);
    assert.equal(designDocRes.status, 200);
    const designJson = await designDocRes.json();
    assert.match(designJson.content, /version: alpha/);

    const blockedRes = await fetch(`${srv.url}/api/doc?path=${encodeURIComponent('../../etc/passwd')}`);
    assert.equal(blockedRes.status, 403);

    const htmlRes = await fetch(`${srv.url}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /wiki-code/);
    assert.match(html, /wiki-spec/);
  } finally {
    if (srv) await new Promise((r) => srv.server.close(r));
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('CLI bin/factory.mjs exposes factory commands without --symlinks or workflow command', async () => {
  const { execFileSync } = await import('node:child_process');
  const helpOut = execFileSync(process.execPath, [path.join(PACKAGE_ROOT, 'bin', 'factory.mjs'), '--help'], {
    encoding: 'utf8',
  });
  assert.match(helpOut, /factory init \[--lang es\|en\]/);
  assert.match(helpOut, /factory design check/);
  assert.doesNotMatch(helpOut, /--symlinks/);
  assert.doesNotMatch(helpOut, /^\s*workflow\b/mu);
});
