---
name: wiki-sync
description: Plan, write, and synchronize verified code memory (docs/wiki-code/, .claims/*.json, OKF v0.2, Mermaid diagrams) and living specs (docs/wiki-spec/specs/) via factory sync. Use on initial wiki setup, after coding or archiving a change, or whenever factory status / factory sync --diff reports drift or stale claims.
metadata:
  source: langchain-ai/openwiki (consolidated planner, page-worker, claims, okf, mermaid) + factory sync
  version: "2.0"
---

# Wiki Hybrid Authoring & Sync (`wiki-sync`)

Maintain **`docs/wiki-code/`** (verified code memory) and **`docs/wiki-spec/specs/`** (living requirements) synchronized with the repository using deterministic verification (`factory sync`), preserving all evidence-backed rules distilled from OpenWiki.

## 1. When to Run

- Initial brownfield/greenfield setup of `docs/wiki-code/` after `factory init`.
- After `factory archive <slug>` merges delta specs into `docs/wiki-spec/specs/`.
- Whenever `factory status` or `factory sync --diff` reports modified source files, broken links/Mermaid, or stale/missing Claims.
- After modifying architecture, data models, API contracts, security invariants, or `AGENTS.md`.

## 2. Domain Architecture & Planning Rules

1. **Organize by semantic domain, NEVER mirror source trees 1:1:**
   - Group pages under `architecture/`, `concepts/`, `workflows/`, `operations/`, `integrations/`, and `testing/` whenever the codebase has depth in those areas. Never dump unrelated top-level files or create 1-file-per-page docs.
2. **Entrypoint (`docs/wiki-code/quickstart.md`):**
   - Required on initial build as a compact task-routing map linking every major domain.
   - Never delete `quickstart.md` on updates; edit it only when pages are added, removed, or regrouped.
3. **Machine-Owned & Reserved Files (Never Hand-Edit):**
   - Never create, plan, or hand-edit directory `index.md` files (generated deterministically by `factory sync --write`), `log.md`, `.wiki/`, or overwrite user-authored `docs/wiki-code/INSTRUCTIONS.md`.
4. **Scoped Exploration & No-Op Discipline:**
   - Inspect `factory status`, `factory sync --diff`, active/archived `docs/wiki-spec/changes/`, and stale Claims first.
   - Treat git/commit messages only as hints; **current source code and tests are the sole evidence**.
   - On incremental updates, preserve unrelated prose and framing; touch only directly affected pages, Claims, and impacted cross-references. Make zero edits on no-op runs.

## 3. Page Authoring, OKF v0.2 & Security Rules

- **Explain systems, not file listings:** Cover ownership boundaries, entrypoints, control/data flow, state/persistence/lifecycle, invariants, failure modes, security/ops impact, and representative tests. Keep prose dense and non-redundant.
- **Surgical updates only:** Read the existing page first. Never modify application source code during a wiki-writing pass.
- **OKF v0.2 Frontmatter (concept pages under `docs/wiki-code/` and `docs/wiki-spec/`):**
  ```yaml
  ---
  type: <short descriptive concept type in run language>
  title: <human-readable page title in run language>
  description: <1-2 sentence retrieval-oriented summary in run language>
  tags: [<stable-english-kebab-tag>, ...]
  ---
  ```
  - Author prose, `type`, `title`, and `description` in the configured language (`es`/`en`); keep `tags` in English; preserve literal code identifiers, paths, CLI commands, and URLs byte-for-byte.
  - **Never hand-edit machine-owned fields:** `generated`, `verified`, `sources`, `timestamp`, `openwiki_generated`, `openwiki_translation_pending`, or root `okf_version`. Preserve unknown producer extension fields. Replace placeholder `openwiki_generated: true` metadata with grounded values and remove the flag.
- **Relative Markdown Links Only:** Never write root-absolute links like `/docs/wiki-code/quickstart.md` (use `../concepts/claims.md`). Fix any `broken internal link` markers if present.
- **Security & Privacy:** Never read `.env` files, tokens, or private keys (only `.env.example` placeholders). Respect `.wikiignore` / `.openwikiignore`.

## 4. Mermaid Diagrams

Embed fenced ```` ```mermaid ```` blocks (`sequenceDiagram`, `stateDiagram-v2`, `erDiagram`, `flowchart TD`) with a one-line caption directly below wherever a runtime flow, state machine, or data model is clearer visually. Ground every participant/state in real code and skip pure navigation/config pages.

- **Syntax safety rules (verified by `factory sync`):**
  - Never put `;`, `|`, or unescaped `<` `>` inside labels.
  - In `flowchart`, quote labels with parentheses/brackets (`A["calls foo(bar)"]`) and never start a node ID with `o-` or `x-`.
  - Never use Mermaid reserved keywords as node IDs or participant names (`end`, `note`, `loop`, `alt`, `opt`, `par`, `and`, `else`, `activate`, `deactivate`, `class`, `state`, `click`, `link`).
  - In `sequenceDiagram`, alias names with spaces (`participant AS as Auth Service`).
  - Update stale diagrams alongside prose, and repair any degraded `mermaid parse failed` text fences back to ```` ```mermaid ````.

## 5. Claims & Sparse Reconciliation (`docs/wiki-code/.claims/*.json`)

Keep assertions cryptographically tied to exact source lines:

- **Materiality & Atomicity:** Each Claim is one falsifiable proposition (ownership, flow, invariant, failure mode, persistence, security). Ask: *"If this were false, would it change an engineer's mental model or safe change plan?"* Omit trivia.
- **Evidence URI Format:** Use `repo://<repo-relative-path>#L<start>-L<end>` for specific functions/blocks (`repo-lines-v1`), or `repo://<repo-relative-path>` (`repo-file-v1`) only when the whole file is the evidence unit. Reject bare paths, `..`, `.git/`, `docs/wiki-code/`, or `end < start`.
- **Sparse Reconciliation on `stale` / `unresolved` Alerts:**
  1. **Never auto-retract a stale Claim.** Re-read the cited source code first.
  2. **Explicit decision per flagged Claim:**
     - *Confirm:* Proposition still holds (update `#Lx-Ly` if needed; `factory sync --write` also auto-relocates blocks with intact 3-line context).
     - *Revise (keep `id`):* Update `statement`/`evidence` in `.claims/*.json` AND the corresponding page prose.
     - *Retract:* Remove/update the page prose first, then delete the Claim entry.
  3. **Leave healthy Claims untouched** to avoid diff noise.

## 6. Execution Workflow

1. **Inspect Drift:**
   ```bash
   factory status
   factory sync --diff
   ```
2. **Author / Reconcile:**
   - Ensure archived delta specs merged cleanly into `docs/wiki-spec/specs/<capability>/spec.md`.
   - Create or surgically update only affected pages under `docs/wiki-code/` and their sidecars in `docs/wiki-code/.claims/`.
3. **Finalize & Verify Strictly:**
   ```bash
   factory sync --write
   factory sync --check --strict
   ```
   Fix any OKF, broken link, Mermaid, `DESIGN.md`, or stale Claim errors until exit code is `0`.
