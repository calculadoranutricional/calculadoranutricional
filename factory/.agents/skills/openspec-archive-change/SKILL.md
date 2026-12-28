---
name: openspec-archive-change
description: Use when finalizing and archiving a verified wiki-spec/changes/<slug>/ change into wiki-spec/specs/ and synchronizing wiki-code/ memory (openspec archive / opsx archive).
metadata:
  version: "2.0"
---

# OpenSpec Archive Change (`openspec-archive-change`)

Deterministically merge verified delta specs into `wiki-spec/specs/`, archive the change directory, and synchronize `wiki-code/` + `.claims/`.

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
2. Merges `specs/<capability>/spec.md` deltas (`ADDED`, `MODIFIED`, `REMOVED`, `RENAMED`) into `wiki-spec/specs/<capability>/spec.md`.
3. Moves `wiki-spec/changes/<slug>/` to `wiki-spec/changes/archive/YYYY-MM-DD-<slug>/`.
4. Runs `factory sync --write` and reports any `wiki-code/` file drift or stale `.claims/`.

## 3. Reconcile Verified Code Memory (`wiki-sync`)

If `factory archive` reports memory drift or new/changed modules, follow **`wiki-sync`**:
1. Surgically update only affected pages under `wiki-code/` and their sidecars in `wiki-code/.claims/*.json` (preserving healthy Claims).
2. Finalize with strict verification:
   ```bash
   factory sync --write
   factory sync --check --strict
   ```
3. Ensure exit code is `0` before reporting completion.
