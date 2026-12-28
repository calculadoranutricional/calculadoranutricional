#!/usr/bin/env node
import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { analyzeSourceDrift, evaluateStrictDriftErrors } from "./strict-drift.mjs";

const REPO_ROOT = path.resolve(process.cwd());
const WIKI_DIR = path.join(REPO_ROOT, "documentation", "codewiki");
const WIKI_REL_PREFIX = "documentation/codewiki";
const CLAIMS_DIR = path.join(WIKI_DIR, ".claims");
const MANIFEST_PATH = path.join(WIKI_DIR, ".page-manifest.json");
const LAST_UPDATE_PATH = path.join(WIKI_DIR, ".last-update.json");
const IGNORE_PATH = path.join(REPO_ROOT, ".openwikiignore");
const GRAPH_OUTPUT_PATH = path.join(REPO_ROOT, "public", "assets", "data", "openwiki-graph.json");

const PRODUCER_ACTOR = "openwiki/ai-studio-sync";
const MODEL_NAME = "openwiki-sync-agent";
const DEFAULT_LANGUAGE = "es";
const RANGE_CONTEXT_LINE_COUNT = 3;
const LINE_RANGE_PREFIX = "repo-lines-v1:";
const INDEX_LABELS = { files: "Archivos", directories: "Directorios" };
const EXCLUDED_CONCEPT_NAMES = new Set(["index.md", "log.md", "INSTRUCTIONS.md"]);
const OKF_STATUS_VALUES = new Set(["draft", "active", "deprecated", "stub"]);
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function sha256(input) {
  return createHash("sha256").update(input).digest("hex");
}

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function isPlainRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// ---------------------------------------------------------------------------
// .openwikiignore parser (matching official OpenWikiIgnore semantics)
// ---------------------------------------------------------------------------

function globToRegexSource(pattern) {
  let out = "";
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i];
    const next = pattern[i + 1];
    if (ch === "*" && next === "*") {
      if (pattern[i + 2] === "/") {
        out += "(?:.*/)?";
        i += 2;
      } else {
        out += ".*";
        i += 1;
      }
      continue;
    }
    if (ch === "*") {
      out += "[^/]*";
      continue;
    }
    if (ch === "?") {
      out += "[^/]";
      continue;
    }
    out += ch.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  }
  return out;
}

function compileIgnoreRule(rawLine) {
  const trimmed = rawLine.trim();
  if (!trimmed || trimmed.startsWith("#")) return null;
  let pat = trimmed.replace(/\\/gu, "/");
  const negated = pat.startsWith("!");
  if (negated) pat = pat.slice(1);
  pat = pat.replace(/^\.\/+/u, "").replace(/\/+/gu, "/");
  const anchored = pat.startsWith("/");
  const directoryOnly = pat.endsWith("/");
  pat = pat.replace(/^\/+/u, "").replace(/\/+$/u, "");
  if (!pat) return null;
  const source = globToRegexSource(pat);
  const regex =
    anchored || pat.includes("/")
      ? new RegExp(`^${source}(?:/.*)?$`, "iu")
      : new RegExp(`(^|/)${source}(/.*)?$`, "iu");
  return { directoryOnly, regex, negated };
}

async function loadIgnoreRules() {
  const defaults = [".git/", "node_modules/", "documentation/"];
  let raw = "";
  try {
    raw = await fs.readFile(IGNORE_PATH, "utf8");
  } catch {
    raw = "";
  }
  const rules = [];
  for (const line of [...defaults, ...raw.split(/\r?\n/u)]) {
    const rule = compileIgnoreRule(line);
    if (rule) rules.push(rule);
  }
  return rules;
}

function isIgnored(relPosix, isDir, rules) {
  const norm = relPosix.replace(/^\/+/u, "").replace(/\/+$/u, "");
  let matched = false;
  for (const rule of rules) {
    if (rule.directoryOnly && !isDir && !norm.includes("/")) {
      // Directory-only rule still matches children via (?:/.*)? when nested
    }
    if (rule.directoryOnly && !isDir) {
      // Only match if a parent directory segment matches
      const parts = norm.split("/");
      let dirMatch = false;
      for (let i = 1; i < parts.length; i += 1) {
        const prefix = parts.slice(0, i).join("/");
        if (rule.regex.test(prefix)) {
          dirMatch = true;
          break;
        }
      }
      if (dirMatch) matched = !rule.negated;
      continue;
    }
    if (rule.regex.test(norm)) {
      matched = !rule.negated;
    }
  }
  return matched;
}

async function collectRepoSourceFiles(rules) {
  const files = [];
  async function walk(absDir, relDir) {
    const entries = await fs.readdir(absDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const relPosix = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (isIgnored(relPosix, true, rules)) continue;
        await walk(path.join(absDir, entry.name), relPosix);
      } else if (entry.isFile()) {
        if (isIgnored(relPosix, false, rules)) continue;
        files.push(relPosix);
      }
    }
  }
  await walk(REPO_ROOT, "");
  return files.sort((a, b) => a.localeCompare(b));
}

async function computeSourceFingerprint(rules) {
  const files = await collectRepoSourceFiles(rules);
  const hasher = createHash("sha256");
  const fileHashes = new Map();
  const fileSizes = new Map();
  for (const rel of files) {
    const buf = await fs.readFile(path.join(REPO_ROOT, rel));
    const digest = sha256(buf);
    fileHashes.set(rel, digest);
    fileSizes.set(rel, buf.length);
    hasher.update(`${rel}\0${digest}\n`);
  }
  return {
    fingerprint: `sha256:${hasher.digest("hex")}`,
    files,
    fileHashes,
    fileSizes,
  };
}

// ---------------------------------------------------------------------------
// OKF Frontmatter YAML subset parser & canonical serializer
// ---------------------------------------------------------------------------

function splitFrontmatter(content) {
  const normalized = content.replace(/\r\n/gu, "\n");
  if (!normalized.startsWith("---\n")) {
    return { rawYaml: null, body: normalized };
  }
  const endMarker = normalized.indexOf("\n---\n", 4);
  const endAtEof =
    endMarker === -1 && normalized.endsWith("\n---")
      ? normalized.length - 4
      : -1;
  const closeIdx = endMarker !== -1 ? endMarker : endAtEof;
  if (closeIdx === -1) {
    return { rawYaml: null, body: normalized };
  }
  const rawYaml = normalized.slice(4, closeIdx);
  const after = endMarker !== -1 ? normalized.slice(closeIdx + 5) : "";
  const body = after.replace(/^\n+/u, "");
  return { rawYaml, body };
}

function unquoteYamlScalar(raw) {
  const s = raw.trim();
  if (s === "true") return true;
  if (s === "false") return false;
  if (s === "null" || s === "~") return null;
  if (/^-?\d+(?:\.\d+)?$/u.test(s)) return Number(s);
  if (s.startsWith('"') && s.endsWith('"')) {
    try {
      return JSON.parse(s);
    } catch {
      return s.slice(1, -1);
    }
  }
  if (s.startsWith("'") && s.endsWith("'")) {
    return s.slice(1, -1).replace(/''/gu, "'");
  }
  return s;
}

function parseInlineArray(raw) {
  const inner = raw.slice(1, -1).trim();
  if (!inner) return [];
  const items = [];
  let cur = "";
  let quote = null;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (quote) {
      cur += ch;
      if (ch === "\\" && quote === '"' && i + 1 < inner.length) {
        cur += inner[i + 1];
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === ",") {
      if (cur.trim()) items.push(unquoteYamlScalar(cur));
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) items.push(unquoteYamlScalar(cur));
  return items;
}

function splitKeyValue(line) {
  let quote = null;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quote) {
      if (ch === "\\" && quote === '"' && i + 1 < line.length) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ":" && (i + 1 === line.length || /\s/u.test(line[i + 1]))) {
      const key = line.slice(0, i).trim();
      const rest = line.slice(i + 1).trim();
      return { key, rest };
    }
  }
  return null;
}

function parseYamlFrontmatter(rawYaml) {
  if (rawYaml === null) return null;
  const lines = rawYaml.split("\n");
  const root = Object.create(null);
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) {
      i += 1;
      continue;
    }
    if (/^\s/u.test(line)) {
      throw new Error(`Indentación YAML inesperada en línea: ${line}`);
    }
    const kv = splitKeyValue(line);
    if (!kv || !kv.key || FORBIDDEN_KEYS.has(kv.key)) {
      throw new Error(`Clave YAML inválida: ${line}`);
    }
    const { key, rest } = kv;
    i += 1;

    if (rest.startsWith("[") && rest.endsWith("]")) {
      root[key] = parseInlineArray(rest);
      continue;
    }
    if (rest === ">" || rest === "|") {
      const blockLines = [];
      while (i < lines.length && (/^\s+/u.test(lines[i]) || lines[i].trim() === "")) {
        if (lines[i].trim() === "") blockLines.push("");
        else blockLines.push(lines[i].replace(/^\s{2}/u, ""));
        i += 1;
      }
      const joined =
        rest === ">"
          ? blockLines.map((l) => l.trim()).filter(Boolean).join(" ")
          : blockLines.join("\n").trimEnd();
      root[key] = joined;
      continue;
    }
    if (rest !== "") {
      root[key] = unquoteYamlScalar(rest);
      continue;
    }

    // Nested mapping or sequence
    const subLines = [];
    while (
      i < lines.length &&
      (lines[i].trim() === "" ||
        /^\s+/u.test(lines[i]) ||
        /^-\s/u.test(lines[i]) ||
        lines[i] === "-")
    ) {
      subLines.push(lines[i]);
      i += 1;
    }
    const nonEmpty = subLines.filter((l) => l.trim() && !l.trim().startsWith("#"));
    if (nonEmpty.length === 0) {
      root[key] = [];
      continue;
    }
    if (nonEmpty[0].trimStart().startsWith("-")) {
      const list = [];
      let idx = 0;
      while (idx < subLines.length) {
        const s = subLines[idx];
        const trimmed = s.trim();
        if (!trimmed || trimmed.startsWith("#")) {
          idx += 1;
          continue;
        }
        const itemIndent = s.length - s.trimStart().length;
        if (!trimmed.startsWith("-")) {
          throw new Error(`Elemento de lista YAML malformado bajo "${key}": ${s}`);
        }
        const afterDash = trimmed.slice(1).trim();
        const nestedKv = afterDash ? splitKeyValue(afterDash) : null;
        if (nestedKv) {
          const obj = Object.create(null);
          if (!FORBIDDEN_KEYS.has(nestedKv.key)) {
            obj[nestedKv.key] = unquoteYamlScalar(nestedKv.rest);
          }
          idx += 1;
          while (idx < subLines.length) {
            const sub = subLines[idx];
            const st = sub.trim();
            if (!st || st.startsWith("#")) {
              idx += 1;
              continue;
            }
            const indent = sub.length - sub.trimStart().length;
            if (indent <= itemIndent || st.startsWith("-")) break;
            const childKv = splitKeyValue(st);
            if (childKv && !FORBIDDEN_KEYS.has(childKv.key)) {
              obj[childKv.key] = unquoteYamlScalar(childKv.rest);
            }
            idx += 1;
          }
          list.push(obj);
        } else {
          list.push(unquoteYamlScalar(afterDash));
          idx += 1;
        }
      }
      root[key] = list;
    } else {
      const map = Object.create(null);
      for (const s of nonEmpty) {
        const childKv = splitKeyValue(s.trim());
        if (childKv && !FORBIDDEN_KEYS.has(childKv.key)) {
          map[childKv.key] = unquoteYamlScalar(childKv.rest);
        }
      }
      root[key] = map;
    }
  }
  return root;
}

function serializeYamlScalar(val) {
  if (typeof val === "boolean" || typeof val === "number") return String(val);
  if (val === null || val === undefined) return "null";
  return JSON.stringify(String(val));
}

function serializeFrontmatter(fields) {
  const preferredOrder = [
    "type",
    "title",
    "description",
    "language",
    "status",
    "stale_after",
    "tags",
    "updated",
    "related",
    "sources",
    "generated",
    "verified",
    "openwiki_generated",
  ];
  const keys = [
    ...preferredOrder.filter((k) => Object.hasOwn(fields, k) && fields[k] !== undefined),
    ...Object.keys(fields).filter(
      (k) => !preferredOrder.includes(k) && fields[k] !== undefined,
    ),
  ];

  const lines = ["---"];
  for (const key of keys) {
    const val = fields[key];
    if (Array.isArray(val)) {
      if (val.length === 0) continue;
      if (val.every((v) => typeof v !== "object" || v === null)) {
        if (key === "tags" || key === "related") {
          lines.push(`${key}: [${val.map(serializeYamlScalar).join(", ")}]`);
        } else {
          lines.push(`${key}:`);
          for (const item of val) lines.push(`  - ${serializeYamlScalar(item)}`);
        }
      } else {
        lines.push(`${key}:`);
        for (const item of val) {
          const itemKeys = Object.keys(item).filter((ik) => item[ik] !== undefined);
          itemKeys.forEach((ik, idx) => {
            const prefix = idx === 0 ? "  - " : "    ";
            lines.push(`${prefix}${ik}: ${serializeYamlScalar(item[ik])}`);
          });
        }
      }
    } else if (isPlainRecord(val)) {
      const subKeys = Object.keys(val).filter((sk) => val[sk] !== undefined);
      if (subKeys.length === 0) continue;
      lines.push(`${key}:`);
      for (const sk of subKeys) {
        lines.push(`  ${sk}: ${serializeYamlScalar(val[sk])}`);
      }
    } else {
      lines.push(`${key}: ${serializeYamlScalar(val)}`);
    }
  }
  lines.push("---");
  return lines.join("\n");
}

function validateOkfFrontmatterFields(fields) {
  const issues = [];
  if (!fields) {
    return ["Falta bloque frontmatter YAML con delimitadores `---`."];
  }
  if (typeof fields.type !== "string" || !fields.type.trim()) {
    issues.push("Falta campo obligatorio `type`.");
  }
  if (typeof fields.title !== "string" || !fields.title.trim()) {
    issues.push("Falta campo obligatorio `title`.");
  }
  for (const f of ["description", "language", "updated"]) {
    if (Object.hasOwn(fields, f) && (typeof fields[f] !== "string" || !fields[f].trim())) {
      issues.push(`El campo \`${f}\` debe ser una cadena no vacía.`);
    }
  }
  if (Object.hasOwn(fields, "status") && !OKF_STATUS_VALUES.has(fields.status)) {
    issues.push(`El campo \`status\` tiene valor inválido: ${fields.status}.`);
  }
  if (Object.hasOwn(fields, "tags")) {
    if (!Array.isArray(fields.tags) || fields.tags.some((t) => typeof t !== "string" || !t.trim())) {
      issues.push("El campo `tags` debe ser una lista de cadenas no vacías.");
    }
  }
  if (Object.hasOwn(fields, "related")) {
    if (
      !Array.isArray(fields.related) ||
      fields.related.some((r) => typeof r !== "string" || !r.trim())
    ) {
      issues.push("El campo `related` debe ser una lista de cadenas no vacías.");
    }
  }
  if (Object.hasOwn(fields, "sources")) {
    if (
      !Array.isArray(fields.sources) ||
      fields.sources.some(
        (s) => !isPlainRecord(s) || typeof s.resource !== "string" || !s.resource.trim(),
      )
    ) {
      issues.push("El campo `sources` debe ser una lista de objetos con `resource`.");
    }
  }
  return issues;
}

// ---------------------------------------------------------------------------
// Evidence resolver (100% compatible with OpenWiki repo-lines-v1 & repo-file-v1)
// ---------------------------------------------------------------------------

function splitSourceLines(source) {
  const lines = [];
  let start = 0;
  while (start < source.length) {
    const nl = source.indexOf("\n", start);
    const end = nl === -1 ? source.length : nl + 1;
    lines.push(source.slice(start, end));
    start = end;
  }
  return lines;
}

function parseRepositoryEvidenceResource(resource) {
  if (typeof resource !== "string" || !resource.startsWith("repo://")) {
    throw new Error(`Recurso de evidencia inválido (debe iniciar con repo://): ${resource}`);
  }
  const rest = resource.slice("repo://".length);
  const hashIdx = rest.indexOf("#");
  const relPath = hashIdx === -1 ? rest : rest.slice(0, hashIdx);
  const fragment = hashIdx === -1 ? "" : rest.slice(hashIdx + 1);
  if (!relPath || relPath.startsWith("/") || relPath.includes("..")) {
    throw new Error(`Ruta inválida en recurso de evidencia: ${resource}`);
  }
  if (!fragment) {
    return { path: relPath, range: null };
  }
  const match = /^L(\d+)(?:-L(\d+))?$/u.exec(fragment);
  if (!match) {
    throw new Error(`Ancla de línea inválida en evidencia: ${resource}`);
  }
  const startLine = Number(match[1]);
  const endLine = match[2] ? Number(match[2]) : startLine;
  if (!Number.isSafeInteger(startLine) || startLine < 1 || endLine < startLine) {
    throw new Error(`Rango de líneas inválido en evidencia: ${resource}`);
  }
  return { path: relPath, range: { startLine, endLine } };
}

function formatRepositoryEvidenceResource(parsed) {
  if (!parsed.range) return `repo://${parsed.path}`;
  if (parsed.range.startLine === parsed.range.endLine) {
    return `repo://${parsed.path}#L${parsed.range.startLine}`;
  }
  return `repo://${parsed.path}#L${parsed.range.startLine}-L${parsed.range.endLine}`;
}

function getLineRangeContent(lines, span) {
  return lines.slice(span.startIndex, span.endIndexExclusive).join("");
}

function formatLineRangeVersion(content, lines, span) {
  const preStart = Math.max(0, span.startIndex - RANGE_CONTEXT_LINE_COUNT);
  const postEnd = Math.min(lines.length, span.endIndexExclusive + RANGE_CONTEXT_LINE_COUNT);
  const metadata = {
    selectedLineCount: span.endIndexExclusive - span.startIndex,
    firstSelectedLineHash: sha256(lines[span.startIndex]),
    lastSelectedLineHash: sha256(lines[span.endIndexExclusive - 1]),
    precedingContextLineCount: span.startIndex - preStart,
    precedingContextHash: sha256(lines.slice(preStart, span.startIndex).join("")),
    followingContextLineCount: postEnd - span.endIndexExclusive,
    followingContextHash: sha256(lines.slice(span.endIndexExclusive, postEnd).join("")),
  };
  const encoded = Buffer.from(JSON.stringify(metadata), "utf8").toString("base64url");
  return `${LINE_RANGE_PREFIX}${sha256(content)}:${encoded}`;
}

function isSha256Hex(v) {
  return typeof v === "string" && /^[a-f0-9]{64}$/u.test(v);
}

function parseLineRangeVersion(value) {
  if (typeof value !== "string" || !value.startsWith(LINE_RANGE_PREFIX)) return null;
  const body = value.slice(LINE_RANGE_PREFIX.length);
  const sep = body.indexOf(":");
  if (sep === -1) return null;
  const contentHash = body.slice(0, sep);
  if (!isSha256Hex(contentHash)) return null;
  try {
    const meta = JSON.parse(Buffer.from(body.slice(sep + 1), "base64url").toString("utf8"));
    if (!isPlainRecord(meta) || Object.keys(meta).length !== 7) return null;
    if (
      !Number.isSafeInteger(meta.selectedLineCount) ||
      meta.selectedLineCount < 1 ||
      !Number.isSafeInteger(meta.precedingContextLineCount) ||
      meta.precedingContextLineCount < 0 ||
      meta.precedingContextLineCount > RANGE_CONTEXT_LINE_COUNT ||
      !Number.isSafeInteger(meta.followingContextLineCount) ||
      meta.followingContextLineCount < 0 ||
      meta.followingContextLineCount > RANGE_CONTEXT_LINE_COUNT ||
      !isSha256Hex(meta.firstSelectedLineHash) ||
      !isSha256Hex(meta.lastSelectedLineHash) ||
      !isSha256Hex(meta.precedingContextHash) ||
      !isSha256Hex(meta.followingContextHash)
    ) {
      return null;
    }
    return { contentHash, metadata: meta };
  } catch {
    return null;
  }
}

function hasMatchingRangeContext(lines, span, metadata) {
  const preOk =
    metadata.precedingContextLineCount === 0
      ? span.startIndex === 0
      : span.startIndex >= metadata.precedingContextLineCount &&
        sha256(
          lines.slice(span.startIndex - metadata.precedingContextLineCount, span.startIndex).join(""),
        ) === metadata.precedingContextHash;
  const postOk =
    metadata.followingContextLineCount === 0
      ? span.endIndexExclusive === lines.length
      : span.endIndexExclusive + metadata.followingContextLineCount <= lines.length &&
        sha256(
          lines
            .slice(span.endIndexExclusive, span.endIndexExclusive + metadata.followingContextLineCount)
            .join(""),
        ) === metadata.followingContextHash;
  return preOk && postOk;
}

function locateUnchangedLineRange(lines, hintedSpan, prev) {
  const { metadata } = prev;
  if (
    hintedSpan &&
    hintedSpan.endIndexExclusive - hintedSpan.startIndex === metadata.selectedLineCount &&
    sha256(getLineRangeContent(lines, hintedSpan)) === prev.contentHash
  ) {
    return hintedSpan;
  }
  const lineHashes = lines.map((l) => sha256(l));
  const matches = [];
  for (let start = 0; start + metadata.selectedLineCount <= lines.length; start += 1) {
    const end = start + metadata.selectedLineCount;
    if (
      lineHashes[start] !== metadata.firstSelectedLineHash ||
      lineHashes[end - 1] !== metadata.lastSelectedLineHash
    ) {
      continue;
    }
    const span = { startIndex: start, endIndexExclusive: end };
    if (sha256(getLineRangeContent(lines, span)) === prev.contentHash) {
      matches.push(span);
    }
  }
  if (matches.length === 1) return matches[0];
  const ctxMatches = matches.filter((s) => hasMatchingRangeContext(lines, s, metadata));
  return ctxMatches.length === 1 ? ctxMatches[0] : null;
}

function findContextBoundaries(lines, lineCount, contextHash, side) {
  if (lineCount === 0) return [side === "before" ? 0 : lines.length];
  const out = [];
  for (let start = 0; start + lineCount <= lines.length; start += 1) {
    if (sha256(lines.slice(start, start + lineCount).join("")) === contextHash) {
      out.push(side === "before" ? start + lineCount : start);
    }
  }
  return out;
}

function locateChangedLineRange(lines, metadata) {
  const starts = findContextBoundaries(
    lines,
    metadata.precedingContextLineCount,
    metadata.precedingContextHash,
    "before",
  );
  const ends = findContextBoundaries(
    lines,
    metadata.followingContextLineCount,
    metadata.followingContextHash,
    "after",
  );
  if (starts.length !== 1 || ends.length !== 1 || ends[0] <= starts[0]) return null;
  return { startIndex: starts[0], endIndexExclusive: ends[0] };
}

async function resolveEvidence(evidence, mode) {
  const parsed = parseRepositoryEvidenceResource(evidence.resource);
  const absTarget = path.resolve(REPO_ROOT, parsed.path);
  const relBack = path.relative(REPO_ROOT, absTarget);
  if (relBack.startsWith("..") || path.isAbsolute(relBack)) {
    throw new Error(`Evidencia fuera del repositorio: ${evidence.resource}`);
  }
  const source = await fs.readFile(absTarget, "utf8");
  if (!parsed.range) {
    const version = `repo-file-v1:sha256:${sha256(source)}`;
    return {
      resource: formatRepositoryEvidenceResource(parsed),
      version,
      changed: version !== evidence.version,
      relocated: false,
    };
  }
  const lines = splitSourceLines(source);
  const hintedSpan =
    parsed.range.endLine <= lines.length
      ? { startIndex: parsed.range.startLine - 1, endIndexExclusive: parsed.range.endLine }
      : null;

  const prevParsed = parseLineRangeVersion(evidence.version);
  if (!prevParsed || !evidence.version || evidence.version === "pending") {
    if (!hintedSpan) {
      throw new Error(
        `Rango fuera de límites en ${evidence.resource} (el archivo tiene ${lines.length} líneas).`,
      );
    }
    const content = getLineRangeContent(lines, hintedSpan);
    const version = formatLineRangeVersion(content, lines, hintedSpan);
    return {
      resource: formatRepositoryEvidenceResource(parsed),
      version,
      changed: version !== evidence.version,
      relocated: false,
    };
  }

  const unchanged = locateUnchangedLineRange(lines, hintedSpan, prevParsed);
  if (unchanged) {
    const nextResource = formatRepositoryEvidenceResource({
      path: parsed.path,
      range: { startLine: unchanged.startIndex + 1, endLine: unchanged.endIndexExclusive },
    });
    const relocated = nextResource !== evidence.resource;
    return {
      resource: nextResource,
      version: evidence.version,
      changed: relocated,
      relocated,
    };
  }

  if (mode === "write") {
    const relocatedChanged = locateChangedLineRange(lines, prevParsed.metadata);
    if (relocatedChanged) {
      const content = getLineRangeContent(lines, relocatedChanged);
      const nextResource = formatRepositoryEvidenceResource({
        path: parsed.path,
        range: {
          startLine: relocatedChanged.startIndex + 1,
          endLine: relocatedChanged.endIndexExclusive,
        },
      });
      return {
        resource: nextResource,
        version: formatLineRangeVersion(content, lines, relocatedChanged),
        changed: true,
        relocated: nextResource !== evidence.resource,
      };
    }
  }

  throw new Error(
    `Evidencia desactualizada o rota: ${evidence.resource} (su contenido fuente cambió y requiere auditoría semántica del claim; actualiza la afirmación/rango y marca "version": "pending").`,
  );
}

// ---------------------------------------------------------------------------
// Markdown link, heading anchor, and Mermaid validators
// ---------------------------------------------------------------------------

function maskMarkdownCode(content, maskInline = true) {
  let fence = null;
  return content.split(/\r?\n/u).map((line) => {
    const fenceMatch = /^\s*(`{3,}|~{3,})/u.exec(line);
    if (fence) {
      if (fenceMatch && fenceMatch[1][0] === fence.ch && fenceMatch[1].length >= fence.len) {
        fence = null;
      }
      return "";
    }
    if (fenceMatch) {
      fence = { ch: fenceMatch[1][0], len: fenceMatch[1].length };
      return "";
    }
    if (!maskInline) return line;
    return line.replace(/(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)/gu, (m) => " ".repeat(m.length));
  });
}

function slugifyHeading(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, "")
    .replace(/\s/gu, "-");
}

function extractHeadings(content) {
  const headings = [];
  const counts = new Map();
  for (const line of maskMarkdownCode(content, false)) {
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/u.exec(line);
    if (!m) continue;
    const text = m[2].trim();
    const base = slugifyHeading(text);
    const count = counts.get(base) ?? 0;
    counts.set(base, count + 1);
    const id = base ? (count === 0 ? base : `${base}-${count}`) : "";
    headings.push({ level: m[1].length, text, id });
  }
  return headings;
}

function validateMermaidFences(markdown, relPage) {
  const issues = [];
  const lines = markdown.split(/\r?\n/u);
  let open = null;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!open) {
      const start = /^\s*(`{3,}|~{3,})\s*mermaid\b.*$/iu.exec(line);
      if (start) {
        open = { marker: start[1], line: i + 1, body: [] };
      }
      continue;
    }
    const close = new RegExp(`^\\s*${open.marker[0]}{${open.marker.length},}\\s*$`, "u");
    if (close.test(line)) {
      const body = open.body.join("\n");
      const firstWord = body.trim().split(/\s+/u)[0]?.toLowerCase() ?? "";
      const isFlow = firstWord === "flowchart" || firstWord === "graph";
      if (
        isFlow &&
        (/(?:^|\n|\s)end\s*[[({]/u.test(body) || /-->\s*end\s*(?:$|\n|;)/mu.test(body))
      ) {
        issues.push(`${relPage}:${open.line} Mermaid usa palabra reservada \`end\` como ID de nodo.`);
      }
      if (/[[({][^)\]}]*;[^)\]}]*[)\]}]/u.test(body)) {
        issues.push(`${relPage}:${open.line} Mermaid contiene \`;\` sin escapar dentro de una etiqueta.`);
      }
      if (/[[({][^)\]}]*[<>][^)\]}]*[)\]}]/u.test(body)) {
        issues.push(`${relPage}:${open.line} Mermaid contiene \`<\` o \`>\` sin escapar dentro de una etiqueta.`);
      }
      open = null;
    } else {
      open.body.push(line);
    }
  }
  if (open) {
    issues.push(`${relPage}:${open.line} Bloque Mermaid sin cierre.`);
  }
  return issues;
}

function extractMarkdownLinks(content) {
  const masked = maskMarkdownCode(content, true);
  const links = [];
  const pattern = /\[([^\]]*)\]\(([^)]+)\)/gu;
  masked.forEach((line, idx) => {
    pattern.lastIndex = 0;
    let m;
    while ((m = pattern.exec(line)) !== null) {
      if (m.index > 0 && line[m.index - 1] === "!") continue;
      links.push({ text: m[1], rawHref: m[2].trim(), line: idx + 1 });
    }
  });
  return links;
}

async function validatePageLinks(relPage, content, headingMap) {
  const issues = [];
  const links = extractMarkdownLinks(content);
  const internalTargets = new Set();
  const absPageDir = path.dirname(path.join(WIKI_DIR, relPage));

  for (const { rawHref, line } of links) {
    if (
      !rawHref ||
      /^(https?:|mailto:|tel:|#)/iu.test(rawHref)
    ) {
      if (rawHref.startsWith("#")) {
        const anchor = rawHref.slice(1);
        const set = headingMap.get(relPage) ?? new Set();
        let decoded = anchor;
        try {
          decoded = decodeURIComponent(anchor);
        } catch {
          decoded = anchor;
        }
        if (anchor && !set.has(decoded)) {
          issues.push(`${relPage}:${line} Ancla interna inexistente "#${anchor}".`);
        }
      }
      continue;
    }

    const withoutTitle = rawHref.replace(/\s+(["']).*\1\s*$/u, "").trim();
    if (withoutTitle.startsWith("/")) {
      issues.push(
        `${relPage}:${line} Enlace absoluto "${withoutTitle}" prohibido en OpenWiki; usa ruta relativa.`,
      );
      continue;
    }
    if (/^(javascript|data|vbscript):/iu.test(withoutTitle)) {
      issues.push(`${relPage}:${line} Esquema de enlace inseguro "${withoutTitle}".`);
      continue;
    }

    const hashIdx = withoutTitle.indexOf("#");
    const linkPath = hashIdx === -1 ? withoutTitle : withoutTitle.slice(0, hashIdx);
    const anchor = hashIdx === -1 ? "" : withoutTitle.slice(hashIdx + 1);
    const isDir = linkPath.endsWith("/");
    const resolvedAbs = path.resolve(absPageDir, linkPath);
    const relFromRepo = toPosix(path.relative(REPO_ROOT, resolvedAbs));
    if (relFromRepo.startsWith("..") || path.isAbsolute(relFromRepo)) {
      issues.push(`${relPage}:${line} Enlace escapa del repositorio: "${linkPath}".`);
      continue;
    }
    try {
      const stat = await fs.stat(resolvedAbs);
      if (isDir && !stat.isDirectory()) {
        issues.push(`${relPage}:${line} El directorio destino no existe: "${linkPath}".`);
        continue;
      }
      if (!isDir && !stat.isFile()) {
        issues.push(`${relPage}:${line} El archivo destino no existe: "${linkPath}".`);
        continue;
      }
    } catch {
      issues.push(`${relPage}:${line} Destino inexistente: "${linkPath}".`);
      continue;
    }

    const relFromWiki = toPosix(path.relative(WIKI_DIR, resolvedAbs));
    if (
      !relFromWiki.startsWith("..") &&
      linkPath.toLowerCase().endsWith(".md") &&
      !EXCLUDED_CONCEPT_NAMES.has(path.posix.basename(relFromWiki))
    ) {
      internalTargets.add(relFromWiki.replace(/\.md$/iu, ""));
    }

    if (
      anchor &&
      !isDir &&
      linkPath.toLowerCase().endsWith(".md") &&
      !/^L\d+(?:C\d+)?(?:-L\d+(?:C\d+)?)?$/u.test(anchor)
    ) {
      let decoded = anchor;
      try {
        decoded = decodeURIComponent(anchor);
      } catch {
        decoded = anchor;
      }
      let targetAnchors = headingMap.get(relFromWiki);
      if (!targetAnchors) {
        const targetText = await fs.readFile(resolvedAbs, "utf8");
        targetAnchors = new Set(extractHeadings(targetText).map((h) => h.id).filter(Boolean));
      }
      if (!targetAnchors.has(decoded)) {
        issues.push(`${relPage}:${line} Ancla "#${anchor}" no existe en "${linkPath}".`);
      }
    }
  }

  return { issues, internalTargets: [...internalTargets].sort() };
}

// ---------------------------------------------------------------------------
// Concept discovery, deterministic index sync, manifest & graph builder
// ---------------------------------------------------------------------------

async function discoverConceptPages() {
  const pages = [];
  async function walk(absDir, relDir) {
    let entries;
    try {
      entries = await fs.readdir(absDir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        await walk(path.join(absDir, entry.name), rel);
      } else if (
        entry.isFile() &&
        entry.name.toLowerCase().endsWith(".md") &&
        !EXCLUDED_CONCEPT_NAMES.has(entry.name)
      ) {
        pages.push(rel);
      }
    }
  }
  await walk(WIKI_DIR, "");
  return pages.sort((a, b) => a.localeCompare(b));
}

async function discoverSidecarPages() {
  const sidecars = [];
  async function walk(absDir, relDir) {
    let entries;
    try {
      entries = await fs.readdir(absDir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        await walk(path.join(absDir, entry.name), rel);
      } else if (entry.isFile() && entry.name.endsWith(".json")) {
        sidecars.push(rel.replace(/\.json$/u, ".md"));
      }
    }
  }
  await walk(CLAIMS_DIR, "");
  return sidecars.sort((a, b) => a.localeCompare(b));
}

function sidecarPathForPage(relPage) {
  return path.join(CLAIMS_DIR, relPage.replace(/\.md$/iu, ".json"));
}

function escapeLabel(value) {
  return value.replaceAll("\\", "\\\\").replaceAll("[", "\\[").replaceAll("]", "\\]");
}

async function buildExpectedIndexes() {
  const expected = new Map();
  async function walkDir(absDir, isRoot) {
    const entries = await fs.readdir(absDir, { withFileTypes: true });
    const files = [];
    const dirs = [];
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      if (entry.isDirectory()) {
        dirs.push({ href: `${encodeURIComponent(entry.name)}/`, label: entry.name });
        await walkDir(path.join(absDir, entry.name), false);
      } else if (
        entry.isFile() &&
        entry.name.toLowerCase().endsWith(".md") &&
        !EXCLUDED_CONCEPT_NAMES.has(entry.name)
      ) {
        const md = await fs.readFile(path.join(absDir, entry.name), "utf8");
        const { rawYaml } = splitFrontmatter(md);
        const fields = parseYamlFrontmatter(rawYaml) ?? {};
        files.push({
          href: encodeURIComponent(entry.name),
          label:
            typeof fields.title === "string" && fields.title.trim()
              ? fields.title.trim()
              : entry.name.replace(/\.md$/iu, ""),
          description:
            typeof fields.description === "string" && fields.description.trim()
              ? fields.description.trim()
              : undefined,
        });
      }
    }
    files.sort((a, b) => a.label.localeCompare(b.label) || a.href.localeCompare(b.href));
    dirs.sort((a, b) => a.label.localeCompare(b.label) || a.href.localeCompare(b.href));
    const sections = [];
    if (files.length > 0) {
      sections.push(
        `## ${INDEX_LABELS.files}\n\n${files
          .map((f) => `- [${escapeLabel(f.label)}](${f.href})${f.description ? ` — ${f.description}` : ""}`)
          .join("\n")}`,
      );
    }
    if (dirs.length > 0) {
      sections.push(
        `## ${INDEX_LABELS.directories}\n\n${dirs
          .map((d) => `- [${escapeLabel(d.label)}](${d.href})`)
          .join("\n")}`,
      );
    }
    const header = isRoot ? '---\nokf_version: "0.2"\n---\n\n' : "";
    const content = `${header}${sections.join("\n\n") || `# ${INDEX_LABELS.files}`}\n`;
    expected.set(path.join(absDir, "index.md"), content);
  }
  await walkDir(WIKI_DIR, true);
  return expected;
}

function openWikiSourceId(resource) {
  return `openwiki-source-${sha256(resource).slice(0, 24)}`;
}

async function readJsonOptional(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8"));
  } catch {
    return null;
  }
}

function buildGraphJson({ pagesMeta, now }) {
  const nodes = pagesMeta.map((p) => ({
    id: p.nodeId,
    path: `${WIKI_REL_PREFIX}/${p.relPage}`,
    domain: p.domain,
    title: p.fields.title,
    type: p.fields.type,
    description: p.fields.description ?? "",
    language: p.fields.language ?? DEFAULT_LANGUAGE,
    tags: Array.isArray(p.fields.tags) ? p.fields.tags : [],
    updated: p.fields.updated ?? now.slice(0, 10),
    sources: (Array.isArray(p.fields.sources) ? p.fields.sources : []).map((s) => s.resource),
    verifiedAt:
      Array.isArray(p.fields.verified) && p.fields.verified[0]?.at
        ? p.fields.verified[0].at
        : now,
    claimsCount: p.claimsCount,
    headings: p.headings,
    links: p.links,
    related: p.relatedIds,
    backlinks: [],
    body: p.body,
  }));

  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const edges = [];
  const seenEdges = new Set();

  for (const node of nodes) {
    for (const targetId of node.links) {
      const target = nodeById.get(targetId);
      if (!target || target.id === node.id) continue;
      if (!target.backlinks.includes(node.id)) {
        target.backlinks.push(node.id);
      }
      const key = `${node.id}->${target.id}`;
      if (!seenEdges.has(key)) {
        seenEdges.add(key);
        edges.push({ source: node.id, target: target.id, kind: "link" });
      }
    }
    for (const relId of node.related) {
      const target = nodeById.get(relId);
      if (!target || target.id === node.id) continue;
      const key = `${node.id}->${target.id}`;
      if (!seenEdges.has(key)) {
        seenEdges.add(key);
        edges.push({ source: node.id, target: target.id, kind: "related" });
      }
    }
  }

  for (const node of nodes) {
    node.backlinks.sort((a, b) => a.localeCompare(b));
  }

  const domains = [...new Set(nodes.map((n) => n.domain))].sort((a, b) => a.localeCompare(b));
  const totalClaims = nodes.reduce((acc, n) => acc + n.claimsCount, 0);

  return {
    schemaVersion: 1,
    okfVersion: "0.2",
    generatedAt: now,
    language: DEFAULT_LANGUAGE,
    stats: {
      pages: nodes.length,
      edges: edges.length,
      claims: totalClaims,
      domains: domains.length,
    },
    domains,
    nodes,
    edges,
  };
}

function resolveRelatedIds(relPage, relatedArr, validNodeIds) {
  if (!Array.isArray(relatedArr)) return [];
  const dir = path.posix.dirname(relPage);
  const out = [];
  for (const raw of relatedArr) {
    if (typeof raw !== "string" || !raw.trim()) continue;
    const clean = raw.trim().replace(/^\//u, "");
    const candidateFromDir = path.posix
      .normalize(dir === "." ? clean : `${dir}/${clean}`)
      .replace(/\.md$/iu, "");
    const candidateRoot = clean.replace(/\.md$/iu, "");
    if (validNodeIds.has(candidateFromDir)) out.push(candidateFromDir);
    else if (validNodeIds.has(candidateRoot)) out.push(candidateRoot);
  }
  return [...new Set(out)].sort();
}

// ---------------------------------------------------------------------------
// Modes: --diff, --write, --check
// ---------------------------------------------------------------------------

async function runDiff() {
  const rules = await loadIgnoreRules();
  const { fingerprint, files, fileHashes, fileSizes } = await computeSourceFingerprint(rules);
  const manifest = await readJsonOptional(MANIFEST_PATH);
  const lastUpdate = await readJsonOptional(LAST_UPDATE_PATH);
  const pages = await discoverConceptPages();
  const sidecars = await discoverSidecarPages();

  const staleClaims = [];
  const relocatedClaims = [];
  const changedPages = [];
  const missingSidecars = [];
  const citedFilesToPages = new Map();

  for (const relPage of pages) {
    const absMd = path.join(WIKI_DIR, relPage);
    const mdBytes = await fs.readFile(absMd);
    const mdHash = `sha256:${sha256(mdBytes)}`;
    const manifestEntry = manifest?.pages?.[`/${WIKI_REL_PREFIX}/${relPage}`];
    if (!manifestEntry || manifestEntry.pageVersion !== mdHash) {
      changedPages.push({ page: relPage, reason: manifestEntry ? "page_modified" : "uncovered" });
    }
    const sidecar = await readJsonOptional(sidecarPathForPage(relPage));
    if (!sidecar) {
      missingSidecars.push(relPage);
      continue;
    }
    for (const claim of sidecar.claims ?? []) {
      for (const ev of claim.evidence ?? []) {
        try {
          const parsed = parseRepositoryEvidenceResource(ev.resource);
          const pageSet = citedFilesToPages.get(parsed.path) ?? new Set();
          pageSet.add(relPage);
          citedFilesToPages.set(parsed.path, pageSet);
          const res = await resolveEvidence(ev, "check");
          if (res.relocated) relocatedClaims.push({ page: relPage, id: claim.id, from: ev.resource, to: res.resource });
          else if (res.changed) staleClaims.push({ page: relPage, id: claim.id, resource: ev.resource });
        } catch (err) {
          staleClaims.push({
            page: relPage,
            id: claim.id,
            resource: ev.resource,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }
    }
  }

  const manifestFingerprint = typeof manifest?.sourceFingerprint === "string" ? manifest.sourceFingerprint : null;
  const drift = analyzeSourceDrift({
    files,
    fileHashes,
    fileSizes,
    prevSourceFiles: manifest?.sourceFiles,
    manifestFingerprint,
    currentFingerprint: fingerprint,
    citedFilesToPages,
  });

  const orphanSidecars = sidecars.filter((s) => !pages.includes(s));
  const report = {
    sourceFingerprintCurrent: fingerprint,
    sourceFingerprintChanged: drift.sourceFingerprintChanged,
    manifestHasFileHashes: drift.manifestHasFileHashes,
    lastUpdatedAt: lastUpdate?.updatedAt ?? null,
    trackedSourceFiles: files.length,
    wikiPages: pages.length,
    addedSourceFiles: drift.addedSourceFiles,
    modifiedSourceFiles: drift.modifiedSourceFiles,
    removedSourceFiles: drift.removedSourceFiles,
    uncoveredCodeAndTestFiles: drift.uncoveredCodeAndTestFiles,
    changedOrUncoveredPages: changedPages,
    missingSidecars,
    orphanSidecars,
    relocatedClaims,
    staleOrBrokenClaims: staleClaims,
  };
  console.log(JSON.stringify(report, null, 2));
}

async function runWriteOrCheck(mode, { strict = false } = {}) {
  const isWrite = mode === "write";
  const now = new Date().toISOString();
  const rules = await loadIgnoreRules();
  const { fingerprint, files, fileHashes, fileSizes } = await computeSourceFingerprint(rules);

  const pages = await discoverConceptPages();
  const sidecars = await discoverSidecarPages();
  const orphanSidecars = sidecars.filter((s) => !pages.includes(s));
  const errors = [];

  if (pages.length === 0) {
    errors.push(`No se encontraron páginas Markdown conceptuales en ${WIKI_REL_PREFIX}/.`);
  }
  for (const orphan of orphanSidecars) {
    errors.push(`Sidecar huérfano sin página Markdown: ${WIKI_REL_PREFIX}/.claims/${orphan.replace(/\.md$/u, ".json")}`);
  }

  const existingManifest = (await readJsonOptional(MANIFEST_PATH)) ?? { schemaVersion: 1, pages: {} };
  const existingGraph = await readJsonOptional(GRAPH_OUTPUT_PATH);
  const existingLastUpdate = await readJsonOptional(LAST_UPDATE_PATH);
  const previousBodyById = new Map(
    Array.isArray(existingGraph?.nodes)
      ? existingGraph.nodes.map((n) => [n.id, sha256(String(n.body ?? ""))])
      : [],
  );

  // Pass 1: parse pages & extract headings
  const parsedPages = [];
  const headingMap = new Map();
  const validNodeIds = new Set(pages.map((p) => p.replace(/\.md$/iu, "")));

  for (const relPage of pages) {
    const absMd = path.join(WIKI_DIR, relPage);
    const rawContent = await fs.readFile(absMd, "utf8");
    const { rawYaml, body } = splitFrontmatter(rawContent);
    let fields = null;
    try {
      fields = parseYamlFrontmatter(rawYaml);
    } catch (err) {
      errors.push(`${relPage}: YAML inválido (${err instanceof Error ? err.message : String(err)})`);
      continue;
    }
    const fmIssues = validateOkfFrontmatterFields(fields);
    for (const issue of fmIssues) errors.push(`${relPage}: ${issue}`);

    for (const mIssue of validateMermaidFences(body, relPage)) errors.push(mIssue);

    const headings = extractHeadings(body);
    headingMap.set(
      relPage,
      new Set(headings.map((h) => h.id).filter(Boolean)),
    );
    parsedPages.push({ relPage, absMd, rawContent, fields, body, headings });
  }

  // Pass 2: validate links & claims, then project or verify
  const pagesMeta = [];
  const nextManifestPages = {};
  const citedFilesToPages = new Map();

  for (const page of parsedPages) {
    const { relPage, absMd, rawContent, fields, body, headings } = page;
    const linkCheck = await validatePageLinks(relPage, body, headingMap);
    for (const lIssue of linkCheck.issues) errors.push(lIssue);

    const sidecarPath = sidecarPathForPage(relPage);
    const sidecar = await readJsonOptional(sidecarPath);
    if (!sidecar || !Array.isArray(sidecar.claims) || sidecar.claims.length === 0) {
      errors.push(`${relPage}: falta sidecar de evidencias válido en ${WIKI_REL_PREFIX}/.claims/${relPage.replace(/\.md$/u, ".json")}`);
      continue;
    }

    const wholeResources = new Set();
    let claimsChanged = false;
    const nextClaims = [];
    for (const claim of sidecar.claims) {
      if (!claim.id || !claim.statement || !Array.isArray(claim.evidence) || claim.evidence.length === 0) {
        errors.push(`${relPage}: claim inválido (${JSON.stringify(claim.id ?? "sin-id")}).`);
        continue;
      }
      const nextEvidence = [];
      for (const ev of claim.evidence) {
        try {
          const resolved = await resolveEvidence(ev, mode);
          if (!isWrite && resolved.changed) {
            errors.push(`${relPage} (${claim.id}): evidencia desincronizada para ${ev.resource}. Ejecuta --write.`);
          }
          if (resolved.changed) claimsChanged = true;
          nextEvidence.push({ resource: resolved.resource, version: resolved.version });
          const whole = parseRepositoryEvidenceResource(resolved.resource);
          wholeResources.add(`repo://${whole.path}`);
          const pageSet = citedFilesToPages.get(whole.path) ?? new Set();
          pageSet.add(relPage);
          citedFilesToPages.set(whole.path, pageSet);
        } catch (err) {
          errors.push(`${relPage} (${claim.id}): ${err instanceof Error ? err.message : String(err)}`);
        }
      }
      nextClaims.push({ id: claim.id, statement: claim.statement, evidence: nextEvidence });
    }

    if (!fields) continue;
    const bodyHash = sha256(body);
    const nodeId = relPage.replace(/\.md$/iu, "");
    const domain = relPage.includes("/") ? relPage.split("/")[0] : "root";
    const sortedResources = [...wholeResources].sort((a, b) => a.localeCompare(b));
    const projectedSources = sortedResources.map((r) => ({
      id: openWikiSourceId(r),
      resource: r,
    }));

    const existingGenerated = isPlainRecord(fields.generated) ? fields.generated : null;
    const prevBodyHash = previousBodyById.get(nodeId);
    const bodyChangedSinceGraph = prevBodyHash === undefined || prevBodyHash !== bodyHash;
    const generatedAt =
      !bodyChangedSinceGraph && typeof existingGenerated?.at === "string" && existingGenerated.at.trim()
        ? existingGenerated.at
        : now;

    const existingVerifiedAt =
      Array.isArray(fields.verified) &&
      typeof fields.verified[0]?.at === "string" &&
      fields.verified[0].at.trim()
        ? fields.verified[0].at
        : sidecar.verification?.at;
    const verifiedAt =
      !claimsChanged && !bodyChangedSinceGraph && typeof existingVerifiedAt === "string" && existingVerifiedAt.trim()
        ? existingVerifiedAt
        : now;

    let finalContent = rawContent;
    if (isWrite) {
      const nextFields = {
        ...fields,
        sources: projectedSources,
        generated: { by: PRODUCER_ACTOR, at: generatedAt },
        verified: [{ by: PRODUCER_ACTOR, at: verifiedAt }],
      };
      const cleanBody = body.replace(/[\r\n]*$/u, "");
      finalContent = `${serializeFrontmatter(nextFields)}\n\n${cleanBody}\n`;
      if (finalContent !== rawContent) {
        await fs.writeFile(absMd, finalContent, "utf8");
      }
      const pageVersion = `sha256:${sha256(Buffer.from(finalContent, "utf8"))}`;
      const nextSidecar = {
        schemaVersion: 1,
        pageVersion,
        claims: nextClaims,
        verification: { by: PRODUCER_ACTOR, at: verifiedAt },
      };
      const nextSidecarText = `${JSON.stringify(nextSidecar, null, 2)}\n`;
      const prevSidecarText = await fs.readFile(sidecarPath, "utf8").catch(() => "");
      if (nextSidecarText !== prevSidecarText) {
        await fs.mkdir(path.dirname(sidecarPath), { recursive: true });
        await fs.writeFile(sidecarPath, nextSidecarText, "utf8");
      }

      const prevManifestEntry = existingManifest.pages?.[`/${WIKI_REL_PREFIX}/${relPage}`];
      const reuseRunId =
        prevManifestEntry?.pageVersion === pageVersion &&
        typeof prevManifestEntry?.completedRunId === "string"
          ? prevManifestEntry.completedRunId
          : randomUUID();
      nextManifestPages[`/${WIKI_REL_PREFIX}/${relPage}`] = {
        sourceFingerprint: fingerprint,
        pageVersion,
        completedBy: PRODUCER_ACTOR,
        completedRunId: reuseRunId,
      };
      pagesMeta.push({
        relPage,
        nodeId,
        domain,
        fields: nextFields,
        body: cleanBody,
        headings,
        links: linkCheck.internalTargets,
        relatedIds: resolveRelatedIds(relPage, nextFields.related, validNodeIds),
        claimsCount: nextClaims.length,
      });
    } else {
      const pageVersion = `sha256:${sha256(Buffer.from(rawContent, "utf8"))}`;
      if (sidecar.pageVersion !== pageVersion) {
        errors.push(`${relPage}: pageVersion del sidecar no coincide con el SHA-256 actual del Markdown. Ejecuta --write.`);
      }
      const manifestEntry = existingManifest.pages?.[`/${WIKI_REL_PREFIX}/${relPage}`];
      if (!manifestEntry || manifestEntry.pageVersion !== pageVersion) {
        errors.push(`${relPage}: entrada ausente o desactualizada en .page-manifest.json. Ejecuta --write.`);
      }
      if (!Array.isArray(fields.sources) || fields.sources.length !== projectedSources.length) {
        errors.push(`${relPage}: \`sources\` en frontmatter no coincide con las evidencias de .claims/. Ejecuta --write.`);
      }
      if (!Array.isArray(fields.verified) || fields.verified.length === 0) {
        errors.push(`${relPage}: falta \`verified\` en frontmatter. Ejecuta --write.`);
      }
      if (!isPlainRecord(fields.generated) || !fields.generated.by) {
        errors.push(`${relPage}: falta \`generated\` en frontmatter. Ejecuta --write.`);
      }
      pagesMeta.push({
        relPage,
        nodeId,
        domain,
        fields,
        body,
        headings,
        links: linkCheck.internalTargets,
        relatedIds: resolveRelatedIds(relPage, fields.related, validNodeIds),
        claimsCount: nextClaims.length,
      });
    }
  }

  // Deterministic index files
  const expectedIndexes = await buildExpectedIndexes();
  if (isWrite) {
    for (const [absIndex, content] of expectedIndexes.entries()) {
      const cur = await fs.readFile(absIndex, "utf8").catch(() => null);
      if (cur !== content) {
        await fs.writeFile(absIndex, content, "utf8");
      }
    }
  } else {
    for (const [absIndex, content] of expectedIndexes.entries()) {
      const cur = await fs.readFile(absIndex, "utf8").catch(() => null);
      if (cur !== content) {
        errors.push(`${toPosix(path.relative(REPO_ROOT, absIndex))}: índice desincronizado. Ejecuta --write.`);
      }
    }
  }

  if (!isWrite && strict) {
    const manifestFingerprint =
      typeof existingManifest?.sourceFingerprint === "string"
        ? existingManifest.sourceFingerprint
        : null;
    const drift = analyzeSourceDrift({
      files,
      fileHashes,
      fileSizes,
      prevSourceFiles: existingManifest?.sourceFiles,
      manifestFingerprint,
      currentFingerprint: fingerprint,
      citedFilesToPages,
    });
    for (const strictError of evaluateStrictDriftErrors(drift)) {
      errors.push(strictError);
    }
  }

  if (errors.length > 0) {
    console.error("Errores de validación en Wiki de código:");
    for (const e of errors) console.error(` - ${e}`);
    process.exitCode = 1;
    return;
  }

  if (isWrite) {
    const sourceFilesObj = Object.fromEntries(
      files.map((rel) => [rel, fileHashes.get(rel)]),
    );
    const manifestObj = {
      schemaVersion: 1,
      sourceFingerprint: fingerprint,
      sourceFiles: sourceFilesObj,
      pages: Object.fromEntries(
        Object.entries(nextManifestPages).sort(([a], [b]) => a.localeCompare(b)),
      ),
    };
    await fs.writeFile(MANIFEST_PATH, `${JSON.stringify(manifestObj, null, 2)}\n`, "utf8");

    const lastUpdateObj = {
      updatedAt: now,
      command: existingLastUpdate ? "update" : "init",
      model: MODEL_NAME,
      status: "complete",
      language: DEFAULT_LANGUAGE,
    };
    await fs.writeFile(LAST_UPDATE_PATH, `${JSON.stringify(lastUpdateObj, null, 2)}\n`, "utf8");

    const graphObj = buildGraphJson({ pagesMeta, now });
    await fs.mkdir(path.dirname(GRAPH_OUTPUT_PATH), { recursive: true });
    await fs.writeFile(GRAPH_OUTPUT_PATH, `${JSON.stringify(graphObj, null, 2)}\n`, "utf8");

    console.log(
      `Wiki de código sincronizada OK (${graphObj.stats.pages} páginas, ${graphObj.stats.edges} enlaces, ${graphObj.stats.claims} claims).`,
    );
  } else {
    if (!existingLastUpdate || existingLastUpdate.status !== "complete") {
      console.error(`Error: ${WIKI_REL_PREFIX}/.last-update.json ausente o sin status="complete".`);
      process.exitCode = 1;
      return;
    }
    const existingGraphCheck = await readJsonOptional(GRAPH_OUTPUT_PATH);
    if (!existingGraphCheck || !Array.isArray(existingGraphCheck.nodes) || existingGraphCheck.nodes.length !== pages.length) {
      console.error("Error: public/assets/data/openwiki-graph.json ausente o desincronizado. Ejecuta --write.");
      process.exitCode = 1;
      return;
    }
    console.log(
      `Wiki de código verificado OK${strict ? " [strict]" : ""} (${pages.length} páginas, ${existingGraphCheck.stats?.claims ?? 0} claims, OKF v0.2 válido).`,
    );
  }
}

const args = new Set(process.argv.slice(2));
const strict = args.has("--strict");
if (args.has("--diff")) {
  await runDiff();
} else if (args.has("--write")) {
  await runWriteOrCheck("write");
} else {
  await runWriteOrCheck("check", { strict });
}
