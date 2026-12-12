---
name: wiki-sync
description: Synchronize the full hybrid Wiki lifecycle: OpenSpec living specifications (openspec/specs/), archived changes, OpenWiki verified memory (openwiki/ + .claims/), and AGENTS.md. Use after coding, archiving a change, or when workflow status reports drift or stale claims.
metadata:
  version: "1.0"
---

# Wiki Hybrid Lifecycle Sync (`wiki-sync`)

Keep the **before/during** (`openspec/`), **standards** (`docs/`), and **after/memory** (`openwiki/` + `.claims/`) layers synchronized without silent drift.

## When to Run

- After `workflow archive <change>` merges delta specs into `openspec/specs/`.
- Whenever `workflow status` or `workflow sync --diff` reports modified source files or stale/missing Claims.
- After modifying architecture, data models, API contracts, security rules, or `AGENTS.md`.

## End-to-End Sync Workflow

1. **Inspect Drift:**
   ```bash
   workflow status
   workflow sync --diff
   ```
2. **Update Affected Specifications & Documentation:**
   - Ensure archived delta specs were merged into `openspec/specs/<capability>/spec.md` with valid OKF v0.2 frontmatter.
   - Update only affected pages in `openwiki/` using `openwiki-plan` and `openwiki-write` (preserve unrelated prose).
   - Update `openwiki/.claims/*.json` using `openwiki-claims`: re-check every flagged Claim and explicitly confirm, revise, or retract it.
3. **Run Deterministic Finalization & Verification:**
   ```bash
   workflow sync --write
   workflow sync --check --strict
   ```
4. **Update `docs/` when stack or architecture baselines changed:**
   - Keep `docs/base-standards.md` and sub-standards aligned (`update-docs`).
