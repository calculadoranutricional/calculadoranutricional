---
name: wiki-sync
description: Synchronize the full hybrid Wiki lifecycle: living specifications (wiki-spec/specs/), archived changes, verified code memory (wiki-code/ + .claims/), and AGENTS.md. Use after coding, archiving a change, or when factory status reports drift or stale claims.
metadata:
  version: "1.0"
---

# Wiki Hybrid Lifecycle Sync (`wiki-sync`)

Keep the **before/during** (`wiki-spec/`) and **after/memory & standards** (`wiki-code/` + `.claims/`) layers synchronized without silent drift.

## When to Run

- After `factory archive <change>` merges delta specs into `wiki-spec/specs/`.
- Whenever `factory status` or `factory sync --diff` reports modified source files or stale/missing Claims.
- After modifying architecture, data models, API contracts, security rules, or `AGENTS.md`.

## End-to-End Sync Workflow

1. **Inspect Drift:**
   ```bash
   factory status
   factory sync --diff
   ```
2. **Update Affected Specifications & Documentation:**
   - Ensure archived delta specs were merged into `wiki-spec/specs/<capability>/spec.md` with valid OKF v0.2 frontmatter.
   - Update only affected pages in `wiki-code/` using `openwiki-plan` and `openwiki-write` (preserve unrelated prose).
   - Update `wiki-code/.claims/*.json` using `openwiki-claims`: re-check every flagged Claim and explicitly confirm, revise, or retract it.
3. **Run Deterministic Finalization & Verification:**
   ```bash
   factory sync --write
   factory sync --check --strict
   ```
4. **Keep architecture & standards pages in `wiki-code/` aligned:**
   - Update affected `wiki-code/` pages (`openwiki-write` / `openwiki-plan`) when stack, contracts, or architecture baselines change.
