# Workflow Hybrid SDD + Verified Memory Setup Guide (`setup.md`)

**Purpose:** Step-by-step instructions for a human developer or AI coding agent to install and adapt the unified **Wiki** workflow (OpenSpec + LIDR-Specboot SDD/QA + OpenWiki OKF v0.2 + Claims) in any greenfield or brownfield repository—with **zero external LLM API keys**.

---

## 1. Preflight Validation

Verify in the target repository root:
1. Write permissions exist in the working tree.
2. Node.js `>= 20.0.0` is available (`node -v`).

---

## 2. Bootstrap With `workflow init`

Run inside the target project root:

```bash
workflow init --lang es --with-docs --symlinks
```

*(Use `--lang en` for English, omit `--with-docs` if you already maintain custom architecture docs, and omit `--symlinks` if your coding agent reads `.agents/` and `AGENTS.md` directly without `.claude/` or `.cursor/` mirrors.)*

What this installs non-destructively:
- **`.agents/skills/`**: All 40 skills (OpenSpec lifecycle, LIDR-Specboot QA/TDD/Playwright/mutation/review, OpenWiki prompt-distilled memory skills, and standalone security/performance/web engineering skills). Existing custom skills are preserved untouched.
- **`.agents/agents/`**: Role definitions (`backend-developer.md`, `frontend-developer.md`, `product-strategy-analyst.md`).
- **`.agents/scripts/`**: Utility scripts (`code_review.sh`).
- **`docs/` & `setup.md`** (with `--with-docs`): Baseline technical standards templates (`base-standards.md`, `backend-standards.md`, `frontend-standards.md`, `documentation-standards.md`, `development_guide.md`, `openspec-tasks-mandatory-steps.md`, `api-spec.yml`, `data-model.md`).
- **`openspec/`**: Spec-driven workspace (`config.yaml`, `specs/`, `changes/archive/`).
- **`openwiki/`**: Verified memory workspace (`quickstart.md`, `index.md` with `okf_version: "0.2"`, `.claims/`).
- **`AGENTS.md`**: Appends/updates only the `<!-- WIKI:START -->...<!-- WIKI:END -->` block while keeping all existing project rules intact.

---

## 3. Adapt Technical Context (`docs/`) to the Real Repository

If the target project is **brownfield** (existing codebase) and you enabled `--with-docs`:
1. Inspect `package.json`, lockfiles, source tree, existing tests, lint/build configs, and routes/schemas.
2. Update `docs/base-standards.md`, `docs/development_guide.md`, and whichever of `docs/backend-standards.md`, `docs/frontend-standards.md`, `docs/api-spec.yml`, or `docs/data-model.md` match the real stack—removing placeholder examples that do not exist in this repository.
3. Update `.agents/agents/backend-developer.md` and `.agents/agents/frontend-developer.md` so their expertise sections match the real stack detected above.

---

## 4. Gap & Symlink Audit

Check for legacy or duplicated agent instructions:
1. Move any loose repo-specific skills into `.agents/skills/<name>/` and verify mirrors (`sync-agent-symlinks` skill).
2. Ensure no duplicate rules contradict `AGENTS.md` and `docs/base-standards.md`.
3. Update `openspec/config.yaml` context paths if custom doc files were added.

---

## 5. Daily Hybrid Workflow

```bash
workflow status                          # View OpenSpec changes + OpenWiki claims/drift
workflow change new <feature-slug>       # Start proposal + design + tasks + delta spec (OKF v0.2)
workflow validate <feature-slug>         # Validate OKF metadata, delta specs & scenarios
# Implement with TDD (RED -> GREEN), Playwright QA/E2E & security-sentinel
workflow archive <feature-slug>          # Merge delta specs -> openspec/specs/ & detect memory drift
workflow sync --write                    # Re-hash .claims/, repair OKF, rebuild index.md & graph.json
workflow sync --check --strict           # CI verification gate
workflow visualize                       # Open interactive desktop/mobile OpenWiki + OpenSpec UI
```
