# Implement - Sync upstream to v0.6.14

## Ordered Checklist

- [x] **I-001 - Freeze the upstream boundary and exclusion guards.** Keep the
  29-SHA assessment authoritative and establish structural checks for excluded
  versions, manifests, topology, task/workspace churn, assets, and dogfood
  metadata. Verify: `FETCH_HEAD` resolves to `18c028c2`, `git rev-list --count
  v0.6.11..18c028c2` prints `29`, and every SHA appears in
  `research/upstream-v0.6.14-assessment.md`.

- [x] **I-002 - Port Pi isolation and archived-context validation.** Adapt
  native Pi session identity/collision handling and exact same-task archive
  remapping without replacing fork context semantics; synchronize required
  twins. Verify: `pnpm --filter @mizuikki/trellis exec vitest run test/templates/pi.test.ts test/scripts/context-injection-limits.integration.test.ts`
  plus the Pi/task-context parity checks in Validation.

- [x] **I-003 - Port hook and session-identity fixes.** Add env-file
  deduplication/test isolation, remove unsupported identity names, generalize
  shell tickets, prefer vendor aliases, tolerate bad hook cwd, and expand real
  tool matchers while excluding public update notices. Verify:
  `pnpm --filter @mizuikki/trellis exec vitest run test/regression.test.ts test/templates/shared-hooks.test.ts test/templates/trae.test.ts`.

- [x] **I-004 - Remove dead Codex skill payload.** Delete the 13 unused copies
  and empty loader, keep the user custom-skill directory behavior, and retarget
  tests to common/rendered owners. Verify:
  `pnpm --filter @mizuikki/trellis exec vitest run test/templates/codex.test.ts test/templates/trellis.test.ts test/regression.test.ts`
  and `test ! -e packages/cli/src/templates/codex/skills`.

- [x] **I-005 - Converge platform configurators.** Move each platform's managed
  file inventory into its collector, derive configure from the same rendered
  map where possible, preserve residual/fork-only behavior, and reconcile
  canonical specs. Verify:
  `pnpm --filter @mizuikki/trellis exec vitest run test/configurators/platforms.test.ts test/configurators/python-rewrite-parity.test.ts test/configurators/shared.test.ts test/commands/platforms.integration.test.ts test/commands/update.integration.test.ts`.

- [x] **I-006 - Port complete memory recall and Grok.** Update Core types,
  adapters, recovery/dedup/warnings, dispatch/project wiring, CLI platform
  handling, and focused tests as one vertical slice. Verify:
  `pnpm --filter @mizuikki/trellis-core exec vitest run test/mem/adapters.test.ts test/mem/phase.test.ts test/mem/api.test.ts`
  and `pnpm --filter @mizuikki/trellis exec vitest run test/commands/mem-integration.test.ts`.

- [x] **I-007 - Adapt release branch safety.** Add fail-fast branch/type checks,
  explicit branch push, and post-push reachability verification without changing
  fork filters, staging exclusions, or distribution topology. Verify focused
  release-script tests if added, then inspect that `release.js` still contains
  `@mizuikki/` filters and `git add -A -- ':!.trellis'`.

- [x] **I-008 - Prepare fork `1.0.4` and provenance.** Bump CLI/Core together,
  keep `workspace:*`, add the no-action fork manifest, update
  `UPSTREAM_SYNC.md` and applicable specs, and keep upstream manifests/root
  dogfood metadata absent or unchanged. Verify:
  `node packages/cli/scripts/release-preflight.js check-versions` plus the
  structural/version checks in Validation.

- [x] **I-009 - Run full-scope verification and ledger audit.** Run every final
  gate, compare the complete changed-path set with the disposition ledger, and
  record item-level evidence before checking this item. Verify: all commands in
  Validation exit zero and `git diff --check` is clean.

## Completion Evidence

| Item | Evidence |
| --- | --- |
| I-001 | `v0.6.11..FETCH_HEAD` contains 29 commits; every short SHA is present in the assessment ledger. |
| I-002 | Pi/archive focused suite: 32 tests passed; Pi and task-context twins are byte-identical. |
| I-003 | Post-review fix verified: CodeBuddy, Droid, and Kiro vendor roots win over the Claude alias in both shared hook paths; focused hook/regression tests passed. |
| I-004 | Codex/template focused suite: 406 tests passed; dead Codex skill directory is absent. |
| I-005 | Configurator focused suite: 183 tests passed; CLI typecheck passed. |
| I-006 | Core memory focused suite: 120 tests passed; CLI memory integration: 28 tests passed; Core typecheck passed. |
| I-007 | Post-review fix verified: runtime-derived Git refs use argument-array execution; four branch-policy/injection tests passed. |
| I-008 | Version preflight passed at `1.0.4`; manifest registry suite: 29 tests passed; provenance and exclusion checks passed. |
| I-009 | Post-review full gates passed: root lint, Python lint/3.9 compilation, typecheck, build, Core 344 passed/1 skipped, and CLI 1621 passed. Twin, topology, version, provenance, conflict-marker, and `git diff --check` audits remain green. |

## Validation

Focused commands are attached to each item. Final repository gates:

```bash
pnpm lint
pnpm --filter @mizuikki/trellis lint:py
pnpm typecheck
pnpm build
pnpm test
node packages/cli/scripts/release-preflight.js check-versions
git diff --check
```

Required twin parity:

```bash
cmp .trellis/scripts/common/active_task.py packages/cli/src/templates/trellis/scripts/common/active_task.py
cmp .trellis/scripts/common/task_context.py packages/cli/src/templates/trellis/scripts/common/task_context.py
cmp .trellis/scripts/common/session_context.py packages/cli/src/templates/trellis/scripts/common/session_context.py
cmp packages/cli/src/templates/pi/extensions/trellis/index.ts.txt .pi/extensions/trellis/index.ts
```

Structural, version, and exclusion checks:

```bash
test "$(node -p "require('./packages/cli/package.json').name")" = "@mizuikki/trellis"
test "$(node -p "require('./packages/cli/package.json').version")" = "1.0.4"
test "$(node -p "require('./packages/core/package.json').name")" = "@mizuikki/trellis-core"
test "$(node -p "require('./packages/core/package.json').version")" = "1.0.4"
test "$(node -p "require('./packages/cli/package.json').dependencies['@mizuikki/trellis-core']")" = "workspace:*"
test -f packages/cli/src/migrations/manifests/1.0.4.json
test ! -e packages/cli/src/templates/codex/skills
test ! -e packages/cli/src/migrations/manifests/0.6.12.json
test ! -e packages/cli/src/migrations/manifests/0.6.13.json
test ! -e packages/cli/src/migrations/manifests/0.6.14.json
test ! -e packages/cli/src/migrations/manifests/0.7.0-beta.2.json
test ! -e .github/workflows/publish.yml
test ! -e README_CN.md
test ! -e docs-site
test -f marketplace/VENDORED_FROM.md
test "$(git ls-files -s marketplace | awk '$1 == 160000 { print $1 }')" = ""
test -z "$(find . -maxdepth 1 -name 'marketplace~*' -print)"
rg -q 'v0\.6\.14' UPSTREAM_SYNC.md
rg -q '1\.0\.4' UPSTREAM_SYNC.md
git diff --exit-code 8f7c2ecd -- .trellis/.version .trellis/.template-hashes.json .trellis/config.yaml
test -z "$(git grep -nE '^(<{7}|>{7})( |$)' -- ':!pnpm-lock.yaml' || true)"
```

Pass when every command exits zero and the final diff contains no surface that
the disposition ledger excludes.

## Rollback

The implementation base is `8f7c2ecd`. Before commit, inventory
`git diff --name-status 8f7c2ecd`, restore only implementation-owned paths to
that base, remove only files introduced by I-002 through I-008, and preserve
the task planning/research artifacts. Roll back by coherent area so a failed
configurator or memory port does not discard independently validated fixes.

After commit, revert the selective-sync commit set together and rerun the
structural checks. Do not merge/reset to an upstream tag, lower root dogfood
metadata, or remove unrelated concurrent/user changes.

## Task-specific Exit Criteria

Entry requires reviewed PRD/design/implement artifacts, real curated entries in
both JSONL manifests, explicit approval of the latest planning summary, and a
successful `task.py start` transition.

Exit requires all nine items verified, all 29 upstream commits matching their
recorded dispositions, CLI/Core/manifest/provenance aligned at `1.0.4`, required
twins identical, full gates green, and every excluded release/topology/dogfood
surface absent or unchanged.
