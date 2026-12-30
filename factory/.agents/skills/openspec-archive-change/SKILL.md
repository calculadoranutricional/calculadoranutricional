---
name: openspec-archive-change
description: Use when finalizing and archiving a verified docs/wiki-spec/changes/<slug>/ change into docs/wiki-spec/specs/ and synchronizing docs/wiki-code/ memory (openspec archive / opsx archive).
metadata:
  version: "2.0"
---

# OpenSpec Archive Change (`openspec-archive-change`)

Deterministically merge verified delta specs into `docs/wiki-spec/specs/`, archive the change directory, and synchronize `docs/wiki-code/` + `.claims/`.

## 1. Pre-Archive Gate

Confirm the change passed verification (`CRITICAL = 0` and all `tasks.md` checkboxes `[x]`):

```bash
factory validate <slug> --strict
```

If validation fails, stop and fix the missing artifact, OKF header, or delta spec syntax before archiving.

## 2. Atomic Archive & Delta Spec Merge

Run the real CLI archive command (use `--skip-specs` only if the change intentionally declared `skip_specs: true`):

```bash
factory archive <slug>
```

This atomically:
1. Re-validates the change.
2. Merges `specs/<capability>/spec.md` deltas (`ADDED`, `MODIFIED`, `REMOVED`, `RENAMED`) into `docs/wiki-spec/specs/<capability>/spec.md`.
3. Moves `docs/wiki-spec/changes/<slug>/` to `docs/wiki-spec/changes/archive/YYYY-MM-DD-<slug>/`.
4. Runs `factory sync --write` and reports any `docs/wiki-code/` file drift or stale `.claims/`.

## 3. Reconcile Verified Code Memory (`wiki-sync`)

If `factory archive` reports memory drift or new/changed modules, follow **`wiki-sync`**:
1. Surgically update only affected pages under `docs/wiki-code/` and their sidecars in `docs/wiki-code/.claims/*.json` (preserving healthy Claims).
2. Finalize with strict verification:
   ```bash
   factory sync --write
   factory sync --check --strict
   ```
3. Ensure exit code is `0` before reporting completion.
