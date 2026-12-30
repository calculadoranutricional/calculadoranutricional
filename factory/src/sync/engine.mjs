import fs from 'node:fs';
import path from 'node:path';
import {
  assertWithinRoot,
  jsonParseSafe,
  sha256,
  splitLinesWithEndings,
  writeTextAtomic,
} from '../utils/fs-safe.mjs';
import {
  composeOkfDocument,
  parseOkfFrontmatter,
  repairOkfFrontmatter,
  validateOkfFrontmatter,
} from '../okf/frontmatter.mjs';
import { generateSkillsIndex } from '../skills/index-generator.mjs';
import { validateDesignMd } from '../design/design-md.mjs';

const LINE_RANGE_PREFIX = 'repo-lines-v1:sha256:';
const FILE_VERSION_PREFIX = 'repo-file-v1:sha256:';
const CONTEXT_LINE_COUNT = 3;

const INDEX_LABELS = {
  en: { files: 'Files', directories: 'Directories' },
  es: { files: 'Archivos', directories: 'Directorios' },
};

const DEFAULT_IGNORE_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  'build',
  '.angular',
  '.next',
  '.nuxt',
  'coverage',
  '.wiki',
  '.playwright-cli',
]);

function resolveIndexLabels(lang = 'en') {
  const base = String(lang).split('-')[0].toLowerCase();
  return INDEX_LABELS[base] ?? INDEX_LABELS.en;
}

export function loadIgnorePatterns(rootDir) {
  const patterns = [];
  for (const name of ['.wikiignore', '.openwikiignore']) {
    const full = path.join(rootDir, name);
    if (!fs.existsSync(full)) continue;
    const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/u);
    for (const raw of lines) {
      const trimmed = raw.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      patterns.push(trimmed.replace(/\/+$/u, ''));
    }
  }
  return patterns;
}

function isIgnored(relPath, patterns) {
  const norm = relPath.replace(/\\/gu, '/');
  const parts = norm.split('/');
  if (parts.some((p) => DEFAULT_IGNORE_DIRS.has(p))) return true;
  for (const pat of patterns) {
    if (norm === pat || norm.startsWith(`${pat}/`) || parts.includes(pat)) {
      return true;
    }
    if (pat.startsWith('*.') && norm.endsWith(pat.slice(1))) {
      return true;
    }
  }
  return false;
}

export function listMarkdownFiles(dir, rootDir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  function walk(current) {
    const entries = fs.readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name.startsWith('.claims')) continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith('.md')) {
        results.push(path.relative(rootDir, full).replace(/\\/gu, '/'));
      }
    }
  }
  walk(dir);
  return results;
}

function collectSourceManifest(rootDir, ignorePatterns) {
  const files = {};
  function walk(current) {
    const entries = fs.readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      const rel = path.relative(rootDir, full).replace(/\\/gu, '/');
      if (rel === 'docs/wiki-code' || rel.startsWith('docs/wiki-code/') || rel === '.wiki' || rel.startsWith('.wiki/')) {
        continue;
      }
      if (isIgnored(rel, ignorePatterns)) continue;
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        try {
          const buf = fs.readFileSync(full);
          if (buf.includes(0)) continue; // skip binary assets
          files[rel] = sha256(buf.toString('utf8'));
        } catch {
          // ignore unreadable files
        }
      }
    }
  }
  walk(rootDir);
  return files;
}

function maskFences(markdown) {
  const lines = markdown.split(/\r?\n/u);
  const out = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(?:```|~~~)/u.test(line)) {
      inFence = !inFence;
      out.push('');
      continue;
    }
    out.push(inFence ? '' : line);
  }
  return out;
}

function slugifyHeading(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/\s/gu, '-');
}

function extractHeadingAnchors(markdown) {
  const counts = new Map();
  const anchors = new Set();
  for (const line of maskFences(markdown)) {
    const m = /^#{1,6}\s+(.+?)\s*$/u.exec(line);
    if (!m) continue;
    const base = slugifyHeading(m[1]);
    if (!base) continue;
    const n = counts.get(base) ?? 0;
    counts.set(base, n + 1);
    anchors.add(n === 0 ? base : `${base}-${n}`);
  }
  return anchors;
}

function extractInternalLinks(markdown) {
  const links = [];
  const masked = maskFences(markdown);
  const linkRe = /(?<!!)\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/gu;
  for (let idx = 0; idx < masked.length; idx++) {
    const line = masked[idx];
    for (const m of line.matchAll(linkRe)) {
      const href = m[2];
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/iu.test(href)) continue;
      links.push({ href, line: idx + 1 });
    }
  }
  return links;
}

function validateMermaidBlocks(markdown) {
  const issues = [];
  const lines = markdown.split(/\r?\n/u);
  let i = 0;
  while (i < lines.length) {
    const open = /^\s*```\s*mermaid\b/iu.exec(lines[i]);
    if (!open) {
      i++;
      continue;
    }
    const startLine = i + 1;
    i++;
    const body = [];
    let closed = false;
    while (i < lines.length) {
      if (/^\s*```\s*$/u.test(lines[i])) {
        closed = true;
        break;
      }
      body.push(lines[i]);
      i++;
    }
    if (!closed) {
      issues.push(`Mermaid fence starting at line ${startLine} is unclosed.`);
    } else {
      const text = body.join('\n').trim();
      if (!text) {
        issues.push(`Mermaid block at line ${startLine} is empty.`);
      } else if (/^\s*end\s*-->|-->\s*end\s*$/mu.test(text)) {
        issues.push(`Mermaid block at line ${startLine} uses reserved word "end" as node ID.`);
      }
    }
    i++;
  }
  return issues;
}

function parseRepoUri(resource) {
  if (typeof resource !== 'string' || !resource.startsWith('repo://')) return null;
  const body = resource.slice('repo://'.length);
  const hashIdx = body.indexOf('#');
  const relPath = decodeURIComponent(hashIdx === -1 ? body : body.slice(0, hashIdx)).replace(/\\/gu, '/');
  if (!relPath || relPath.includes('..') || path.posix.isAbsolute(relPath)) return null;
  if (relPath.startsWith('.git/') || relPath.startsWith('docs/wiki-code/')) return null;
  if (hashIdx === -1) return { path: relPath, range: null };
  const frag = decodeURIComponent(body.slice(hashIdx + 1));
  const m = /^L([1-9]\d*)(?:-L([1-9]\d*))?$/u.exec(frag);
  if (!m) return null;
  const start = Number(m[1]);
  const end = Number(m[2] ?? m[1]);
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end < start) return null;
  return { path: relPath, range: { startLine: start, endLine: end } };
}

function buildLineRangeVersion(lines, startLine, endLine) {
  const sIdx = startLine - 1;
  const eIdx = endLine;
  const selected = lines.slice(sIdx, eIdx).join('');
  const preStart = Math.max(0, sIdx - CONTEXT_LINE_COUNT);
  const postEnd = Math.min(lines.length, eIdx + CONTEXT_LINE_COUNT);
  const meta = {
    selectedLineCount: eIdx - sIdx,
    firstSelectedLineHash: sha256(lines[sIdx]),
    lastSelectedLineHash: sha256(lines[eIdx - 1]),
    precedingContextLineCount: sIdx - preStart,
    precedingContextHash: sha256(lines.slice(preStart, sIdx).join('')),
    followingContextLineCount: postEnd - eIdx,
    followingContextHash: sha256(lines.slice(eIdx, postEnd).join('')),
  };
  const encoded = Buffer.from(JSON.stringify(meta), 'utf8').toString('base64url');
  return `${LINE_RANGE_PREFIX}${sha256(selected)}:${encoded}`;
}

function parseLineRangeVersion(version) {
  if (typeof version !== 'string' || !version.startsWith(LINE_RANGE_PREFIX)) return null;
  const body = version.slice(LINE_RANGE_PREFIX.length);
  const sep = body.indexOf(':');
  if (sep === -1) return null;
  const contentHash = body.slice(0, sep);
  try {
    const meta = jsonParseSafe(Buffer.from(body.slice(sep + 1), 'base64url').toString('utf8'));
    return { contentHash, meta };
  } catch {
    return null;
  }
}

function relocateSpan(lines, parsedVersion) {
  const { contentHash, meta } = parsedVersion;
  if (!meta || !Number.isSafeInteger(meta.selectedLineCount) || meta.selectedLineCount < 1) return null;
  const len = meta.selectedLineCount;
  const matches = [];
  for (let startIdx = 0; startIdx + len <= lines.length; startIdx++) {
    if (sha256(lines[startIdx]) !== meta.firstSelectedLineHash) continue;
    if (sha256(lines[startIdx + len - 1]) !== meta.lastSelectedLineHash) continue;
    const endIdx = startIdx + len;
    if (sha256(lines.slice(startIdx, endIdx).join('')) !== contentHash) continue;
    const preCount = meta.precedingContextLineCount ?? 0;
    const postCount = meta.followingContextLineCount ?? 0;
    const preOk =
      preCount === 0
        ? startIdx === 0
        : startIdx >= preCount && sha256(lines.slice(startIdx - preCount, startIdx).join('')) === meta.precedingContextHash;
    const postOk =
      postCount === 0
        ? endIdx === lines.length
        : endIdx + postCount <= lines.length &&
          sha256(lines.slice(endIdx, endIdx + postCount).join('')) === meta.followingContextHash;
    if (preOk && postOk) {
      matches.push({ startLine: startIdx + 1, endLine: endIdx });
    }
  }
  return matches.length === 1 ? matches[0] : null;
}

function verifyAndSyncClaims(rootDir, { write = false } = {}) {
  const claimsDir = path.join(rootDir, 'docs', 'wiki-code', '.claims');
  const results = { totalClaims: 0, staleClaims: [], missingFiles: [], relocated: 0 };
  if (!fs.existsSync(claimsDir)) return results;

  const walk = (dir) => {
    const files = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) files.push(...walk(full));
      else if (entry.name.endsWith('.json')) files.push(full);
    }
    return files.sort();
  };

  for (const sidecarPath of walk(claimsDir)) {
    const raw = fs.readFileSync(sidecarPath, 'utf8');
    const data = jsonParseSafe(raw);
    const claims = Array.isArray(data?.claims) ? data.claims : [];
    let sidecarModified = false;

    for (const claim of claims) {
      results.totalClaims++;
      const evidences = Array.isArray(claim.evidence) ? claim.evidence : [];
      for (const ev of evidences) {
        const parsed = parseRepoUri(ev.resource);
        if (!parsed) {
          results.staleClaims.push({
            sidecar: path.relative(rootDir, sidecarPath),
            claimId: claim.id,
            reason: `Invalid repo:// URI: ${ev.resource}`,
          });
          continue;
        }
        const targetFull = assertWithinRoot(rootDir, path.join(rootDir, parsed.path));
        if (!fs.existsSync(targetFull)) {
          results.missingFiles.push(parsed.path);
          results.staleClaims.push({
            sidecar: path.relative(rootDir, sidecarPath),
            claimId: claim.id,
            reason: `Missing file: ${parsed.path}`,
          });
          continue;
        }
        const sourceText = fs.readFileSync(targetFull, 'utf8');
        if (!parsed.range) {
          const currentVer = `${FILE_VERSION_PREFIX}${sha256(sourceText)}`;
          if (!ev.version && write) {
            ev.version = currentVer;
            sidecarModified = true;
          } else if (ev.version && ev.version !== currentVer) {
            results.staleClaims.push({
              sidecar: path.relative(rootDir, sidecarPath),
              claimId: claim.id,
              reason: `File changed: ${parsed.path}`,
            });
          }
          continue;
        }

        const lines = splitLinesWithEndings(sourceText);
        const { startLine, endLine } = parsed.range;
        if (endLine > lines.length) {
          const parsedVer = parseLineRangeVersion(ev.version);
          const relocated = parsedVer ? relocateSpan(lines, parsedVer) : null;
          if (relocated && write) {
            ev.resource = `repo://${parsed.path}#L${relocated.startLine}-L${relocated.endLine}`;
            ev.version = buildLineRangeVersion(lines, relocated.startLine, relocated.endLine);
            sidecarModified = true;
            results.relocated++;
          } else {
            results.staleClaims.push({
              sidecar: path.relative(rootDir, sidecarPath),
              claimId: claim.id,
              reason: `Line range out of bounds: ${ev.resource}`,
            });
          }
          continue;
        }

        const sliceText = lines.slice(startLine - 1, endLine).join('');
        const sliceHash = sha256(sliceText);
        const parsedVer = parseLineRangeVersion(ev.version);
        if (!ev.version && write) {
          ev.version = buildLineRangeVersion(lines, startLine, endLine);
          sidecarModified = true;
        } else if (parsedVer && parsedVer.contentHash !== sliceHash) {
          const relocated = relocateSpan(lines, parsedVer);
          if (relocated && write) {
            ev.resource = `repo://${parsed.path}#L${relocated.startLine}-L${relocated.endLine}`;
            ev.version = buildLineRangeVersion(lines, relocated.startLine, relocated.endLine);
            sidecarModified = true;
            results.relocated++;
          } else {
            results.staleClaims.push({
              sidecar: path.relative(rootDir, sidecarPath),
              claimId: claim.id,
              reason: `Source changed at ${ev.resource}`,
            });
          }
        }
      }
    }
    if (sidecarModified && write) {
      writeTextAtomic(sidecarPath, JSON.stringify(data, null, 2) + '\n');
    }
  }
  return results;
}

function synchronizeIndexes(rootDir, lang = 'en', { write = false } = {}) {
  const wikiRoot = path.join(rootDir, 'docs', 'wiki-code');
  if (!fs.existsSync(wikiRoot)) return { updated: [] };
  const labels = resolveIndexLabels(lang);
  const updated = [];

  function syncDir(dir, isRoot) {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    const files = [];
    const subdirs = [];

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      if (entry.isDirectory()) {
        subdirs.push(entry.name);
        syncDir(path.join(dir, entry.name), false);
      } else if (
        entry.name.endsWith('.md') &&
        entry.name !== 'index.md' &&
        entry.name !== 'log.md' &&
        entry.name !== 'INSTRUCTIONS.md'
      ) {
        const md = fs.readFileSync(path.join(dir, entry.name), 'utf8');
        const { data } = parseOkfFrontmatter(md);
        files.push({
          name: entry.name,
          title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : entry.name.replace(/\.md$/u, ''),
          description: typeof data.description === 'string' ? data.description.trim() : '',
        });
      }
    }

    const lines = [];
    if (isRoot) {
      lines.push('---', 'okf_version: "0.2"', '---', '');
    }
    const dirTitle = isRoot ? 'Wiki Code' : path.basename(dir);
    lines.push(`# ${dirTitle}`, '');
    if (files.length > 0) {
      lines.push(`## ${labels.files}`, '');
      for (const f of files) {
        const desc = f.description ? ` — ${f.description}` : '';
        lines.push(`- [${f.title}](./${encodeURIComponent(f.name)})${desc}`);
      }
      lines.push('');
    }
    if (subdirs.length > 0) {
      lines.push(`## ${labels.directories}`, '');
      for (const d of subdirs) {
        lines.push(`- [${d}/](./${encodeURIComponent(d)}/index.md)`);
      }
      lines.push('');
    }
    const nextContent = lines.join('\n');
    const indexPath = path.join(dir, 'index.md');
    const prevContent = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
    if (nextContent !== prevContent) {
      if (write) writeTextAtomic(indexPath, nextContent);
      updated.push(path.relative(rootDir, indexPath).replace(/\\/gu, '/'));
    }
  }

  syncDir(wikiRoot, true);
  return { updated };
}

export function runSync(rootDir, { write = false, check = false, strict = false, lang = 'en' } = {}) {
  const resolvedRoot = path.resolve(rootDir);
  const ignorePatterns = loadIgnorePatterns(resolvedRoot);
  const wikiRoot = path.join(resolvedRoot, 'docs', 'wiki-code');
  const specsRoot = path.join(resolvedRoot, 'docs', 'wiki-spec', 'specs');
  const changesRoot = path.join(resolvedRoot, 'docs', 'wiki-spec', 'changes');

  const wikiFiles = listMarkdownFiles(wikiRoot, resolvedRoot);
  const specFiles = listMarkdownFiles(specsRoot, resolvedRoot);

  const okfErrors = [];
  const linkErrors = [];
  const mermaidErrors = [];
  const repairedFiles = [];

  const nodes = [];
  const edges = [];
  const allExistingRel = new Set([...wikiFiles, ...specFiles]);

  // 1. Validate/Repair OKF + Links + Mermaid across wiki-code & wiki-spec
  for (const rel of [...wikiFiles, ...specFiles]) {
    const full = assertWithinRoot(resolvedRoot, path.join(resolvedRoot, rel));
    let raw = fs.readFileSync(full, 'utf8');
    const base = path.basename(rel);
    const isRootIndex = rel === 'docs/wiki-code/index.md';
    const isIndexOrLog = base === 'index.md' || base === 'log.md' || base === 'INSTRUCTIONS.md';

    if (write && !isIndexOrLog) {
      const rep = repairOkfFrontmatter(raw, rel, lang);
      if (rep.changed) {
        writeTextAtomic(full, rep.content);
        raw = rep.content;
        repairedFiles.push(rel);
      }
    }

    const okfRes = validateOkfFrontmatter(raw, { isRootIndex, isIndexOrLog });
    if (!okfRes.valid) {
      for (const issue of okfRes.issues) {
        okfErrors.push(`${rel}: ${issue.message}`);
      }
    }

    const mErrors = validateMermaidBlocks(raw);
    for (const me of mErrors) mermaidErrors.push(`${rel}: ${me}`);

    const links = extractInternalLinks(raw);
    for (const link of links) {
      const hashIdx = link.href.indexOf('#');
      const targetRelHref = hashIdx === -1 ? link.href : link.href.slice(0, hashIdx);
      const anchor = hashIdx === -1 ? null : decodeURIComponent(link.href.slice(hashIdx + 1));

      let targetRel = rel;
      if (targetRelHref) {
        const joined = path.posix.normalize(path.posix.join(path.posix.dirname(rel), decodeURIComponent(targetRelHref)));
        if (joined.startsWith('../')) {
          linkErrors.push(`${rel}:${link.line} link escapes root: ${link.href}`);
          continue;
        }
        targetRel = joined;
      }

      const targetFull = path.join(resolvedRoot, targetRel);
      if (!fs.existsSync(targetFull)) {
        linkErrors.push(`${rel}:${link.line} broken link -> ${link.href}`);
        continue;
      }

      if (allExistingRel.has(targetRel) && targetRel !== rel) {
        edges.push({ source: rel, target: targetRel, kind: 'link' });
      }

      if (anchor && targetFull.endsWith('.md')) {
        const targetMd = fs.readFileSync(targetFull, 'utf8');
        const anchors = extractHeadingAnchors(targetMd);
        if (!anchors.has(anchor.toLowerCase()) && !anchors.has(anchor)) {
          linkErrors.push(`${rel}:${link.line} missing heading anchor #${anchor} in ${targetRel}`);
        }
      }
    }

    if (!isIndexOrLog) {
      const parsed = parseOkfFrontmatter(raw);
      nodes.push({
        id: rel,
        path: rel,
        scope: rel.startsWith('docs/wiki-spec/') ? 'wiki-spec' : 'wiki-code',
        type: String(parsed.data.type ?? 'Reference'),
        title: String(parsed.data.title ?? base.replace(/\.md$/u, '')),
        description: String(parsed.data.description ?? ''),
        tags: Array.isArray(parsed.data.tags) ? parsed.data.tags : [],
      });
    }
  }

  // 2. Active changes metadata for visualizer
  const activeChanges = [];
  if (fs.existsSync(changesRoot)) {
    for (const entry of fs.readdirSync(changesRoot, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === 'archive') continue;
      const tasksPath = path.join(changesRoot, entry.name, 'tasks.md');
      let done = 0;
      let total = 0;
      if (fs.existsSync(tasksPath)) {
        const tasksText = fs.readFileSync(tasksPath, 'utf8');
        for (const line of tasksText.split(/\r?\n/u)) {
          if (/^\s*-\s*\[[xX\s]\]/u.test(line)) {
            total++;
            if (/^\s*-\s*\[[xX]\]/u.test(line)) done++;
          }
        }
      }
      activeChanges.push({ name: entry.name, tasksDone: done, tasksTotal: total });
    }
  }

  // 3. Synchronize deterministic indexes + skills index
  const indexRes = synchronizeIndexes(resolvedRoot, lang, { write });
  if (write) {
    generateSkillsIndex(resolvedRoot, { lang, write: true });
  }

  // 4. Verify and optionally relocate claims + check DESIGN.md if present
  const claimsRes = verifyAndSyncClaims(resolvedRoot, { write });
  const designMd = validateDesignMd(resolvedRoot);

  // 5. Drift vs .wiki/manifest.json
  const manifestPath = path.join(resolvedRoot, '.wiki', 'manifest.json');
  const currentSources = collectSourceManifest(resolvedRoot, ignorePatterns);
  let prevSources = {};
  if (fs.existsSync(manifestPath)) {
    try {
      prevSources = jsonParseSafe(fs.readFileSync(manifestPath, 'utf8'))?.files ?? {};
    } catch {
      prevSources = {};
    }
  }

  const added = [];
  const modified = [];
  const deleted = [];
  for (const [k, h] of Object.entries(currentSources)) {
    if (!Object.hasOwn(prevSources, k)) added.push(k);
    else if (prevSources[k] !== h) modified.push(k);
  }
  for (const k of Object.keys(prevSources)) {
    if (!Object.hasOwn(currentSources, k)) deleted.push(k);
  }

  const graph = {
    version: '1.0',
    generatedAt: new Date().toISOString(),
    language: lang,
    stats: {
      wikiPages: nodes.filter((n) => n.scope === 'wiki-code').length,
      specs: nodes.filter((n) => n.scope === 'wiki-spec').length,
      activeChanges: activeChanges.length,
      totalClaims: claimsRes.totalClaims,
      staleClaims: claimsRes.staleClaims.length,
      designMdPresent: designMd.present,
      designMdValid: designMd.present ? designMd.valid : null,
    },
    nodes,
    edges,
    activeChanges,
  };

  if (write) {
    writeTextAtomic(
      manifestPath,
      JSON.stringify({ generatedAt: graph.generatedAt, files: currentSources }, null, 2) + '\n',
    );
    writeTextAtomic(
      path.join(resolvedRoot, '.wiki', 'graph.json'),
      JSON.stringify(graph, null, 2) + '\n',
    );
  }

  const errors = [
    ...okfErrors,
    ...claimsRes.staleClaims.map((s) => `Claim ${s.claimId} (${s.sidecar}): ${s.reason}`),
    ...(designMd.present && !designMd.valid ? designMd.errors : []),
    ...(strict ? [...linkErrors, ...mermaidErrors] : []),
  ];

  const warnings = [
    ...(strict ? [] : [...linkErrors, ...mermaidErrors]),
    ...(designMd.present ? designMd.warnings : []),
  ];

  return {
    ok: errors.length === 0,
    check,
    strict,
    wikiPages: graph.stats.wikiPages,
    specs: graph.stats.specs,
    activeChanges,
    claims: claimsRes,
    designMd: {
      present: designMd.present,
      valid: designMd.valid,
      stats: designMd.stats,
      errors: designMd.present ? designMd.errors : [],
      warnings: designMd.present ? designMd.warnings : [],
    },
    drift: { added, modified, deleted },
    repairedFiles,
    indexesUpdated: indexRes.updated,
    errors,
    warnings,
    graph,
  };
}
