---
name: openspec-apply-change
description: Use when implementing tasks from an active docs/wiki-spec/changes/<slug>/ change (openspec apply / opsx apply / openspec implement).
metadata:
  version: "2.0"
---

# OpenSpec Apply Change (`openspec-apply-change`)

Implement the active `docs/wiki-spec/changes/<slug>/` artifacts cleanly with **TDD (`RED -> GREEN`)**, `DESIGN.md` adherence, and native AI Studio Build testability.

## 1. Load Grounded Context

1. Identify `<slug>` (from prompt context or `factory change list --json`).
2. Read all artifacts in `docs/wiki-spec/changes/<slug>/`: `proposal.md`, `design.md`, `specs/`, and `tasks.md`.
3. Read referenced `docs/wiki-code/` pages and `DESIGN.md` (if UI changes) before editing code.

## 2. Implementation Standards

- **Decouple & Test First (TDD):**
  - Extract pure calculations, parsers, validators, and state transitions into focused modules testable with `node:test` (`npx --yes tsx --test`) or the project's unit suite.
  - Write failing tests (`RED`) covering the `#### Scenario:` cases and edge bounds first, then implement minimal, clean code to make them pass (`GREEN`).
- **Engineering & Security Hygiene:**
  - Apply `security-sentinel` for untrusted JSON/`localStorage`, prototype keys, numeric bounds (`Number.isFinite`), and safe DOM bindings (plus `securecoder-persona` for server/auth routes).
  - Apply `performance-bolt` preventively on hot loops (`Map`/`Set`), canvas/charts, timers, and listeners.
  - Apply `modern-web-guidance` + `frontend-design` + `ultra-mode` §2 testability: native semantic controls (`<button>`, `<input>`+`<label>`, `<dialog>`), unique accessible names, deterministic state updates, and `DESIGN.md` tokens (`factory design check --strict`).
- **Scope Discipline:** Keep edits surgical and strictly scoped to the change. If implementation uncovers a requirement or design flaw, update `design.md` / `specs/` / `tasks.md` to stay coherent before finishing.

## 3. Task Tracking Discipline

Update checkboxes in `docs/wiki-spec/changes/<slug>/tasks.md` (`- [ ]` → `- [x]`) **only after** the task's code and tests have actually executed and passed. Never check off verification or test tasks prematurely.

## 4. Handoff

- **YOLO Mode (default):** Once all implementation tasks are `[x]`, proceed immediately to `openspec-verify-change`.
