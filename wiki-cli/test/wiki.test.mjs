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

function mkTempProject() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-cli-test-'));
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

test('bundle includes all 40 skills, 3 agents, scripts, 8 doc templates, and setup.md', () => {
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
    // LIDR-Specboot unique (16)
    'adversarial-review',
    'code-auditing',
    'commit',
    'enrich-us',
    'explain',
    'factory',
    'meta-prompt',
    'mutation-testing',
    'playwright-qa-scenarios',
    'playwright-skill',
    'quick-change',
    'show-spec-working',
    'sync-agent-symlinks',
    'update-docs',
    'using-git-worktrees',
    'writing-skills',
    // OpenWiki (2 existing + 5 distilled from prompts)
    'mermaid-diagrams',
    'write-connector',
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

  assert.equal(skills.length, 40);
  for (const name of expected) {
    assert.ok(skills.includes(name), `Missing skill: ${name}`);
    const skillMd = path.join(skillsDir, name, 'SKILL.md');
    assert.ok(fs.existsSync(skillMd), `Missing SKILL.md for ${name}`);
  }

  for (const agent of ['backend-developer.md', 'frontend-developer.md', 'product-strategy-analyst.md']) {
    assert.ok(fs.existsSync(path.join(PACKAGE_ROOT, '.agents', 'agents', agent)));
  }
  assert.ok(fs.existsSync(path.join(PACKAGE_ROOT, '.agents', 'scripts', 'code_review.sh')));
  assert.equal(fs.readdirSync(path.join(PACKAGE_ROOT, 'templates', 'docs')).length, 8);
  assert.ok(fs.existsSync(path.join(PACKAGE_ROOT, 'setup.md')));
});

test('greenfield hybrid workflow: init -> change -> validate -> archive -> sync --check --strict', () => {
  const root = mkTempProject();
  try {
    // Seed a custom skill and custom AGENTS.md beforehand to ensure non-destructive merge
    fs.mkdirSync(path.join(root, '.agents', 'skills', 'my-custom-skill'), { recursive: true });
    fs.writeFileSync(path.join(root, '.agents', 'skills', 'my-custom-skill', 'SKILL.md'), '# Custom\n');
    fs.writeFileSync(path.join(root, 'AGENTS.md'), '# My Rules\n\nKeep code clean.\n');

    const initRes = initProject(root, { lang: 'es', withDocs: true, symlinks: true });
    assert.equal(initRes.skillsReport.installed, 40);
    assert.equal(initRes.skillsReport.preserved, 1);
    assert.equal(initRes.agentsMdStatus, 'appended');
    assert.ok(fs.existsSync(path.join(root, 'docs', 'base-standards.md')));
    assert.ok(fs.existsSync(path.join(root, 'setup.md')));
    assert.ok(fs.lstatSync(path.join(root, '.claude', 'skills', 'security-sentinel')).isSymbolicLink());

    const agentsText = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8');
    assert.match(agentsText, /Keep code clean\./);
    assert.match(agentsText, /<!-- WIKI:START -->/);

    const ch = createChange(root, 'auth-flow', { lang: 'es' });
    assert.equal(ch.slug, 'auth-flow');

    const val = validateChange(root, 'auth-flow', { strict: true });
    assert.equal(val.valid, true, `Expected valid change, got: ${val.issues.join('; ')}`);

    const arch = archiveChange(root, 'auth-flow', { lang: 'es' });
    assert.equal(arch.syncedSpecs.length, 1);
    assert.ok(fs.existsSync(path.join(root, 'openspec', 'specs', 'auth-flow', 'spec.md')));

    const check = runSync(root, { check: true, strict: true, lang: 'es' });
    assert.equal(check.ok, true, `Expected strict sync ok, got: ${check.errors.join('; ')}`);
    assert.equal(check.specs, 1);
    assert.equal(check.wikiPages, 1);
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

    const claimFile = path.join(root, 'openwiki', '.claims', 'quickstart.json');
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
tags: [openspec]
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

test('visualize HTTP server exposes unified graph, doc API (blocking traversal), and HTML', async () => {
  const root = mkTempProject();
  let srv;
  try {
    initProject(root, { lang: 'es' });
    srv = await startVisualizerServer(root, { port: 0 });
    const graphRes = await fetch(`${srv.url}/api/graph`);
    assert.equal(graphRes.status, 200);
    const graph = await graphRes.json();
    assert.equal(graph.stats.wikiPages, 1);

    const docRes = await fetch(`${srv.url}/api/doc?path=${encodeURIComponent('openwiki/quickstart.md')}`);
    assert.equal(docRes.status, 200);
    const docJson = await docRes.json();
    assert.match(docJson.content, /Guía rápida/);

    const blockedRes = await fetch(`${srv.url}/api/doc?path=${encodeURIComponent('../../etc/passwd')}`);
    assert.equal(blockedRes.status, 403);

    const htmlRes = await fetch(`${srv.url}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /OpenWiki/);
    assert.match(html, /OpenSpec/);
  } finally {
    if (srv) await new Promise((r) => srv.server.close(r));
    fs.rmSync(root, { recursive: true, force: true });
  }
});
