import { composeOkfDocument, parseOkfFrontmatter } from '../okf/frontmatter.mjs';

const DELTA_SECTION_RE = /^##\s+(Purpose|ADDED Requirements|MODIFIED Requirements|REMOVED Requirements|RENAMED Requirements)\s*$/gmu;
const REQUIREMENT_RE = /^###\s+Requirement:\s*(.+?)\s*$/gmu;

function extractDeltaSections(body) {
  const matches = [...body.matchAll(DELTA_SECTION_RE)];
  const sections = {
    purpose: '',
    added: '',
    modified: '',
    removed: '',
    renamed: '',
  };
  for (let i = 0; i < matches.length; i++) {
    const header = matches[i][1];
    const start = matches[i].index + matches[i][0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : body.length;
    const slice = body.slice(start, end).trim();
    if (header === 'Purpose') sections.purpose = slice;
    else if (header === 'ADDED Requirements') sections.added = slice;
    else if (header === 'MODIFIED Requirements') sections.modified = slice;
    else if (header === 'REMOVED Requirements') sections.removed = slice;
    else if (header === 'RENAMED Requirements') sections.renamed = slice;
  }
  return sections;
}

function parseRequirementBlocks(sectionBody) {
  if (!sectionBody.trim()) return [];
  const matches = [...sectionBody.matchAll(REQUIREMENT_RE)];
  const blocks = [];
  for (let i = 0; i < matches.length; i++) {
    const name = matches[i][1].trim();
    const start = matches[i].index;
    const end = i + 1 < matches.length ? matches[i + 1].index : sectionBody.length;
    blocks.push({ name, text: sectionBody.slice(start, end).trim() });
  }
  return blocks;
}

function parseRenamedPairs(renamedBody) {
  const pairs = [];
  const lines = renamedBody.split(/\r?\n/u);
  let pendingFrom = null;
  for (const line of lines) {
    const fromMatch = /^\s*-\s*FROM:\s*`?(?:###\s+Requirement:\s*)?(.+?)`?\s*$/iu.exec(line);
    if (fromMatch) {
      pendingFrom = fromMatch[1].trim();
      continue;
    }
    const toMatch = /^\s*-\s*TO:\s*`?(?:###\s+Requirement:\s*)?(.+?)`?\s*$/iu.exec(line);
    if (toMatch && pendingFrom) {
      pairs.push({ from: pendingFrom, to: toMatch[1].trim() });
      pendingFrom = null;
    }
  }
  return pairs;
}

export function validateDeltaSpec(deltaMarkdown) {
  const { body } = parseOkfFrontmatter(deltaMarkdown);
  const sections = extractDeltaSections(body);
  const added = parseRequirementBlocks(sections.added);
  const modified = parseRequirementBlocks(sections.modified);
  const removed = parseRequirementBlocks(sections.removed);
  const renamed = parseRenamedPairs(sections.renamed);
  const issues = [];

  const totalOps = added.length + modified.length + removed.length + renamed.length;
  if (totalOps === 0) {
    issues.push('Delta spec has no ADDED, MODIFIED, REMOVED, or RENAMED requirements.');
  }
  for (const req of [...added, ...modified]) {
    if (!/^####\s+Scenario:/mu.test(req.text)) {
      issues.push(`Requirement "${req.name}" must contain at least one #### Scenario: block.`);
    }
  }
  return {
    valid: issues.length === 0,
    issues,
    counts: {
      added: added.length,
      modified: modified.length,
      removed: removed.length,
      renamed: renamed.length,
    },
  };
}

function parseMainSpecBody(body, capabilityName) {
  const purposeMatch = /^##\s+Purpose\s*\r?\n([\s\S]*?)(?=\n##\s+Requirements\b|(?![\s\S]))/mu.exec(body);
  const reqMatch = /^##\s+Requirements\s*\r?\n([\s\S]*)$/mu.exec(body);
  const titleMatch = /^#\s+(.+)$/mu.exec(body);
  return {
    title: titleMatch ? titleMatch[1].trim() : `${capabilityName} Specification`,
    purpose: purposeMatch ? purposeMatch[1].trim() : `Living specification for ${capabilityName}.`,
    requirements: reqMatch ? parseRequirementBlocks(reqMatch[1]) : [],
  };
}

export function applyDeltaToMainSpec(mainContent, deltaContent, capabilityName, lang = 'en') {
  const deltaParsed = parseOkfFrontmatter(deltaContent);
  const delta = extractDeltaSections(deltaParsed.body);

  let okfMeta;
  let mainState;
  if (mainContent && mainContent.trim()) {
    const parsedMain = parseOkfFrontmatter(mainContent);
    okfMeta = {
      type: parsedMain.data.type || (lang === 'es' ? 'Especificación' : 'Specification'),
      title: parsedMain.data.title || `${capabilityName} Specification`,
      description:
        parsedMain.data.description ||
        `Living OKF v0.2 specification for ${capabilityName}.`,
      ...parsedMain.data,
    };
    mainState = parseMainSpecBody(parsedMain.body, capabilityName);
  } else {
    okfMeta = {
      type: lang === 'es' ? 'Especificación' : 'Specification',
      title: (deltaParsed.data.title ? String(deltaParsed.data.title).replace(/\s+Delta$/iu, "") : `${capabilityName} Specification`),
      description:
        deltaParsed.data.description ||
        `Living OKF v0.2 specification for ${capabilityName}.`,
      tags: ['openspec', 'specification', ...capabilityName.split('/')],
    };
    mainState = {
      title: `${capabilityName} Specification`,
      purpose: delta.purpose || `Specification for ${capabilityName}.`,
      requirements: [],
    };
  }

  const reqs = [...mainState.requirements];
  const findIdx = (name) => reqs.findIndex((r) => r.name.toLowerCase() === name.toLowerCase());

  const summary = { added: [], modified: [], removed: [], renamed: [] };

  // 1. RENAMED
  for (const { from, to } of parseRenamedPairs(delta.renamed)) {
    const idx = findIdx(from);
    if (idx === -1) {
      throw new Error(`Cannot RENAME missing requirement "${from}" in ${capabilityName}.`);
    }
    reqs[idx] = {
      name: to,
      text: reqs[idx].text.replace(/^###\s+Requirement:\s*.+$/mu, `### Requirement: ${to}`),
    };
    summary.renamed.push(`${from} -> ${to}`);
  }

  // 2. REMOVED
  for (const rem of parseRequirementBlocks(delta.removed)) {
    const idx = findIdx(rem.name);
    if (idx !== -1) {
      reqs.splice(idx, 1);
      summary.removed.push(rem.name);
    }
  }

  // 3. MODIFIED
  for (const mod of parseRequirementBlocks(delta.modified)) {
    const idx = findIdx(mod.name);
    if (idx === -1) {
      throw new Error(`Cannot MODIFY missing requirement "${mod.name}" in ${capabilityName}.`);
    }
    reqs[idx] = mod;
    summary.modified.push(mod.name);
  }

  // 4. ADDED
  for (const add of parseRequirementBlocks(delta.added)) {
    const idx = findIdx(add.name);
    if (idx === -1) {
      reqs.push(add);
      summary.added.push(add.name);
    } else {
      reqs[idx] = add;
      summary.modified.push(add.name);
    }
  }

  if (reqs.length === 0) {
    throw new Error(`Spec "${capabilityName}" would have zero requirements after merge.`);
  }

  const body = [
    `# ${mainState.title}`,
    '',
    '## Purpose',
    mainState.purpose,
    '',
    '## Requirements',
    '',
    reqs.map((r) => r.text).join('\n\n'),
    '',
  ].join('\n');

  return {
    content: composeOkfDocument(okfMeta, body),
    summary,
  };
}
