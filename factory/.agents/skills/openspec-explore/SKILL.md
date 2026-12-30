---
name: openspec-explore
description: Use when exploring ideas, investigating codebase behavior, comparing architectural options, or checking active specs before proposing a change (openspec explore / opsx explore).
metadata:
  version: "2.0"
---

# OpenSpec Explore (`openspec-explore`)

Thinking and investigation partner grounded in `docs/wiki-code/`, `docs/wiki-spec/`, and `DESIGN.md`. Read-only by default: investigate before writing specs or code.

## 1. Grounded Discovery First

1. Check current project state and active changes:
   ```bash
   factory status --json
   factory change list --json
   ```
2. Read `docs/wiki-code/quickstart.md`, `docs/wiki-code/index.md`, `DESIGN.md` (for UI topics), and relevant specs under `docs/wiki-spec/specs/`.
3. Escalate to raw source files (`view_file`, `grep` via `run_command`) only when `docs/wiki-code/` lacks detail, reports drift/stale claims, or live verification requires reading exact symbols.

## 2. How to Explore & Selective Web Research

- **Clarify constraints:** Identify real boundaries, persistence/API contracts, and architectural tradeoffs grounded in observed code—never invent capabilities.
- **Selective `search_web` (only when 100% essential):** Proactively run `search_web` *after* checking local files, without waiting to be asked, **only** for:
  - Volatile or recently changed external APIs, SDKs, dependencies, CLI flags, or framework deprecations.
  - Unfamiliar external/platform error messages or browser compatibility/security/standard rules not resolved by local code.
- **Never call `search_web` for:**
  - Anything already answered by `docs/wiki-code/`, `docs/wiki-spec/`, `DESIGN.md`, `package.json`, or local source files.
  - Trivial, deterministic, or foundational questions (e.g., `1 + 1`, basic syntax, routine refactors, or obvious logic).
- **Compare options cleanly:** Present concrete tradeoffs (complexity, runtime cost, maintainability, compatibility with `DESIGN.md` and AI Studio Build) and state a grounded recommendation when evidence points clearly to one path.
- **Visualize when helpful:** Use compact ASCII diagrams (`+ - | -->`) to map state machines, data flows, or module boundaries.

## 3. Transitioning to Action

- **In YOLO / `factory` runs:** As soon as the root cause or architecture is clear, flow directly into `openspec-propose` (`factory change new <slug>`).
- **In interactive exploration:** Summarize findings, open questions, and offer to capture the decision via `openspec-propose` (`factory change new <slug>`). Never hand-create `docs/wiki-spec/changes/<slug>/` without running `factory change new`.
