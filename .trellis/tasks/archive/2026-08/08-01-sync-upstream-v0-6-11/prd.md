# Sync upstream to v0.6.11

## Goal

Selectively bring applicable upstream `v0.6.10` and `v0.6.11` behavior into
this fork while preserving fork-owned workflow, bounded-context, release, and
repository-topology contracts. Advance the fork compatibility version from
`1.0.2` to the next non-breaking patch, `1.0.3`.

## Background

- Branch `chore/sync-upstream-v0.6.11` starts from `main` at `e1c18500`.
- Upstream tag `v0.6.11` resolves to `a82d4d4c`; the last assessed boundary,
  `v0.6.9`, resolves to `12e279a8`.
- The new range contains 15 commits. The fork and tag share ancestor
  `a0d749e9` and currently have 62 fork-only and 48 upstream-only commits.
- A trial merge reports 81 conflicts across fork-owned templates, scripts,
  platform integrations, package identity, deleted publishing/docs surfaces,
  and the vendored Marketplace. The tag is therefore a semantic source, not a
  merge target.
- `research/upstream-v0.6.11-assessment.md` is the authoritative disposition
  ledger for the upstream range.

## Requirements

### R1 - Auditable selective-import boundary

Every upstream commit or functional area from `v0.6.9..v0.6.11` must have one
documented disposition: Previously assessed, Accept/adapt, Superseded, or
Exclude. No complete-tag merge or wholesale cherry-pick is allowed.

### R2 - Post-v0.6.9 regression fixes

- Preserve Python 3.9 compatibility in task-context validation.
- Clear the exact resolved fallback session while preserving ambiguous or
  malformed session state.
- Make Codex implement/check/research prompts recover truncated native hook
  output before using the normal marker/fallback path, without restoring eager
  manifest body injection.

### R3 - Pi sub-agent behavior

- Inherit the invoking Pi session model only after per-call and agent-level
  model choices.
- Support `max` thinking consistently in model suffix parsing, agent defaults,
  tool input validation, process arguments, and the tracked live/template
  extension pair.

### R4 - Channel reliability

- Convert failed Codex turns and non-retrying app-server errors into one
  terminal channel error, keep retrying errors visible as warnings, suppress
  duplicate terminal errors, and reset the guard for the next turn.
- Keep the supervisor idle timeout active after completed turns while still
  suppressing it during shutdown or after child exit.

### R5 - Python and hook runtime safety

- Bound best-effort Git context probes, cap inferred child repositories, skip
  automatic polyrepo status collection when the cap is exceeded, and preserve
  failed-probe state.
- Decode hook-host stdin as UTF-8 independently of the process locale in the
  shared sub-agent/shell hooks and Claude statusline template.
- Keep every changed canonical/live Python twin byte-identical.

### R6 - Platform detection and Python CI

- Detect configured platforms from the intersection of current platform
  templates and Trellis-owned template hashes under each private config root;
  native platform directories and shared skill files alone must not activate a
  platform.
- Preserve the narrow legacy Windsurf-to-Devin fallback only for
  Trellis-namespaced workflow files.
- Make CI react to all tracked Python changes, compile all tracked Python files
  with Python 3.9, and run the existing `basedpyright` check using the fork
  package namespace.

### R7 - Preserve fork-only contracts

Keep metadata-only bounded context, verified implementation progress,
task-scaffolding gates, dogfood-update separation, stale-hash repair, the
`@mizuikki` namespace, source-only distribution, deleted public docs/publish
surfaces, and the vendored Marketplace. The reverted upstream per-task workflow
library remains excluded; only its surviving workflow-spec correction applies.

### R8 - Fork version and provenance

- Advance CLI and Core together to `1.0.3` and keep the Core dependency at
  `workspace:*`.
- Add a non-breaking fork manifest `1.0.3.json` with no migration actions; do
  not add upstream `0.6.10.json`, `0.6.11.json`, or `0.7.0-beta.*.json`.
- Update `UPSTREAM_SYNC.md` and executable specs for the accepted boundary.
- Do not update root dogfood `.trellis/.version`, template hashes, or config.

## Acceptance Criteria

- [ ] The assessment ledger accounts for all 15 new upstream commits and the
  final diff contains only accepted/adapted behavior plus fork metadata.
- [ ] Python 3.9 task validation, fallback session cleanup, and Codex saved-hook
  recovery have focused regression coverage.
- [ ] Pi inherits the parent model at the correct precedence and supports
  `max` thinking in both canonical and live extensions.
- [ ] Codex channel failures surface exactly once, retry warnings remain
  non-terminal, state resets between turns, and completed workers still expire
  through the idle guard.
- [ ] Git probes and polyrepo discovery are bounded; UTF-8 hook input works
  under a non-UTF-8 locale; changed Python twins match byte-for-byte.
- [ ] Platform reporting/update/init/uninstall detection relies on
  Trellis-owned tracked templates and rejects native-directory false positives.
- [ ] CI compiles every tracked Python file on Python 3.9 and runs
  `basedpyright` with valid JSON configuration.
- [ ] CLI/Core/manifest resolve to fork `1.0.3`; provenance names upstream
  `v0.6.11`; upstream release/beta manifests remain absent.
- [ ] Focused tests, lint, Python lint, type-check, build, full tests, release
  preflight, twin parity, and topology/exclusion checks pass.
- [ ] Root dogfood version/hash/config files are unchanged from `e1c18500`.

## Out of Scope

- A complete merge or wholesale cherry-pick of upstream `v0.6.11`.
- Importing upstream per-task workflow selection; it was reverted from the
  stable line and remains a `v0.7` beta feature.
- Publishing, tagging, opening a pull request, or updating downstream consumer
  checkouts.
- Restoring upstream package namespace, public publish workflow,
  `README_CN.md`, docs-site gitlink, Marketplace gitlink, upstream task
  archives, journals, or beta/release manifests.
- Deploying the new source version into root dogfood metadata.

## Key Decisions

- Follow the established selective-import policy in `UPSTREAM_SYNC.md` rather
  than merging the release tag.
- Treat the upstream fixes as one non-breaking fork patch release, `1.0.3`.
- Port upstream behavior into current fork owners and tests; fork contracts win
  wherever the upstream patch assumes a different context, release, or
  repository topology.
