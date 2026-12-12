import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

export function isPlainRecord(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function safeSetOwn(target, key, value) {
  if (typeof key !== 'string' || FORBIDDEN_KEYS.has(key)) {
    throw new Error(`Blocked unsafe property key: ${String(key)}`);
  }
  Object.defineProperty(target, key, {
    value,
    enumerable: true,
    writable: true,
    configurable: true,
  });
  return target;
}

function assertNoForbiddenKeysDeep(value) {
  if (Array.isArray(value)) {
    for (const item of value) assertNoForbiddenKeysDeep(item);
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (FORBIDDEN_KEYS.has(key)) {
        throw new Error(`Blocked prototype-pollution key in JSON: ${key}`);
      }
      assertNoForbiddenKeysDeep(value[key]);
    }
  }
}

export function jsonParseSafe(text) {
  const parsed = JSON.parse(text, (key, value) => {
    if (FORBIDDEN_KEYS.has(key)) {
      throw new Error(`Blocked prototype-pollution key in JSON: ${key}`);
    }
    return value;
  });
  assertNoForbiddenKeysDeep(parsed);
  return parsed;
}

export function isLexicallyWithin(rootDir, candidatePath) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedCandidate = path.resolve(candidatePath);
  if (resolvedCandidate === resolvedRoot) return true;
  const rel = path.relative(resolvedRoot, resolvedCandidate);
  return rel.length > 0 && rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

export function assertWithinRoot(rootDir, candidatePath) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(candidatePath);
  if (!isLexicallyWithin(resolvedRoot, resolvedTarget)) {
    throw new Error(`Path escapes project root: ${candidatePath}`);
  }
  // Verify symlink realpath when path or nearest existing ancestor resolves on disk
  let probe = resolvedTarget;
  while (!fs.existsSync(probe)) {
    const parent = path.dirname(probe);
    if (parent === probe) break;
    probe = parent;
  }
  if (fs.existsSync(resolvedRoot) && fs.existsSync(probe)) {
    const realRoot = fs.realpathSync(resolvedRoot);
    const realProbe = fs.realpathSync(probe);
    if (!isLexicallyWithin(realRoot, realProbe)) {
      throw new Error(`Symlink target escapes project root: ${candidatePath}`);
    }
  }
  return resolvedTarget;
}

export function sanitizeSlug(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Reject traversal, backslashes, leading slashes, or null bytes before normalization
  if (trimmed.includes('..') || trimmed.includes('\\') || trimmed.startsWith('/') || trimmed.includes('\0')) {
    return null;
  }
  const normalized = trimmed
    .toLowerCase()
    .split('/')
    .map((seg) =>
      seg
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/gu, '')
        .replace(/[^a-z0-9_-]+/gu, '-')
        .replace(/^-+|-+$/gu, ''),
    )
    .filter(Boolean);
  if (normalized.length === 0) return null;
  for (const seg of normalized) {
    if (seg === '.' || seg === '..' || FORBIDDEN_KEYS.has(seg)) return null;
  }
  return normalized.join('/');
}

export function writeTextAtomic(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = path.join(dir, `.${path.basename(filePath)}.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, filePath);
}

export function localDateIso(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function splitLinesWithEndings(text) {
  if (text.length === 0) return [];
  const matches = text.match(/[^\r\n]*(?:\r?\n|$)/gu);
  if (!matches) return [];
  if (matches[matches.length - 1] === '') matches.pop();
  return matches;
}

export function copyDirMerge(srcDir, destDir, { overwrite = true } = {}) {
  const stats = { copied: [], skipped: [] };
  function walk(src, dest) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      if (entry.name === '.DS_Store') continue;
      const srcPath = path.join(src, entry.name);
      const destPath = path.join(dest, entry.name);
      if (entry.isDirectory()) {
        walk(srcPath, destPath);
      } else if (fs.existsSync(destPath) && !overwrite) {
        stats.skipped.push(destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
        if (entry.name.endsWith('.sh')) {
          try {
            fs.chmodSync(destPath, 0o755);
          } catch {
            // Ignore chmod errors on platforms without POSIX mode bits
          }
        }
        stats.copied.push(destPath);
      }
    }
  }
  walk(srcDir, destDir);
  return stats;
}
