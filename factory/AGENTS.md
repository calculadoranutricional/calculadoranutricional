# AGENTS.md — Factory CLI (`@calculadoranutricional/factory`)

Ultralight, zero-API-key Node.js ESM CLI (`>=20`) uniting **Spec-Driven Development (`docs/wiki-spec/`)**, **Client Security / Performance / Web Standards** (`security-sentinel`, `performance-bolt`, `modern-web-guidance`), **`DESIGN.md`**, and **Verified Code Memory (`docs/wiki-code/`)** (OKF v0.2, `.claims/*.json` cryptographic line verification, deterministic `index.md`, `.agents/skills/index.md`, and local visualization) for **Google AI Studio Build**.

## Progressive Disclosure & Entrypoints
- **Skills Index:** Read [`.agents/skills/index.md`](./.agents/skills/index.md) to discover all 13 bundled skills (starting with `factory-align`) before loading any individual `SKILL.md`.
- **Setup & Adoption Guide:** Read [`SETUP.md`](./SETUP.md) and [`README.md`](./README.md) for installation and lifecycle usage.

## Repository Layout
- `bin/factory.mjs` & `src/cli.mjs` — CLI entrypoint (`factory`) and subcommand router.
- `src/init/initializer.mjs` — Greenfield/brownfield detection, `.agents/` installation, `.agents/skills/index.md` generation, minute-zero `DESIGN.md` scaffolding, delegated `AGENTS.md` guarded block, and `docs/wiki-spec/` + `docs/wiki-code/` + `SETUP.md`.
- `src/design/design-md.mjs` — `google-labs-code/design.md` (`version: alpha`) scaffolder, YAML/token-ref/WCAG AA contrast validator, and CSS/Tailwind/W3C DTCG exporter.
- `src/skills/index-generator.mjs` — Scans `.agents/skills/*/SKILL.md` and builds `.agents/skills/index.md`.
- `src/openspec/` — Delta spec parsing/merging (`spec-delta.mjs`) and change lifecycle (`lifecycle.mjs`) under `docs/wiki-spec/`.
- `src/okf/frontmatter.mjs` — Dependency-free OKF v0.2 YAML parser/validator/repair.
- `src/sync/engine.mjs` — Unified sync engine (`repo-lines-v1`/`repo-file-v1`, 3-line relocation, relative link/anchor validation, Mermaid syntax checks, deterministic `index.md`, `.wiki/graph.json`, and `.agents/skills/index.md`).
- `src/visualize/server.mjs` — Responsive HTTP visualizer (`127.0.0.1`) for `docs/wiki-code/` and `docs/wiki-spec/`.
- `.agents/` — Canonical bundled skills (`skills/` + auto-generated `skills/index.md`).
- `SETUP.md` — Google AI Studio Build setup & adaptation guide (always copied by `factory init`).

## Verification
- Run `npm test` (`node --test test/*.test.mjs`).
