# Sentinel Client & Runtime Security Checklist

Use this checklist during development, code reviews, and adversarial audits:

- [ ] **Deserialization & Prototypes:** Untrusted JSON or `localStorage` parses check plain-object shape, block `__proto__`/`constructor`/`prototype`, and use `Object.hasOwn()`.
- [ ] **Numeric Bounds:** Numbers checked with `Number.isFinite()`; ranges clamped; `NaN` and `Infinity` prevented.
- [ ] **Collection Caps:** Arrays and lists have explicit maximum item counts (`MAX_ITEMS`) to avoid client memory exhaustion.
- [ ] **String & URI Hygiene:** Strings trimmed and length-bounded; links enforce `rel="noopener noreferrer"`; dangerous schemes (`javascript:`, `data:`) blocked.
- [ ] **DOM Sinks:** Safe framework bindings used; zero unsanitized `innerHTML` or `eval`.
- [ ] **TDD Regression Test:** Failing unit test (`RED`) written first reproducing the exploit/corruption payload, then made passing (`GREEN`).
- [ ] **Graceful Failure (Negative UX):** When invalid data or corrupt storage is encountered, the UI recovers safely with clean feedback without white-screening or crashing.
- [ ] **Platform Delegation:** Secrets (`process.env`), server-side auth/RBAC, and database queries are verified against native `securecoder-persona` rules.
