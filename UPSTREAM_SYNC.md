# Upstream Synchronization Ledger

This repository is a source-managed fork. Its compatibility version line starts
at `1.0.0` and is independent from upstream release numbers.

## Baseline

- Upstream repository: `https://github.com/mindfold-ai/Trellis.git`
- Fork baseline: upstream `0.6.7`
- First fork compatibility release: `1.0.0`
- Distribution: source checkout and locally built CLI only

## Recording Selective Imports

Record each accepted upstream change before it is released in the fork:

| Date | Upstream commit or area | Fork version | Summary | Migration or compatibility impact |
| --- | --- | --- | --- | --- |
| 2026-07-23 | `0.6.7` baseline | `1.0.0` | Initial fork boundary | Existing `0.6.x` consumer projects enter the fork line with `trellis update --migrate`. |
| 2026-07-23 | `v0.6.8` boundary `dc68f5a9`; adapted import `bfa7f99d` | `1.0.0` | Added Kimi Code platform support without merging the release tag. The Kimi prompt command was updated to the current valid `kimi -p <prompt>` form rather than importing the incompatible upstream `--yolo` combination. | No migration or fork compatibility-version change. Existing projects can add Kimi with `trellis init --kimi`; generated files are managed by the normal update/hash flow. |
| 2026-07-25 | Fork-local PR #8 (`3a053bbb`; release `801b1fa0`) | `1.0.1` | Added verified implementation progress reporting across workflow and agent templates. Delegated implement/check reports must identify each item by stable ID or exact legacy checklist line, outcome, and verification evidence; generated templates follow the single-writer execution-checkbox contract. | Non-breaking patch release. No migration actions; `trellis update` refreshes workflow and agent templates with the verified progress-reporting contract. |
| 2026-07-27 | `v0.6.9` boundary `12e279a8` (provenance only) | `1.0.2` | Selective Accept/adapt import of Snow, per-turn `no-trellis` skip (shared Python + OpenCode), Python script QoL, Codex model-key durability, Kimi research→`coder`, channel trusted roots, and journal `merge=union`. Superseded eager/binary context caps keep the fork metadata-only contract. Upstream package/manifest/docs/publish surfaces remain excluded. | Non-breaking fork manifest `1.0.2.json` appends top-level commented `prompt_injection` via `configSectionsAdded`. Nested `channel.trusted_context_dirs` / `auto_trust_trellis_symlinks` are template/spec discovery only for customized configs (no duplicate top-level `channel:` append). No upstream `0.6.9.json`. Root dogfood `.version` / hashes / config stay on the post-release dogfood-update path. |
| 2026-08-01 | `v0.6.11` boundary `a82d4d4c` (provenance only) | `1.0.3` | Selective Accept/adapt import of post-0.6.9 regression fixes, Pi model inheritance and `max` thinking, channel terminal/idle reliability, bounded Git probes, UTF-8 hook stdin, tracked platform ownership, and Python 3.9 CI. The reverted per-task workflow feature, upstream release topology, and eager context assumptions remain excluded. | Non-breaking, no-action fork manifest `1.0.3.json`; existing projects run `trellis update` to refresh scripts/templates. No upstream `0.6.10`, `0.6.11`, or `0.7.0-beta.*` manifests. Root dogfood metadata remains unchanged. |
| 2026-08-09 | `v0.6.14` boundary `18c028c2` (provenance only) | `1.0.4` | Selective Accept/adapt import of native Pi session isolation, archived-context validation, verified hook/session identities, shell-ticket bridging, single-inventory configurators, complete memory recall with Grok, and release branch safety. Dead Codex skill copies are removed. Upstream task, dogfood, asset, docs-site, package, and release topology changes remain excluded. | Non-breaking, no-action fork manifest `1.0.4.json`; existing projects run `trellis update` to refresh scripts/templates. No upstream `0.6.12`, `0.6.13`, `0.6.14`, or `0.7.0-beta.2` manifests. Root dogfood metadata remains unchanged. |

When an imported upstream change needs a migration, copy or re-author its
actions under a new fork version manifest. Do not reuse an upstream release
number as a fork compatibility target.

## v0.6.9 Selective Boundary

Authoritative disposition map:
`.trellis/tasks/07-27-sync-upstream-v0-6-9/research/upstream-v0.6.9-assessment.md`.

Upstream tag `v0.6.9` = `12e279a8`. The tag is provenance only; no complete
tag merge or wholesale cherry-pick is performed. Fork target is `1.0.2`.

| Disposition | Upstream area | Fork treatment |
| --- | --- | --- |
| Previously assessed | `bfa7f99d`, `65a83d7d`, `26ca25f8`, `c9011ae0`, `dc68f5a9` (`v0.6.8` range) | Keep adapted Kimi import, CI ordering, and recorded release/topology exclusions. |
| Superseded | `ea399def`, `bc36a0ed` (eager context caps); `f7d8c32f` (binary body handling) | Keep metadata-only referenced sources and UTF-8-byte bounds; binary/NUL fixtures must never inject body bytes. |
| Accept/adapt | `64df8759` (`no-trellis`) | Shared Python `inject-workflow-state` consumers + OpenCode only. Explicit gaps: Pi, OMP, Snow. |
| Accept/adapt | `53a29d41` (script QoL) | Repeatable `add_session` structured flags, task tree orphan/cycle safety, task `meta` create/set. Live/template Python twins stay byte-identical. |
| Accept/adapt | `2d638230` (task schema boundary docs) | Core `schema.ts` owns `task.json` shape; Python owns behavior on that shape. |
| Accept/adapt | `ee4bffcc`, `402653bd` (Codex model keys) | Preserve only top-level `model` and `model_reasoning_effort`; fresh templates use commented hints. |
| Accept/adapt | `3dc7ba07` (Snow) | Class-1 Snow platform under `.snow/`; metadata-only context; verified-progress wording; `/.snow/` ignored. |
| Accept/adapt | `530d2091` (trusted roots) | Shared CLI `context-trust.ts` + OMP mirror; configured roots and narrow top-level Trellis symlink auto-trust. |
| Accept/adapt | `a5374864` (journal union) | Root/template `.gitattributes` journals only; `index.md` stays normal three-way. |
| Accept/adapt | `7df965f0` (Kimi research) | Research dispatch uses writable built-in `coder`; no research→`explore` guidance. |
| Exclude | `4a5a8df3`, `12e279a8` + non-functional churn | Upstream package versions, `0.6.9` manifest, docs-site pointer, task/journal/WeChat churn, publish topology. |

## Deliberately Excluded Surfaces

- Public npm version checks and update notices
- `trellis upgrade` self-installation
- Public npm publishing, dist-tags, visibility checks, and provenance uploads
- Upstream `0.6.8` / `0.6.9` package-version and migration-manifest changes
- The upstream docs-site submodule, `README_CN.md`, and Marketplace gitlink
- Upstream eager referenced-file inlining and `context_injection` config
- Speculative `no-trellis` interception on Pi, OMP, or Snow

The upstream CI build-before-test ordering from `65a83d7d` was already present
in the fork. The upstream manifest/docs-site change `26ca25f8`, package bump
`c9011ae0`, and publish workflow change `dc68f5a9` were evaluated and excluded.
Upstream `4a5a8df3` / `12e279a8` release metadata is re-authored under fork
`1.0.2` only where applicable. The Marketplace remains a vendored directory,
and historical upstream migration manifests remain unchanged.

## v0.6.11 Selective Boundary

Authoritative disposition map:
`.trellis/tasks/archive/2026-08/08-01-sync-upstream-v0-6-11/research/upstream-v0.6.11-assessment.md`.

Upstream tag `v0.6.11` = `a82d4d4c`. The tag is provenance only; no complete
tag merge or wholesale cherry-pick is performed. Fork target is `1.0.3`.

| Disposition | Upstream area | Fork treatment |
| --- | --- | --- |
| Previously assessed | Through `v0.6.9` (`12e279a8`) | Keep the approved `1.0.2` selective import and exclusions. |
| Accept/adapt | `621435d1` | Preserve Python 3.9 task validation, clear only the exact resolved fallback session, and recover saved Codex hook output without eager manifest-body injection. |
| Accept/adapt | `6d8bd3c0`, `a5f81d9a` | Pi per-call and agent model settings precede the invoking session model; `max` is valid at every thinking boundary. |
| Accept/adapt | `13862313`, `5ba35f68` | Codex failures become one terminal error, retry warnings remain non-terminal, per-turn state resets, and completed resident workers still expire when idle. |
| Accept/adapt | `aef8ea56`, `e4ed585e` | Best-effort Git probes use short timeouts, automatic polyrepo inference caps at eight, failed status is not clean, and hook stdin is decoded as UTF-8. |
| Accept/adapt | `c41c8bd7`, `89f25a8e` | Platform detection intersects current private templates with Trellis-owned hashes; CI compiles every tracked Python file on 3.9 and runs fork-namespaced `basedpyright`. |
| Exclude | `c3596dd9`, `c143c260` per-task workflow selection | Keep the stable-line revert of this v0.7 beta feature. |
| Accept/adapt | `c143c260` surviving workflow-spec correction | Record that a normal update preserves a user-owned TDD workflow. |
| Exclude | `c45f12de`, `c94d6fc2`, `76aeae50`, `a82d4d4c` | Re-author release metadata under fork `1.0.3`; do not restore upstream versions, manifests, namespace, docs, publishing, or topology. |

Updating this checkout and rebuilding the CLI are maintainer operations outside
the `trellis` command surface.

## v0.6.14 Selective Boundary

Authoritative disposition map:
`.trellis/tasks/archive/2026-08/08-09-sync-upstream-v0-6-14/research/upstream-v0.6.14-assessment.md`.

Upstream tag `v0.6.14` = `18c028c2`. The tag is provenance only; no complete
tag merge or wholesale cherry-pick is performed. Fork target is `1.0.4`.

| Disposition | Upstream area | Fork treatment |
| --- | --- | --- |
| Accept/adapt | `58f51a04`, `e3c91ba0` | Use native Pi session identity with collision-safe normalization, and remap only validated exact references to archived copies of the same task. |
| Superseded | `82fc41a2`, `57ea914b` | Remove dead Codex skill copies and their unused loader; common templates remain authoritative. |
| Accept/adapt | `c5465d04`, `8ab47a77`, `2e90b149`, `a1d2ae75` | Deduplicate environment exports, retain only verified session identities, generalize shell tickets, prefer vendor roots, tolerate bad hook cwd, and use real host tool matchers. Public update reminders remain excluded. |
| Accept/adapt | `6ddd9412`, `599455b7` | Derive configure and update output from one per-platform managed-file inventory while preserving fork-only transforms and canonical documentation. |
| Accept/adapt | `08d43351` | Recover complete dialogue across compaction, preserve markers and warnings, deduplicate by occurrence, and add zero-native-dependency Grok discovery across Core and CLI. |
| Accept/adapt | `f6f51ffa` | Enforce release branch/type policy, push the explicit current branch, and verify tag reachability while preserving fork filters and staging exclusions. |
| Exclude | `dd442c33`, `43e82239`, `516b34e3`, `cb3d0396`, `7b17052d`, `5f80c9c2`, `2deb5a5f`, `e575dcca`, `370699c1`, `7a821367`, `9aae24cd`, `4ee34b05`, `8102a3eb`, `ede06b9b`, `e4b8bb3b`, `02e6068a`, `18c028c2` | Do not import upstream assets, tasks/workspace records, dogfood regeneration, package versions, migration manifests, docs-site pointers, release topology, or unrelated churn. Re-author applicable compatibility notes under fork `1.0.4`. |
