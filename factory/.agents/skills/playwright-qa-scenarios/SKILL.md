---
name: playwright-qa-scenarios
description: Design exhaustive, framework-agnostic E2E & QA scenario matrices from wiki-spec/ (proposals, delta specs, tasks, and acceptance criteria), delegating actual browser execution to the native computer-use skill or project test runners.
metadata:
  version: "3.0.0"
---

# E2E & QA Scenarios (`playwright-qa-scenarios`)

Transform specifications (`wiki-spec/`) and user stories into an **exhaustive, testable matrix of E2E and QA scenarios**, and delegate browser verification to the environment's native tools.

**Core Principle:** Every boundary, validation rule, or business invariant in `wiki-spec/`, `DESIGN.md`, and code becomes one or more testable scenarios. Happy path alone is never enough.

---

## 1. Input Resolution (Wiki-Spec First)

Extract requirements from the active change or feature:
- Primary source: `wiki-spec/changes/<slug>/` (`proposal.md`, `specs/`, `design.md`, `tasks.md`).
- Context: Check `wiki-code/` for existing architectural patterns and `DESIGN.md` for UI tokens and component behavior.
- Identify:
  1. **Actor & Goal:** Who performs the action and expected business value.
  2. **Acceptance Criteria (AC):** Numbered explicit conditions of satisfaction.
  3. **Constraints & Invariants:** Input limits, required fields, format rules, boundary values.

---

## 2. Build the Constraint Matrix

Map every input, action, and business rule to a verifiable constraint:

| ID | Field / Action | Constraint | Layer | Boundary Values (Below / At / Above) | Expected Signal |
|---|---|---|---|---|---|
| C01 | `<input>` | Required, max 100 chars | UI / API | `0` (invalid), `100` (valid), `101` (invalid) | Inline error / disabled CTA |
| C02 | `<action>` | Rate limit / duplicate click | Server / Client | 1st click (success), 2nd click (debounced) | Single mutation |

---

## 3. Scenario Expansion Matrix

Always cover these standard categories:

| ID | Category | Heuristic | Observable Result |
|---|---|---|---|
| **HP** | **Happy Path** | Primary success journey with valid input | State updates, success notification, navigation |
| **RQ** | **Required / Empty** | Submit empty form, whitespace-only, cleared fields | Field validation error, focus stays or moves to error |
| **BND** | **Boundaries & Types** | Below min, exact min, exact max, above max, decimals, impossible dates | Clean rejection without crashing or corrupting state |
| **BR** | **Business Rules** | Domain-specific logic, calculations, duplicate names, conflicts | Explicit error copy, invariant preserved |
| **AUTH** | **Auth & Roles** | Unauthenticated, unauthorized, expired session | Redirect or disabled UI, no private data leak |
| **STATE** | **Stateful UX** | Resubmit after fix, reload page, deep link, back navigation | Form recovers cleanly, persisted state re-hydrates |
| **A11Y** | **Accessibility Smoke** | Keyboard submit (Enter), tab order, visible focus ring, accessible name | Screen-reader legible (`aria-label`/`<label>`), accessible |

---

## 4. Output: QA Scenario Catalog

Save the generated scenario matrix to `wiki-spec/changes/<slug>/qa-scenarios.md` (or inline under section 3 of `tasks.md`):

```markdown
### Scenarios

#### E2E-HP-01: [Title]
- **Category:** HP | **Priority:** P0
- **Preconditions:** Initial screen loaded on `http://localhost:3000`
- **Steps:**
  1. Fill form with valid data
  2. Click primary action button
- **Expected:**
  - State updates in UI immediately
  - Network request succeeds / local store updates cleanly

#### E2E-BND-01: [Title]
- **Category:** BND | **Priority:** P1
- **Steps:** Input value exceeding maximum allowed bound
- **Expected:** Safe validation error rendered; invalid value rejected
```

---

## 5. Execution Delegation

Do not set up redundant external test infrastructure when native environment capabilities exist:

1. **Google AI Studio Build (`computer-use`):**
   - Delegate E2E browser verification to the native **`computer-use`** skill.
   - Run `playwright-cli open <url>` against `http://localhost:3000`.
   - Use `playwright-cli snapshot` for rapid, token-efficient DOM state assertions.
   - Capture desktop (`1440x900`) and mobile (`390x844`) screenshots or video for visual/motion validation.
2. **Repository Unit & Integration Suites:**
   - Execute pure logic and boundary tests with `node:test` (`npx --yes tsx --test`) or project test runners (`npm test`, Vitest, Jest).
