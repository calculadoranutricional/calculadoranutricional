# AGENTS.md — Workflow CLI (`@calculadoranutricional/workflow`)

Ultralight, zero-API-key Node.js ESM CLI (`>=20`) uniting **OpenSpec** (before/during spec-driven changes), **LIDR-Specboot** (SDD, TDD, Playwright E2E/QA, mutation & adversarial review), and **OpenWiki** (OKF v0.2, `.claims/*.json` cryptographic line verification, deterministic `index.md`, and local visualization).

## Repository Layout
- `bin/workflow.mjs` & `src/cli.mjs` — CLI entrypoint and subcommand router.
- `src/init/initializer.mjs` — Greenfield/brownfield detection, `.agents/` installation, `AGENTS.md` guarded block, optional `docs/` + symlink mirrors.
- `src/openspec/` — Delta spec parsing/merging (`spec-delta.mjs`) and change lifecycle (`lifecycle.mjs`).
- `src/okf/frontmatter.mjs` — Dependency-free OKF v0.2 YAML parser/validator/repair.
- `src/sync/engine.mjs` — Unified sync engine (`repo-lines-v1`/`repo-file-v1`, 3-line relocation, relative link/anchor validation, Mermaid syntax checks, deterministic `index.md`, `.wiki/graph.json`).
- `src/visualize/server.mjs` — Responsive HTTP visualizer (`127.0.0.1`).
- `.agents/` — Canonical bundled skills (`skills/`), agents (`agents/`), and scripts (`scripts/`).
- `templates/docs/` — Technical standards templates copied with `--with-docs`.
- `setup.md` — Agent-ready setup & adaptation guide.

## Verification
- Run `npm test` (`node --test test/*.test.mjs`).
