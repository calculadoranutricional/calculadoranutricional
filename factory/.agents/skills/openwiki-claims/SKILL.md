---
name: openwiki-claims
description: Create, verify, and reconcile substantive repository Claims (.claims/*.json) backed by repo:// URIs and cryptographic line-range hashes (repo-lines-v1 / repo-file-v1). Distilled from OpenWiki's claims guidance and evidence resolver.
metadata:
  source: langchain-ai/openwiki (distilled from claims/guidance.ts, claims/evidence/repository/*.ts, okf/claims-verification.ts)
  version: "1.0"
---

# OpenWiki Claims & Verification (`openwiki-claims`)

Keep wiki assertions cryptographically tied to exact repository lines so documentation never silently drifts from code.

## Substance Standard (`CLAIMS_SUBSTANCE_GUIDANCE`)

- A **Claim** is one independently verifiable, falsifiable proposition about the system: responsibilities, architectural ownership, data/control flow, component relationships, invariants, failure modes, persistence, security, or extension boundaries.
- **Atomic means one coherent truth**, not one file, sentence, or symbol. A single Claim can connect multiple components and cite multiple `repo://` resources.
- **Materiality test:** Ask *"If this statement were false, would it meaningfully change an engineer's mental model, implementation decision, or safe change plan?"* If not, omit it. Never emit trivia like *"Function X accepts parameter Y and returns Promise"*.
- Cover every material source-dependent proposition the page asserts, then prune semantic duplicates.

## Canonical Evidence URI Standard

- **Required format:** `repo://<repository-relative-path>` or `repo://<repository-relative-path>#L<start>-L<end>`.
- **Invalid formats (reject):** Bare paths (`src/cli.mjs`), `..` traversal, `.git/...`, `wiki-code/...`, control characters, or inverted line ranges (`end < start`).
- **Prefer bounded line ranges** (`#L20-L48`) whenever a specific function, block, or constant backs the claim. Reserve whole-file `repo://<path>` (`repo-file-v1`) for cases where the entire file is genuinely the unit of evidence.
- **Line relocation (`repo-lines-v1`):** `workflow sync --write` hashes the cited line range (preserving exact line endings) plus up to 3 lines of preceding and following context. If code is inserted above a cited block without changing the block itself, `workflow sync --write` automatically relocates `#Lx-Ly` to the new line numbers.

## Sparse Reconciliation Rules

When updating a page or responding to `workflow status` / `workflow sync --check` stale Claim alerts:

1. **Never auto-retract a stale claim:** A `stale` or `unresolved` marker means *"re-read the current source and decide"*, not *"delete it"*.
2. **Every flagged Claim needs an explicit decision:**
   - **Confirm (`confirmedClaimIds`):** Source changed nearby or shifted, but the proposition is still true (and line span updated).
   - **Revise (same `id`):** Update the `statement` and/or `evidence` in `.claims/<page>.json` after verifying current code, and update the page prose so body and Claim agree.
   - **Retract (`retractedClaimIds`):** The behavior is gone or no longer asserted; remove/fix the page prose first, then retract the Claim ID.
3. **Retain healthy Claims untouched:** Do not duplicate or rephrase unchanged, issue-free Claims.
4. **Sidecar & OKF Ownership:** `.claims/*.json` stores the canonical Claim assertions and `repo-lines-v1`/`repo-file-v1` hashes; `workflow sync --write` deterministically projects evidence files into OKF `sources` and verification timestamps into OKF `verified` in page frontmatter.
