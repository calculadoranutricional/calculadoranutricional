---
name: openwiki-plan
description: Plan a domain-driven Wiki Code knowledge architecture for any repository (init or incremental update). Distilled from OpenWiki's repository planner system prompts. Use before writing or restructuring pages under wiki-code/.
metadata:
  source: langchain-ai/openwiki (distilled from repository-prompts.ts & integrations SKILL.md)
  version: "1.0"
---

# OpenWiki Planner (`openwiki-plan`)

Design the smallest complete, domain-driven documentation map that lets an engineer or AI coding agent understand, navigate, and safely modify a system.

## Core Planning Principles

1. **Organize by system & workflow, NOT source tree mirroring**:
   - Group pages under semantic domains such as `architecture/`, `concepts/`, `workflows/`, `operations/`, `integrations/`, and `testing/` whenever the codebase has real depth in those areas.
   - Never emit a flat dump of unrelated top-level files or 1-to-1 file documentation.
2. **Entrypoint (`quickstart.md`)**:
   - Initial builds (`init`) MUST include `/wiki-code/quickstart.md` as a compact task-routing map linking every major domain.
   - Updates MUST NEVER delete `/wiki-code/quickstart.md`, and should update it only when pages are added, deleted, moved, or materially regrouped (not on narrow scoped edits).
3. **Reserved & Generated Files (Never Plan as Concept Jobs)**:
   - Never plan directory `index.md` files (generated deterministically by `workflow sync`).
   - Never edit or plan `log.md`, `.claims/*.json`, `.wiki/`, or user-authored `INSTRUCTIONS.md`.
4. **Targeted Exploration Before Planning**:
   - Map manifests (`package.json`, `pyproject.toml`, `go.mod`, etc.), major directories, entrypoints, public surfaces, and active `wiki-spec/specs/`.
   - Trace representative end-to-end control and data flows (callers, persistence, failure modes, config, tests).
   - Avoid broad `**/*` scans from root; explore by targeted directory/extension and respect `.wikiignore` / `.openwikiignore`.
5. **Scoped Updates & Update Windows**:
   - On incremental updates, inspect `workflow status` / `workflow sync --diff`, active/recently archived `wiki-spec/changes/`, and stale Claims first.
   - Treat git commit messages only as hints of where to look; **current source code is the sole evidence**.
   - When the user scopes an update to specific files or pages, preserve unrelated page framing and architecture—touch only directly affected pages, their Claims, and genuinely impacted cross-references.
   - On no-op updates where code and verified wiki still match, make zero edits.

## Output Plan Blueprint (Per Page)

For every planned page under `wiki-code/<domain>/<slug>.md`, define:
- **Path:** Canonical `.md` path (never a directory).
- **Title & Purpose:** Concise human title and retrieval-oriented purpose.
- **Seed Paths:** Starting repository files/specs (`seedPaths` are starting points, not boundaries; writers must still follow callers, callees, and tests).
- **Related Pages:** Conceptual and workflow neighbors (`relatedPages`) so readers can traverse system boundaries.
- **Scoped Instructions:** Only global or domain constraints genuinely relevant to that page.
