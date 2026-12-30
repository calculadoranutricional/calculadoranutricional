import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { assertWithinRoot } from '../utils/fs-safe.mjs';
import { runSync } from '../sync/engine.mjs';

function buildVisualizerHtml() {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Factory — wiki-code &amp; wiki-spec Visualizer</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: light-dark(#f6f7f9, #0d1117);
      --surface: light-dark(#ffffff, #161b22);
      --surface-alt: light-dark(#eef1f5, #1f2630);
      --border: light-dark(#d8dee6, #2f3744);
      --text: light-dark(#141920, #e6edf3);
      --muted: light-dark(#59636e, #8b949e);
      --accent: light-dark(#0f766e, #2dd4bf);
      --accent-soft: light-dark(rgba(15, 118, 110, 0.12), rgba(45, 212, 191, 0.14));
      --spec: light-dark(#b45309, #fbbf24);
      --spec-soft: light-dark(rgba(180, 83, 9, 0.12), rgba(251, 191, 36, 0.14));
      --radius: 12px;
      --font: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--font);
      background: var(--bg);
      color: var(--text);
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 20px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 1.05rem;
    }
    .stats {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 0.85rem;
      color: var(--muted);
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .segmented {
      display: inline-flex;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 2px;
      gap: 2px;
    }
    .segmented button {
      border: 0;
      background: transparent;
      color: var(--muted);
      padding: 7px 12px;
      min-height: 36px;
      border-radius: 8px;
      cursor: pointer;
      font: inherit;
      font-size: 0.88rem;
      font-weight: 600;
    }
    .segmented button[aria-pressed="true"] {
      background: var(--surface);
      color: var(--text);
      box-shadow: 0 1px 2px rgba(0,0,0,0.12);
    }
    input[type="search"] {
      background: var(--surface-alt);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 8px 12px;
      min-height: 38px;
      min-width: 210px;
      font: inherit;
      font-size: 0.9rem;
    }
    main {
      flex: 1;
      display: grid;
      grid-template-columns: 300px minmax(0, 1fr) 420px;
      min-height: 0;
    }
    aside.list-pane {
      background: var(--surface);
      border-right: 1px solid var(--border);
      overflow-y: auto;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .node-btn {
      text-align: left;
      width: 100%;
      border: 1px solid transparent;
      background: transparent;
      color: var(--text);
      padding: 10px 12px;
      border-radius: 10px;
      cursor: pointer;
      font: inherit;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .node-btn:hover { background: var(--surface-alt); }
    .node-btn[aria-current="true"] {
      background: var(--accent-soft);
      border-color: var(--accent);
    }
    .node-title { font-weight: 600; font-size: 0.92rem; }
    .node-meta {
      min-width: 0;
      font-size: 0.78rem;
      color: var(--muted);
      display: flex;
      align-items: center;
      gap: 6px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .node-meta > span:last-child {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .scope-tag {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 6px;
      text-transform: uppercase;
    }
    .scope-wiki-code { background: var(--accent-soft); color: var(--accent); }
    .scope-wiki-spec { background: var(--spec-soft); color: var(--spec); }
    section.canvas-pane {
      position: relative;
      display: flex;
      flex-direction: column;
      padding: 16px;
      overflow: hidden;
      min-height: 360px;
    }
    svg#graph-svg {
      width: 100%;
      height: 100%;
      min-height: 320px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }
    article.detail-pane {
      background: var(--surface);
      border-left: 1px solid var(--border);
      overflow-y: auto;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .detail-path {
      font-family: var(--mono);
      font-size: 0.8rem;
      color: var(--muted);
      word-break: break-all;
    }
    .detail-body {
      white-space: pre-wrap;
      font-family: var(--mono);
      font-size: 0.82rem;
      line-height: 1.55;
      background: var(--surface-alt);
      padding: 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      overflow-x: auto;
      margin: 0;
    }
    .empty { color: var(--muted); font-size: 0.9rem; padding: 12px; }
    @media (max-width: 1080px) {
      main { grid-template-columns: 260px minmax(0, 1fr); }
      article.detail-pane {
        grid-column: 1 / -1;
        border-left: 0;
        border-top: 1px solid var(--border);
        max-height: 45vh;
      }
    }
    @media (max-width: 720px) {
      main { grid-template-columns: 1fr; }
      aside.list-pane { border-right: 0; border-bottom: 1px solid var(--border); max-height: 240px; }
      section.canvas-pane { min-height: 260px; }
      input[type="search"] { width: 100%; min-width: 0; }
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <span>Factory</span>
      <span class="stats" id="stats-bar">Cargando grafo...</span>
    </div>
    <div class="controls">
      <div class="segmented" role="group" aria-label="Filtrar por capa">
        <button type="button" data-scope="all" aria-pressed="true">Todo</button>
        <button type="button" data-scope="wiki-code" aria-pressed="false">wiki-code</button>
        <button type="button" data-scope="wiki-spec" aria-pressed="false">wiki-spec</button>
      </div>
      <label for="search-input" style="position:absolute;left:-9999px">Buscar documentos</label>
      <input id="search-input" type="search" placeholder="Buscar página o spec...">
    </div>
  </header>
  <main>
    <aside class="list-pane" aria-label="Lista de páginas y especificaciones" id="node-list"></aside>
    <section class="canvas-pane" aria-label="Mapa de relaciones">
      <svg id="graph-svg" viewBox="0 0 800 520" role="img" aria-label="Grafo entre wiki-code y wiki-spec"></svg>
    </section>
    <article class="detail-pane" aria-label="Detalle del documento" id="detail-pane">
      <h2 id="detail-title" style="margin:0;font-size:1.05rem;">Selecciona un nodo</h2>
      <div class="detail-path" id="detail-path"></div>
      <div id="detail-desc" style="font-size:0.9rem;color:var(--muted);"></div>
      <pre class="detail-body" id="detail-body">Haz clic en una página o especificación para inspeccionar su contenido OKF v0.2.</pre>
    </article>
  </main>
  <script>
    const state = { graph: null, scope: 'all', query: '', selectedId: null };

    function clearEl(el) {
      while (el.firstChild) el.removeChild(el.firstChild);
    }

    function filteredNodes() {
      if (!state.graph) return [];
      const q = state.query.trim().toLowerCase();
      return state.graph.nodes.filter((n) => {
        if (state.scope !== 'all' && n.scope !== state.scope) return false;
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.path.toLowerCase().includes(q) ||
          n.description.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
        );
      });
    }

    async function selectNode(node) {
      state.selectedId = node.id;
      document.getElementById('detail-title').textContent = node.title;
      document.getElementById('detail-path').textContent = node.path + ' · ' + node.type;
      document.getElementById('detail-desc').textContent = node.description || '';
      const bodyEl = document.getElementById('detail-body');
      bodyEl.textContent = 'Cargando...';
      renderList();
      renderGraph();
      try {
        const res = await fetch('/api/doc?path=' + encodeURIComponent(node.path));
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const json = await res.json();
        bodyEl.textContent = json.content;
      } catch (err) {
        bodyEl.textContent = 'No se pudo cargar el documento: ' + String(err);
      }
    }

    function renderList() {
      const container = document.getElementById('node-list');
      clearEl(container);
      const nodes = filteredNodes();
      if (nodes.length === 0) {
        const p = document.createElement('p');
        p.className = 'empty';
        p.textContent = 'Sin resultados para este filtro.';
        container.appendChild(p);
        return;
      }
      for (const n of nodes) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'node-btn';
        if (n.id === state.selectedId) btn.setAttribute('aria-current', 'true');
        btn.addEventListener('click', () => selectNode(n));

        const title = document.createElement('span');
        title.className = 'node-title';
        title.textContent = n.title;

        const meta = document.createElement('span');
        meta.className = 'node-meta';
        const badge = document.createElement('span');
        badge.className = 'scope-tag scope-' + n.scope;
        badge.textContent = n.scope === 'wiki-spec' ? 'Spec' : 'Code';
        const pSpan = document.createElement('span');
        pSpan.textContent = n.path;

        meta.appendChild(badge);
        meta.appendChild(pSpan);
        btn.appendChild(title);
        btn.appendChild(meta);
        container.appendChild(btn);
      }
    }

    function renderGraph() {
      const svg = document.getElementById('graph-svg');
      clearEl(svg);
      const nodes = filteredNodes();
      const visibleIds = new Set(nodes.map((n) => n.id));
      const positions = new Map();
      const cx = 400;
      const cy = 260;
      const rx = 280;
      const ry = 175;

      nodes.forEach((n, idx) => {
        const angle = (idx / Math.max(nodes.length, 1)) * Math.PI * 2 - Math.PI / 2;
        const x = nodes.length === 1 ? cx : cx + Math.cos(angle) * rx;
        const y = nodes.length === 1 ? cy : cy + Math.sin(angle) * ry;
        positions.set(n.id, { x, y });
      });

      const ns = 'http://www.w3.org/2000/svg';
      for (const e of (state.graph?.edges ?? [])) {
        if (!visibleIds.has(e.source) || !visibleIds.has(e.target)) continue;
        const a = positions.get(e.source);
        const b = positions.get(e.target);
        const line = document.createElementNS(ns, 'line');
        line.setAttribute('x1', String(a.x));
        line.setAttribute('y1', String(a.y));
        line.setAttribute('x2', String(b.x));
        line.setAttribute('y2', String(b.y));
        line.setAttribute('stroke', 'currentColor');
        line.setAttribute('stroke-opacity', '0.25');
        line.setAttribute('stroke-width', '1.5');
        svg.appendChild(line);
      }

      for (const n of nodes) {
        const pos = positions.get(n.id);
        const g = document.createElementNS(ns, 'g');
        g.style.cursor = 'pointer';
        g.addEventListener('click', () => selectNode(n));

        const circle = document.createElementNS(ns, 'circle');
        circle.setAttribute('cx', String(pos.x));
        circle.setAttribute('cy', String(pos.y));
        circle.setAttribute('r', n.id === state.selectedId ? '22' : '17');
        circle.setAttribute('fill', n.scope === 'wiki-spec' ? '#d97706' : '#0f766e');
        circle.setAttribute('stroke', n.id === state.selectedId ? '#ffffff' : 'transparent');
        circle.setAttribute('stroke-width', '3');

        const label = document.createElementNS(ns, 'text');
        label.setAttribute('x', String(pos.x));
        label.setAttribute('y', String(pos.y + 38));
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('fill', 'currentColor');
        label.setAttribute('font-size', '16');
        label.setAttribute('font-weight', '600');
        label.textContent = n.title.length > 24 ? n.title.slice(0, 22) + '…' : n.title;

        g.appendChild(circle);
        g.appendChild(label);
        svg.appendChild(g);
      }
    }

    async function boot() {
      const res = await fetch('/api/graph');
      state.graph = await res.json();
      const s = state.graph.stats;
      document.getElementById('stats-bar').textContent =
        s.wikiPages + ' páginas wiki-code · ' + s.specs + ' specs wiki-spec · ' +
        s.activeChanges + ' cambios activos · ' + s.totalClaims + ' claims';
      renderList();
      renderGraph();
      if (state.graph.nodes.length > 0) {
        selectNode(state.graph.nodes[0]);
      }
    }

    document.querySelectorAll('.segmented button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.scope = btn.dataset.scope;
        document.querySelectorAll('.segmented button').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        const vis = filteredNodes();
        if (vis.length > 0 && !vis.some((n) => n.id === state.selectedId)) {
          selectNode(vis[0]);
        } else {
          renderList();
          renderGraph();
        }
      });
    });

    document.getElementById('search-input').addEventListener('input', (ev) => {
      state.query = ev.target.value;
      renderList();
      renderGraph();
    });

    boot();
  </script>
</body>
</html>`;
}

export function startVisualizerServer(rootDir, { port = 4173, host = '127.0.0.1' } = {}) {
  const resolvedRoot = path.resolve(rootDir);
  const html = buildVisualizerHtml();

  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', `http://${host}:${port}`);

    if (reqUrl.pathname === '/api/graph') {
      const syncRes = runSync(resolvedRoot, { write: false });
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(syncRes.graph));
      return;
    }

    if (reqUrl.pathname === '/api/doc') {
      const rel = reqUrl.searchParams.get('path') ?? '';
      if (rel !== 'DESIGN.md' && !rel.startsWith('docs/wiki-code/') && !rel.startsWith('docs/wiki-spec/')) {
        res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Only DESIGN.md, docs/wiki-code/, and docs/wiki-spec/ documents may be inspected.' }));
        return;
      }
      try {
        const target = assertWithinRoot(resolvedRoot, path.join(resolvedRoot, rel));
        if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
          res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Document not found.' }));
          return;
        }
        const content = fs.readFileSync(target, 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ path: rel, content }));
      } catch (err) {
        res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Invalid path' }));
      }
      return;
    }

    if (reqUrl.pathname === '/' || reqUrl.pathname === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      const address = server.address();
      const actualPort = typeof address === 'object' && address ? address.port : port;
      resolve({ server, port: actualPort, url: `http://${host}:${actualPort}` });
    });
  });
}
