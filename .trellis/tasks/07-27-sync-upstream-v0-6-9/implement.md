# Implement - Sync upstream v0.6.9

## Requirement Traceability

| Requirement | Execution items |
| --- | --- |
| R1 selective boundary | I-001, I-008, I-010 |
| R2 Snow | I-005, I-008, I-010 |
| R3 prompt skip | I-002, I-008 |
| R4 script QoL | I-003, I-008 |
| R5 Codex/Kimi | I-004, I-008 |
| R6 trusted roots | I-006, I-008 |
| R7 journal merge | I-007, I-008 |
| R8 fork contracts | I-002–I-010 |
| R9 version/provenance | I-009, I-010 |

## Ordered Checklist

- [x] **I-001 — Freeze and verify the disposition boundary.**
  Reconcile `git log HEAD..v0.6.9` with the authoritative four-value ledger;
  preserve all exclusions and the prior `v0.6.8` decisions. Do not merge or
  cherry-pick the tag.
  **Required output:** one ledger row for every upstream-only functional area,
  with no unnormalized disposition value.
  **Verify:**
  ```bash
  test "$(git rev-parse 'v0.6.9^{}')" = "12e279a8af00456b1d0d4e3d0f7f59e7b702202e"
  git log --format='%H %s' HEAD..v0.6.9
  ```
  Pass when each functional commit shown by the log maps to exactly one row
  and every non-functional commit is covered by an explicit excluded group.

- [x] **I-002 — Port prompt skip and prove metadata-only binary safety.**
  Adapt `64df8759` for shared Python prompt hooks and OpenCode only. Preserve
  the explicit Pi/OMP/Snow gaps. Keep fork metadata-only referenced sources
  and add binary/NUL fixtures across shared Python, OpenCode, Pi, OMP, and
  later-consumed Snow helpers.
  **Required test outputs:** create/adapt
  `packages/cli/test/scripts/prompt-injection-skip-keyword.integration.test.ts`;
  extend `test/templates/shared-hooks.test.ts`, `opencode.test.ts`,
  `pi.test.ts`, and `omp.test.ts` with metadata-only binary assertions.
  **Verify:**
  ```bash
  pnpm --filter @mizuikki/trellis exec vitest run \
    test/scripts/prompt-injection-skip-keyword.integration.test.ts \
    test/templates/shared-hooks.test.ts \
    test/templates/opencode.test.ts \
    test/templates/pi.test.ts \
    test/templates/omp.test.ts
  ```
  Pass when keyword hit/miss/custom/disabled and unaffected injection paths
  pass, binary body markers/NULs never appear, and paths/notices remain
  discoverable.

- [x] **I-003 — Port Python script QoL with explicit integration tests.**
  Adapt session structured flags/placeholder omission, task tree
  orphan/cycle-safe rendering, and task metadata create/set behavior through
  current Python owners. Synchronize changed live/template Python twins.
  **Required test outputs:** create/adapt
  `test/scripts/task-list-tree.integration.test.ts` and
  `test/scripts/task-meta.integration.test.ts`; extend
  `test/scripts/add-session.integration.test.ts`.
  **Verify:**
  ```bash
  pnpm --filter @mizuikki/trellis exec vitest run \
    test/scripts/add-session.integration.test.ts \
    test/scripts/task-list-tree.integration.test.ts \
    test/scripts/task-meta.integration.test.ts
  ```
  Pass when structured/legacy rendering, no placeholders, parent/child flat
  fallback/cycle safety, valid metadata, overwrite, and malformed metadata
  cases all pass.

- [x] **I-004 — Adapt Codex durability and all Kimi research dispatch writers.**
  Preserve exactly two Codex model keys during regeneration and add commented
  hints to current fork agent bodies. Route Kimi research through `coder` in
  role skill, canonical/live workflow, canonical bundled trellis-meta, and
  tracked mirrors without regressing verified-progress wording.
  **Required test outputs:** create/adapt
  `test/configurators/codex.test.ts`; extend
  `test/templates/kimi.test.ts` and `test/commands/update.integration.test.ts`
  with preserved-key/conflict and no-research-to-explore assertions.
  **Verify:**
  ```bash
  pnpm --filter @mizuikki/trellis exec vitest run \
    test/configurators/codex.test.ts \
    test/templates/kimi.test.ts \
    test/commands/update.integration.test.ts
  test -z "$(
    rg -n 'trellis-research.{0,120}(explore)|research.{0,40}dispatch(es)? to.{0,20}explore' \
      .trellis/workflow.md \
      packages/cli/src/templates/trellis/workflow.md \
      packages/cli/src/templates/kimi \
      packages/cli/src/templates/common/bundled-skills/trellis-meta \
      .agents/skills/trellis-meta \
      .claude/skills/trellis-meta \
      .cursor/skills/trellis-meta || true
  )"
  ```
  Pass when the two keys survive byte-for-byte, unrelated edits retain normal
  conflict behavior, fresh hints are comments, and every managed Kimi writer
  uses `coder`.

- [x] **I-005 — Port Snow as a fork-architecture platform.**
  Adapt `3dc7ba07` across data/function registries, CLI/Init options,
  configurator/templates/hooks, workflow markers, Python active-task and
  `_SUBAGENT_CONFIG_DIRS`, trellis-meta docs, root `.gitignore`, and tests.
  Adapt Snow context to metadata-only UTF-8-byte bounds and Snow agents to
  current verified-progress/single-writer wording. Do not add an unverified
  Python run/resume adapter or Marketplace gitlink.
  **Required test outputs:** create/adapt
  `test/templates/snow-write-trellis-context.test.ts`; extend
  `test/configurators/index.test.ts`, `platforms.test.ts`,
  `test/commands/init.integration.test.ts`,
  `update.integration.test.ts`, `test/templates/trellis.test.ts`,
  `test/registry-invariants.test.ts`, and `test/regression.test.ts`.
  **Verify:**
  ```bash
  pnpm --filter @mizuikki/trellis exec vitest run \
    test/templates/snow-write-trellis-context.test.ts \
    test/configurators/index.test.ts \
    test/configurators/platforms.test.ts \
    test/commands/init.integration.test.ts \
    test/commands/update.integration.test.ts \
    test/templates/trellis.test.ts \
    test/registry-invariants.test.ts \
    test/regression.test.ts
  test -f marketplace/VENDORED_FROM.md
  test "$(git ls-files -s marketplace | awk '$1 == 160000 { print $1 }')" = ""
  test -z "$(find . -maxdepth 1 -name 'marketplace~*' -print)"
  ```
  Pass when Snow init/update parity, session/user/sub-agent hooks, active task,
  context seeding, binary bounds, workflow markers, registry invariants, and
  stable-ID/outcome/verification/single-writer prompt assertions pass while
  Marketplace topology remains unchanged.

- [x] **I-006 — Port the complete trusted-root security surface.**
  Add shared CLI `context-trust.ts`, resolve roots once in `spawn.ts`, pass
  them through context/agent loaders, and mirror equivalent parsing and
  containment in OMP. Preserve nested-symlink and traversal rejection.
  **Required test outputs:** create/adapt
  `test/commands/channel-context-trust.test.ts`; extend
  `test/templates/omp.test.ts` for the same positive/negative matrix.
  **Verify:**
  ```bash
  pnpm --filter @mizuikki/trellis exec vitest run \
    test/commands/channel-context-trust.test.ts \
    test/templates/omp.test.ts
  ```
  Pass when explicit roots, top-level task/workspace symlinks, disabled
  auto-trust, invalid roots, normalization, traversal, outside files, nested
  malicious symlinks, loader wiring, and OMP parity all pass.

- [x] **I-007 — Port journal union behavior through init and update.**
  Add root/template `.gitattributes`, init/configurator/update collection,
  worktree warning, and current-fork documentation. Never union-merge
  `index.md`; preserve/avoid duplicating user content. Re-run the shared
  update seam with Codex coverage.
  **Required test outputs:** create/adapt
  `test/scripts/add-session-worktree-warning.integration.test.ts` and
  `test/scripts/gitattributes-journal-merge.integration.test.ts`; extend
  `test/commands/init.integration.test.ts` and
  `test/commands/update.integration.test.ts`.
  **Verify:**
  ```bash
  pnpm --filter @mizuikki/trellis exec vitest run \
    test/scripts/add-session-worktree-warning.integration.test.ts \
    test/scripts/gitattributes-journal-merge.integration.test.ts \
    test/commands/init.integration.test.ts \
    test/commands/update.integration.test.ts \
    test/configurators/codex.test.ts
  ```
  Pass when fresh init/update install the rule, customized files are
  preserved, journals merge with both entries, `index.md` still conflicts,
  and warning gates behave exactly as specified.

- [x] **I-008 — Reconcile specs, provenance, and concrete twins.**
  Update current executable specs for accepted contracts; update
  `UPSTREAM_SYNC.md`; synchronize only required live source twins.
  **Required outputs:** spec/provenance edits and the exact parity pairs below.
  **Verify:**
  ```bash
  cmp .trellis/workflow.md packages/cli/src/templates/trellis/workflow.md
  cmp .trellis/scripts/add_session.py packages/cli/src/templates/trellis/scripts/add_session.py
  cmp .trellis/scripts/task.py packages/cli/src/templates/trellis/scripts/task.py
  cmp .trellis/scripts/common/active_task.py packages/cli/src/templates/trellis/scripts/common/active_task.py
  cmp .trellis/scripts/common/task_store.py packages/cli/src/templates/trellis/scripts/common/task_store.py
  cmp .trellis/scripts/common/config.py packages/cli/src/templates/trellis/scripts/common/config.py
  cmp .trellis/scripts/common/trellis_config.py packages/cli/src/templates/trellis/scripts/common/trellis_config.py
  cmp packages/cli/src/templates/shared-hooks/inject-workflow-state.py .claude/hooks/inject-workflow-state.py
  cmp packages/cli/src/templates/shared-hooks/inject-workflow-state.py .codex/hooks/inject-workflow-state.py
  cmp packages/cli/src/templates/shared-hooks/inject-subagent-context.py .claude/hooks/inject-subagent-context.py
  cmp packages/cli/src/templates/shared-hooks/inject-subagent-context.py .codex/hooks/inject-subagent-context.py
  cmp packages/cli/src/templates/shared-hooks/inject-subagent-context.py .cursor/hooks/inject-subagent-context.py
  cmp .gitattributes packages/cli/src/templates/trellis/gitattributes.txt
  git diff --check
  ```
  Pass when every listed pair matches, relevant specs contain executable
  contracts, and provenance names `v0.6.9`, normalized dispositions, and
  `1.0.2`.

- [x] **I-009 — Prepare fork `1.0.2` and config discovery without dogfood.**
  Bump CLI/Core together, preserve `workspace:*`, create non-breaking
  `1.0.2.json` with no file migrations and the idempotent top-level
  `prompt_injection` `configSectionsAdded` entry. Document manual discovery
  for nested channel keys. Do not create `0.6.9.json` or modify root dogfood
  version/hash/config.
  **Required outputs:** both package versions, `1.0.2.json`, manifest tests,
  and provenance/notes.
  **Verify:**
  ```bash
  test "$(node -p "require('./packages/cli/package.json').version")" = "1.0.2"
  test "$(node -p "require('./packages/core/package.json').version")" = "1.0.2"
  test "$(node -p "require('./packages/cli/package.json').dependencies['@mizuikki/trellis-core']")" = "workspace:*"
  test -f packages/cli/src/migrations/manifests/1.0.2.json
  test ! -e packages/cli/src/migrations/manifests/0.6.9.json
  pnpm --filter @mizuikki/trellis exec vitest run \
    test/migrations/index.test.ts \
    test/commands/update.integration.test.ts
  node packages/cli/scripts/release-preflight.js check-versions
  git diff --exit-code 079a3b84 -- \
    .trellis/.version .trellis/.template-hashes.json .trellis/config.yaml
  ```
  Pass when explicit versions/manifest/config append tests pass, preflight
  reports matching `1.0.2`, and all three dogfood deployment files are
  unchanged.

- [x] **I-010 — Run full-scope validation and exclusion audit.**
  Run all commands below, inspect the complete diff against the approved
  ledger, and record reproducible evidence before checking any item.
  **Verify:** every command in Validation exits zero; every earlier Required
  output exists; no excluded topology/content is present.

## Validation

After item-level focused tests:

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm test
node packages/cli/scripts/release-preflight.js check-versions
```

Structural and exclusion checks:

```bash
test "$(node -p "require('./packages/cli/package.json').name")" = "@mizuikki/trellis"
test "$(node -p "require('./packages/cli/package.json').version")" = "1.0.2"
test "$(node -p "require('./packages/core/package.json').name")" = "@mizuikki/trellis-core"
test "$(node -p "require('./packages/core/package.json').version")" = "1.0.2"
test "$(node -p "require('./packages/cli/package.json').dependencies['@mizuikki/trellis-core']")" = "workspace:*"
test -f packages/cli/src/migrations/manifests/1.0.2.json
test ! -e packages/cli/src/migrations/manifests/0.6.9.json
test ! -e .github/workflows/publish.yml
test ! -e README_CN.md
test ! -e docs-site
test -f marketplace/VENDORED_FROM.md
test "$(git ls-files -s marketplace | awk '$1 == 160000 { print $1 }')" = ""
test -z "$(find . -maxdepth 1 -name 'marketplace~*' -print)"
rg -q 'v0\\.6\\.9' UPSTREAM_SYNC.md
rg -q '1\\.0\\.2' UPSTREAM_SYNC.md
git diff --exit-code 079a3b84 -- \
  .trellis/.version .trellis/.template-hashes.json .trellis/config.yaml
test -z "$(git grep -nE '^(<{7}|>{7})( |$)' -- ':!pnpm-lock.yaml' || true)"
git diff --check
```

Re-run all I-008 `cmp` commands. Pass condition: focused and full gates pass;
namespace/version/topology/provenance match the fork contract; no upstream
`0.6.9` manifest, eager context config, merge artifact, or dogfood deployment
change remains.

## Rollback

Before commit:

1. Capture `git diff --name-status 079a3b84`.
2. Restore only task-owned modified paths to `079a3b84`.
3. Remove only files added by I-002–I-009.
4. Preserve planning artifacts if another implementation attempt is required.
5. Re-run the dogfood and topology exclusion checks.

After commit, revert the selective-sync/release commit set together. Do not
run a reverse consumer migration and do not lower dogfood version/config:
this task applies neither consumer update nor dogfood deployment.

## Task-specific Entry and Exit Criteria

**Entry:** revised PRD/design/implement and both JSONL manifests validate; the
user explicitly approves this revised summary; `task.py start` succeeds.

**Exit:**

- Every ledger row is implemented/verified according to its disposition.
- Every named new/adapted test file exists and its item-level command passes.
- Snow satisfies current fork registry, bounded-context, and verified-progress
  contracts.
- Prompt host scope, Kimi writers, trusted-root CLI+OMP security, and journal
  init/update/merge behavior have executable evidence.
- CLI/Core/manifest agree on `1.0.2`; upstream `0.6.9` remains provenance.
- Root dogfood version/hash/config and all excluded topology remain unchanged
  before standard Trellis check, spec-review, and commit gates.

## Implementation Review Remediation

Review run: `review-sync-v069-impl-ms34n561-kz91wj`.

Reopen-only pass: durable checklist + remove disposable failing probe. Do not
implement R-002–R-015 in this pass.

- [x] **R-001 — Remove disposable `channel-security-probe.test.ts`.**
  Delete untracked review-only scaffolding so full Vitest discovery is green.
  Symlink agent-root regressions remain owned by R-007 under I-006.
  **Verify:** `test ! -e packages/cli/test/commands/channel-security-probe.test.ts` and `pnpm --filter @mizuikki/trellis exec vitest list` does not mention the probe.

- [x] **R-002 — Snow collect/configure byte parity for resolved `python`.**
  Agents and static hooks must match when the resolved Python command is bare
  `python`, with explicit parity coverage.
  **Verify:** focused Snow configurator/init/update parity tests pass for the `python` resolution path.

- [x] **R-003 — Bound Snow prd/design/implement artifact reads.**
  UTF-8-byte-bound those artifacts with path-bearing on-disk truncation
  notices; keep jsonl references metadata-only; update Snow context tests.
  **Verify:** `test/templates/snow-write-trellis-context.test.ts` proves truncation notices name on-disk paths and jsonl bodies stay metadata-only.

- [x] **R-004 — Replace bare `python` in Snow hook JSON with `{{PYTHON_CMD}}`.**
  Resolve placeholders identically in configure/collect and assert installed
  command strings.
  **Verify:** Snow hook templates use `{{PYTHON_CMD}}`; installed `.snow/hooks/*.json` commands match the resolved Python binary in tests.

- [x] **R-005 — Align Python/OpenCode `no-trellis` CJK/non-ASCII boundaries.**
  Shared boundary semantics plus explicit cross-runtime fixtures for CJK and
  other non-ASCII adjacency.
  **Verify:** `prompt-injection-skip-keyword.integration.test.ts` (or equivalent) covers the same CJK/non-ASCII cases on both hosts.

- [x] **R-006 — Render pure/mutual parent cycles once in `task.py list`.**
  Add integration coverage beyond the existing children-cycle case.
  **Verify:** `test/scripts/task-list-tree.integration.test.ts` asserts pure and mutual parent cycles each appear once with exit 0.

- [x] **R-007 — Realpath `agentsRoot` for symlink project cwd.**
  Load in-project agents when cwd (or project path) is a symlink; add a real
  regression test under the trusted-root suite.
  **Verify:** `test/commands/channel-context-trust.test.ts` loads an agent through a symlinked project cwd without trusted-root workarounds.

- [x] **R-008 — Move `ensureGitattributes` after Proceed consent and backup.**
  Cancelled update must be non-mutating for `.gitattributes`; test cancellation.
  **Verify:** update integration coverage shows cancel leaves `.gitattributes` untouched and successful Proceed still installs/appends the journal rule.

- [x] **R-009 — Strengthen customized-config `1.0.2` append proof.**
  Prove `trusted_context_dirs` and `auto_trust_trellis_symlinks` stay absent
  while `prompt_injection` appends once.
  **Verify:** update/migration test asserts nested channel keys absent and exactly one `prompt_injection:` after re-run.

- [x] **R-010 — Preserve custom `.gitattributes` without the journal rule.**
  On update, keep user lines and append exactly one journal `merge=union` rule.
  **Verify:** update integration case with pre-existing custom rules (no journal line) preserves user content and appends one rule.

- [x] **R-011 — Executable Snow `no-trellis` gap coverage.**
  Match the explicit host matrix: Snow does not implement the skip keyword.
  **Verify:** Snow-focused test asserts no skip-keyword wiring in pinned Snow hooks/plugins and documents the gap.

- [x] **R-012 — Fix I-010 conflict-marker gate false positives.**
  Detect real `<<<<<<<` / `>>>>>>>` markers without matching archive `=======`
  decoration.
  **Verify:** structural Validation gate no longer matches decorative `=======` while still failing on true conflict markers.

- [x] **R-013 — Bare YAML `skip_keyword` parity (Python + OpenCode).**
  Cover empty-disable vs absent-default for bare/unquoted YAML forms on both
  runtimes.
  **Verify:** cross-runtime fixtures pass for bare, quoted-empty, and absent `skip_keyword` values.

- [x] **R-014 — Non-force Codex update with pristine+model keys.**
  Prove no conflict and model keys survive without `--force`/skipAll staging.
  **Verify:** update integration case keeps `model` / `model_reasoning_effort` and reports zero conflict for model-only drift.

- [x] **R-015 — Pristine-config nested channel trusted-root guidance.**
  Template supplies nested channel trusted-root keys/guidance without
  duplicate `channel:` sections on update.
  **Verify:** pristine-config update test finds nested trusted-root guidance once and exactly one top-level `channel:` section.
