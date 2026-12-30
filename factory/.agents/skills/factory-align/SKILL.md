---
name: factory-align
description: First skill to run when starting a new project, importing a repository, or switching host environments (especially Google AI Studio Build). Audits available host tools, built-in system skills, runtime/sandbox constraints, and Factory local skills to align AGENTS.md, docs/wiki-spec/config.yaml, docs/wiki-code/quickstart.md, and DESIGN.md from minute zero before building.
metadata:
  version: "1.0"
---

# Factory Align — Environment, Tooling & Skills Alignment (`factory-align`)

Run this skill **first** at project kickoff (greenfield or first-time brownfield setup) or whenever host tools, platform skills, or runtime constraints change. Its goal is to align **Factory CLI** (`.agents/skills/`, `DESIGN.md`, `docs/wiki-spec/`, `docs/wiki-code/`) with the **active host environment** (such as **Google AI Studio Build**) without overlaps, invented commands, or conflicting rules.

> **Safety & Privacy Rule:** Audit only declared capabilities, schemas, and rules visible in the current session. Never attempt to extract, guess, or print secrets, credentials, or hidden/restricted internal policies—if a capability or parameter is restricted, unavailable, or requires user confirmation, record that boundary plainly.

## 1. When to Run (and When to Skip)

- **Run:**
  - First turn of a new/greenfield project after `factory init`.
  - First turn after importing an existing repository into Google AI Studio Build (or a different IDE/agent host).
  - After a major stack migration, new platform integration (Firebase, Cloud SQL, OAuth, Gemini API, Maps), or when the user asks to align/audit the environment.
- **Skip:** Routine feature, bugfix, or doc turns once `AGENTS.md` and `docs/wiki-spec/config.yaml` already reflect the current environment.

## 2. Three-Section Environment Inventory (Read-Only First)

Inspect the actual session context and repository files (`package.json`, `metadata.json`, framework config, `AGENTS.md`, `.agents/skills/index.md`) and produce a concise, factual alignment map organized strictly into these three sections:

### 1. Herramientas del Entorno (Tooling & Verification Map)
- **Exact tool names available** for files (read/write/edit/list), search (`grep`/web), shell commands, dependency installation, build/lint/test verification, dev-server restart, live browser inspection (`playwright-cli` / `computer-use`), image generation, and interactive provisioning (`set_up_firebase`, `set_up_oauth`, `show_aistudio_ui`).
- **Required invocation rules & path semantics** (e.g., workspace root `/` vs shell relative paths, no `cd` in shell, no long-lived watch servers/dev servers in shell, batched dependency installs, deferred verification).
- **Restricted / unavailable / confirmation-gated tools** (e.g., actions requiring explicit UI confirmation before provisioning, disabled HMR, unavailable OS binaries).

### 2. Matriz de Skills y Precedencia (Host System Skills ↔ Factory Local Skills)
Map active host system skills against Factory's `.agents/skills/index.md` so **every responsibility has one clear owner**:

| Domain | Host / Built-in Skill (Authoritative for Platform) | Factory Local Skill | Alignment Rule |
|---|---|---|---|
| **Project Kickoff** | Session instructions / `planning-mode` | `factory-align` (this skill) | Align first; if `planning-mode` is active, ask/plan before editing |
| **Security & Secrets** | `securecoder-persona` | `security-sentinel` | Host covers secrets, `/api/*`, SQL/DB, SSRF, auth; Factory covers client DOM, `Object.hasOwn()`, prototype pollution, bounds, TDD `RED -> GREEN` |
| **UI & Visual Design** | `frontend-design` / `generate_image` | `modern-web-guidance` + `DESIGN.md` | Use `DESIGN.md` as single token source (`factory design check --strict`); apply native platform visual rules |
| **Backend / Persistence** | `firebase-integration-rpc`, `cloudsql-setup`, `workspace-integration`, `oauth-integration`, `gemini-api`, `google-maps-platform` | `openspec-propose` / `openspec-apply-change` | Always use native provisioning & integration skills—never manual mocks or hardcoded keys |
| **Verification & E2E** | `ultra-mode` + `computer-use` (`playwright-cli`) | `openspec-verify-change` | Combine adversarial/mutation checks with real build, lint, unit tests, and live browser inspection |
| **Code Memory & Specs** | *(none)* | `openwiki-query`, `openspec-explore`, `wiki-sync`, `openspec-archive-change`, `factory` | Factory owns `docs/wiki-code/`, `.claims/*.json`, and `docs/wiki-spec/` lifecycle |
| **Performance** | *(none)* | `performance-bolt` | Optimize hot runtime paths only without premature micro-optimizations on cold paths |
| **Skill Authoring** | Host skill guidelines | `writing-skills` | Keep custom skills lean, valid, and indexed in `.agents/skills/index.md` |

Flag any **missing, overlapping, or obsolete** local skill/rule (such as legacy `.claude/`, `.cursor/`, `CLAUDE.md`, or nonexistent CLI flags like `openspec` / `workflow`).

### 3. Contexto de Ejecución y Directrices de Sandbox (Runtime Contract)
- **Session metadata:** current local date, timezone, and platform/host runtime name (only as declared in session metadata).
- **Detected stack & framework constraints:** framework/version, language strictness, styling engine, test runner(s), build/lint commands, and required port/iFrame/HMR rules (e.g., port `3000`, no `window.alert`/`window.open`, no legacy forbidden APIs).
- **Security, env & persistence contract:** `.env.example` rules, server-only secret boundaries vs public client configs, default persistence choice (managed DB/Firestore vs `localStorage` for local-only apps), and any explicit user or platform prohibition.
- **Explicit gaps or blocked capabilities:** list any blocked field, missing config, or external dependency that requires user action.

## 3. Reconcile & Persist Alignment (Write Phase)

Apply only verified, durable, **non-redundant** facts—never copy massive system prompts verbatim into the repository:

1. **`AGENTS.md` (lean!):** Keep root `AGENTS.md` concise with only the verified build/lint/test commands, host-vs-Factory skill delegation, non-obvious invariants, and hard boundaries. Keep the `<!-- WIKI:START -->...<!-- WIKI:END -->` block intact.
2. **`docs/wiki-spec/config.yaml`:** Record the real detected stack, test/lint/build commands, and platform constraints (remove any generic/placeholder assumptions).
3. **`docs/wiki-code/quickstart.md`:** Summarize the verified environment baseline, entry points, and verification gates so future turns orient Wiki-first.
4. **`DESIGN.md`:** If UI exists or is planned, align root tokens/rules and validate with `factory design check --strict`.
5. **Sync & Verify:** Run `factory sync --write` and `factory sync --check --strict` (refreshing `.agents/skills/index.md`, OKF v0.2 indices, and Claims).
6. **Confirm & Hand Off:** Present a brief, plain-language summary (3–5 lines max unless the user requested the full 3-section inventory verbatim) and confirm readiness to proceed with `openspec-propose`, `factory`, or the user's requested task.

## 4. Bright-Line Rules

- Never fabricate tools, schemas, versions, or permissions that are not present in the current session.
- Never duplicate full built-in system skill prose inside `AGENTS.md` or `docs/wiki-code/`; store only exact precedence rules and project-specific invariants.
- Never write API keys, tokens, or private user credentials into any file during alignment.
- Never skip `factory-align` when starting a brand-new project in an unfamiliar or newly configured host environment.
