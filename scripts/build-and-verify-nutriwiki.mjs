#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

const REPO_ROOT = path.resolve(process.cwd());
const NUTRIWIKI_DIR = path.join(REPO_ROOT, "documentation", "nutriwiki");
const REGISTRY_PATH = path.join(NUTRIWIKI_DIR, "sources-registry.json");
const NUTRIENTS_JSON_PATH = path.join(REPO_ROOT, "src", "app", "data", "nutrients.json");
const OUTPUT_GRAPH_PATH = path.join(
  REPO_ROOT,
  "public",
  "assets",
  "data",
  "nutriwiki-graph.json",
);

const VALID_DOMAINS = [
  "fundamentos",
  "macronutrientes",
  "micronutrientes",
  "bioactivos",
  "sistemas",
  "ciclos-vida",
  "patologias",
];

const VALID_NODE_TYPES = new Set([
  "Currículum",
  "Tabla Oficial",
  "Nutriente",
  "Bioactivo",
  "Sistema",
  "Ciclo de Vida",
  "Patología",
]);

const VALID_LEVELS = new Set([
  "Estudiante",
  "Básico",
  "Intermedio",
  "Profesional",
  "Clínico",
]);

const REQUIRED_CLINICAL_IDS = [
  "fundamentos/guia-curricular-maestra",
  "fundamentos/colesterol-dietetico",
  "patologias/prediabetes",
  "patologias/diabetes-tipo-1",
  "patologias/diabetes-tipo-2",
  "patologias/hipotiroidismo",
  "patologias/hipertiroidismo",
  "patologias/vih-sida",
  "patologias/hipertension-y-dislipidemias",
  "patologias/enfermedad-renal-cronica",
  "patologias/interacciones-farmaco-nutriente",
];

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function slugifyHeadingText(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, "")
    .replace(/\s/gu, "-");
}

function normalizePosix(input) {
  const parts = input.split("/");
  const stack = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  return stack.join("/");
}

function isOfficialHttpsUrl(rawUrl, allowedDomains) {
  if (typeof rawUrl !== "string") return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    return allowedDomains.some((d) => host === d.toLowerCase());
  } catch {
    return false;
  }
}

function parseScalar(raw) {
  const s = raw.trim();
  if (s === "true") return true;
  if (s === "false") return false;
  if (/^-?\d+$/u.test(s)) return Number(s);
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1).replace(/\\"/gu, '"');
  }
  return s;
}

function parseFrontmatter(content, filePath) {
  const normalized = content.replace(/\r\n/gu, "\n");
  if (!normalized.startsWith("---\n")) {
    throw new Error(`${filePath}: falta bloque frontmatter YAML.`);
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) {
    throw new Error(`${filePath}: frontmatter YAML sin cierre '---'.`);
  }
  const rawYaml = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trimStart();

  const meta = Object.create(null);
  const lines = rawYaml.split("\n");
  let currentKey = null;
  let currentMode = null;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;

    if (currentMode === "list" && /^\s*-\s+(.+)$/u.test(line)) {
      const m = /^\s*-\s+(.+)$/u.exec(line);
      meta[currentKey].push(parseScalar(m[1]));
      continue;
    }

    if (currentMode === "map" && /^\s{2,}([A-Za-z0-9_]+):\s*(.+)$/u.test(line)) {
      const m = /^\s{2,}([A-Za-z0-9_]+):\s*(.+)$/u.exec(line);
      const subKey = m[1];
      if (FORBIDDEN_KEYS.has(subKey)) {
        throw new Error(`${filePath}: clave YAML prohibida "${subKey}".`);
      }
      meta[currentKey][subKey] = parseScalar(m[2]);
      continue;
    }

    const keyMatch = /^([A-Za-z0-9_-]+):\s*(.*)$/u.exec(line);
    if (!keyMatch) {
      throw new Error(`${filePath}: sintaxis YAML inesperada en línea "${line}".`);
    }
    const key = keyMatch[1];
    const rest = keyMatch[2].trim();
    if (FORBIDDEN_KEYS.has(key)) {
      throw new Error(`${filePath}: clave YAML prohibida "${key}".`);
    }

    if (rest === "" || rest === "[]") {
      if (rest === "[]") {
        meta[key] = [];
        currentKey = key;
        currentMode = null;
      } else if (key === "clinicalSummary") {
        meta[key] = Object.create(null);
        currentKey = key;
        currentMode = "map";
      } else {
        meta[key] = [];
        currentKey = key;
        currentMode = "list";
      }
      continue;
    }

    if (rest.startsWith("[") && rest.endsWith("]")) {
      const inner = rest.slice(1, -1).trim();
      meta[key] = inner
        ? inner.split(",").map((part) => parseScalar(part))
        : [];
      currentKey = key;
      currentMode = null;
      continue;
    }

    meta[key] = parseScalar(rest);
    currentKey = key;
    currentMode = null;
  }

  return { meta: { ...meta }, body };
}

function extractHeadings(body) {
  const lines = body.split("\n");
  const headings = [];
  const counts = new Map();
  let inFence = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(?:`{3,}|~{3,})/u.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/u.exec(line);
    if (!m) continue;
    const text = m[2].trim();
    const base = slugifyHeadingText(text);
    const count = counts.get(base) ?? 0;
    counts.set(base, count + 1);
    const id = base ? (count === 0 ? base : `${base}-${count}`) : "";
    headings.push({ level: m[1].length, text, id });
  }
  return headings;
}

function extractMarkdownLinks(body) {
  const lines = body.split("\n");
  const links = [];
  let inFence = false;
  const linkRe = /!?\[([^\]]+)\]\(([^)]+)\)/gu;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(?:`{3,}|~{3,})/u.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    let m;
    while ((m = linkRe.exec(line)) !== null) {
      links.push({ label: m[1], href: m[2].trim() });
    }
  }
  return links;
}

function flattenNutrientNames(nutrientsJson) {
  const names = [];
  function walk(node) {
    if (Array.isArray(node)) {
      for (const item of node) {
        if (item && typeof item.nombre === "string") {
          names.push(item.nombre);
        }
      }
      return;
    }
    if (node && typeof node === "object") {
      for (const val of Object.values(node)) {
        walk(val);
      }
    }
  }
  walk(nutrientsJson);
  return names;
}

async function collectMarkdownFiles(dir) {
  const out = [];
  async function walk(cur) {
    const entries = await fs.readdir(cur, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        out.push(full);
      }
    }
  }
  await walk(dir);
  return out.sort((a, b) => a.localeCompare(b));
}

export async function buildAndVerifyNutriwiki({ checkOnly = false } = {}) {
  const errors = [];

  const registryRaw = await fs.readFile(REGISTRY_PATH, "utf8");
  const registry = JSON.parse(registryRaw);
  const allowedDomains = Array.isArray(registry.allowedDomains)
    ? registry.allowedDomains
    : [];
  const registrySources = Array.isArray(registry.sources) ? registry.sources : [];
  const sourceById = new Map();

  for (const src of registrySources) {
    if (!src.id || typeof src.url !== "string") {
      errors.push(`Registro de fuentes inválido: falta id o url.`);
      continue;
    }
    if (!isOfficialHttpsUrl(src.url, allowedDomains)) {
      errors.push(
        `Fuente "${src.id}" rechazada por lista blanca HTTPS oficial: ${src.url}`,
      );
    }
    sourceById.set(src.id, src);
  }

  const nutrientsJsonRaw = await fs.readFile(NUTRIENTS_JSON_PATH, "utf8");
  const allNutrientNames = flattenNutrientNames(JSON.parse(nutrientsJsonRaw));

  const mdFiles = await collectMarkdownFiles(NUTRIWIKI_DIR);
  if (mdFiles.length === 0) {
    throw new Error("No se encontraron fichas Markdown bajo documentation/nutriwiki/.");
  }

  const parsedNodes = [];
  const idSet = new Set();
  const orderSet = new Set();
  const headingsByNode = new Map();

  for (const absPath of mdFiles) {
    const relFromRepo = toPosix(path.relative(REPO_ROOT, absPath));
    const content = await fs.readFile(absPath, "utf8");
    const { meta, body } = parseFrontmatter(content, relFromRepo);

    const requiredFields = [
      "id",
      "title",
      "domain",
      "nodeType",
      "description",
      "levels",
      "audience",
      "order",
      "readingMinutes",
      "objectives",
      "sourceIds",
      "updated",
    ];
    for (const f of requiredFields) {
      if (meta[f] === undefined || meta[f] === "") {
        errors.push(`${relFromRepo}: falta campo obligatorio "${f}".`);
      }
    }

    if (typeof meta.id !== "string" || !meta.id.includes("/")) {
      errors.push(`${relFromRepo}: "id" debe seguir el formato dominio/slug.`);
    } else if (idSet.has(meta.id)) {
      errors.push(`${relFromRepo}: "id" duplicado (${meta.id}).`);
    } else {
      idSet.add(meta.id);
    }

    if (!VALID_DOMAINS.includes(meta.domain)) {
      errors.push(`${relFromRepo}: dominio inválido "${meta.domain}".`);
    }

    if (!VALID_NODE_TYPES.has(meta.nodeType)) {
      errors.push(`${relFromRepo}: nodeType inválido "${meta.nodeType}".`);
    }

    if (!Array.isArray(meta.levels) || meta.levels.length === 0) {
      errors.push(`${relFromRepo}: "levels" debe ser una lista no vacía.`);
    } else {
      for (const lvl of meta.levels) {
        if (!VALID_LEVELS.has(lvl)) {
          errors.push(`${relFromRepo}: nivel inválido "${lvl}".`);
        }
      }
    }

    if (typeof meta.order !== "number" || !Number.isInteger(meta.order) || meta.order <= 0) {
      errors.push(`${relFromRepo}: "order" debe ser entero positivo.`);
    } else if (orderSet.has(meta.order)) {
      errors.push(`${relFromRepo}: "order" duplicado (${meta.order}).`);
    } else {
      orderSet.add(meta.order);
    }

    if (
      typeof meta.readingMinutes !== "number" ||
      !Number.isFinite(meta.readingMinutes) ||
      meta.readingMinutes <= 0
    ) {
      errors.push(`${relFromRepo}: "readingMinutes" debe ser > 0.`);
    }

    if (!Array.isArray(meta.objectives) || meta.objectives.length === 0) {
      errors.push(`${relFromRepo}: debe definir al menos 1 objetivo en "objectives".`);
    }

    if (!Array.isArray(meta.sourceIds) || meta.sourceIds.length === 0) {
      errors.push(`${relFromRepo}: debe incluir al menos 1 "sourceIds" del registro oficial.`);
    } else {
      for (const sid of meta.sourceIds) {
        if (!sourceById.has(sid)) {
          errors.push(`${relFromRepo}: sourceId inexistente "${sid}".`);
        }
      }
    }

    if (meta.clinicalSummary) {
      const cs = meta.clinicalSummary;
      for (const key of [
        "poblacionSana",
        "limiteSuperior",
        "senalesAlerta",
        "ajusteCalculadora",
      ]) {
        if (!cs[key] || typeof cs[key] !== "string") {
          errors.push(`${relFromRepo}: clinicalSummary.${key} faltante o vacío.`);
        }
      }
    }

    const headings = extractHeadings(body);
    headingsByNode.set(
      meta.id,
      new Set(headings.map((h) => h.id).filter(Boolean)),
    );

    parsedNodes.push({
      meta,
      relFromRepo,
      body,
      headings,
    });
  }

  // Verify internal links, anchor targets, external HTTPS allowlist, and edges
  const outgoingLinks = new Map();
  const relatedLinks = new Map();
  const backlinksMap = new Map();
  for (const item of parsedNodes) {
    outgoingLinks.set(item.meta.id, new Set());
    relatedLinks.set(item.meta.id, new Set());
    backlinksMap.set(item.meta.id, new Set());
  }

  for (const item of parsedNodes) {
    const id = item.meta.id;
    const rawLinks = extractMarkdownLinks(item.body);

    for (const link of rawLinks) {
      const href = link.href.replace(/\s+(["']).*\1\s*$/u, "").trim();
      if (/^javascript:|^data:|^vbscript:/iu.test(href)) {
        errors.push(`${item.relFromRepo}: esquema prohibido en enlace (${href}).`);
        continue;
      }
      if (/^https?:\/\//iu.test(href)) {
        if (!isOfficialHttpsUrl(href, allowedDomains)) {
          errors.push(
            `${item.relFromRepo}: enlace externo fuera de la lista blanca HTTPS oficial (${href}).`,
          );
        }
        continue;
      }
      if (href.startsWith("#")) {
        const anchor = decodeURIComponent(href.slice(1));
        if (!headingsByNode.get(id)?.has(anchor)) {
          errors.push(`${item.relFromRepo}: ancla interna inexistente "#${anchor}".`);
        }
        continue;
      }
      const hashIdx = href.indexOf("#");
      const pathPart = hashIdx === -1 ? href : href.slice(0, hashIdx);
      const anchorPart = hashIdx === -1 ? "" : decodeURIComponent(href.slice(hashIdx + 1));

      const currentDir = id.includes("/") ? id.slice(0, id.lastIndexOf("/")) : "";
      const combined = currentDir ? `${currentDir}/${pathPart}` : pathPart;
      const targetId = normalizePosix(combined).replace(/\.md$/iu, "");
      if (!idSet.has(targetId)) {
        errors.push(`${item.relFromRepo}: enlace interno roto "${href}" -> "${targetId}".`);
        continue;
      }
      if (anchorPart && !headingsByNode.get(targetId)?.has(anchorPart)) {
        errors.push(
          `${item.relFromRepo}: ancla "${anchorPart}" no existe en ficha destino "${targetId}".`,
        );
      }
      if (targetId !== id) {
        outgoingLinks.get(id).add(targetId);
        backlinksMap.get(targetId).add(id);
      }
    }

    for (const relField of ["related", "prerequisites"]) {
      const list = Array.isArray(item.meta[relField]) ? item.meta[relField] : [];
      for (const targetId of list) {
        if (!idSet.has(targetId)) {
          errors.push(`${item.relFromRepo}: "${relField}" apunta a nodo inexistente "${targetId}".`);
        } else if (targetId !== id) {
          relatedLinks.get(id).add(targetId);
          backlinksMap.get(targetId).add(id);
        }
      }
    }
  }

  // BFS orphan check from master curriculum guide
  const rootId = "fundamentos/guia-curricular-maestra";
  if (!idSet.has(rootId)) {
    errors.push(`Falta nodo maestro obligatorio "${rootId}".`);
  } else {
    const visited = new Set([rootId]);
    const queue = [rootId];
    const adj = new Map();
    for (const id of idSet) adj.set(id, new Set());
    for (const [s, targets] of outgoingLinks.entries()) {
      for (const t of targets) {
        adj.get(s).add(t);
        adj.get(t).add(s);
      }
    }
    for (const [s, targets] of relatedLinks.entries()) {
      for (const t of targets) {
        adj.get(s).add(t);
        adj.get(t).add(s);
      }
    }
    while (queue.length > 0) {
      const cur = queue.shift();
      for (const nxt of adj.get(cur) ?? []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    for (const id of idSet) {
      if (!visited.has(id)) {
        errors.push(`Nodo huérfano inalcanzable desde ${rootId}: "${id}".`);
      }
    }
  }

  // Verify required clinical & methodological pages
  for (const reqId of REQUIRED_CLINICAL_IDS) {
    if (!idSet.has(reqId)) {
      errors.push(`Falta ficha obligatoria de Fase 1: "${reqId}".`);
    }
  }

  // Verify all 51 nutrients are anchored across NutriWiki
  const anchoredNutrients = new Set();
  for (const item of parsedNodes) {
    const anchors = Array.isArray(item.meta.nutrientAnchors)
      ? item.meta.nutrientAnchors
      : [];
    for (const n of anchors) {
      anchoredNutrients.add(n);
    }
  }
  for (const nutrientName of allNutrientNames) {
    if (!anchoredNutrients.has(nutrientName)) {
      errors.push(
        `Nutriente "${nutrientName}" (nutrients.json) no tiene ancla en ningún nutrientAnchors de NutriWiki.`,
      );
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Auditoría NutriWiki falló (${errors.length} errores):\n- ${errors.join("\n- ")}`,
    );
  }

  const orderedNodes = [...parsedNodes].sort((a, b) => a.meta.order - b.meta.order);
  const edges = [];
  const edgeDedup = new Set();

  for (const item of orderedNodes) {
    const s = item.meta.id;
    for (const t of [...outgoingLinks.get(s)].sort()) {
      const k = `${s}->${t}:link`;
      if (!edgeDedup.has(k)) {
        edgeDedup.add(k);
        edges.push({ source: s, target: t, kind: "link" });
      }
    }
    for (const t of [...relatedLinks.get(s)].sort()) {
      const k = `${s}->${t}:related`;
      if (!edgeDedup.has(k) && !edgeDedup.has(`${s}->${t}:link`)) {
        edgeDedup.add(k);
        edges.push({ source: s, target: t, kind: "related" });
      }
    }
  }

  const nodes = orderedNodes.map((item) => {
    const m = item.meta;
    const srcIds = Array.isArray(m.sourceIds) ? m.sourceIds : [];
    const relSet = relatedLinks.get(m.id);
    const outArr = [...outgoingLinks.get(m.id)].sort();
    const relArr = [...relSet].filter((t) => !outgoingLinks.get(m.id).has(t)).sort();
    const backArr = [...backlinksMap.get(m.id)].sort();

    return {
      id: m.id,
      path: item.relFromRepo,
      domain: m.domain,
      title: m.title,
      type: m.nodeType,
      description: m.description,
      language: "es",
      tags: Array.isArray(m.tags) ? m.tags : [],
      updated: m.updated,
      sources: srcIds.map((sid) => `source://${sid}`),
      verifiedAt: "2026-12-05T00:00:00.000Z",
      claimsCount: srcIds.length,
      headings: item.headings,
      links: outArr,
      related: relArr,
      backlinks: backArr,
      body: item.body,
      order: m.order,
      levels: m.levels,
      audience: m.audience,
      readingMinutes: m.readingMinutes,
      objectives: m.objectives,
      prerequisites: Array.isArray(m.prerequisites) ? m.prerequisites : [],
      clinicalSummary: m.clinicalSummary ?? null,
      sourceIds: srcIds,
      nutrientAnchors: Array.isArray(m.nutrientAnchors) ? m.nutrientAnchors : [],
    };
  });

  const payload = {
    schemaVersion: 1,
    wikiKind: "nutrition",
    okfVersion: "nutriwiki-1.0",
    generatedAt: new Date().toISOString(),
    language: "es",
    stats: {
      pages: nodes.length,
      edges: edges.length,
      claims: nodes.reduce((acc, n) => acc + n.sourceIds.length, 0),
      domains: VALID_DOMAINS.length,
      sources: registrySources.length,
    },
    domains: VALID_DOMAINS,
    allowedDomains,
    sourcesRegistry: registrySources,
    nodes,
    edges,
  };

  if (!checkOnly) {
    await fs.mkdir(path.dirname(OUTPUT_GRAPH_PATH), { recursive: true });
    await fs.writeFile(OUTPUT_GRAPH_PATH, JSON.stringify(payload, null, 2) + "\n", "utf8");
  } else {
    const existingRaw = await fs.readFile(OUTPUT_GRAPH_PATH, "utf8");
    const existing = JSON.parse(existingRaw);
    if (!existing || !Array.isArray(existing.nodes) || existing.nodes.length !== nodes.length) {
      throw new Error(
        "public/assets/data/nutriwiki-graph.json está desactualizado respecto a documentation/nutriwiki/. Ejecuta `node scripts/build-and-verify-nutriwiki.mjs`.",
      );
    }
  }

  return payload;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const checkOnly = process.argv.includes("--check");
  buildAndVerifyNutriwiki({ checkOnly })
    .then((res) => {
      console.log(
        `NutriWiki OK: ${res.stats.pages} fichas, ${res.stats.edges} enlaces, ${res.stats.sources} fuentes oficiales verificadas across ${res.stats.domains} dominios.`,
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
