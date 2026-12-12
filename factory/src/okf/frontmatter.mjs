import { FORBIDDEN_KEYS, isPlainRecord, safeSetOwn } from '../utils/fs-safe.mjs';

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u;
const OKF_STATUS_VALUES = new Set(['draft', 'stable', 'deprecated']);
const ISO_OFFSET_RE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/u;

export const CONCEPT_TYPE_LABELS = {
  en: 'Reference',
  es: 'Referencia',
};

export function resolveConceptTypeLabel(lang = 'en') {
  const base = String(lang).split('-')[0].toLowerCase();
  return CONCEPT_TYPE_LABELS[base] ?? CONCEPT_TYPE_LABELS.en;
}

export function splitFrontmatter(markdown) {
  const match = FRONTMATTER_RE.exec(markdown);
  if (!match) {
    return { hasFrontmatter: false, rawYaml: '', body: markdown };
  }
  return {
    hasFrontmatter: true,
    rawYaml: match[1],
    body: markdown.slice(match[0].length),
  };
}

function unquoteScalar(raw) {
  const s = raw.trim();
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  if (/^-?\d+(?:\.\d+)?$/u.test(s) && s.length < 16) return Number(s);
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    if (s.startsWith('"')) {
      return s
        .slice(1, -1)
        .replace(/\\"/gu, '"')
        .replace(/\\\\/gu, '\\');
    }
    return s.slice(1, -1).replace(/''/gu, "'");
  }
  return s;
}

function parseInlineArray(raw) {
  const inner = raw.slice(1, -1).trim();
  if (!inner) return [];
  const items = [];
  let current = '';
  let quote = null;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (quote) {
      current += ch;
      if (ch === quote && inner[i - 1] !== '\\') quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === ',') {
      if (current.trim()) items.push(unquoteScalar(current));
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) items.push(unquoteScalar(current));
  return items;
}

function stripInlineComment(line) {
  let quote = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote && line[i - 1] !== '\\') quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '#' && (i === 0 || /\s/u.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

export function parseYamlSubset(rawYaml) {
  const result = {};
  const lines = rawYaml.split(/\r?\n/u);
  let i = 0;

  while (i < lines.length) {
    const cleaned = stripInlineComment(lines[i]);
    if (!cleaned.trim()) {
      i++;
      continue;
    }
    const kv = /^([A-Za-z0-9_.-]+):\s*(.*)$/u.exec(cleaned);
    if (!kv) {
      i++;
      continue;
    }
    const key = kv[1];
    if (FORBIDDEN_KEYS.has(key)) {
      throw new Error(`Blocked unsafe YAML key: ${key}`);
    }
    const rest = kv[2].trim();

    if (/^[>|][+-]?$/u.test(rest)) {
      const folded = rest.startsWith('>');
      const blockLines = [];
      i++;
      while (i < lines.length) {
        const rawLine = lines[i];
        if (!rawLine.trim()) {
          blockLines.push('');
          i++;
          continue;
        }
        if (/^\s+/u.test(rawLine)) {
          blockLines.push(rawLine.trim());
          i++;
        } else {
          break;
        }
      }
      const joined = folded ? blockLines.join(' ').replace(/\s+/gu, ' ').trim() : blockLines.join('\n').trim();
      safeSetOwn(result, key, joined);
      continue;
    }

    if (rest.startsWith('[') && rest.endsWith(']')) {
      safeSetOwn(result, key, parseInlineArray(rest));
      i++;
      continue;
    }
    if (rest !== '') {
      safeSetOwn(result, key, unquoteScalar(rest));
      i++;
      continue;
    }

    // Nested block (object or list)
    const nestedLines = [];
    i++;
    while (i < lines.length) {
      const nextRaw = stripInlineComment(lines[i]);
      if (!nextRaw.trim()) {
        i++;
        continue;
      }
      if (/^\s+/u.test(nextRaw)) {
        nestedLines.push(nextRaw);
        i++;
      } else {
        break;
      }
    }

    if (nestedLines.length === 0) {
      safeSetOwn(result, key, '');
      continue;
    }

    const firstTrimmed = nestedLines[0].trim();
    if (firstTrimmed.startsWith('- ')) {
      const list = [];
      let currentObj = null;
      for (const nLine of nestedLines) {
        const t = nLine.trim();
        if (t.startsWith('- ')) {
          if (currentObj) {
            list.push(currentObj);
            currentObj = null;
          }
          const afterDash = t.slice(2).trim();
          const inlineObjMatch = /^([A-Za-z0-9_.-]+):\s*(.+)$/u.exec(afterDash);
          if (inlineObjMatch) {
            currentObj = {};
            safeSetOwn(currentObj, inlineObjMatch[1], unquoteScalar(inlineObjMatch[2]));
          } else {
            list.push(unquoteScalar(afterDash));
          }
        } else if (currentObj) {
          const subMatch = /^([A-Za-z0-9_.-]+):\s*(.*)$/u.exec(t);
          if (subMatch) {
            safeSetOwn(currentObj, subMatch[1], unquoteScalar(subMatch[2]));
          }
        }
      }
      if (currentObj) list.push(currentObj);
      safeSetOwn(result, key, list);
    } else {
      const obj = {};
      for (const nLine of nestedLines) {
        const subMatch = /^([A-Za-z0-9_.-]+):\s*(.*)$/u.exec(nLine.trim());
        if (subMatch) {
          safeSetOwn(obj, subMatch[1], unquoteScalar(subMatch[2]));
        }
      }
      safeSetOwn(result, key, obj);
    }
  }
  return result;
}

export function parseOkfFrontmatter(markdown) {
  const { hasFrontmatter, rawYaml, body } = splitFrontmatter(markdown);
  if (!hasFrontmatter) {
    return { hasFrontmatter: false, data: {}, body };
  }
  return { hasFrontmatter: true, data: parseYamlSubset(rawYaml), body };
}

function formatYamlScalar(value) {
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  if (value === null || value === undefined) return '""';
  const str = String(value);
  if (
    str === '' ||
    /[:#\[\]{},&*!|>'"%@`\r\n]/u.test(str) ||
    /^(?:true|false|null|~|-?\d+(?:\.\d+)?)$/u.test(str) ||
    str !== str.trim()
  ) {
    return `"${str.replace(/\\/gu, '\\\\').replace(/"/gu, '\\"')}"`;
  }
  return str;
}

export function serializeOkfFrontmatter(data) {
  const priorityOrder = [
    'okf_version',
    'type',
    'title',
    'description',
    'resource',
    'status',
    'tags',
    'generated',
    'verified',
    'sources',
  ];
  const keys = [
    ...priorityOrder.filter((k) => Object.hasOwn(data, k) && data[k] !== undefined),
    ...Object.keys(data).filter((k) => !priorityOrder.includes(k) && data[k] !== undefined),
  ];

  const lines = ['---'];
  for (const key of keys) {
    const val = data[key];
    if (Array.isArray(val)) {
      if (val.length === 0) {
        lines.push(`${key}: []`);
      } else if (val.every((item) => typeof item !== 'object' || item === null)) {
        lines.push(`${key}: [${val.map((item) => formatYamlScalar(item)).join(', ')}]`);
      } else {
        lines.push(`${key}:`);
        for (const item of val) {
          if (isPlainRecord(item)) {
            const entries = Object.entries(item);
            if (entries.length > 0) {
              lines.push(`  - ${entries[0][0]}: ${formatYamlScalar(entries[0][1])}`);
              for (const [subK, subV] of entries.slice(1)) {
                lines.push(`    ${subK}: ${formatYamlScalar(subV)}`);
              }
            }
          } else {
            lines.push(`  - ${formatYamlScalar(item)}`);
          }
        }
      }
    } else if (isPlainRecord(val)) {
      lines.push(`${key}:`);
      for (const [subK, subV] of Object.entries(val)) {
        lines.push(`  ${subK}: ${formatYamlScalar(subV)}`);
      }
    } else {
      lines.push(`${key}: ${formatYamlScalar(val)}`);
    }
  }
  lines.push('---');
  return lines.join('\n');
}

export function composeOkfDocument(data, body) {
  const cleanBody = body.replace(/^\r?\n/u, '');
  return `${serializeOkfFrontmatter(data)}\n\n${cleanBody}`;
}

export function validateOkfFrontmatter(markdown, { isRootIndex = false, isIndexOrLog = false } = {}) {
  const { hasFrontmatter, data } = parseOkfFrontmatter(markdown);
  const issues = [];

  if (isIndexOrLog) {
    if (isRootIndex) {
      if (!hasFrontmatter || data.okf_version !== '0.2') {
        issues.push({ code: 'okf_root_index_version', message: 'Root index.md must declare okf_version: "0.2".' });
      }
    } else if (hasFrontmatter && typeof data.type === 'string') {
      issues.push({ code: 'okf_reserved_concept_frontmatter', message: 'Subdirectory index.md/log.md must not carry concept frontmatter.' });
    }
    return { valid: issues.length === 0, issues, data };
  }

  if (!hasFrontmatter) {
    return {
      valid: false,
      issues: [{ code: 'missing_frontmatter', message: 'Concept page must begin with OKF v0.2 YAML frontmatter.' }],
      data: {},
    };
  }

  if (typeof data.type !== 'string' || data.type.trim() === '') {
    issues.push({ code: 'missing_type', message: 'OKF frontmatter requires a non-empty "type" string.' });
  }
  for (const optStr of ['title', 'description', 'resource']) {
    if (Object.hasOwn(data, optStr) && (typeof data[optStr] !== 'string' || data[optStr].trim() === '')) {
      issues.push({ code: `invalid_${optStr}`, message: `OKF "${optStr}" must be a non-empty string when present.` });
    }
  }
  if (Object.hasOwn(data, 'status') && !OKF_STATUS_VALUES.has(String(data.status))) {
    issues.push({ code: 'invalid_status', message: 'OKF "status" must be draft, stable, or deprecated.' });
  }
  if (Object.hasOwn(data, 'tags') && (!Array.isArray(data.tags) || data.tags.some((t) => typeof t !== 'string' || !t.trim()))) {
    issues.push({ code: 'invalid_tags', message: 'OKF "tags" must be an array of non-empty strings.' });
  }
  if (Object.hasOwn(data, 'generated')) {
    if (!isPlainRecord(data.generated) || typeof data.generated.by !== 'string' || !ISO_OFFSET_RE.test(String(data.generated.at ?? ''))) {
      issues.push({ code: 'invalid_generated', message: 'OKF "generated" must have { by, at } with ISO-8601 offset.' });
    }
  }
  return { valid: issues.length === 0, issues, data };
}

export function deriveTitleFromBody(body, filePath) {
  const h1 = /^#\s+(.+)$/mu.exec(body);
  if (h1 && h1[1].trim()) return h1[1].trim();
  const base = filePath.split('/').pop()?.replace(/\.md$/iu, '') ?? 'concept';
  return base
    .split(/[-_]+/u)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function repairOkfFrontmatter(markdown, filePath, lang = 'en') {
  const validation = validateOkfFrontmatter(markdown);
  if (validation.valid) {
    return { changed: false, content: markdown, data: validation.data };
  }
  const { data, body } = parseOkfFrontmatter(markdown);
  const next = { ...data };
  let fallbackDerived = false;
  if (typeof next.type !== 'string' || !next.type.trim()) {
    next.type = resolveConceptTypeLabel(lang);
    fallbackDerived = true;
  }
  if (typeof next.title !== 'string' || !next.title.trim()) {
    next.title = deriveTitleFromBody(body, filePath);
    fallbackDerived = true;
  }
  if (fallbackDerived) {
    next.wiki_code_generated = true;
  }
  const repaired = composeOkfDocument(next, body);
  return { changed: repaired !== markdown, content: repaired, data: next };
}
