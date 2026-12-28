# Factory Hybrid SDD + Verified Code Memory Setup Guide (`SETUP.md`)

**Purpose:** Step-by-step instructions for a human developer or the **Google AI Studio Build** coding agent to install, adapt, and verify the **Factory** workflow (`@calculadoranutricional/factory`: `DESIGN.md` + `wiki-spec/` SDD + engineering QA + `wiki-code/` OKF v0.2 + Claims) in any greenfield or brownfield repository—with **zero external LLM API keys** and no `.claude`/`.cursor` mirror clutter.

---

## 1. Google AI Studio Build Preflight & Sandbox Rules

Verify in the target repository root:
1. Write permissions exist in the working tree.
2. Node.js `>= 20.0.0` is available (`node -v`).

When operating inside **Google AI Studio Build**:
- Use `view_file` / `list_dir` to read files and `grep` via `run_command` (from workspace root, **never** using `cd`).
- **Do not** run long-lived servers (`npm run dev`, `npx vite`, `node server.ts`, or blocking `factory visualize`) via `run_command`—AI Studio manages the preview server on port `3000`; use `restart_dev_server` after behavioral changes.
- Respect platform security and confirmation gates: keep `GEMINI_API_KEY` and third-party secrets strictly server-side (`/api/*`), and use native provisioning tools (`set_up_firebase`, `set_up_oauth`, `show_aistudio_ui`) instead of hand-written credentials.

---

## 2. Bootstrap With `factory init`

Run inside the target project root:

```bash
npx @calculadoranutricional/factory init --lang es
# or if installed globally / locally in node_modules/.bin:
factory init --lang es
```

*(Use `--lang en` for English.)*

What this installs non-destructively in the Google AI Studio Build layout:
- **`.agents/skills/` & `.agents/skills/index.md`**: Bundled SDD, engineering, skill-authoring, and OpenWiki skills plus an auto-generated catalog (`index.md`) for fast discovery (*Progressive Disclosure*). Existing custom skills are preserved and indexed automatically.
- **`DESIGN.md`** (`google-labs-code/design.md` `version: alpha`): Created automatically if missing so visual tokens, typography, spacing, radii, components, and UI Do's/Don'ts live at the repo root from minute zero (existing `DESIGN.md` files are preserved untouched).
- **`wiki-spec/`**: Spec-driven workspace (`config.yaml`, `specs/`, `changes/archive/`).
- **`wiki-code/`**: Verified code memory workspace (`quickstart.md`, `index.md` with `okf_version: "0.2"`, `.claims/`). Specs, proposals, designs, and tasks consume **`wiki-code/`** and **`DESIGN.md`** directly as canonical project context.
- **`SETUP.md`**: Always copied if missing so agents and teammates have this setup protocol offline.
- **`AGENTS.md`**: Appends/updates only the delegated `<!-- WIKI:START -->...<!-- WIKI:END -->` block pointing to `.agents/skills/index.md`, `wiki-code/quickstart.md`, `DESIGN.md`, `wiki-spec/`, and `SETUP.md` while keeping all existing rules intact.

---

## 3. Coordination With Native Google AI Studio Build Skills

Google AI Studio Build pre-loads built-in system skills (`/skills/system_skills/...`), which always stay authoritative for platform tooling:
- **UI & Assets:** Combine root `DESIGN.md` (`factory design check` / `factory design export`) with the system's `frontend-design` skill and `generate_image`.
- **Database, Auth & Google APIs:** Use system skills (`firebase-integration-rpc`, `cloudsql-setup`, `workspace-integration`, `google-maps-platform`, `oauth-integration`) rather than manual mocks.
- **Planning & Execution:** When Planning Mode (`planning-mode` + `ask_question`) runs in chat, persist approved feature contracts into `wiki-spec/` (`factory change new <slug>`) grounded in `wiki-code/` and `DESIGN.md`.
- **Verification Loop:** Follow `ultra-mode` and `computer-use` (`playwright-cli` against `http://localhost:3000`) alongside `compile_applet` and `lint_applet`.
- **Keep `AGENTS.md` Lean:** AI Studio injects root `AGENTS.md` into system context on every turn. Keep project rules concise and delegate deep technical knowledge to `wiki-code/`, `DESIGN.md`, and `.agents/skills/index.md`.

---

## 4. Adapt `wiki-code/` & `wiki-spec/` to the Real Repository (Brownfield)

If the target project already has source code:
1. **Evidence-first inspection:** Inspect `package.json`, `metadata.json`, lockfiles, framework configs (`angular.json`, `vite.config.*`, `tsconfig*.json`), source directories, existing tests, and API routes/schemas. Do not invent architecture or use `TBD` when evidence exists; ask short clarification questions if a core stack choice is ambiguous.
2. **Author verified code memory:** Plan and write initial domain-driven pages under `wiki-code/` using `wiki-sync` (which covers domain planning, OKF v0.2 authoring, Mermaid syntax, and `repo://path#Lx-Ly` Claims), starting from `wiki-code/quickstart.md`.
3. **Align `wiki-spec/config.yaml`:** Record the real detected stack, test/lint commands, and platform constraints in `wiki-spec/config.yaml` (no legacy React/Prisma/Rails/Claude/Cursor assumptions).
4. **Update `DESIGN.md` (if UI exists):** Sync existing brand colors, typography, spacing, and components into `DESIGN.md` and run `factory design check --strict`.
5. **Run deterministic sync:** Execute `factory sync --write` to generate directory `index.md` files, refresh `.agents/skills/index.md`, stamp OKF v0.2 provenance, and hash `repo-lines-v1` Claims.

---

## 5. Gap & Legacy Cleanup Audit

Audit the repository for legacy or duplicated agent files before declaring setup complete:

| Gap Found | Impact | Action |
|---|---|---|
| Legacy `.claude/`, `.cursor/`, `CLAUDE.md`, `.cursorrules`, or `codex.md` rules | Drift and wasted context outside AI Studio Build's native `AGENTS.md` + `.agents/` layout | Migrate any unique project rules into `AGENTS.md`, `wiki-code/`, or `DESIGN.md`, then remove obsolete tool-specific folders/symlinks |
| Loose skills outside `.agents/skills/` | Not discovered by `.agents/skills/index.md` | Move custom skills into `.agents/skills/<name>/SKILL.md` and run `factory sync --write` |
| Legacy `docs/` duplicating `wiki-code/` | Split source of truth | Migrate architectural/domain knowledge into `wiki-code/` with `.claims/*.json`, preserving only genuinely distinct user/legal manuals |
| Contradictory rules between legacy docs and `AGENTS.md` | Agent confusion | Stop automated deletion and ask the user which contract is authoritative |
| Missing project rules in `wiki-spec/config.yaml` | Generic change templates | Merge real stack, verification commands, and constraints into `wiki-spec/config.yaml` |

---

## 6. Daily Hybrid Workflow & Verification Gate

```bash
factory status                          # View DESIGN.md + wiki-spec changes + wiki-code claims/drift
factory design check --strict           # Lint DESIGN.md schema, {token} refs & WCAG 4.5:1 contrast
factory design export --format css      # Export DESIGN.md tokens to CSS vars / Tailwind / JSON DTCG
factory change new <feature-slug>       # Start proposal + design + tasks + delta spec (OKF v0.2)
factory validate <feature-slug> --strict # Validate OKF metadata, delta specs & scenarios
# Implement with TDD (RED -> GREEN), security checks & unit tests (node --test / npm test)
factory archive <feature-slug>          # Merge delta specs -> wiki-spec/specs/ & detect memory drift
factory sync --write                    # Re-hash .claims/, repair OKF, rebuild index.md, graph.json & skills index
factory sync --check --strict           # CI / pre-finish verification gate
```

Before finishing any coding turn in Google AI Studio Build:
1. Pass unit tests (`node --test` / `npm test`) and `factory sync --check --strict`.
2. Co-execute `compile_applet` and `lint_applet`.
3. For UI changes, run `factory design check --strict`, `restart_dev_server`, and verify visually with `computer-use` (`playwright-cli` on `http://localhost:3000`).
