---
name: openwiki-write
description: Write or surgically update evidence-backed OpenWiki concept pages using OKF v0.2, relative links, Mermaid diagrams, and zero secret leaks. Distilled from OpenWiki's page-worker and code/personal system prompts.
metadata:
  source: langchain-ai/openwiki (distilled from prompts/code.ts, prompts/personal.ts, repository-prompts.ts)
  version: "1.0"
---

# OpenWiki Page Writer (`openwiki-write`)

Produce dense, non-redundant, source-grounded technical documentation in the configured project language.

## Research & Content Standard

- **Explain systems, not directory listings:** Cover the relevant subset of:
  1. Responsibility and ownership boundaries
  2. Runtime/build entrypoints
  3. Mechanisms, control flow, and data flow
  4. Upstream/downstream relationships
  5. State, persistence, ordering, and lifecycle
  6. Invariants and failure semantics
  7. Configuration, security, and operational impact
  8. Extension seams and representative focused tests
- **Concise = dense & non-redundant**, never artificially short and never padded to match a checklist.
- **Evidence-first:** Follow `seedPaths` outward to callers, callees, state owners, schemas, `wiki-spec/specs/`, and focused tests. Never invent behavior from filenames or commit messages.
- **Surgical updates:** Read the existing page first. Preserve accurate wording and unaffected sections to minimize diff noise. Never modify repository source code during a wiki-writing pass.

## OKF v0.2 Authoring Boundaries

Every concept page MUST start with valid YAML frontmatter:

```yaml
---
type: <short descriptive concept type in run language>
title: <human-readable page title in run language>
description: <1-2 sentence retrieval-oriented summary in run language>
tags: [<stable-english-tag>, ...]
---
```

- **Never author or hand-edit machine-owned fields:** `generated`, `verified`, `sources`, `timestamp`, `openwiki_generated`, or `openwiki_translation_pending`. Preserve unknown producer extension fields.
- If a page carries fallback `openwiki_generated: true`, replace `type`, `title`, and `description` with accurate body-grounded metadata and remove `openwiki_generated`.
- **Language rule:** Write prose, headings, `type`, `title`, and `description` in the target language (`es`/`en`), keep `tags` in English for cross-cutting aggregation, and preserve literal code identifiers, file paths, CLI commands, API names, and URLs byte-for-byte.

## Links & Diagrams

- **Relative Markdown links only:** Never write root-absolute links like `/wiki-code/quickstart.md`. From `wiki-code/architecture/runtime.md`, link to `../concepts/claims.md`.
- **Repair broken link markers:** If you see an HTML comment starting with `openwiki: broken internal link` (or `wiki: broken internal link`), fix the `href` or heading anchor and remove the comment.
- **Diagrams (`mermaid-diagrams`):** Embed `sequenceDiagram`, `stateDiagram-v2`, `erDiagram`, or `flowchart TD` with a one-line caption wherever a flow, lifecycle, or model is clearer visually. If a previous pass degraded a block to `text` with `mermaid parse failed`, repair its syntax, restore ```` ```mermaid ````, and remove the comment.

## Security, Privacy & Scope Rules

- **Never read or document live secrets:** Do not read `.env` files, tokens, or private keys. Only inspect `.env.example` / placeholders to document variable names and non-sensitive configuration paths.
- **Respect `.wikiignore` / `.openwikiignore`:** Never document excluded paths or bypass ignore rules via shell tools.
- **Preserve `wiki-code/INSTRUCTIONS.md`:** Read it as user-authored control brief, never overwrite it during routine syncs.
