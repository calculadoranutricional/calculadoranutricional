export type MarkdownInlineSpan =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; text: string }
  | { kind: 'italic'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'wiki-link'; text: string; nodeId: string; anchor?: string }
  | { kind: 'same-page-anchor'; text: string; anchor: string }
  | { kind: 'external-link'; text: string; href: string }
  | { kind: 'repo-link'; text: string; path: string }
  | { kind: 'blocked-link'; text: string };

export interface MermaidDiagramNode {
  id: string;
  label: string;
}

export interface MermaidDiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export type MarkdownBlock =
  | { kind: 'heading'; level: number; id: string; spans: MarkdownInlineSpan[] }
  | { kind: 'paragraph'; spans: MarkdownInlineSpan[] }
  | { kind: 'list'; ordered: boolean; items: MarkdownInlineSpan[][] }
  | { kind: 'blockquote'; lines: MarkdownInlineSpan[][] }
  | { kind: 'table'; headers: MarkdownInlineSpan[][]; rows: MarkdownInlineSpan[][][] }
  | { kind: 'code'; lang: string; code: string }
  | {
      kind: 'mermaid';
      diagramType: string;
      nodes: MermaidDiagramNode[];
      edges: MermaidDiagramEdge[];
      raw: string;
    }
  | { kind: 'hr' };

export function slugifyHeadingText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/\s/gu, '-');
}

function normalizePosix(input: string): string {
  const parts = input.split('/');
  const stack: string[] = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return stack.join('/');
}

function isDangerousScheme(href: string): boolean {
  let normalized = '';
  for (let i = 0; i < href.length; i += 1) {
    const code = href.charCodeAt(i);
    if (code > 32 && !/\s/u.test(href[i])) {
      normalized += href[i].toLowerCase();
    }
  }
  return (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('data:') ||
    normalized.startsWith('vbscript:')
  );
}

function resolveInlineLink(
  text: string,
  rawHref: string,
  currentNodeId: string,
  validNodeIds: ReadonlySet<string>,
): MarkdownInlineSpan {
  const trimmed = rawHref.replace(/\s+(["']).*\1\s*$/u, '').trim();
  if (!trimmed || isDangerousScheme(trimmed)) {
    return { kind: 'blocked-link', text };
  }
  if (/^https?:\/\//iu.test(trimmed)) {
    return { kind: 'external-link', text, href: trimmed };
  }
  if (trimmed.startsWith('#')) {
    return { kind: 'same-page-anchor', text, anchor: trimmed.slice(1) };
  }
  const hashIndex = trimmed.indexOf('#');
  const pathPart = hashIndex === -1 ? trimmed : trimmed.slice(0, hashIndex);
  const anchor = hashIndex === -1 ? undefined : trimmed.slice(hashIndex + 1);

  if (pathPart.startsWith('/')) {
    return { kind: 'blocked-link', text };
  }

  const currentDir = currentNodeId.includes('/')
    ? currentNodeId.slice(0, currentNodeId.lastIndexOf('/'))
    : '';
  const combined = currentDir ? `${currentDir}/${pathPart}` : pathPart;
  const resolved = normalizePosix(combined);

  if (pathPart.toLowerCase().endsWith('.md')) {
    const candidateId = resolved.replace(/\.md$/iu, '');
    if (validNodeIds.has(candidateId)) {
      return { kind: 'wiki-link', text, nodeId: candidateId, anchor };
    }
  }

  // Link pointing outside documentation/codewiki/ into repository files (e.g., ../../../src/app/app.ts)
  const cleanRepoPath = pathPart.replace(/^(?:\.\.\/)+/u, '');
  return { kind: 'repo-link', text, path: cleanRepoPath || pathPart };
}

function parsePlainFormatting(text: string): MarkdownInlineSpan[] {
  const out: MarkdownInlineSpan[] = [];
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/gu;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      out.push({ kind: 'text', text: text.slice(lastIdx, match.index) });
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      out.push({ kind: 'code', text: token.slice(1, -1) });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      out.push({ kind: 'bold', text: token.slice(2, -2) });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      out.push({ kind: 'italic', text: token.slice(1, -1) });
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    out.push({ kind: 'text', text: text.slice(lastIdx) });
  }
  return out.length > 0 ? out : [{ kind: 'text', text }];
}

export function parseInlineMarkdown(
  raw: string,
  currentNodeId: string,
  validNodeIds: ReadonlySet<string>,
): MarkdownInlineSpan[] {
  const out: MarkdownInlineSpan[] = [];
  const linkRegex = /(!?)\[([^\]]+)\]\(([^)]+)\)/gu;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(raw)) !== null) {
    if (match.index > lastIdx) {
      out.push(...parsePlainFormatting(raw.slice(lastIdx, match.index)));
    }
    const isImage = match[1] === '!';
    const label = match[2];
    const href = match[3];
    if (isImage) {
      out.push({ kind: 'text', text: label });
    } else {
      out.push(resolveInlineLink(label, href, currentNodeId, validNodeIds));
    }
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < raw.length) {
    out.push(...parsePlainFormatting(raw.slice(lastIdx)));
  }
  return out;
}

function cleanMermaidLabel(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseMermaidToken(token: string): { id: string; label?: string } {
  const trimmed = token.trim();
  const shapeMatch = /^([A-Za-z0-9_-]+)\s*(?:\["?([^"\]]+)"?\]|\("?([^")]+)"?\)|\{"?([^"}]+)"?\})$/u.exec(
    trimmed,
  );
  if (shapeMatch) {
    return {
      id: shapeMatch[1],
      label: cleanMermaidLabel(shapeMatch[2] ?? shapeMatch[3] ?? shapeMatch[4] ?? shapeMatch[1]),
    };
  }
  const simpleId = /^([A-Za-z0-9_-]+)/u.exec(trimmed)?.[1] ?? trimmed;
  return { id: simpleId };
}

export function parseMermaidDiagram(raw: string): {
  diagramType: string;
  nodes: MermaidDiagramNode[];
  edges: MermaidDiagramEdge[];
} {
  const lines = raw
    .split(/\r?\n/u)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('%%'));
  const firstWord = lines[0]?.split(/\s+/u)[0]?.toLowerCase() ?? 'diagram';
  const diagramType =
    firstWord === 'sequencediagram'
      ? 'Secuencia'
      : firstWord === 'statediagram-v2' || firstWord === 'statediagram'
        ? 'Estados'
        : 'Flujo';

  const nodeMap = new Map<string, string>();
  const edges: MermaidDiagramEdge[] = [];

  const registerNode = (id: string, label?: string) => {
    if (!id || id === '[*]') return;
    if (!nodeMap.has(id)) {
      nodeMap.set(id, label && label.trim() ? label.trim() : id);
    } else if (label && label.trim() && nodeMap.get(id) === id) {
      nodeMap.set(id, label.trim());
    }
  };

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (
      /^(subgraph|end|direction|style|classDef|class|participant|actor)\b/iu.test(line)
    ) {
      const partMatch = /^(?:participant|actor)\s+([A-Za-z0-9_-]+)(?:\s+as\s+(.+))?$/iu.exec(
        line,
      );
      if (partMatch) {
        registerNode(partMatch[1], cleanMermaidLabel(partMatch[2] ?? partMatch[1]));
      }
      continue;
    }

    // Sequence & State arrows: A->>B: msg or A --> B: msg
    const seqOrState = /^(.+?)\s*(?:->>|-->>|->|-->)\s*([^:]+):\s*(.+)$/u.exec(line);
    if (seqOrState) {
      const left = parseMermaidToken(seqOrState[1]);
      const right = parseMermaidToken(seqOrState[2]);
      const label = cleanMermaidLabel(seqOrState[3]);
      registerNode(left.id, left.label);
      registerNode(right.id, right.label);
      if (left.id !== '[*]' && right.id !== '[*]') {
        edges.push({ from: left.id, to: right.id, label });
      }
      continue;
    }

    // Flowchart arrow with label: A -->|label| B or A -- label --> B
    const labeledArrow = /^(.+?)\s*(?:-->|-.->|==>)\s*\|([^|]+)\|\s*(.+)$/u.exec(line);
    if (labeledArrow) {
      const left = parseMermaidToken(labeledArrow[1]);
      const right = parseMermaidToken(labeledArrow[3]);
      registerNode(left.id, left.label);
      registerNode(right.id, right.label);
      edges.push({ from: left.id, to: right.id, label: cleanMermaidLabel(labeledArrow[2]) });
      continue;
    }

    const dashedTextArrow = /^(.+?)\s*--\s+([^-]+?)\s*-->\s*(.+)$/u.exec(line);
    if (dashedTextArrow) {
      const left = parseMermaidToken(dashedTextArrow[1]);
      const right = parseMermaidToken(dashedTextArrow[3]);
      registerNode(left.id, left.label);
      registerNode(right.id, right.label);
      edges.push({
        from: left.id,
        to: right.id,
        label: cleanMermaidLabel(dashedTextArrow[2]),
      });
      continue;
    }

    // Plain arrow: A --> B
    const plainArrow = /^(.+?)\s*(?:-->|-.->|==>)\s*(.+)$/u.exec(line);
    if (plainArrow) {
      const left = parseMermaidToken(plainArrow[1]);
      const right = parseMermaidToken(plainArrow[2]);
      registerNode(left.id, left.label);
      registerNode(right.id, right.label);
      edges.push({ from: left.id, to: right.id });
    }
  }

  return {
    diagramType,
    nodes: Array.from(nodeMap.entries()).map(([id, label]) => ({ id, label })),
    edges,
  };
}

function parseTableCells(rowLine: string): string[] {
  let line = rowLine.trim();
  if (line.startsWith('|')) line = line.slice(1);
  if (line.endsWith('|') && !line.endsWith('\\|')) line = line.slice(0, -1);

  const cells: string[] = [];
  let current = '';
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '\\' && line[i + 1] === '|') {
      current += '|';
      i += 1;
      continue;
    }
    if (ch === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = parseTableCells(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/u.test(c));
}

export function parseMarkdownDocument(
  body: string,
  currentNodeId: string,
  validNodeIds: ReadonlySet<string>,
): MarkdownBlock[] {
  const lines = body.replace(/\r\n/gu, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  const headingCounts = new Map<string, number>();
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code / mermaid block
    const fenceMatch = /^(`{3,}|~{3,})\s*([a-zA-Z0-9_-]*)\s*$/u.exec(trimmed);
    if (fenceMatch) {
      const fenceChar = fenceMatch[1][0];
      const fenceLen = fenceMatch[1].length;
      const lang = fenceMatch[2].toLowerCase();
      const closeRe = new RegExp(`^\\s*${fenceChar}{${fenceLen},}\\s*$`, 'u');
      const buf: string[] = [];
      i += 1;
      while (i < lines.length && !closeRe.test(lines[i])) {
        buf.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const code = buf.join('\n');
      if (lang === 'mermaid') {
        const parsed = parseMermaidDiagram(code);
        blocks.push({ kind: 'mermaid', ...parsed, raw: code });
      } else {
        blocks.push({ kind: 'code', lang, code });
      }
      continue;
    }

    // Horizontal rule
    if (/^(?:---|\*\*\*|___)\s*$/u.test(trimmed)) {
      blocks.push({ kind: 'hr' });
      i += 1;
      continue;
    }

    // ATX Heading
    const headingMatch = /^(#{1,6})\s+(.+?)\s*#*\s*$/u.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const rawText = headingMatch[2].trim();
      const base = slugifyHeadingText(rawText);
      const count = headingCounts.get(base) ?? 0;
      headingCounts.set(base, count + 1);
      const id = base ? (count === 0 ? base : `${base}-${count}`) : '';
      blocks.push({
        kind: 'heading',
        level,
        id,
        spans: parseInlineMarkdown(rawText, currentNodeId, validNodeIds),
      });
      i += 1;
      continue;
    }

    // GFM Table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
      const headers = parseTableCells(trimmed).map((cell) =>
        parseInlineMarkdown(cell, currentNodeId, validNodeIds),
      );
      i += 2;
      const rows: MarkdownInlineSpan[][][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && !lines[i].trim().startsWith('```')) {
        const rawCells = parseTableCells(lines[i]);
        rows.push(
          headers.map((_, colIdx) =>
            parseInlineMarkdown(rawCells[colIdx] ?? '', currentNodeId, validNodeIds),
          ),
        );
        i += 1;
      }
      blocks.push({ kind: 'table', headers, rows });
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: MarkdownInlineSpan[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        const clean = lines[i].trim().replace(/^>\s?/u, '');
        if (clean) {
          quoteLines.push(parseInlineMarkdown(clean, currentNodeId, validNodeIds));
        }
        i += 1;
      }
      blocks.push({ kind: 'blockquote', lines: quoteLines });
      continue;
    }

    // Ordered or unordered list
    const listMatch = /^(\s*)(?:[-*+]|\d+\.)\s+(.+)$/u.exec(line);
    if (listMatch) {
      const ordered = /^\s*\d+\./u.test(line);
      const items: MarkdownInlineSpan[][] = [];
      while (i < lines.length) {
        const itemLine = lines[i];
        const m = ordered
          ? /^\s*\d+\.\s+(.+)$/u.exec(itemLine)
          : /^\s*[-*+]\s+(.+)$/u.exec(itemLine);
        if (!m) break;
        items.push(parseInlineMarkdown(m[1].trim(), currentNodeId, validNodeIds));
        i += 1;
      }
      blocks.push({ kind: 'list', ordered, items });
      continue;
    }

    // Paragraph (collect contiguous plain lines)
    const paraParts: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (
        !curTrim ||
        /^(#{1,6}\s|`{3,}|~{3,}|>|(?:---|\*\*\*|___)\s*$|(?:\s*(?:[-*+]|\d+\.)\s))/u.test(cur) ||
        (curTrim.includes('|') && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1]))
      ) {
        break;
      }
      paraParts.push(curTrim);
      i += 1;
    }
    if (paraParts.length > 0) {
      blocks.push({
        kind: 'paragraph',
        spans: parseInlineMarkdown(paraParts.join(' '), currentNodeId, validNodeIds),
      });
    } else {
      i += 1;
    }
  }

  return blocks;
}
