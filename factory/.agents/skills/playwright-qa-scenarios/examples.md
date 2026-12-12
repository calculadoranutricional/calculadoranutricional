# Example QA Scenario Matrix: Sign-In Flow

Illustrative scenario matrix designed from a specification for user authentication.

## 1. Constraint Matrix

| ID | Control / Action | Constraint | Layer | Boundaries | Signal |
|---|---|---|---|---|---|
| C01 | Email field | Required, valid email pattern | UI / Backend | Empty (error), valid email (accepted) | Inline validation error |
| C02 | Password field | Required, min 8 chars | UI / Backend | 7 chars (error), 8 chars (valid) | Validation error |
| C03 | Submit action | Valid credentials start session | Full stack | Registered user / wrong password | Navigation vs Alert banner |

## 2. Expanded Scenarios

| ID | Category | Priority | Title | Expected Result |
|---|---|---|---|---|
| E2E-HP-01 | HP | P0 | Valid credentials sign in user | Session established, redirected to home dashboard |
| E2E-RQ-01 | RQ | P1 | Submit empty credentials | Errors displayed for Email and Password; submit blocked |
| E2E-BND-01 | BND | P1 | Password shorter than 8 chars | "Must be at least 8 characters" alert shown |
| E2E-BR-01 | BR | P0 | Invalid credentials | Generic "Invalid email or password" error rendered |
| E2E-AUTH-01 | AUTH | P0 | Unauthenticated visit to protected route | Redirects to `/login` |
| E2E-STATE-01 | STATE | P1 | Fix bad password and retry | Successful login after fixing invalid input |
| E2E-A11Y-01 | A11Y | P2 | Form keyboard accessibility | Fields navigable by Tab; Enter submits form |

## 3. Verification Method
- Execute via `computer-use` (`playwright-cli open http://localhost:3000` + `playwright-cli snapshot`) or project test runner.
