# Upstream v0.6.11 Assessment

## Repository Evidence

- Fork planning base: `e1c18500` on `main`.
- Previous assessed boundary: `v0.6.9` at `12e279a8`.
- Target upstream tag: `v0.6.11` at `a82d4d4c`.
- Shared ancestor: `a0d749e9`.
- Divergence at assessment time: 62 fork-only commits and 48 upstream-only
  commits; 15 commits are new after the assessed `v0.6.9` boundary.
- `git cherry main v0.6.11` reports no patch-equivalent upstream commit because
  prior imports were adapted rather than cherry-picked verbatim.
- `git merge-tree --write-tree main v0.6.11` reports 81 conflict messages
  across fork-owned templates/scripts, package identity, deleted publish/docs
  surfaces, and Marketplace topology.

## Authoritative Disposition Map

| Upstream commit or area | Disposition | Fork treatment |
| --- | --- | --- |
| Through `v0.6.9` (`12e279a8`) | Previously assessed | Keep the approved v0.6.9 selective import and exclusions; do not re-import ancestry. |
| `621435d1` - Python 3.9 task validation | Accept/adapt | Remove unsupported nested multiline f-strings in current task-context twins and retain exact warning text tests. |
| `621435d1` - fallback session cleanup | Accept/adapt | Delete only the exact resolved session context; preserve ambiguous, malformed, or unresolved files. |
| `621435d1` - Codex truncated hook recovery | Accept/adapt | Add saved-output-first recovery to current fork agent prompts while keeping metadata-only manifest indexes and on-demand reads. |
| `621435d1` - upstream task archives | Exclude | Do not import upstream task/workspace records; adapt only executable fixes, tests, and current specs. |
| `6d8bd3c0`, `a5f81d9a` - Pi model/thinking | Accept/adapt | Add invoking-model fallback and `max` thinking to the fork extension without replacing its bounded-context implementation. |
| `13862313` - Codex channel failures | Accept/adapt | Port failed-turn/non-retry error classification, warning progress, terminal deduplication, and per-turn reset. |
| `5ba35f68` - supervisor idle timeout | Accept/adapt | Do not let a prior terminal-event marker suppress resident-worker idle cleanup; retain shutdown/exit guards. |
| `aef8ea56` - bounded Git context probes | Accept/adapt | Add optional timeout at the Git wrapper, short probe timeouts, an eight-repository inference cap, overflow warning, and failed-state preservation. |
| `e4ed585e` - UTF-8 hook stdin | Accept/adapt | Guardedly reconfigure stdin in canonical sub-agent/shell/statusline templates and required live twins. |
| `c3596dd9`, reverted by `c143c260` - per-task workflow library | Exclude | Stable v0.6.11 intentionally removes this v0.7 beta feature; do not import intermediate files, schema, command, or task/workspace churn. |
| `c143c260` - surviving workflow spec correction | Accept/adapt | Correct the existing TDD workflow example to say a later normal `trellis update` preserves the user-owned workflow. |
| `c41c8bd7` - Trellis-owned platform detection | Accept/adapt | Use current collected templates plus hashes under private config roots; retain only Trellis-namespaced legacy Windsurf detection. |
| `89f25a8e` - Python 3.9 CI/typecheck | Accept/adapt | Trigger on all Python files, compile tracked scripts on 3.9, run `basedpyright` through `@mizuikki/trellis`, and set valid JSON Pyright config to 3.9. |
| `c45f12de`, `c94d6fc2`, `76aeae50`, `a82d4d4c` - upstream release metadata | Exclude | Re-author applicable changelog/provenance under fork `1.0.3`; do not import upstream stable/beta manifests, versions, namespace, or docs-site pointer. |

## Commit-by-Commit Freeze

| SHA | Subject | Disposition |
| --- | --- | --- |
| `621435d1` | fix: resolve post-0.6.9 task and Codex regressions (#477) | Accept/adapt functional fixes; Exclude archived task churn |
| `c45f12de` | chore: prepare v0.6.10 release (#480) | Exclude; re-author fork metadata |
| `c94d6fc2` | 0.6.10 | Exclude upstream version |
| `6d8bd3c0` | fix(pi): inherit parent model for subagents (#494) | Accept/adapt |
| `13862313` | fix(channel): surface Codex turn failures (#495) | Accept/adapt |
| `5ba35f68` | fix(channel): enforce idle timeout after completed turns (#496) | Accept/adapt |
| `aef8ea56` | fix(scripts): bound polyrepo Git context scan (#497) | Accept/adapt |
| `e4ed585e` | fix(hooks): decode stdin as UTF-8 (#498) | Accept/adapt |
| `c3596dd9` | feat(workflow): per-task workflow selection (#467) | Exclude; reverted before release |
| `a5f81d9a` | fix(pi): support max thinking for subagents (#499) | Accept/adapt |
| `c41c8bd7` | fix(cli): detect Trellis-owned platform configs (#501) | Accept/adapt |
| `89f25a8e` | ci: validate all Python scripts on 3.9 (#502) | Accept/adapt |
| `c143c260` | revert: keep per-task workflow selection on beta (#504) | Exclude reverted feature; Accept/adapt surviving spec correction |
| `76aeae50` | chore(release): prepare v0.6.11 (#505) | Exclude; re-author fork metadata |
| `a82d4d4c` | 0.6.11 | Exclude upstream version |

Counts: 15 new commits are fully covered by the table. Mixed commits are split
by functional area so no accepted behavior is hidden behind excluded repository
churn.

## Fork Constraints

- Pre-task packages are `@mizuikki/trellis@1.0.2` and
  `@mizuikki/trellis-core@1.0.2`; the CLI Core dependency is `workspace:*`.
- Public publishing, `README_CN.md`, and docs-site are absent.
- Marketplace is a vendored directory, not a gitlink.
- Referenced context sources stay metadata-only and UTF-8-byte bounded.
- Verified-progress prompts, planning gates, task scaffolding, stale-hash
  repair, and fork workflow semantics remain authoritative.
- Root dogfood is stamped `1.0.2`; `.trellis/.version`,
  `.trellis/.template-hashes.json`, and `.trellis/config.yaml` do not change in
  this task.

## Import Strategy

Use upstream commits as semantic sources. Port the smallest applicable behavior
into current owners, adapt upstream tests, preserve all surrounding fork
contracts, and use structural checks for excluded release/topology surfaces.
No merge or cherry-pick of the release tag is performed.
