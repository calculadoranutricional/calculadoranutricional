---
name: openspec-propose
description: Use when proposing a new change or generating proposal, design, delta specs, and tasks under docs/wiki-spec/changes/ (openspec propose / opsx propose).
metadata:
  version: "2.0"
---

# OpenSpec Propose (`openspec-propose`)

Transform a feature request, bugfix, or refactor into complete, verifiable `docs/wiki-spec/changes/<slug>/` artifacts grounded in `docs/wiki-code/` and `DESIGN.md`.

## 1. Scaffold & Idempotency Check

1. Check existing work first:
   ```bash
   factory status --json
   factory change list --json
   ```
   - **Idempotency:** If `<slug>` already exists with complete artifacts matching the current scope, reuse and refine them surgically instead of recreating from scratch.
2. Choose the lane and scaffold with the real CLI (never create change folders manually):
   - **Full Spec:** `factory change new <slug>`
   - **Fast Lane** (refactor, docs, or internal fix with zero observable behavior change): `factory change new <slug> --skip-specs`

## 2. Technical Completeness Checklist (Pre-Drafting)

Before authoring `proposal.md`, `design.md`, and `tasks.md`, inspect `docs/wiki-code/`, `DESIGN.md`, and affected source files to pin down:
- **Models & State:** Exact fields, schemas, storage keys (`localStorage`/DB), and migrations affected.
- **Interfaces & Contracts:** Endpoints, routes, events, or public component/service APIs touched.
- **Module Scope:** Concrete file paths to create or modify (no generic placeholders or `TBD` when evidence exists).
- **Non-Functional Constraints:** Client security (`security-sentinel` bounds/prototype safety), performance (`performance-bolt` hot paths), and accessibility/UI tokens (`DESIGN.md`, `modern-web-guidance`).

## 3. Edge-Case Scenario Matrix (For Delta Specs & Tasks)

When writing `specs/<capability>/spec.md` (`#### Scenario:` blocks, skipping only if `--skip-specs`), never stop at the happy path. Cover every applicable category:

| ID | Category | What to Specify (`WHEN` / `THEN`) |
|---|---|---|
| **HP** | Happy Path | Primary valid journey updates state and UI/output cleanly |
| **RQ** | Required / Empty | Empty inputs, whitespace-only strings, missing required fields |
| **BND** | Boundaries & Types | Below min, exact min, exact max, above max, decimals, `NaN`/`Infinity`, impossible dates, long strings/emojis |
| **BR** | Business Rules | Domain invariants, duplicate names/items, conflicting actions |
| **AUTH** | Auth & Roles | Unauthenticated, unauthorized, expired session, safe error without data leak |
| **STATE** | Stateful UX | Reload persistence, double-submit/race guard, recovery after validation error |
| **A11Y** | Accessibility | Keyboard submit (`Enter`/`Escape`), focus restoration, `inert` dialogs, unique accessible labels |

**Control-type heuristics:** Check date bounds/timezone shifts on date pickers; trim/XSS-inert rendering on text inputs; overflow/negative checks on numbers; focus/Escape/`inert` on `<dialog>` modals; empty/filtered counts on lists.

## 4. Validate & Next Step

1. Ensure every artifact keeps valid OKF v0.2 frontmatter (`type`, `title`, `description`, `tags`) and `tasks.md` breaks work into concrete TDD (`RED -> GREEN`), implementation, verification, and `wiki-sync` tasks.
2. Run strict validation:
   ```bash
   factory validate <slug> --strict
   factory design check --strict   # required if UI tokens/components changed
   ```
3. **Mode Handoff:**
   - **YOLO Mode (default):** Proceed immediately to `openspec-apply-change`.
   - **Plan-First Mode** (`planning-mode` active or user explicitly requested a plan only): Present the validated plan and stop for user approval.
