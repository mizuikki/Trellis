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

- Upstream task archives and developer journals.
- Temporary WeChat QR refresh.
- Upstream `0.6.9` package versions and migration manifest.
- Public publish workflow, `README_CN.md`, and docs-site gitlink.
- Marketplace gitlink; `marketplace/` remains vendored normal files.
- Upstream copies that remove/regress fork planning, verified progress,
  dogfood-update, stale-hash repair, or task-scaffolding behavior.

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
