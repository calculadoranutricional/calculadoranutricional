---
name: writing-skills
description: Use when creating a new custom skill or refactoring an existing skill under .agents/skills/ for Factory CLI and Google AI Studio Build.
metadata:
  version: "2.0"
---

# Creating & Maintaining Skills (`writing-skills`)

Author lean, discovery-ready skills under `.agents/skills/<kebab-slug>/SKILL.md` that integrate cleanly with `factory sync` and Google AI Studio Build's single-agent workflow.

## 1. Before Writing (Avoid Overlap)

1. Check Google AI Studio Build's native system skills and `.agents/skills/index.md` first.
2. **Do not create** a skill for:
   - One-off fixes or project facts that belong in `AGENTS.md`, `DESIGN.md`, or `docs/wiki-code/`.
   - Capabilities already covered by native system skills (`computer-use`, `ultra-mode`, `frontend-design`, `firebase-integration-rpc`, `cloudsql-setup`, `gemini-api`, `securecoder-persona`, etc.).
   - Mechanical checks that belong in a linter, schema validator, or `node:test`.

## 2. File Layout & OKF Frontmatter

Place each skill at `.agents/skills/<kebab-slug>/SKILL.md` (keep supporting references only when a guide exceeds ~120 lines):

```yaml
---
name: <kebab-slug>
description: Use when [specific triggering conditions, symptoms, or commands].
metadata:
  version: "1.0"
---
```

- **`name`:** Lowercase letters, numbers, and hyphens only; must match the folder name.
- **`description` (CSO — Discovery Rule):** Third person, starting with `Use when...`. List **triggers and symptoms only**; **never** summarize the workflow steps inside `description` (summarizing causes agents to skip reading `SKILL.md`).

## 3. Authoring Principles

- **Concise is key:** Every token competes with conversation context. Assume the coding agent understands standard programming; document only non-obvious invariants, exact CLI commands, and decision gates. Aim for `< 120` lines.
- **Appropriate degrees of freedom:** Give exact commands for fragile operations (`factory archive <slug>`, `factory sync --check --strict`) and concise heuristics for architecture/design choices.
- **Bright-line discipline rules:** Where skipping a check causes silent failure, state explicit prohibitions (e.g., *"Never mark `- [x]` until verification passes after the last edit"*).
- **Single-agent AI Studio compatibility:** Never reference Claude subagents, `TodoWrite`, Cursor CLI, Jira MCP, or `gh` CLI; use native platform tools (`view_file`, `run_command`, `compile_applet`, `lint_applet`, `computer-use`).

## 4. Index & Verify

After creating or editing any `SKILL.md`:

```bash
factory sync --write
factory sync --check --strict
```

Confirm `.agents/skills/index.md` lists the new skill with an accurate trigger description before finishing.
