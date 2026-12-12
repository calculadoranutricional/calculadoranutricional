# Performance Hot-Path Checklist

- [ ] No nested O(n*m) array `.find`/`.includes` where a `Map`/`Set` fits.
- [ ] No synchronous `fs.*Sync` inside request handlers or tight hot loops when batch/cached reads suffice.
- [ ] DOM reads (`getBoundingClientRect`, `getComputedStyle`) batched outside mutation loops to avoid layout thrashing.
- [ ] Heavy lists virtualized or paginated; animations animate `transform`/`opacity` only (GPU-composited).
- [ ] Timers, listeners, and `AbortController` cleaned up on teardown.
