# E2E Test Case Catalog — <FEATURE-SLUG>

## Meta

| Field | Value |
|---|---|
| Source change | `wiki-spec/changes/<slug>/` |
| Actor / Role | End user / Admin / Guest |
| Screens / Routes | `/` / `/login` / modal dialog |
| Generated | YYYY-MM-DD |
| Evidence Quality | CONFIRMED (from code & specs) |

## Story & Goals

- **Goal:**
- **In Scope:**
- **Out of Scope:**
- **Acceptance Criteria:**
  1. ...
  2. ...

## Constraint Matrix

| ID | Field / Control | Constraint | Layer | Boundary Values | Error Signal |
|---|---|---|---|---|---|
| C01 | | Required / Min / Max | UI / API / both | Below / At / Above | Inline error / Alert |

## Scenarios

### HP — Happy Path
#### E2E-HP-01 — Primary success flow
- **Priority:** P0 | **Layer:** E2E
- **Preconditions:** Fresh view loaded
- **Steps:** 1. ... 2. ...
- **Expected:** Expected state renders cleanly

### RQ — Required / Empty
#### E2E-RQ-01 — Empty submit
- **Priority:** P1 | **Layer:** E2E
- **Steps:** 1. Clear input 2. Submit
- **Expected:** Required field validation message shown; submission blocked

### BND — Boundaries & Types
#### E2E-BND-01 — Max boundary value
- **Priority:** P1 | **Layer:** E2E / Unit
- **Steps:** Input value at exactly max bound
- **Expected:** Accepted cleanly

#### E2E-BND-02 — Exceeding max bound
- **Priority:** P1 | **Layer:** E2E / Unit
- **Steps:** Input value exceeding max bound
- **Expected:** Rejected with clear validation feedback

### BR — Business Rules
#### E2E-BR-01 — Domain logic validation
- **Priority:** P1 | **Layer:** Unit / E2E
- **Expected:** Business rule enforced

### AUTH — Authentication & Roles
#### E2E-AUTH-01 — Unauthenticated access
- **Priority:** P1 | **Layer:** E2E
- **Expected:** Redirected to sign-in or action disabled

### STATE — Stateful UX & Resilience
#### E2E-STATE-01 — Recovery after error
- **Priority:** P1 | **Layer:** E2E
- **Expected:** User can fix input and retry successfully

### A11Y — Accessibility Smoke
#### E2E-A11Y-01 — Keyboard and label check
- **Priority:** P2 | **Layer:** E2E
- **Expected:** Control has accessible name (`aria-label` / `<label>`) and responds to keyboard

## Execution Method

- **Interactive Verification (AI Studio Build):** Native `computer-use` skill with `playwright-cli open http://localhost:3000` + `playwright-cli snapshot`.
- **Automated Tests:** Repository test runner (`npm test` / Vitest / Jest / `node:test`).
