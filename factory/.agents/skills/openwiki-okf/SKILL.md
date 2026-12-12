---
name: openwiki-okf
description: Validate, repair, and synchronize Google Knowledge Catalog OKF v0.2 frontmatter, deterministic directory indexes (index.md), and provenance fields across wiki-code/ and wiki-spec/. Distilled from OpenWiki's src/okf/ subsystem.
metadata:
  source: langchain-ai/openwiki (distilled from src/okf/{frontmatter,index-sync,index-labels,generated-provenance,claim-sources}.ts)
  version: "1.0"
---

# OKF v0.2 Schema & Deterministic Sync (`openwiki-okf`)

Enforce deterministic Google Knowledge Catalog Open Knowledge Format (OKF v0.2) compliance across all generated documentation and living specifications.

## OKF v0.2 Contract

1. **Concept Pages (`wiki-code/**/*.md`, `wiki-spec/specs/**/*.md`, and active change docs):**
   - Required field: `type` (short descriptive non-empty string).
   - Recommended fields: `title`, `description` (1–2 sentences for retrieval), `resource` (canonical URI when applicable), `tags` (English YAML string list).
   - Optional lifecycle `status`: `draft` | `stable` | `deprecated` (absent implies `stable`).
   - Machine-managed provenance: `generated` (`{ by, at }` ISO-8601 with `Z` or numeric offset), `verified` (list of `{ by, at }`), `sources` (`[{ id, resource }]`).
   - Preserve all unknown producer-defined extension fields untouched on round trips.
2. **Reserved Documents (`index.md`, `log.md`, `INSTRUCTIONS.md`):**
   - Never give `index.md` or `log.md` concept frontmatter (`type`, `title`, etc.).
   - **Only** the root `wiki-code/index.md` carries `okf_version: "0.2"` frontmatter; subdirectory `index.md` files have no frontmatter.
   - `index.md` sections (`Files` / `Directories`, or localized equivalents like `Archivos` / `Directorios` in `es`) are generated deterministically sorted by name—never edit `index.md` by hand.
3. **Deterministic Finalization Pipeline (`workflow sync --write`):**
   1. Repair malformed/missing OKF frontmatter (deriving `type` and `title` from H1/filename and flagging `openwiki_generated: true` if code-derived).
   2. Validate fenced `mermaid` blocks (converting broken syntax to ```text with diagnostic comment if invalid, never crashing the pipeline).
   3. Regenerate every directory `index.md` with localized labels.
   4. Validate relative internal Markdown links and GitHub-style heading anchors.
   5. Reconcile `.claims/*.json` (`repo-lines-v1` / `repo-file-v1`) and project `sources` + `verified` into frontmatter.
   6. Stamp `generated` provenance when body content changed.
