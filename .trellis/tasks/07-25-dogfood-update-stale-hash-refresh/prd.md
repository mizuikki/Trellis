# Fix dogfood-update stale hash refresh on version-only upgrades

## Goal

When `trellis update` / `trellis dogfood-update` upgrades a project whose managed files already match the target templates (including version-only bumps), refresh stale or missing entries in `.trellis/.template-hashes.json` so future updates do not misclassify those files as user-modified.

## Background

Observed on this source checkout after PR #8 (`1.0.0` → `1.0.1`):

1. The PR updated both source templates and deployed copies in the same commit.
2. Deployed content already matched CLI `1.0.1` templates.
3. `.trellis/.version` was still `1.0.0`, and many hash entries still reflected pre-PR content.
4. `dogfood-update --migrate` only produced a `.version` patch (`No file changes needed`) and left ~179 content-matching managed files with stale/missing hashes.
5. On a later template change, those files would be classified as **Modified by you** because `storedHash !== computeHash(currentContent)` even though the user never customized them.

Root gap: the update path that treats content-equal files as `unchanged` only backfills hashes for a tiny allowlist (`AGENTS.md`, Copilot instructions) when the key is missing. It does not rehash all content-matching managed files whose stored hash is missing or stale.

## Requirements

### R1 — Refresh hashes for content-matching managed files

On a non-dry-run `trellis update` that can write project state (including the "no file content changes" version-bump path), every analyzed managed file whose on-disk content equals the collected target template content must end with a stored hash equal to `computeHash(templateContent)`.

Applies when:

- the stored hash is missing, or
- the stored hash is present but differs from the current content hash

Does **not** rewrite file content for these paths; only repairs the hash manifest.

### R2 — Cover both update paths

Hash repair must run for:

1. Version-only / no-content-change upgrades (`No file changes needed for A → B`)
2. Normal updates that also write some files (new / auto-update / overwrite)

So a mixed run cannot leave other content-matching files with stale hashes.

### R3 — Preserve true user modifications

Files whose on-disk content differs from the target template remain under existing conflict / skip / force behavior. Hash repair for content-matching files must not reclassify or overwrite user-modified content.

### R4 — Self-hosted dogfood path benefits automatically

`trellis dogfood-update --migrate` runs `update(...)` in an isolated worktree. After this fix, a version-only dogfood preview must include `.template-hashes.json` repairs when hashes were stale, not only `.version`, whenever the isolated target starts with stale hashes and matching content.

### R5 — Dry-run remains non-mutating

`--dry-run` must not write `.template-hashes.json` or `.version`.

### R6 — Scope limits

- Package: `cli` (`packages/cli`)
- Primary code: `update` hash bookkeeping used by both consumer `update` and `dogfood-update`
- No change to protected user data paths (tasks / workspace / backlog / project `spec/`)
- No requirement to force-rewrite already-correct file contents
- Out of scope for this task: changing how feature PRs co-commit deployed copies; one-off manual repo cleanup without the code fix

## Constraints

- Keep hash schema v2 and LF-normalized `computeHash` behavior.
- Do not treat hash repair as a migration manifest item.
- Avoid noisy UX: optional brief summary of repaired hash entries is fine; do not prompt per file for content-matching repairs.
- Source-root guard remains: direct `trellis update` in the Trellis source checkout stays disabled; dogfood-update remains the self-hosted path.

## Acceptance Criteria

- [x] AC1: Given a non-source project at older `.version` whose managed files already equal current templates but `.template-hashes.json` has stale or missing keys for those files, `trellis update` bumps `.version` and rewrites those hash entries to match current content.
- [x] AC2: After AC1, a subsequent simulated template change for one of those files is classified as auto-update (or equivalent non-user-modified path), not "Modified by you".
- [x] AC3: A file that truly differs from the template (user-modified) is still classified as modified and is not silently overwritten by hash repair alone.
- [x] AC4: `--dry-run` performs no hash or version writes.
- [x] AC5: Automated tests cover the version-only + stale-hash scenario (and regression for user-modified classification).
- [x] AC6: `dogfood-update` isolated preview path inherits the repair via `update` (unit/integration coverage or an equivalent assert on hash file changes in the update path used by dogfood).

## Non-goals

- Reworking the entire hash schema
- Auto-committing dogfood patches
- Repairing unrelated orphan manifest keys beyond what existing prune logic already does
- Forcing content rewrites when content already matches

## Notes

- Current source checkout still on deployed `.version` `1.0.0` (restored) with stale hashes is a live reproducer after the fix lands; applying dogfood-update post-fix should refresh hashes as part of verification, not as a substitute for tests.
