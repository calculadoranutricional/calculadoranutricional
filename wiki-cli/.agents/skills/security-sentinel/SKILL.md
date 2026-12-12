---
name: security-sentinel
description: Standalone full-stack & client security hardening skill with mandatory RED->GREEN TDD, unit boundary tests, Playwright E2E security checks, and adversarial QA matrix. Works across any framework or backend without external platform dependencies.
metadata:
  version: "2.0"
---

# Sentinel — Standalone Security, TDD, E2E & QA

Harden **real, exploitable vulnerabilities** across client, server, persistence, and supply-chain boundaries without adding security theater.

## Core Principles

1. **Zero Secret Exposure:** Keep private API keys, database URLs, and signing secrets strictly server-side (`process.env`, documented as placeholders in `.env.example`). Never expose private keys via `VITE_*`, `NEXT_PUBLIC_*`, `NG_APP_*`, or client bundles.
2. **Strict Input, Deserialization & Prototype Safety:**
   - Treat `JSON.parse`, `localStorage`, URL params, uploads, and HTTP bodies as hostile.
   - Validate schema, types, finite numeric ranges, and array/string length caps.
   - Reject `__proto__`, `constructor`, and `prototype` keys; use `Object.hasOwn()` or `Map` for dynamic lookups.
3. **Safe Rendering & URL Discipline:**
   - Use framework escaping; avoid `innerHTML`, `outerHTML`, `dangerouslySetInnerHTML`, `bypassSecurityTrust*`, `document.write`, `eval`, or `new Function`.
   - Reject `javascript:`, `data:`, `vbscript:` schemes on dynamic links/assets and include `rel="noopener noreferrer"` on `target="_blank"`.
4. **Server, Auth & Path Boundaries:**
   - Enforce authentication and authorization checks server-side on every protected route/mutation (never trust client-supplied user IDs or roles).
   - Parameterize SQL/NoSQL queries; avoid shell string interpolation; enforce canonical path containment (`path.resolve` + prefix check inside root, rejecting `..` and symlinks escaping root).

## Mandatory 4-Layer Verification Workflow

### Layer 1: Adversarial Falsification (`Source -> Sink -> Trust Boundary`)
- Prove an untrusted source actually reaches a sensitive sink or breaks a trust invariant. Drop disproved false positives immediately.

### Layer 2: Strict TDD (`RED -> GREEN -> Anti-Bypass`)
- **RED:** Write a focused unit test reproducing the exploit payload or boundary violation (prototype key, traversal path, XSS payload, unauthorized access, overflow number) and confirm it **fails**.
- **GREEN:** Implement the minimal guard with a concise comment explaining *why* the security invariant exists, and confirm the test **passes**.
- **Anti-Bypass Diff Check:** Inspect fallback/legacy code paths to ensure no parallel path bypasses the guard.

### Layer 3: E2E Security Verification (`playwright-skill/core/security-testing.md`)
- For web UIs, authentication flows, cookies, storage, or CSP/XSS surfaces, verify in a real headless browser via Playwright:
  - Protected routes redirect or return `401`/`403` when unauthenticated or cross-tenant.
  - Malicious input strings in forms/URLs render inertly as plain text (zero script execution or DOM corruption) and survive page reload cleanly.
  - Sensitive tokens are absent from unencrypted `localStorage` / DOM / client logs where `HttpOnly` cookies or server state apply.

### Layer 4: Security QA & Mutation Check (`adversarial-review` + `mutation-testing`)
- Verify **negative UX**: when a guard blocks bad input or corrupt storage, the UI displays a clear safe error and recovers gracefully without white-screening or crashing.
- Mentally mutate the new guard (`mutation-testing`): confirm existing unit + E2E tests would actually fail if the check were weakened.
