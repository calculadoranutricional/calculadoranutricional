# Factory Hybrid SDD + Verified Code Memory Setup Guide (`setup.md`)

**Purpose:** Step-by-step instructions for a human developer or AI coding agent to install and adapt the **Factory** workflow (`@calculadoranutricional/factory`: `wiki-spec/` SDD + LIDR-Specboot QA + `wiki-code/` OKF v0.2 + Claims) in any greenfield or brownfield repository—with **zero external LLM API keys**.

---

## 1. Preflight Validation

Verify in the target repository root:
1. Write permissions exist in the working tree.
2. Node.js `>= 20.0.0` is available (`node -v`).

---

## 2. Bootstrap With `workflow init`

Run inside the target project root:

```bash
workflow init --lang es --symlinks
```

*(Use `--lang en` for English, and omit `--symlinks` if your coding agent reads `.agents/` and `AGENTS.md` directly without `.claude/` or `.cursor/` mirrors.)*

What this installs non-destructively:
- **`.agents/skills/` & `.agents/skills/index.md`**: All 40 skills (Spec-Driven Development lifecycle, LIDR-Specboot QA/TDD/Playwright/mutation/review, OpenWiki prompt-distilled memory skills, and standalone security/performance/web engineering skills) plus an auto-generated catalog (`index.md`) for fast skill discovery. Existing custom skills are preserved and included in `index.md`.
- **`.agents/agents/`**: Role definitions (`backend-developer.md`, `frontend-developer.md`, `product-strategy-analyst.md`).
- **`.agents/scripts/`**: Utility scripts (`code_review.sh`).
- **`DESIGN.md`** (`google-labs-code/design.md` `version: alpha`): Created automatically if missing so visual tokens, typography, spacing, radii, components, and UI Do's/Don'ts live at the repo root from minute zero (existing `DESIGN.md` files are preserved untouched).
- **`wiki-spec/`**: Spec-driven workspace (`config.yaml`, `specs/`, `changes/archive/`).
- **`wiki-code/`**: Verified code memory workspace (`quickstart.md`, `index.md` with `okf_version: "0.2"`, `.claims/`). Specs, proposals, designs, and tasks consume **`wiki-code/`** and **`DESIGN.md`** directly as canonical project context.
- **`setup.md`**: Always copied if missing so agents and teammates have this setup protocol offline.
- **`AGENTS.md`**: Appends/updates only the delegated `<!-- WIKI:START -->...<!-- WIKI:END -->` block pointing to `.agents/skills/index.md`, `wiki-code/quickstart.md`, `DESIGN.md`, `wiki-spec/`, and `setup.md` while keeping all existing project rules intact.

---

## 3. Adapt `wiki-code/` & `wiki-spec/` to the Real Repository

If the target project is **brownfield** (existing codebase):
1. Inspect `package.json`, lockfiles, source tree, existing tests, lint/build configs, and routes/schemas.
2. Plan and write initial domain-driven pages under `wiki-code/` (`openwiki-plan` + `openwiki-write` + `openwiki-claims`), starting from `wiki-code/quickstart.md` so specs (`wiki-spec/`) and coding agents consume verified architecture memory instead of static guesses.
3. Update `.agents/agents/backend-developer.md` and `.agents/agents/frontend-developer.md` so their expertise sections match the real stack detected above.
4. Run `workflow sync --write` to generate deterministic directory `index.md` files, update `.agents/skills/index.md`, stamp OKF v0.2 provenance, and verify `repo-lines-v1` Claims.

---

## 4. Gap & Symlink Audit

Check for legacy or duplicated agent instructions:
1. Move any loose repo-specific skills into `.agents/skills/<name>/`, re-run `workflow sync --write` to update `.agents/skills/index.md`, and verify mirrors (`sync-agent-symlinks` skill).
2. Ensure no duplicate rules contradict `AGENTS.md` and `wiki-code/`.
3. Update `wiki-spec/config.yaml` context/rules if project conventions require custom verification gates.

---

## 5. Daily Hybrid Workflow

```bash
workflow status                          # View DESIGN.md + wiki-spec changes + wiki-code claims/drift
workflow design check --strict           # Lint DESIGN.md schema, {token} refs & WCAG 4.5:1 contrast
workflow design export --format css      # Export DESIGN.md tokens to CSS vars / Tailwind / JSON DTCG
workflow change new <feature-slug>       # Start proposal + design + tasks + delta spec (OKF v0.2)
workflow validate <feature-slug>         # Validate OKF metadata, delta specs & scenarios
# Implement with TDD (RED -> GREEN), Playwright QA/E2E & security-sentinel
workflow archive <feature-slug>          # Merge delta specs -> wiki-spec/specs/ & detect memory drift
workflow sync --write                    # Re-hash .claims/, repair OKF, rebuild index.md, graph.json & skills index
workflow sync --check --strict           # CI verification gate
workflow visualize                       # Open interactive desktop/mobile Wiki Code + Wiki Spec UI
```
