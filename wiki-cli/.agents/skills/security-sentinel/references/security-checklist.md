# Universal Security & QA Checklist

- [ ] **Secrets:** Zero secrets committed or sent to browser; `.env.example` contains placeholders only.
- [ ] **Deserialization:** Untrusted JSON checks plain-object shape, blocks `__proto__`/`constructor`/`prototype`, bounds arrays/strings/numbers.
- [ ] **Injection & XSS:** Parameterized DB queries, safe shell spawning (`execFile` with array args, no shell interpolation), zero raw HTML injection, safe URL schemes.
- [ ] **Auth & Authz:** Server-side session verification + ownership/role checks on every read/write/delete endpoint.
- [ ] **Path Safety:** Canonical path containment checked after `path.resolve` / `realpath`, invalid slugs rejected before filesystem access.
- [ ] **TDD & Tests:** Reproducing RED->GREEN unit test added; full test suite passing.
- [ ] **E2E & Negative QA:** Browser test confirms blocked payloads recover cleanly in UI with zero console errors.
