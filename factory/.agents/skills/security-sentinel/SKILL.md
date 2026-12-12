---
name: security-sentinel
description: Conservative client & runtime security hardening skill focused on mandatory RED->GREEN regression TDD, localStorage and JSON prototype-pollution defense, client state sanitization and input bounds, and adversarial QA. Works across any framework or project.
metadata:
  version: "3.0"
---

# Sentinel — Client & Runtime Security Hardening (`security-sentinel`)

Focus strictly on **client-side state integrity, storage deserialization safety, input bounds, and regression TDD**—complementing the platform's native `securecoder-persona` without duplicating backend secrets or database query rules.

> **Division of Responsibilities:**
> - **Platform / Backend (`securecoder-persona`):** Manages `process.env` server secrets, API key concealment, SQL/NoSQL parameterization, and server-side RBAC/auth checks.
> - **Sentinel (`security-sentinel`):** Hardens client storage (`localStorage`/`sessionStorage`), JSON deserialization, prototype-pollution defenses, numeric/array bounds, client state sanitization, and mandatory RED->GREEN regression TDD.

---

## 1. Core Defensive Focus

### A. Strict Deserialization & Prototype Pollution Protection
- Treat all parsed JSON, `localStorage`, URL query strings, and imported data as hostile.
- Validate plain-object shapes using `Object.hasOwn()` or `Map` instead of raw property lookups (`in`).
- Explicitly block or strip `__proto__`, `constructor`, and `prototype` keys during JSON parsing and object merging.

### B. Client State Sanitization & Input Bounds
- Enforce finite numeric bounds: check `Number.isFinite()`, clamp minimum/maximum ranges, and prevent `NaN`, `Infinity`, or division-by-zero crashes.
- Bound array and list sizes (`MAX_ITEMS`) to prevent client memory exhaustion or freeze loops.
- Cap string lengths, sanitize whitespace, and strip leading/trailing control characters.
- Guard state migrations with backwards-compatible schema updaters that drop obsolete or pruned keys.

### C. Safe Client DOM & URI Sinks
- Prohibit dangerous URI schemes (`javascript:`, `data:`, `vbscript:`) on dynamic links, avatars, and media sources.
- Enforce `rel="noopener noreferrer"` on external link targets.
- Use safe framework template bindings; avoid `innerHTML`, `document.write`, `eval`, or unsanitized DOM sinks.

---

## 2. Mandatory 3-Phase Verification Workflow

### Phase 1: Strict Regression TDD (`RED -> GREEN`)
Before modifying application code to patch a vulnerability, corrupt storage issue, or edge-case bypass:
1. **RED:** Write a focused unit test (e.g. via `node:test` / Vitest) that injects the adversarial payload (e.g. prototype pollution keys, corrupt `localStorage` payload, extreme numeric overflow) and verify that it **fails**.
2. **GREEN:** Implement the minimal defensive guard with a concise comment explaining the invariant, and verify that the test **passes**.
3. **Anti-Bypass Check:** Verify that fallback or alternative code paths cannot bypass the new guard.

### Phase 2: Adversarial QA & Negative UX
- Verify that when corrupt storage or invalid input is rejected, the UI does **not** white-screen, freeze, or throw uncaught exceptions.
- Ensure the application displays a user-friendly error message, resets to safe default state, and recovers gracefully.

### Phase 3: Interactive Browser Verification (`computer-use`)
- For UI components handling user input or stored preferences, verify with `computer-use` (`playwright-cli open http://localhost:3000` + `snapshot`):
  - Injected strings render inertly as text (zero script execution or DOM distortion).
  - Corrupt storage keys are safely cleared or ignored upon page reload.
  - Console logs remain free of uncaught errors or unhandled promise rejections.
