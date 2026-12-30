---
name: openspec-verify-change
description: Use when verifying an implemented change against docs/wiki-spec artifacts, tests, security/mutation resilience, and live browser behavior before archiving (openspec verify / opsx verify).
metadata:
  version: "2.0"
---

# OpenSpec Verify Change (`openspec-verify-change`)

Adversarial, evidence-driven verification pass combining spec completeness, **mental mutation testing**, and live **`ultra-mode` + `computer-use`** browser inspection.

## 1. Automated Baseline (Re-Run After Last Edit)

Never trust earlier test output. Re-run every applicable gate after the final code edit:

```bash
factory validate <slug> --strict
factory design check --strict          # when UI or DESIGN.md changed
npx --yes tsx --test <unit-test-files> # pure logic tests (if present)
npm test -- --watch=false              # or project test command
```

Also co-execute **`compile_applet`** and **`lint_applet`** to confirm zero build, TypeScript, or lint regressions.

## 2. Adversarial & Mental Mutation Self-Check

Switch hats from builder to **adversarial reviewer**—try to break your own change:

1. **Refute Happy-Path Assumptions:** Check empty/corrupt storage, double-clicks/double-submits, race conditions, oversized/boundary inputs (`NaN`, min/max±1), and UI↔state sync across reloads.
2. **Spec vs. Code Alignment:** Verify every `#### Scenario:` (`HP`, `RQ`, `BND`, `BR`, `AUTH`, `STATE`, `A11Y`) in `docs/wiki-spec/changes/<slug>/specs/` has real implementation and test evidence.
3. **Mental Mutation Analysis (Beyond Line Coverage):** For each changed production function/branch, ask: *"Would my tests actually fail if I flipped a small mutant?"*
   - Boundary swap (`>=` → `>`, `<` → `<=`)
   - Logic flip (`&&` → `||`, `!cond` → `cond`)
   - Early `return` or security/validation guard removed
   - Return value replaced with `null`, `""`, or `[]`; arithmetic `+` → `-`
   - Weak assertions (only checking "did not throw" instead of exact state/value)
   If a high-ROI mutant survives on business, validation, or security logic, strengthen the unit test before continuing.

## 3. Live Browser Verification (`ultra-mode` + `computer-use`)

Skip only for pure non-UI changes (CLI-only, docs, pure backend helpers covered by unit tests). When UI or runtime behavior changed:

1. Ensure `compile_applet` passed, then call **`restart_dev_server`** (`DISABLE_HMR=true`).
2. Follow **`computer-use`** (`playwright-cli` against `http://localhost:3000`, `trap 'playwright-cli close' EXIT`) and **`ultra-mode`** budget (max 2 rounds initial build, 1 round follow-up; `snapshot`-first; desktop `1440x900`, mobile `390x844` once at end only when responsive layout is in scope):
   - Check console errors and failed network requests (`playwright-cli console`, `requests`).
   - Walk through the change's `Journeys` and `Screens` using `snapshot` and `screenshot` on key visual states (or `video-start`/`video-stop` for animations/canvas).
   - Critique against visual hierarchy, layout/overlap, contrast, responsiveness, and states before fixing.

## 4. Severity Classification & Loop Decision

- **CRITICAL (Blocks Archive):** Incomplete `tasks.md` checkbox, unimplemented requirement, failing/unrun test or build/lint check, security/crash bug, or broken live journey.
- **WARNING:** Minor spec/design divergence or uncovered low-risk scenario.
- **SUGGESTION:** Style or optional polish.

**Verdict:**
- If `CRITICAL > 0`: Fix defects surgically, re-run verification after the last edit (stopping only if `no-loop` was requested or the anti-infinite-loop breaker triggers).
- If `CRITICAL = 0`: In **YOLO Mode**, proceed immediately to `openspec-archive-change`.
