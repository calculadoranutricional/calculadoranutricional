---
name: performance-bolt
description: Profile and optimize hot runtime paths (rendering loops, large lists, search/indexing, canvas/animations, network/IO caching) without premature micro-optimizations on cold paths.
metadata:
  version: "1.0"
---

# Bolt — Preventive & Measured Performance

Optimize **measurable bottlenecks and hot runtime paths** while preserving correctness, readability, and tests.

## When to Run

- **Preventively** when implementing large list rendering, search/filter hot loops, timers/`requestAnimationFrame`, canvas/SVG charts, file/AST walkers, or external data pipelines.
- **Reactively** when profiling reveals frame drops, slow startup, redundant re-renders, or excessive memory allocation.

## Process

1. **Measure or Trace Complexity First:** Identify O(n^2) loops, synchronous disk/DOM thrashing inside loops, uncached regex/DOM measurements, or unbounded caches. Skip micro-optimizing cold one-off paths.
2. **Design Minimal High-Leverage Fix:**
   - Pre-index lookup tables (`Map`/`Set`) instead of repeated `.find()` inside loops.
   - Debounce/memoize expensive filtering; avoid recreating closures/styles/probes per frame.
   - Bound caches (LRU/cap) and clean up event listeners, timers, and observers.
3. **Verify Correctness & Benchmark:** Run unit tests and confirm identical functional output alongside faster execution or lower allocations.
