# Design - Fix dogfood-update stale hash refresh on version-only upgrades

## Boundary

**In scope**

- `packages/cli/src/commands/update.ts` hash bookkeeping after change analysis
- Tests under `packages/cli/test/commands/update.integration.test.ts` (and focused unit coverage if a helper is extracted)
- Behavior consumed by `dogfood-update` through `update({ migrate, overwriteManagedFiles, ... })`

**Out of scope**

- `dogfood-update.ts` control flow redesign (preview/apply/worktree), unless a one-line validation tighten is free and clearly useful
- Template content changes, migrations manifests, platform collectors
- Manual one-off repair scripts outside `trellis update`

**Neighbor contracts**

- `computeHash` / `updateHashes` / `loadHashes` in `template-hash.ts` stay the hash primitives
- `analyzeChanges` still classifies content-equal files as `unchangedFiles`
- Protected runtime paths remain excluded from template collection

## Mechanisms and Decisions

### D1 — Expand hash backfill from allowlist-missing to content-matching repair

Today `collectMissingManagedFileHashes` only considers:

- files in `unchangedFiles`
- path ∈ `{AGENTS.md, copilot instructions}`
- hash key missing

Replace/extend this with a helper that walks **all content-matching managed files from analysis** (at minimum `unchangedFiles`, whose definition is already `existingContent === newContent`) and selects entries where:

```text
!storedHash || storedHash !== computeHash(newContent)
```

Use `newContent` (template content) for the hash write; for `unchangedFiles` it equals on-disk content.

Suggested name: `collectHashRepairs(changes, hashes)` returning `Map<relativePath, content>`.

Keep the old allowlist behavior as a subset (AGENTS.md missing-hash remains covered because it is an unchanged managed file when content matches).

### D2 — Call repair on both exit paths

1. **No-content-change path** (version-only / already up to date with zero new/auto/changed writes):
   - existing early return after optional hash update + optional `updateVersionFile`
   - feed the full repair map into `updateHashes` (not only the allowlist map)

2. **Normal write path**:
   - existing `filesToHash` already unions missingManaged + new + auto + overwritten changed
   - seed `filesToHash` with the full repair map so content-matching stale entries are refreshed even when other files were rewritten

Dry-run: no `updateHashes`, no `updateVersionFile` (preserve current dry-run contract).

### D3 — Do not re-prompt or reclassify

Hash repair is metadata-only. It must not move files between `changedFiles` and `autoUpdateFiles` mid-run. Classification stays based on pre-repair disk state; repair only updates the persisted manifest for paths already proven content-equal to templates.

### D4 — dogfood-update inheritance

No required API change on `dogfoodUpdate` if `update` repairs hashes whenever it is allowed to write. Isolated worktree preview will then include `.template-hashes.json` in the git patch when hashes were stale.

Optional hardening (only if cheap): after update in the worktree, assert that for every content-matching template path present in the hash file, `stored === computeHash(file)`. Prefer keeping dogfood thin and testing via `update` integration tests unless a dogfood-level assertion is needed for regression confidence.

### D5 — Same-version "Already up to date"

When `cliVersion === projectVersion` and no file writes are needed, still repair stale hashes. Rationale: operators can run `trellis update` after a manual template sync / partial cherry-pick and heal the manifest without a version bump. This matches R1 ("update that can write project state") better than limiting repair to upgrades only.

If product preference is upgrade-only, narrow to `cliVsProject !== 0 || repairMap.size > 0` with version write only when version differs — but still allow hash-only writes on same version. **Decision: allow hash-only repair on same version without changing `.version`.**

## Data & Control Flow

```text
collectTemplateFiles → analyzeChanges → preserveManagedFileChanges
        │
        ├─ collectHashRepairs(unchanged content-matching, hashes)
        │
        ├─ dryRun? → report only; return
        │
        ├─ no content writes needed?
        │     updateHashes(repairs)
        │     maybe updateVersionFile
        │     return noop/success
        │
        └─ write files...
              filesToHash = repairs ∪ new ∪ auto ∪ overwritten changed
              updateHashes(filesToHash)
              updateVersionFile
```

## Risks, Compatibility, and Failure Modes

| Risk | Mitigation |
|------|------------|
| Large hash file rewrites on every update | Only rewrite entries that are missing/stale; `updateHashes` merges into existing map |
| Accidentally hashing user-modified files | Only repair paths in content-equal buckets (`unchangedFiles`) |
| Source checkout still blocked for direct update | Unchanged; dogfood path exercises the same `update` code in worktree |
| Tests flaking on full template inventory | Seed a tiny project with 1–2 tracked templates and crafted stale hashes |

## Alternatives Considered

1. **dogfood-only rehash script** — rejects; consumer `trellis update` has the same bug after manual edits or partial upgrades.
2. **Always rewrite all hashes from templates every update** — works but denser diffs and hides true drift; prefer targeted repair.
3. **Treat stale hash + content==template as auto-update write** — unnecessary file churn; metadata repair is enough.

## Test Strategy

- Integration: stage project with matching template content, stale hash for that path, older `.version` → `update({})` → version bumped, hash repaired.
- Integration: after repair, change template side only (or call analyze via second update with new content) and assert path is auto-update, not user-modified. Practical approach: after first update, set hash correctly, then mutate only the stored hash back and ensure content-equal still repairs; for classification, unit-test pure helper + one integration where disk content equals old template hash path... Prefer:
  - Test A: stale hash + equal content → hash fixed
  - Test B: equal content with correct hash → hash file unchanged (or same digest)
  - Test C: user-modified content + wrong hash → still in changedFiles / not force-overwritten without flags
- Dry-run: stale hashes remain, version unchanged
- Extend or mirror `#12` version-only test to assert hash repair

## Design Conclusions

Single fix in `update` hash bookkeeping: when on-disk content already matches the target template, always converge the stored hash. That unblocks healthy future updates for both consumer projects and self-hosted dogfood upgrades.
