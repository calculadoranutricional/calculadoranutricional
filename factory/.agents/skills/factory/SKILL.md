---
name: factory
description: Use when running an end-to-end autonomous YOLO build, feature delivery, bugfix, or refactor through the Factory SDD pipeline (docs/wiki-spec + DESIGN.md + TDD + verification + docs/wiki-code), including invocations mentioning factory, yolo, no-loop, or no bucle.
metadata:
  version: "2.0"
---

# Factory — Autonomous YOLO Orchestrator (`factory`)

Run a complete, single-agent Spec-Driven Development pipeline inside **Google AI Studio Build**, grounded in `docs/wiki-code/`, `DESIGN.md`, and `docs/wiki-spec/`, using only real `factory` CLI commands and native platform tools.

## 1. Execution Mode & Native Skill Delegation

- **YOLO Mode (default):** Execute the full pipeline end-to-end (`Explore/Context -> Propose -> Apply -> Verify Loop -> Archive -> Wiki Sync`) without pausing for manual confirmations between phases.
- **Plan-First Mode:** Pause after `openspec-propose` **only** if `planning-mode` is active in the conversation or the user explicitly asked for a plan/approval before coding.
- **Loop Flag:** Loop `Verify -> Fix` until `CRITICAL = 0`. Run a single pass only when the user explicitly includes `no-loop`, `no loop`, or `no bucle` (treat these as mode flags, never as a change slug).
- **Single-Workspace Rule:** Edit directly in the workspace root. Never create `.worktrees/`, never use Jira MCP, `gh` CLI, or subagents.
- **Native AI Studio Delegation:** Combine local engineering skills (`security-sentinel`, `performance-bolt`, `modern-web-guidance`, `wiki-sync`) with native system skills whenever relevant:
  - UI/visuals: `frontend-design` + `DESIGN.md` (`factory design check --strict`)
  - Browser & E2E verification: `ultra-mode` + `computer-use` (`playwright-cli` on `http://localhost:3000`)
  - Persistence/APIs: `firebase-integration-rpc`, `cloudsql-setup`, `workspace-integration`, `gemini-api`, `google-maps-platform`, `securecoder-persona`

## 2. Smart Lane Selection (Full Spec vs. Fast Lane)

Before scaffolding a change, inspect state (`factory status --json`) and classify scope:

| Lane | When to use | Command |
|---|---|---|
| **Full Spec** | New feature, bug altering observable behavior, UI change, schema/API/storage change | `factory change new <slug>` |
| **Fast Lane (`--skip-specs`)** | Bounded refactor, docs-only edit, internal cleanup, or config tweak with zero spec-level behavior change | `factory change new <slug> --skip-specs` |

Never skip `docs/wiki-spec/`: even small changes get a clean slug, `tasks.md`, validation, and archive trace.

## 3. Autonomous Pipeline (Strict Order)

1. **Context (`openwiki-query`):** Run `factory status --json` and `factory change list --json`. Read `docs/wiki-code/quickstart.md`, `docs/wiki-code/index.md`, relevant `docs/wiki-spec/specs/`, and `DESIGN.md` (if UI is touched).
2. **Propose (`openspec-propose`):** Run `factory change new <slug> [--skip-specs]`, complete `proposal.md`, `design.md`, `specs/<cap>/spec.md` (Full Spec), and `tasks.md`, then run `factory validate <slug> --strict`. *(Stop here only in Plan-First Mode.)*
3. **Apply (`openspec-apply-change`):** Implement tasks using **TDD (`RED -> GREEN`)**, `security-sentinel`, `performance-bolt`, `modern-web-guidance`, and `ultra-mode` testability rules. Update `- [ ]` to `- [x]` in `tasks.md` only as each task's code and tests genuinely pass.
4. **Verify & Fix Loop (`openspec-verify-change`):**
   - Run `factory validate <slug> --strict`, `factory design check --strict` (if UI changed), unit tests (`npx --yes tsx --test` / repo suite), `compile_applet`, and `lint_applet`.
   - Perform the adversarial refute + mental mutation check, and verify UI journeys live via `ultra-mode` + `computer-use` (`restart_dev_server` first, `playwright-cli close` when done).
   - **Loop exit:** Stop looping only when `CRITICAL = 0` and all `tasks.md` checkboxes are `[x]`.
   - **Anti-infinite-loop breaker:** If two consecutive iterations report the exact same `CRITICAL` issue with zero code, test, or artifact changes, stop and report the concrete blocker.
5. **Archive & Sync (`openspec-archive-change` + `wiki-sync`):**
   - Once `CRITICAL = 0`, run `factory archive <slug>` (auto-merges delta specs into `docs/wiki-spec/specs/` and archives with date prefix).
   - Update affected `docs/wiki-code/` pages and `.claims/*.json`, then run `factory sync --write` and `factory sync --check --strict` until exit `0`.
   - Re-run `compile_applet` + `lint_applet` after the final edit.

## 4. Bright-Line Rules (No Shortcuts)

- Never mark a `tasks.md` test or verification checkbox `[x]` if the command failed, was skipped, or ran **before** the last code edit.
- Never archive a change while `CRITICAL` issues remain or `factory validate <slug> --strict` fails.
- Never invent CLI flags (`openspec`, `--store`, `workflow`) outside `factory/src/cli.mjs` (`factory --help`).
- In the final user response, stay concise (2–3 plain-language sentences unless more detail is requested) and report only verified results.
