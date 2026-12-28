#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

const REPO_ROOT = path.resolve(process.cwd());
const FOODWIKI_DIR = path.join(REPO_ROOT, "documentation", "foodwiki");
const ALIMENTOS_DIR = path.join(FOODWIKI_DIR, "alimentos");
const REGISTRY_PATH = path.join(FOODWIKI_DIR, "sources-registry.json");
const FOODS_JSON_PATH = path.join(REPO_ROOT, "public", "assets", "data", "foods.json");
const NUTRIWIKI_UTILS_PATH = path.join(REPO_ROOT, "src", "app", "utils", "nutriwiki.utils.ts");
const OUTPUT_GRAPH_PATH = path.join(
  REPO_ROOT,
  "public",
  "assets",
  "data",
  "foodwiki-graph.json",
);
const OUTPUT_SUMMARIES_PATH = path.join(
  REPO_ROOT,
  "public",
  "assets",
  "data",
  "foodwiki-summaries.json",
);

const VALID_CAUTION_LEVELS = new Set(["info", "precaucion", "alerta"]);
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const REQUIRED_SECTIONS = [
  "Resumen y origen",
  "Propiedades y beneficios respaldados por evidencia",
  "Compuestos activos y nutrientes destacados",
  "Preparación, consumo y biodisponibilidad",
  "Advertencias, precauciones y contraindicaciones",
  "Interacciones y poblaciones sensibles",
];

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

function slugifyDomain(category) {
  return category
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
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
      } else if (key === "quickCard") {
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

async function loadNutriwikiAnchorKeys() {
  const src = await fs.readFile(NUTRIWIKI_UTILS_PATH, "utf8");
  const match = src.match(/export const NUTRIENTE_A_FICHA[\s\S]*?=\s*\{([\s\S]*?)\n\};/u);
  if (!match) {
    throw new Error("No se pudo leer NUTRIENTE_A_FICHA en src/app/utils/nutriwiki.utils.ts");
  }
  const block = match[1];
  const keys = new Set();
  const keyRe = /^\s*(?:'([^']+)'|([A-Za-z0-9_]+))\s*:/gmu;
  let m;
  while ((m = keyRe.exec(block)) !== null) {
    const k = (m[1] ?? m[2]).trim();
    if (k) keys.add(k);
  }
  return keys;
}

async function collectMarkdownFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  return entries
    .filter((entry) => !entry.isSymbolicLink() && entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => path.join(dir, entry.name))
    .sort((a, b) => a.localeCompare(b));
}

export async function buildAndVerifyFoodwiki({ checkOnly = false } = {}) {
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
      errors.push("Registro de fuentes FoodWiki inválido: falta id o url.");
      continue;
    }
    if (!isOfficialHttpsUrl(src.url, allowedDomains)) {
      errors.push(
        `Fuente FoodWiki "${src.id}" rechazada por lista blanca HTTPS oficial: ${src.url}`,
      );
    }
    sourceById.set(src.id, src);
  }

  const foodsRaw = await fs.readFile(FOODS_JSON_PATH, "utf8");
  const foods = JSON.parse(foodsRaw);
  if (!Array.isArray(foods) || foods.length === 0) {
    throw new Error("public/assets/data/foods.json inválido o vacío.");
  }
  const foodById = new Map();
  const categoryLabels = Object.create(null);
  const orderedDomainIds = [];
  for (const f of foods) {
    foodById.set(f.id, f);
    const domainId = slugifyDomain(f.categoria);
    if (!categoryLabels[domainId]) {
      categoryLabels[domainId] = f.categoria;
      orderedDomainIds.push(domainId);
    }
  }

  const validNutrientKeys = await loadNutriwikiAnchorKeys();

  let mdFiles = [];
  try {
    mdFiles = await collectMarkdownFiles(ALIMENTOS_DIR);
  } catch {
    throw new Error("No se encontró el directorio documentation/foodwiki/alimentos/.");
  }
  if (mdFiles.length === 0) {
    throw new Error("No se encontraron fichas Markdown bajo documentation/foodwiki/alimentos/.");
  }

  const parsedNodes = [];
  const idSet = new Set();
  const headingsByNode = new Map();

  for (const absPath of mdFiles) {
    const relFromRepo = toPosix(path.relative(REPO_ROOT, absPath));
    const baseId = path.basename(absPath, ".md");
    if (FORBIDDEN_KEYS.has(baseId)) {
      errors.push(`${relFromRepo}: nombre de archivo prohibido.`);
      continue;
    }
    const content = await fs.readFile(absPath, "utf8");
    const { meta, body } = parseFrontmatter(content, relFromRepo);

    const requiredFields = [
      "id",
      "title",
      "domain",
      "subcategory",
      "scientificName",
      "state",
      "description",
      "shortSummary",
      "benefitHighlight",
      "cautionHighlight",
      "cautionLevel",
      "updated",
      "sourceIds",
      "quickCard",
    ];
    for (const f of requiredFields) {
      if (meta[f] === undefined || meta[f] === "") {
        errors.push(`${relFromRepo}: falta campo obligatorio "${f}".`);
      }
    }

    if (meta.id !== baseId) {
      errors.push(`${relFromRepo}: "id" (${meta.id}) debe coincidir con el nombre del archivo (${baseId}).`);
    }
    if (idSet.has(meta.id)) {
      errors.push(`${relFromRepo}: "id" duplicado (${meta.id}).`);
    } else {
      idSet.add(meta.id);
    }

    const food = foodById.get(meta.id);
    if (!food) {
      errors.push(`${relFromRepo}: el alimento "${meta.id}" no existe en public/assets/data/foods.json.`);
    } else {
      const expectedDomain = slugifyDomain(food.categoria);
      if (meta.domain !== expectedDomain) {
        errors.push(
          `${relFromRepo}: "domain" (${meta.domain}) no coincide con la categoría de foods.json (${expectedDomain} <- ${food.categoria}).`,
        );
      }
    }

    if (!VALID_CAUTION_LEVELS.has(meta.cautionLevel)) {
      errors.push(
        `${relFromRepo}: "cautionLevel" inválido "${meta.cautionLevel}" (usar info, precaucion o alerta).`,
      );
    }

    if (!Array.isArray(meta.allergens)) {
      errors.push(`${relFromRepo}: "allergens" debe ser una lista ([] si no aplica).`);
    }

    if (!Array.isArray(meta.sourceIds) || meta.sourceIds.length === 0) {
      errors.push(`${relFromRepo}: debe incluir al menos 1 "sourceIds" oficial.`);
    } else {
      for (const sid of meta.sourceIds) {
        if (!sourceById.has(sid)) {
          errors.push(`${relFromRepo}: sourceId inexistente "${sid}".`);
        }
      }
    }

    const qc = meta.quickCard;
    if (!qc || typeof qc !== "object") {
      errors.push(`${relFromRepo}: falta objeto "quickCard".`);
    } else {
      for (const qk of ["origen", "beneficios", "precauciones", "preparacion"]) {
        if (!qc[qk] || typeof qc[qk] !== "string") {
          errors.push(`${relFromRepo}: quickCard.${qk} faltante o vacío.`);
        }
      }
    }

    const nutrientLinks = Array.isArray(meta.nutrientLinks) ? meta.nutrientLinks : [];
    if (nutrientLinks.length === 0) {
      errors.push(`${relFromRepo}: debe incluir al menos 1 nutriente en "nutrientLinks".`);
    } else {
      for (const nk of nutrientLinks) {
        if (!validNutrientKeys.has(nk)) {
          errors.push(`${relFromRepo}: nutrientLinks inválido "${nk}" (no existe en NUTRIENTE_A_FICHA).`);
        }
      }
    }

    const headings = extractHeadings(body);
    const h2Texts = new Set(headings.filter((h) => h.level === 2).map((h) => h.text));
    for (const reqSection of REQUIRED_SECTIONS) {
      if (!h2Texts.has(reqSection)) {
        errors.push(`${relFromRepo}: falta sección obligatoria "## ${reqSection}".`);
      }
    }

    headingsByNode.set(
      meta.id,
      new Set(headings.map((h) => h.id).filter(Boolean)),
    );

    parsedNodes.push({
      meta,
      food,
      relFromRepo,
      body,
      headings,
    });
  }

  // Ensure 100% coverage of foods.json
  for (const food of foods) {
    if (!idSet.has(food.id)) {
      errors.push(
        `Falta ficha FoodWiki para "${food.id}" (${food.nombre}) en documentation/foodwiki/alimentos/${food.id}.md.`,
      );
    }
  }

  // Verify links & build adjacency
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
      const targetId = href.replace(/^\.\//u, "").replace(/\.md$/iu, "").split("#")[0];
      if (!idSet.has(targetId)) {
        errors.push(`${item.relFromRepo}: enlace interno roto "${href}" -> "${targetId}".`);
        continue;
      }
      if (targetId !== id) {
        outgoingLinks.get(id).add(targetId);
        backlinksMap.get(targetId).add(id);
      }
    }

    const relList = Array.isArray(item.meta.related) ? item.meta.related : [];
    for (const targetId of relList) {
      if (!idSet.has(targetId)) {
        errors.push(`${item.relFromRepo}: "related" apunta a alimento inexistente "${targetId}".`);
      } else if (targetId !== id) {
        relatedLinks.get(id).add(targetId);
        backlinksMap.get(targetId).add(id);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Auditoría FoodWiki falló (${errors.length} errores):\n- ${errors.join("\n- ")}`,
    );
  }

  // Deterministic ordering by food category order then Spanish title
  const domainRank = new Map(orderedDomainIds.map((d, i) => [d, i]));
  const orderedNodes = [...parsedNodes].sort((a, b) => {
    const da = domainRank.get(a.meta.domain) ?? 999;
    const db = domainRank.get(b.meta.domain) ?? 999;
    if (da !== db) return da - db;
    return String(a.meta.title).localeCompare(String(b.meta.title), "es");
  });

  // Connect items within the same domain weakly so no food is stranded in graph view
  const nodesByDomain = new Map();
  for (const item of orderedNodes) {
    const list = nodesByDomain.get(item.meta.domain) ?? [];
    list.push(item.meta.id);
    nodesByDomain.set(item.meta.domain, list);
  }
  for (const [, list] of nodesByDomain.entries()) {
    for (let i = 0; i < list.length - 1; i += 1) {
      const a = list[i];
      const b = list[i + 1];
      if (!relatedLinks.get(a).has(b) && !outgoingLinks.get(a).has(b)) {
        relatedLinks.get(a).add(b);
        backlinksMap.get(b).add(a);
      }
    }
  }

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

  const nodes = orderedNodes.map((item, idx) => {
    const m = item.meta;
    const srcIds = Array.isArray(m.sourceIds) ? m.sourceIds : [];
    const relSet = relatedLinks.get(m.id);
    const outArr = [...outgoingLinks.get(m.id)].sort();
    const relArr = [...relSet].filter((t) => !outgoingLinks.get(m.id).has(t)).sort();
    const backArr = [...backlinksMap.get(m.id)].sort();
    const categoryLabel = categoryLabels[m.domain] ?? m.domain;

    return {
      id: m.id,
      path: item.relFromRepo,
      domain: m.domain,
      title: m.title,
      type: m.cautionLevel === "alerta" ? "Precaución Alta" : m.cautionLevel === "precaucion" ? "Precaución" : "Alimento",
      description: m.description,
      language: "es",
      tags: Array.isArray(m.tags) ? m.tags : [],
      updated: m.updated,
      sources: srcIds.map((sid) => `source://${sid}`),
      verifiedAt: "2026-12-27T00:00:00.000Z",
      claimsCount: srcIds.length,
      headings: item.headings,
      links: outArr,
      related: relArr,
      backlinks: backArr,
      body: item.body,
      order: idx + 1,
      sourceIds: srcIds,
      quickCard: {
        origen: m.quickCard.origen,
        beneficios: m.quickCard.beneficios,
        precauciones: m.quickCard.precauciones,
        preparacion: m.quickCard.preparacion,
      },
      foodMeta: {
        categoryLabel,
        subcategory: m.subcategory,
        scientificName: m.scientificName,
        state: m.state,
        shortSummary: m.shortSummary,
        benefitHighlight: m.benefitHighlight,
        cautionHighlight: m.cautionHighlight,
        cautionLevel: m.cautionLevel,
        allergens: Array.isArray(m.allergens) ? m.allergens : [],
        nutrientLinks: Array.isArray(m.nutrientLinks) ? m.nutrientLinks : [],
      },
    };
  });

  const graphPayload = {
    schemaVersion: 1,
    wikiKind: "food",
    okfVersion: "foodwiki-1.0",
    generatedAt: new Date().toISOString(),
    language: "es",
    stats: {
      pages: nodes.length,
      edges: edges.length,
      claims: nodes.reduce((acc, n) => acc + n.sourceIds.length, 0),
      domains: orderedDomainIds.length,
      sources: registrySources.length,
    },
    domains: orderedDomainIds,
    domainLabels: { ...categoryLabels },
    allowedDomains,
    sourcesRegistry: registrySources,
    nodes,
    edges,
  };

  const summariesItems = Object.create(null);
  for (const node of nodes) {
    summariesItems[node.id] = {
      id: node.id,
      title: node.title,
      shortSummary: node.foodMeta.shortSummary,
      benefitHighlight: node.foodMeta.benefitHighlight,
      cautionHighlight: node.foodMeta.cautionHighlight,
      cautionLevel: node.foodMeta.cautionLevel,
      allergens: node.foodMeta.allergens,
      scientificName: node.foodMeta.scientificName,
    };
  }

  const summariesPayload = {
    schemaVersion: 1,
    updated: "2026-12-27",
    count: nodes.length,
    items: { ...summariesItems },
  };

  if (!checkOnly) {
    await fs.mkdir(path.dirname(OUTPUT_GRAPH_PATH), { recursive: true });
    await fs.writeFile(OUTPUT_GRAPH_PATH, JSON.stringify(graphPayload, null, 2) + "\n", "utf8");
    await fs.writeFile(
      OUTPUT_SUMMARIES_PATH,
      JSON.stringify(summariesPayload, null, 2) + "\n",
      "utf8",
    );
  } else {
    const existingGraphRaw = await fs.readFile(OUTPUT_GRAPH_PATH, "utf8");
    const existingGraph = JSON.parse(existingGraphRaw);
    if (!existingGraph || !Array.isArray(existingGraph.nodes) || existingGraph.nodes.length !== nodes.length) {
      throw new Error(
        "public/assets/data/foodwiki-graph.json está desactualizado respecto a documentation/foodwiki/. Ejecuta `node scripts/build-and-verify-foodwiki.mjs`.",
      );
    }
    const existingIds = new Set(existingGraph.nodes.map((n) => n.id));
    for (const n of nodes) {
      if (!existingIds.has(n.id)) {
        throw new Error(
          `public/assets/data/foodwiki-graph.json no incluye "${n.id}". Ejecuta \`node scripts/build-and-verify-foodwiki.mjs\`.`,
        );
      }
    }
    const existingSummariesRaw = await fs.readFile(OUTPUT_SUMMARIES_PATH, "utf8");
    const existingSummaries = JSON.parse(existingSummariesRaw);
    if (!existingSummaries || typeof existingSummaries.items !== "object" || existingSummaries.count !== nodes.length) {
      throw new Error(
        "public/assets/data/foodwiki-summaries.json está desactualizado respecto a documentation/foodwiki/. Ejecuta `node scripts/build-and-verify-foodwiki.mjs`.",
      );
    }
  }

  return graphPayload;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const checkOnly = process.argv.includes("--check");
  buildAndVerifyFoodwiki({ checkOnly })
    .then((res) => {
      console.log(
        `FoodWiki OK: ${res.stats.pages} alimentos, ${res.stats.edges} enlaces, ${res.stats.sources} fuentes oficiales verificadas en ${res.stats.domains} categorías.`,
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
