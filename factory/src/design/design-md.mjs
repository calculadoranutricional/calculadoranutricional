import fs from 'node:fs';
import path from 'node:path';
import {
  assertWithinRoot,
  FORBIDDEN_KEYS,
  isPlainRecord,
  safeSetOwn,
  writeTextAtomic,
} from '../utils/fs-safe.mjs';
import { splitFrontmatter } from '../okf/frontmatter.mjs';

const STANDARD_SECTIONS = new Set([
  'colors',
  'typography',
  'spacing',
  'rounded',
  'elevation',
  'motion',
  'components',
]);

function stripYamlComment(line) {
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

function unquoteYamlScalar(raw) {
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
      return s.slice(1, -1).replace(/\\"/gu, '"').replace(/\\\\/gu, '\\');
    }
    return s.slice(1, -1).replace(/''/gu, "'");
  }
  return s;
}

function parseInlineYamlArray(raw) {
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
      if (current.trim()) items.push(unquoteYamlScalar(current));
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) items.push(unquoteYamlScalar(current));
  return items;
}

function tokenizeYamlLines(rawYaml) {
  const lines = rawYaml.split(/\r?\n/u);
  const tokens = [];
  for (let i = 0; i < lines.length; i++) {
    const cleaned = stripYamlComment(lines[i]);
    if (!cleaned.trim()) continue;
    const indent = /^(\s*)/u.exec(cleaned)[1].length;
    tokens.push({ lineNo: i + 1, indent, text: cleaned.trim(), raw: lines[i] });
  }
  return tokens;
}

function parseBlockScalar(lines, startIdx, baseIndent, style) {
  const folded = style.startsWith('>');
  const parts = [];
  let i = startIdx;
  while (i < lines.length) {
    const rawLine = lines[i];
    if (!rawLine.trim()) {
      parts.push('');
      i++;
      continue;
    }
    const lineIndent = /^(\s*)/u.exec(rawLine)[1].length;
    if (lineIndent <= baseIndent) break;
    parts.push(rawLine.slice(Math.min(lineIndent, baseIndent + 2)).trimEnd());
    i++;
  }
  while (parts.length > 0 && parts[parts.length - 1] === '') parts.pop();
  const value = folded
    ? parts
        .join('\n')
        .replace(/\n+/gu, (m) => (m.length > 1 ? '\n' : ' '))
        .trim()
    : parts.join('\n');
  return { value, nextIdx: i };
}

export function parseDesignYaml(rawYaml) {
  const rawLines = rawYaml.split(/\r?\n/u);

  function parseNode(startIdx, expectedIndent) {
    while (startIdx < rawLines.length && !stripYamlComment(rawLines[startIdx]).trim()) {
      startIdx++;
    }
    if (startIdx >= rawLines.length) return { value: {}, nextIdx: startIdx };

    const firstClean = stripYamlComment(rawLines[startIdx]).trim();
    const isList = firstClean.startsWith('-');
    if (isList) {
      const list = [];
      let i = startIdx;
      while (i < rawLines.length) {
        const clean = stripYamlComment(rawLines[i]);
        if (!clean.trim()) {
          i++;
          continue;
        }
        const indent = /^(\s*)/u.exec(clean)[1].length;
        if (indent < expectedIndent) break;
        if (indent > expectedIndent) break;
        const trimmed = clean.trim();
        if (!trimmed.startsWith('-')) break;
        const afterDash = trimmed.slice(1).trim();
        if (!afterDash) {
          const child = parseNode(i + 1, indent + 2);
          list.push(child.value);
          i = child.nextIdx;
        } else {
          const kv = /^([A-Za-z0-9_.-]+):\s*(.*)$/u.exec(afterDash);
          if (kv) {
            const obj = {};
            if (FORBIDDEN_KEYS.has(kv[1])) throw new Error(`Blocked unsafe YAML key: ${kv[1]}`);
            safeSetOwn(obj, kv[1], unquoteYamlScalar(kv[2]));
            let j = i + 1;
            while (j < rawLines.length) {
              const subClean = stripYamlComment(rawLines[j]);
              if (!subClean.trim()) {
                j++;
                continue;
              }
              const subIndent = /^(\s*)/u.exec(subClean)[1].length;
              if (subIndent <= indent) break;
              const subKv = /^([A-Za-z0-9_.-]+):\s*(.*)$/u.exec(subClean.trim());
              if (subKv) {
                if (FORBIDDEN_KEYS.has(subKv[1])) throw new Error(`Blocked unsafe YAML key: ${subKv[1]}`);
                safeSetOwn(obj, subKv[1], unquoteYamlScalar(subKv[2]));
              }
              j++;
            }
            list.push(obj);
            i = j;
          } else {
            list.push(unquoteYamlScalar(afterDash));
            i++;
          }
        }
      }
      return { value: list, nextIdx: i };
    }

    const obj = {};
    let i = startIdx;
    while (i < rawLines.length) {
      const clean = stripYamlComment(rawLines[i]);
      if (!clean.trim()) {
        i++;
        continue;
      }
      const indent = /^(\s*)/u.exec(clean)[1].length;
      if (indent < expectedIndent) break;
      if (indent > expectedIndent) {
        i++;
        continue;
      }
      const trimmed = clean.trim();
      const kv = /^([A-Za-z0-9_.-]+):\s*(.*)$/u.exec(trimmed);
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
        const block = parseBlockScalar(rawLines, i + 1, indent, rest);
        safeSetOwn(obj, key, block.value);
        i = block.nextIdx;
      } else if (rest === '') {
        let peek = i + 1;
        while (peek < rawLines.length && !stripYamlComment(rawLines[peek]).trim()) peek++;
        if (peek < rawLines.length) {
          const nextIndent = /^(\s*)/u.exec(rawLines[peek])[1].length;
          if (nextIndent > indent) {
            const child = parseNode(peek, nextIndent);
            safeSetOwn(obj, key, child.value);
            i = child.nextIdx;
            continue;
          }
        }
        safeSetOwn(obj, key, {});
        i++;
      } else if (rest.startsWith('[') && rest.endsWith(']')) {
        safeSetOwn(obj, key, parseInlineYamlArray(rest));
        i++;
      } else {
        safeSetOwn(obj, key, unquoteYamlScalar(rest));
        i++;
      }
    }
    return { value: obj, nextIdx: i };
  }

  const parsed = parseNode(0, 0);
  void tokenizeYamlLines;
  return isPlainRecord(parsed.value) ? parsed.value : {};
}

export function parseDesignMd(markdown) {
  const split = splitFrontmatter(markdown);
  const data = split.hasFrontmatter ? parseDesignYaml(split.rawYaml) : {};
  const headings = [];
  for (const line of split.body.split(/\r?\n/u)) {
    const m = /^#{1,3}\s+(.+?)\s*$/u.exec(line);
    if (m) headings.push(m[1].trim());
  }
  return {
    hasFrontmatter: split.hasFrontmatter,
    data,
    body: split.body,
    headings,
  };
}

function parseHexRgb(colorStr) {
  if (typeof colorStr !== 'string') return null;
  const s = colorStr.trim();
  const short = /^#([0-9a-f]{3})$/iu.exec(s);
  if (short) {
    const [r, g, b] = short[1].split('').map((c) => Number.parseInt(c + c, 16));
    return [r, g, b];
  }
  const full = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/iu.exec(s);
  if (full) {
    const hex = full[1];
    return [
      Number.parseInt(hex.slice(0, 2), 16),
      Number.parseInt(hex.slice(2, 4), 16),
      Number.parseInt(hex.slice(4, 6), 16),
    ];
  }
  return null;
}

function relativeLuminance([r, g, b]) {
  const chan = [r, g, b].map((v) => {
    const srgb = v / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * chan[0] + 0.7152 * chan[1] + 0.0722 * chan[2];
}

export function computeContrastRatio(colorA, colorB) {
  const rgbA = parseHexRgb(colorA);
  const rgbB = parseHexRgb(colorB);
  if (!rgbA || !rgbB) return null;
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function resolveTokenRef(value, data) {
  if (typeof value !== 'string') return { resolved: value, missingRef: null };
  const match = /^\{([A-Za-z0-9_.-]+)\}$/u.exec(value.trim());
  if (!match) return { resolved: value, missingRef: null };
  const parts = match[1].split('.');
  let cur = data;
  for (const part of parts) {
    if (!cur || typeof cur !== 'object' || !Object.hasOwn(cur, part)) {
      return { resolved: null, missingRef: match[1] };
    }
    cur = cur[part];
  }
  return { resolved: cur, missingRef: null };
}

export function validateDesignMd(rootDir) {
  const resolvedRoot = path.resolve(rootDir);
  const filePath = assertWithinRoot(resolvedRoot, path.join(resolvedRoot, 'DESIGN.md'));
  if (!fs.existsSync(filePath)) {
    return {
      present: false,
      valid: false,
      errors: ['DESIGN.md not found at repository root.'],
      warnings: [],
      stats: { colors: 0, typography: 0, spacing: 0, rounded: 0, components: 0 },
    };
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  let parsed;
  try {
    parsed = parseDesignMd(raw);
  } catch (err) {
    return {
      present: true,
      valid: false,
      errors: [`DESIGN.md YAML parse error: ${err instanceof Error ? err.message : String(err)}`],
      warnings: [],
      stats: { colors: 0, typography: 0, spacing: 0, rounded: 0, components: 0 },
    };
  }

  const errors = [];
  const warnings = [];
  const { data, headings } = parsed;

  if (!parsed.hasFrontmatter) {
    errors.push('DESIGN.md is missing YAML frontmatter (--- ... ---).');
  } else {
    if (!data.version) warnings.push('DESIGN.md frontmatter should declare `version: alpha`.');
    if (typeof data.name !== 'string' || !data.name.trim()) {
      errors.push('DESIGN.md frontmatter requires non-empty `name`.');
    }

    const omittedSet = new Set();
    if (Array.isArray(data.omitted)) {
      for (const item of data.omitted) {
        const sec = typeof item === 'string' ? item : item?.section;
        if (typeof sec === 'string' && STANDARD_SECTIONS.has(sec)) {
          omittedSet.add(sec);
        } else {
          warnings.push(`DESIGN.md omitted entry references unknown section "${String(sec ?? item)}".`);
        }
      }
    }

    for (const reqSec of ['colors', 'typography']) {
      if (!omittedSet.has(reqSec) && (!isPlainRecord(data[reqSec]) || Object.keys(data[reqSec]).length === 0)) {
        errors.push(`DESIGN.md frontmatter missing \`${reqSec}\` token map (or mark in \`omitted\`).`);
      }
    }

    if (isPlainRecord(data.components)) {
      for (const [compName, compDef] of Object.entries(data.components)) {
        if (!isPlainRecord(compDef)) continue;
        for (const [prop, val] of Object.entries(compDef)) {
          const { missingRef } = resolveTokenRef(val, data);
          if (missingRef) {
            errors.push(`DESIGN.md component "${compName}.${prop}" references missing token "{${missingRef}}".`);
          }
        }
        const bgRes = resolveTokenRef(compDef.backgroundColor, data);
        const fgRes = resolveTokenRef(compDef.textColor, data);
        if (typeof bgRes.resolved === 'string' && typeof fgRes.resolved === 'string') {
          const ratio = computeContrastRatio(bgRes.resolved, fgRes.resolved);
          if (ratio !== null && ratio < 4.5) {
            warnings.push(
              `WCAG contrast warning in component "${compName}": ${fgRes.resolved} on ${bgRes.resolved} = ${ratio.toFixed(2)}:1 (< 4.5:1 AA).`,
            );
          }
        }
      }
    }
  }

  const lowerHeadings = new Set(headings.map((h) => h.toLowerCase()));
  for (const requiredHeading of ['overview', 'colors', 'typography']) {
    if (!lowerHeadings.has(requiredHeading)) {
      warnings.push(`DESIGN.md prose is missing recommended "## ${requiredHeading[0].toUpperCase()}${requiredHeading.slice(1)}" section.`);
    }
  }

  return {
    present: true,
    valid: errors.length === 0,
    errors,
    warnings,
    data,
    stats: {
      colors: isPlainRecord(data.colors) ? Object.keys(data.colors).length : 0,
      typography: isPlainRecord(data.typography) ? Object.keys(data.typography).length : 0,
      spacing: isPlainRecord(data.spacing) ? Object.keys(data.spacing).length : 0,
      rounded: isPlainRecord(data.rounded) ? Object.keys(data.rounded).length : 0,
      components: isPlainRecord(data.components) ? Object.keys(data.components).length : 0,
    },
  };
}

export function buildDesignMdTemplate({ projectName = 'My Project', lang = 'es', stack = [] } = {}) {
  const isEs = String(lang).startsWith('es');
  const safeName = String(projectName).trim() || 'My Project';
  const stackLine = stack.length > 0 ? stack.join(', ') : (isEs ? 'Web App / SPA' : 'Web App / SPA');
  const desc = isEs
    ? `Sistema de diseño vivo para ${safeName} (${stackLine}): tokens duales claro/oscuro, escala tipográfica, espaciado, radios, componentes y reglas de accesibilidad WCAG AA.`
    : `Living design system for ${safeName} (${stackLine}): dual light/dark color tokens, typographic scale, spacing, radii, components, and WCAG AA accessibility rules.`;

  const body = isEs
    ? `# Design System — ${safeName}

## Overview

Documentación visual y contrato único de diseño para **${safeName}** (formato estándar [google-labs-code/design.md](https://github.com/google-labs-code/design.md)). Todo agente o desarrollador debe consultar este archivo antes de crear o modificar pantallas, tokens CSS o componentes UI.

## Colors

- **Esquema dual:** \`light-*\` y \`dark-*\` preparados para \`color-scheme: light dark\` y \`light-dark()\`.
- **Contraste AA:** Todo par texto/fondo de componente debe mantener ratio \`>= 4.5:1\` (verificado con \`factory design check\`).
- **Acento principal:** \`primary\` (\`#1558d6\` en claro / \`#60a5fa\` en oscuro) reservado para la acción primaria de cada vista.

## Typography

- **Jerarquía:** \`app-title\` (18px/700), \`section-heading\` (15px/700), \`body\` (14px/400), \`caption\` (12px/500) y \`mono-code\` para código/datos técnicos.
- **Números tabulares:** Usar \`font-variant-numeric: tabular-nums\` en tablas, KPIs y contadores.

## Layout

- **Contenedor:** \`max-width: 1200px\`, retícula base de \`4px\` (\`spacing.unit\`) y brechas consistentes (\`16px\` / \`12px\`).
- **Breakpoints:** Móvil (\`390px\`), tablet (\`768px\`), escritorio (\`1280px+\`). Cero scroll horizontal no intencional.

## Elevation & Depth

- Priorizar jerarquía tonal plana (\`background\` -> \`surface\` -> \`card\`) con bordes sutiles antes que sombras pesadas.

## Shapes

- Radios escalonados definidos en \`rounded\`: \`sm\` (6px), \`control\` (10px), \`card\` (12px), \`pill\` (999px).

## Components

- **\`app-header-light\` / \`app-header-dark\`:** Barra superior limpia con título legible y acciones acotadas.
- **\`surface-card-light\` / \`surface-card-dark\`:** Tarjeta contenedora estándar con \`rounded.card\` y padding \`16px\`.
- **\`button-primary-light\` / \`button-primary-dark\`:** Botón de acción principal con foco visible (\`outline >= 2px\`) y área táctil mínima de \`44x44px\` en móvil.

## Do's and Don'ts

### Do
- Mantener los tokens YAML sincronizados con CSS/Tailwind (\`factory design export\`) y validar contraste (\`factory design check\`).
- Usar controles nativos (\`<button>\`, \`<a href>\`, \`<dialog>\`) y respetar \`prefers-reduced-motion\`.

### Don't
- No introducir colores hexadecimales sueltos fuera de \`DESIGN.md\`.
- No mezclar múltiples estilos visuales ni crear componentes duplicados sin revisar este archivo y \`docs/wiki-code/\`.
`
    : `# Design System — ${safeName}

## Overview

Single visual source of truth for **${safeName}** following the [google-labs-code/design.md](https://github.com/google-labs-code/design.md) specification. Coding agents and engineers should read this file before designing or implementing UI screens, CSS tokens, or components.

## Colors

- **Dual Scheme:** \`light-*\` and \`dark-*\` tokens designed for \`color-scheme: light dark\` and \`light-dark()\`.
- **WCAG AA Contrast:** Every component foreground/background pair must keep \`>= 4.5:1\` contrast (verified via \`factory design check\`).
- **Primary Accent:** Reserve \`primary\` (\`#1558d6\` light / \`#60a5fa\` dark) for the primary call to action on each screen.

## Typography

- **Scale:** \`app-title\` (18px/700), \`section-heading\` (15px/700), \`body\` (14px/400), \`caption\` (12px/500), and \`mono-code\` for code/telemetry.
- **Tabular Numerals:** Apply \`font-variant-numeric: tabular-nums\` on tables, KPIs, and counters.

## Layout

- **Container:** \`max-width: 1200px\`, \`4px\` base spacing grid (\`spacing.unit\`), and consistent gaps (\`16px\` / \`12px\`).
- **Breakpoints:** Mobile (\`390px\`), tablet (\`768px\`), desktop (\`1280px+\`) with zero unintended horizontal overflow.

## Elevation & Depth

- Prefer flat tonal surface layering (\`background\` -> \`surface\` -> \`card\`) with crisp hairline borders over heavy drop shadows.

## Shapes

- Consistent corner radii from \`rounded\`: \`sm\` (6px), \`control\` (10px), \`card\` (12px), \`pill\` (999px).

## Components

- **\`app-header-light\` / \`app-header-dark\`:** Top application bar with clear title hierarchy and bounded actions.
- **\`surface-card-light\` / \`surface-card-dark\`:** Standard container card using \`rounded.card\` and \`16px\` padding.
- **\`button-primary-light\` / \`button-primary-dark\`:** Primary action button with visible focus ring and \`>= 44x44px\` touch target on mobile.

## Do's and Don'ts

### Do
- Keep YAML tokens synchronized with CSS/Tailwind (\`factory design export\`) and verify contrast (\`factory design check\`).
- Use semantic HTML primitives (\`<button>\`, \`<a href>\`, \`<dialog>\`) and honor \`prefers-reduced-motion\`.

### Don't
- Do not hardcode arbitrary hex colors outside \`DESIGN.md\`.
- Do not duplicate component chrome without reviewing \`DESIGN.md\` and \`docs/wiki-code/\`.
`;

  return `---
version: alpha
name: ${safeName}
description: >-
  ${desc}
colors:
  primary: "#1558d6"
  secondary: "#15803d"
  danger: "#b91c1c"
  light-background: "#ffffff"
  light-surface: "#f5f6f8"
  light-card: "#ffffff"
  light-title: "#111827"
  light-text: "#374151"
  light-text-secondary: "#4b5563"
  light-border: "#d1d5db"
  dark-primary: "#60a5fa"
  dark-secondary: "#4ade80"
  dark-danger: "#f87171"
  dark-background: "#18181b"
  dark-surface: "#27272a"
  dark-card: "#27272a"
  dark-title: "#f4f4f5"
  dark-text: "#e4e4e7"
  dark-text-secondary: "#a1a1aa"
  dark-border: "#3f3f46"
typography:
  app-title:
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif'
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.25
  section-heading:
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif'
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif'
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif'
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.35
  mono-code:
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace'
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
spacing:
  unit: 4px
  container-max-width: 1200px
  main-gap: 16px
  compact-gap: 12px
  card-padding: 16px
rounded:
  sm: 6px
  control: 10px
  card: 12px
  pill: 999px
components:
  app-header-light:
    backgroundColor: "{colors.light-background}"
    textColor: "{colors.light-title}"
    typography: "{typography.app-title}"
    height: 56px
  app-header-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-title}"
    typography: "{typography.app-title}"
    height: 56px
  surface-card-light:
    backgroundColor: "{colors.light-card}"
    textColor: "{colors.light-text}"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: 16px
  surface-card-dark:
    backgroundColor: "{colors.dark-card}"
    textColor: "{colors.dark-text}"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: 16px
  button-primary-light:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: 10px
  button-primary-dark:
    backgroundColor: "{colors.dark-primary}"
    textColor: "{colors.dark-background}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: 10px
---

${body}`;
}

export function scaffoldDesignMd(rootDir, { lang = 'es', projectName, stack = [] } = {}) {
  const resolvedRoot = path.resolve(rootDir);
  const designPath = assertWithinRoot(resolvedRoot, path.join(resolvedRoot, 'DESIGN.md'));
  if (fs.existsSync(designPath)) {
    return { status: 'preserved', path: 'DESIGN.md' };
  }
  const detectedName = projectName || path.basename(resolvedRoot) || 'My Project';
  writeTextAtomic(designPath, buildDesignMdTemplate({ projectName: detectedName, lang, stack }));
  return { status: 'created', path: 'DESIGN.md' };
}

export function exportDesignTokens(rootDir, { format = 'css' } = {}) {
  const validation = validateDesignMd(rootDir);
  if (!validation.present) {
    throw new Error('DESIGN.md not found. Run "factory design init" or "factory init" first.');
  }
  if (!validation.valid) {
    throw new Error(`DESIGN.md validation failed:\n- ${validation.errors.join('\n- ')}`);
  }

  const data = validation.data;
  const colors = isPlainRecord(data.colors) ? data.colors : {};
  const typography = isPlainRecord(data.typography) ? data.typography : {};
  const spacing = isPlainRecord(data.spacing) ? data.spacing : {};
  const rounded = isPlainRecord(data.rounded) ? data.rounded : {};

  const normFormat = String(format).toLowerCase();
  if (normFormat === 'json' || normFormat === 'dtcg') {
    const out = {
      $schema: 'https://tr.designtokens.org/format/',
      name: data.name ?? 'Design System',
      color: {},
      dimension: {},
      typography: {},
    };
    for (const [k, v] of Object.entries(colors)) {
      safeSetOwn(out.color, k, { $type: 'color', $value: String(v) });
    }
    for (const [k, v] of Object.entries(spacing)) {
      safeSetOwn(out.dimension, `space-${k}`, { $type: 'dimension', $value: String(v) });
    }
    for (const [k, v] of Object.entries(rounded)) {
      safeSetOwn(out.dimension, `radius-${k}`, { $type: 'dimension', $value: String(v) });
    }
    for (const [k, v] of Object.entries(typography)) {
      if (isPlainRecord(v)) {
        safeSetOwn(out.typography, k, { $type: 'typography', $value: v });
      }
    }
    return `${JSON.stringify(out, null, 2)}\n`;
  }

  if (normFormat === 'tailwind') {
    const lines = ['@theme {'];
    for (const [k, v] of Object.entries(colors)) lines.push(`  --color-${k}: ${v};`);
    for (const [k, v] of Object.entries(spacing)) lines.push(`  --spacing-${k}: ${v};`);
    for (const [k, v] of Object.entries(rounded)) lines.push(`  --radius-${k}: ${v};`);
    for (const [k, v] of Object.entries(typography)) {
      if (isPlainRecord(v) && v.fontFamily) {
        lines.push(`  --font-${k}: ${v.fontFamily};`);
      }
    }
    lines.push('}', '');
    return lines.join('\n');
  }

  // Default: css / css-vars
  const lines = [':root {'];
  for (const [k, v] of Object.entries(colors)) lines.push(`  --color-${k}: ${v};`);
  for (const [k, v] of Object.entries(spacing)) lines.push(`  --space-${k}: ${v};`);
  for (const [k, v] of Object.entries(rounded)) lines.push(`  --radius-${k}: ${v};`);
  for (const [k, v] of Object.entries(typography)) {
    if (isPlainRecord(v)) {
      if (v.fontFamily) lines.push(`  --font-${k}-family: ${v.fontFamily};`);
      if (v.fontSize) lines.push(`  --font-${k}-size: ${v.fontSize};`);
      if (v.fontWeight) lines.push(`  --font-${k}-weight: ${v.fontWeight};`);
      if (v.lineHeight) lines.push(`  --font-${k}-line-height: ${v.lineHeight};`);
    }
  }
  lines.push('}', '');
  return lines.join('\n');
}
