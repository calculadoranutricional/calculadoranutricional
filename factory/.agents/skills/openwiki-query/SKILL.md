---
name: openwiki-query
description: Answer architecture, behavior, and operational questions wiki-first using wiki-code/ and wiki-spec/specs/ before scanning raw source code. Distilled from OpenWiki's code and personal chat prompts.
metadata:
  source: langchain-ai/openwiki (distilled from prompts/code.ts & prompts/personal.ts)
  version: "1.0"
---

# Wiki-First Question Answering (`openwiki-query`)

Use the repository's verified memory (`wiki-code/` and `wiki-spec/specs/`) as your primary index so exploration stays fast, accurate, and token-efficient.

## Query Protocol

1. **Check the entrypoints first:**
   - Read `wiki-code/quickstart.md` and `wiki-code/index.md` to locate the right domain pages.
   - Check `wiki-spec/specs/` for authoritative behavioral requirements and scenarios, and `wiki-spec/changes/` for active in-flight work.
2. **Read targeted wiki pages & claims:**
   - Follow relative Markdown links and `relatedPages`.
   - Use cited `repo://path#Lx-Ly` spans to jump straight to exact implementation lines if code-level confirmation is needed.
3. **When to escalate to source files:**
   - Only read raw source files or connector dumps when:
     - The wiki lacks the requested detail,
     - `workflow status` / `.claims/` marks the relevant Claim as `stale` or `missing`,
     - Current user-requested verification requires checking live code or tests, or
     - Evidence contradicts the wiki (report the gap and recommend `workflow sync` / updating the page).
4. **Chat discipline:**
   - If the user asks *"what does the wiki say"* or asks a conceptual question, answer directly from verified pages without modifying documentation unless explicitly asked to update it.
