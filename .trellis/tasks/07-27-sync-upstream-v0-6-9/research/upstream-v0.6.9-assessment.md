# Upstream v0.6.9 Assessment

## Repository Evidence

- Fork head at assessment time: `079a3b84`.
- Upstream release tag: `v0.6.9` at `12e279a8`.
- Shared ancestor: `a0d749e9`.
- Divergence: 55 fork-only commits and 33 upstream-only commits.
- `git cherry HEAD v0.6.9` reports no patch-equivalent upstream-only commit
  because prior fork imports were adapted, not cherry-picked verbatim.
- `git merge-tree --write-tree HEAD v0.6.9` reports 48 conflict messages
  across platform registries, generated/runtime twins, workflow contracts,
  package identity, deleted publishing/docs surfaces, and Marketplace.

## Authoritative Disposition Map

These four values are exhaustive and match PRD R1.

| Upstream commit or area | Disposition | Fork treatment |
| --- | --- | --- |
| `bfa7f99d`, `65a83d7d`, `26ca25f8`, `c9011ae0`, `dc68f5a9` — non-ancestral `v0.6.8` range | Previously assessed | Keep the prior adapted Kimi import, already-satisfied CI ordering, and recorded release/topology exclusions. Do not re-import tag history. |
| `ea399def`, `bc36a0ed` — configurable eager context caps | Superseded | Keep fork `cc1cd33f` metadata-only bounded context. Do not restore referenced-file body inlining or upstream `context_injection` config. |
| `f7d8c32f` — binary context handling | Superseded | Metadata-only referenced files already avoid binary-body corruption; add explicit NUL/binary regression evidence across supported runtime implementations. |
| `64df8759` — one-turn `no-trellis` keyword | Accept/adapt | Port only the upstream-supported shared Python hook and OpenCode behavior. Preserve Pi's documented gap; do not extrapolate to OMP or Snow. |
| `53a29d41` — session flags, task tree, task metadata CLI | Accept/adapt | Port behavior through current Python modules and keep live/template twins byte-identical. |
| `2d638230` — task schema boundary documentation | Accept/adapt | Reconcile the executable Core/Python ownership contract into current fork specs. |
| `ee4bffcc`, `402653bd` — durable Codex model keys and commented hint | Accept/adapt | Preserve only `model` and `model_reasoning_effort`; retain current fork agent bodies and use comments only for hints. |
| `3dc7ba07` — Snow CLI | Accept/adapt | Port all required registries/templates/hooks/tests, add missing current-fork task-store and bounded/progress contracts, ignore generated root `.snow/`, and exclude Marketplace gitlink. |
| `530d2091` — channel trusted roots | Accept/adapt | Port shared CLI trust resolution, spawn/loader wiring, standalone OMP mirror, nested config guidance, and complete positive/negative security tests. |
| `a5374864` — journal `merge=union` | Accept/adapt | Add root/template `.gitattributes`, init/update handling, worktree warning, docs, and real merge tests without applying union to `index.md`. |
| `7df965f0` — Kimi research persistence | Accept/adapt | Route research to writable `coder` in Kimi skill, workflow, bundled/local trellis-meta copies, and tests; remove all research→explore guidance. |
| `4a5a8df3`, `12e279a8` — upstream manifest/docs pointer/package versions | Exclude | Re-author applicable release metadata under fork `1.0.2`; keep namespace and source-only release policy. |

## Accepted Host-Scope Decisions

### `no-trellis`

- In scope: shared Python `inject-workflow-state.py` consumers and OpenCode.
- Explicit gaps: Pi (upstream-documented raw-prompt/cache-stability conflict),
  OMP (not part of upstream accepted implementation), and Snow (pinned Snow
  integration does not implement the keyword).
- The gap is documented and tested as a scope boundary; it is not represented
  as cross-platform support.

### Snow

- Capability classification: class-1 hook-backed behavior implemented through
  Snow-specific hook files, not the shared Python hook bundle.
- Required current-fork additions beyond a literal `3dc7ba07` copy:
  `.snow` in Python `_SUBAGENT_CONFIG_DIRS`, fork verified-progress wording,
  metadata-only UTF-8-byte-bounded context, registry invariant tests, and
  immediate Marketplace non-gitlink checks.
- No Python `cli_adapter` run/resume entry is added because the pinned upstream
  integration defines native Snow hooks/project agents but no supported
  non-interactive run/resume command contract.
- Root `/.snow/` is ignored as generated local runtime state.

### Config discovery

- `prompt_injection` is a new top-level section, so fork manifest `1.0.2`
  uses `configSectionsAdded` with sentinel `prompt_injection:` and section
  heading `Per-turn prompt injection`.
- Trusted-root keys are nested under existing `channel:`. The current
  append-only mechanism cannot add nested keys without duplicating the
  top-level section, so modified consumers receive template/spec/manifest-note
  guidance and add them manually. Unmodified configs update normally.
- Rejected upstream `context_injection` is not shipped.

## Repository Churn Excluded

Non-functional upstream-only commits covered by this excluded group
(14 of the 33 `HEAD..v0.6.9` commits):

| SHA | Subject |
| --- | --- |
| `12f9a3db` | chore(task): archive 07-24-journal-merge-union |
| `2d96142d` | chore: record journal |
| `95fab3e4` | chore(task): archive 07-23-channel-trusted-context-dirs |
| `88b20f90` | chore: refresh WeChat 十群 QR (valid until 2026-07-30) (#463) |
| `dfcb9262` | chore: record journal |
| `e04babf5` | chore(task): archive 07-22-script-qol-batch |
| `5d14195d` | chore: record journal |
| `9fa034f2` | chore(task): archive 07-22-no-trellis-skip |
| `63684b5f` | chore(task): archive 06-18-channel-driven-workflow-ux-bugs |
| `7a7bebe1` | chore(task): archive 06-18-brainstorm-prd-dedup |
| `d31772fc` | chore(task): archive 06-24-issue-292-jsonl-gate |
| `5dedc208` | chore(task): archive 06-21-fix-kiro-workflow-injection |
| `2c1b3761` | chore: record journal |
| `e2076418` | chore(task): archive 07-22-subagent-context-limits |

Policy for this group:

- Upstream task archives and developer journals.
- Temporary WeChat QR refresh.
- Upstream `0.6.9` package versions and migration manifest.
- Public publish workflow, `README_CN.md`, and docs-site gitlink.
- Marketplace gitlink; `marketplace/` remains vendored normal files.
- Upstream copies that remove/regress fork planning, verified progress,
  dogfood-update, stale-hash repair, or task-scaffolding behavior.

## I-001 Freeze Verification

Frozen against `git log HEAD..v0.6.9` on branch `chore/sync-upstream-v0.6.9`
at planning tip `2a39fcc9` (fork base `079a3b84`). Tag object verified:

```text
git rev-parse 'v0.6.9^{}'
# 12e279a8af00456b1d0d4e3d0f7f59e7b702202e
```

No merge or cherry-pick of `v0.6.9` is performed. Tag tip is not an ancestor
of HEAD. Every upstream-only commit maps to exactly one normalized row or the
explicit excluded churn group above.

| SHA | Subject | Disposition |
| --- | --- | --- |
| `12e279a8` | 0.6.9 | Exclude |
| `4a5a8df3` | release: 0.6.9 manifest changelog + docs-site changelog pointer | Exclude |
| `f7d8c32f` | fix(cli): skip binary context files (#471) | Superseded |
| `7df965f0` | fix(kimi): persist research through coder subagent (#457) | Accept/adapt |
| `bc36a0ed` | fix(cli): cap OpenCode sub-agent context injection (#441 follow-up) (#456) | Superseded |
| `402653bd` | chore(codex): update recommended sub-agent model hint to gpt-5.6-terra/high | Accept/adapt |
| `12f9a3db` | chore(task): archive 07-24-journal-merge-union | Exclude (churn group) |
| `a5374864` | feat(workspace): journal merge=union + index.md conflict guidance | Accept/adapt |
| `2d96142d` | chore: record journal | Exclude (churn group) |
| `95fab3e4` | chore(task): archive 07-23-channel-trusted-context-dirs | Exclude (churn group) |
| `530d2091` | feat(channel): trusted context dirs for symlinked Trellis workspaces | Accept/adapt |
| `88b20f90` | chore: refresh WeChat 十群 QR | Exclude (churn group) |
| `3dc7ba07` | feat(cli): add Snow CLI as class-1 Trellis platform | Accept/adapt |
| `ee4bffcc` | feat(codex): preserve user-set sub-agent model keys across update | Accept/adapt |
| `2d638230` | docs(spec): document core task schema vs Python scripts boundary | Accept/adapt |
| `dfcb9262` | chore: record journal | Exclude (churn group) |
| `e04babf5` | chore(task): archive 07-22-script-qol-batch | Exclude (churn group) |
| `53a29d41` | feat(scripts): journal structured flags, task-tree orphan fallback, meta access | Accept/adapt |
| `5d14195d` | chore: record journal | Exclude (churn group) |
| `9fa034f2` | chore(task): archive 07-22-no-trellis-skip | Exclude (churn group) |
| `64df8759` | feat(hooks): no-trellis skip keyword mutes per-turn context injection | Accept/adapt |
| `63684b5f` | chore(task): archive 06-18-channel-driven-workflow-ux-bugs | Exclude (churn group) |
| `7a7bebe1` | chore(task): archive 06-18-brainstorm-prd-dedup | Exclude (churn group) |
| `d31772fc` | chore(task): archive 06-24-issue-292-jsonl-gate | Exclude (churn group) |
| `5dedc208` | chore(task): archive 06-21-fix-kiro-workflow-injection | Exclude (churn group) |
| `2c1b3761` | chore: record journal | Exclude (churn group) |
| `e2076418` | chore(task): archive 07-22-subagent-context-limits | Exclude (churn group) |
| `ea399def` | feat(hooks): cap sub-agent context injection with configurable limits | Superseded |
| `dc68f5a9` | ci: build before test in publish workflow | Previously assessed |
| `c9011ae0` | 0.6.8 | Previously assessed |
| `26ca25f8` | release: 0.6.8 manifest changelog + docs-site changelog pointer | Previously assessed |
| `65a83d7d` | ci: build before test so CLI integration tests find dist/ | Previously assessed |
| `bfa7f99d` | feat(cli): add Kimi Code support | Previously assessed |

Counts: 33 upstream-only commits = 19 functional ledger SHAs across 12
authoritative rows + 14 non-functional churn exclusions. Disposition values
used are only `Previously assessed`, `Superseded`, `Accept/adapt`, and
`Exclude`.

## Fork Constraints

- Pre-task package identity:
  `@mizuikki/trellis@1.0.1` and
  `@mizuikki/trellis-core@1.0.1`.
- Public publishing, `README_CN.md`, and docs-site are absent.
- Marketplace is vendored.
- Root dogfood is stamped `1.0.1`; `.trellis/.version`,
  `.trellis/.template-hashes.json`, and `.trellis/config.yaml` do not change
  in this task.

## Import Strategy

Use upstream commits as semantic sources. For each Accept/adapt row, port the
smallest behavior into the current owner, port/adapt its executable tests as a
required deliverable, and preserve surrounding fork content. For Superseded
rows, add regression evidence without importing the weaker mechanism.
