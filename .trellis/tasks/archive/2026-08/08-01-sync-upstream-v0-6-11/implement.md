# Implement - Sync upstream to v0.6.11

## Ordered Checklist

- [x] **I-001 - Freeze the upstream boundary and disposition ledger.**
  Verify: `git rev-parse 'v0.6.11^{}'`,
  `git log --oneline v0.6.9..v0.6.11`, and
  `research/upstream-v0.6.11-assessment.md` account for tag `a82d4d4c` and all
  15 new commits.

- [x] **I-002 - Port the v0.6.10 regression fixes.** Adapt Python 3.9 task
  validation, exact fallback-session cleanup, and Codex saved-hook-output
  recovery while preserving metadata-only context selection.
  Verify:
  `pnpm --filter @mizuikki/trellis exec vitest run test/regression.test.ts test/scripts/context-injection-limits.integration.test.ts test/templates/codex.test.ts`.

- [x] **I-003 - Port Pi parent-model inheritance and max thinking.** Update
  only the current extension's model/thinking boundaries, synchronize the live
  copy, and adapt focused tests.
  Verify:
  `pnpm --filter @mizuikki/trellis exec vitest run test/templates/pi.test.ts`
  and `cmp packages/cli/src/templates/pi/extensions/trellis/index.ts.txt .pi/extensions/trellis/index.ts`.

- [x] **I-004 - Port channel failure and idle-timeout fixes.** Add Codex
  terminal-error classification/dedup/reset and keep idle cleanup active after
  completed turns.
  Verify:
  `pnpm --filter @mizuikki/trellis exec vitest run test/commands/channel-codex-adapter.test.ts test/commands/channel-supervisor-idle.test.ts`.

- [x] **I-005 - Bound Git context probes and decode hook stdin as UTF-8.**
  Apply probe timeouts/repository caps, preserve failed state, update canonical
  templates and live twins, and adapt locale/probe regression tests.
  Verify:
  `pnpm --filter @mizuikki/trellis exec vitest run test/regression.test.ts`
  plus the Python/hook parity commands in Validation.

- [x] **I-006 - Detect only Trellis-owned platform configurations.** Use the
  template hash/collector/private-root intersection, retain the narrow legacy
  Windsurf rule, update executable specs, and cover all affected command paths.
  Verify:
  `pnpm --filter @mizuikki/trellis exec vitest run test/configurators/platforms.test.ts test/commands/platforms.integration.test.ts test/commands/init.integration.test.ts test/commands/update.integration.test.ts`.

- [x] **I-007 - Strengthen Python CI and reconcile specs.** Compile every
  tracked Python file on 3.9, run `basedpyright` with the fork package filter,
  set Pyright to 3.9, apply the surviving workflow-spec correction, and update
  only specs owned by accepted behavior.
  Verify: `pnpm --filter @mizuikki/trellis lint:py`, JSON parsing of
  `pyrightconfig.json`, and `git diff --check`.

- [x] **I-008 - Prepare fork `1.0.3` and provenance.** Bump CLI/Core together,
  add no-action `1.0.3.json`, update `UPSTREAM_SYNC.md`, and keep upstream
  manifests and root dogfood deployment metadata absent/unchanged.
  Verify: `node packages/cli/scripts/release-preflight.js check-versions` plus
  the version, manifest, provenance, and dogfood checks in Validation.

- [x] **I-009 - Run full-scope validation and exclusion audit.** Run every
  Validation command, inspect the complete diff against the ledger, and record
  reproducible evidence before checking this item.

## Validation

Focused tests are listed per item. Final gates:

```bash
pnpm lint
pnpm --filter @mizuikki/trellis lint:py
pnpm typecheck
pnpm build
pnpm test
node packages/cli/scripts/release-preflight.js check-versions
```

Twin parity:

```bash
cmp .trellis/scripts/common/active_task.py packages/cli/src/templates/trellis/scripts/common/active_task.py
cmp .trellis/scripts/common/task_context.py packages/cli/src/templates/trellis/scripts/common/task_context.py
cmp .trellis/scripts/common/git.py packages/cli/src/templates/trellis/scripts/common/git.py
cmp .trellis/scripts/common/session_context.py packages/cli/src/templates/trellis/scripts/common/session_context.py
cmp packages/cli/src/templates/shared-hooks/inject-subagent-context.py .claude/hooks/inject-subagent-context.py
cmp packages/cli/src/templates/shared-hooks/inject-subagent-context.py .cursor/hooks/inject-subagent-context.py
cmp packages/cli/src/templates/shared-hooks/inject-shell-session-context.py .cursor/hooks/inject-shell-session-context.py
cmp packages/cli/src/templates/pi/extensions/trellis/index.ts.txt .pi/extensions/trellis/index.ts
```

Structural and release checks:

```bash
test "$(node -p "require('./packages/cli/package.json').name")" = "@mizuikki/trellis"
test "$(node -p "require('./packages/cli/package.json').version")" = "1.0.3"
test "$(node -p "require('./packages/core/package.json').name")" = "@mizuikki/trellis-core"
test "$(node -p "require('./packages/core/package.json').version")" = "1.0.3"
test "$(node -p "require('./packages/cli/package.json').dependencies['@mizuikki/trellis-core']")" = "workspace:*"
test -f packages/cli/src/migrations/manifests/1.0.3.json
test ! -e packages/cli/src/migrations/manifests/0.6.10.json
test ! -e packages/cli/src/migrations/manifests/0.6.11.json
test ! -e packages/cli/src/migrations/manifests/0.7.0-beta.0.json
test ! -e packages/cli/src/migrations/manifests/0.7.0-beta.1.json
test ! -e .github/workflows/publish.yml
test ! -e README_CN.md
test ! -e docs-site
test -f marketplace/VENDORED_FROM.md
test "$(git ls-files -s marketplace | awk '$1 == 160000 { print $1 }')" = ""
test -z "$(find . -maxdepth 1 -name 'marketplace~*' -print)"
rg -q 'v0\.6\.11' UPSTREAM_SYNC.md
rg -q '1\.0\.3' UPSTREAM_SYNC.md
git diff --exit-code e1c18500 -- .trellis/.version .trellis/.template-hashes.json .trellis/config.yaml
test -z "$(git grep -nE '^(<{7}|>{7})( |$)' -- ':!pnpm-lock.yaml' || true)"
git diff --check
```

Pass when all commands exit zero and the final diff matches the disposition
ledger without excluded topology, upstream manifests, or dogfood deployment.

## Rollback

Before commit, capture `git diff --name-status e1c18500`, restore only
task-owned modified paths to that base, and remove only files added by
I-002-I-008. Preserve planning artifacts for another attempt. After commit,
revert the selective-sync commit set together. Re-run the structural checks in
either case.

## Task-specific Exit Criteria

Entry requires reviewed PRD/design/implement artifacts, valid real entries in
both JSONL manifests, explicit user approval of the final planning summary,
and successful `task.py start`.

Exit requires every upstream ledger row to match its disposition, every item
verification and full gate to pass, CLI/Core/manifest to agree on `1.0.3`,
canonical/live twins to match, and all excluded release/topology/dogfood
surfaces to remain unchanged.
