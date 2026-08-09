# Sync upstream to v0.6.14

## Goal

Selectively adapt applicable upstream `v0.6.12` through `v0.6.14` behavior
into fork compatibility release `1.0.4` while preserving fork-owned workflow,
release, package, context, and repository-topology contracts.

## Background

- The previous selective-sync boundary is upstream `v0.6.11`, recorded under
  fork compatibility version `1.0.3`.
- Upstream `v0.6.11..v0.6.14` contains 29 commits and changes 219 files.
- A trial three-way application of the incremental range conflicts or fails on
  51 paths. A direct tag merge reports 116 conflict records across 93 unique
  paths, so the tag remains a semantic source rather than a merge target.
- `research/upstream-v0.6.14-assessment.md` is the authoritative 29-commit
  disposition ledger. `research/codex-skill-template-audit.md` proves that the
  deleted Codex-specific skill copies are unused package payload.

## Requirements

### R1 - Auditable selective-import boundary

Every upstream commit or functional area from `v0.6.11` through `v0.6.14`
must retain one explicit disposition in the assessment ledger. No complete-tag
merge or wholesale cherry-pick is allowed.

### R2 - Session and task-context correctness

- Adapt Pi native-session isolation without replacing the fork's bounded
  context, parent-model inheritance, `max` thinking, or child forwarding.
- Validate archived task-context paths by remapping only exact same-task
  historical entries, rejecting traversal and symlink escape, and preserving
  metadata-only UTF-8-byte-bounded context loading.

### R3 - Hook and session-identity reliability

- Deduplicate the last effective `CLAUDE_ENV_FILE` context export and scrub the
  host env file from tests, without restoring public registry update notices.
- Remove invented session-variable names, retain verified aliases, and keep
  Snow's supported identity behavior.
- Extend the shell-ticket bridge to its six upstream platforms, prefer vendor
  identity over the shared Claude alias, tolerate bogus hook cwd values, and
  accept the real CodeBuddy, Qoder, and Trae tool names.

### R4 - Remove dead Codex skill payload

Delete the unused `templates/codex/skills/` copies and empty loader. Retarget
direct-file tests to active common templates or rendered
`.agents/skills/trellis-*` output, retaining all fork planning and
verified-progress contracts in their active owners.

### R5 - Single-source platform configuration

Adapt the upstream `collect<Platform>Templates()` model so init and update use
one managed file map per platform. Preserve fork-only Codex model-key handling,
Snow and Kimi behavior, neutral shared-skill rendering, tracked-hash ownership,
Python command rewriting, and residual platform actions that cannot be
represented as files.

### R6 - Complete memory recall

Adapt compacted-history recovery and Grok session support across Core and the
CLI. Preserve existing dialogue cleaning, phase boundaries, public Core/CLI
separation, zero-native-dependency policy, and explicit warnings for encrypted
or unrecoverable content.

### R7 - Fork release safety and versioning

- Adapt wrong-branch and post-push reachability guards to the fork release
  script while preserving fork package filters, `.trellis/` staging exclusion,
  and source-only distribution.
- Advance CLI and Core together to `1.0.4`, keep the CLI Core dependency at
  `workspace:*`, add a non-breaking no-action `1.0.4` manifest, and record
  upstream `v0.6.14` provenance in `UPSTREAM_SYNC.md` and executable specs.

### R8 - Fork contract and topology preservation

Keep canonical templates and required tracked live twins consistent. Do not
import upstream package names or versions, upstream manifests, tasks, journals,
assets, docs-site/Marketplace gitlinks, publishing surfaces, or root dogfood
version/hash/config deployment state.

## Acceptance Criteria

- [x] AC1: The assessment ledger accounts for all 29 commits and the final diff
  contains only accepted/adapted behavior, required tests/specs, and fork
  `1.0.4` metadata. (R1, R8)
- [x] AC2: Pi isolation, archive-path validation, env/session identity, shell
  tickets, vendor detection, and tool matchers have focused regression coverage
  while fork context semantics remain intact. (R2, R3)
- [x] AC3: The dead Codex skill directory and loader are absent; tests validate
  active common/rendered owners and verified-progress text remains covered. (R4)
- [x] AC4: Every platform's init output and collected update map remain
  equivalent after rendering; configured-platform ownership and custom residual
  behavior remain covered. (R5)
- [x] AC5: Core/CLI tests prove full compacted recall, occurrence-aware
  deduplication, warnings, Grok discovery, filtering, projects, search, context,
  extract, and phase behavior. (R6)
- [x] AC6: Release safety checks are present; CLI, Core, manifest, dependency,
  and provenance agree on fork `1.0.4`. (R7)
- [x] AC7: Full lint, Python lint/3.9 checks, typecheck, build, tests, release
  preflight, twin parity, diff hygiene, and exclusion checks pass. (R2-R8)

## Out of Scope

- Directly merging or wholesale cherry-picking upstream `v0.6.14`.
- Publishing, tagging, opening a pull request, or deploying root dogfood
  metadata.
- Importing upstream planning tasks, journals, community assets, documentation
  submodules, Marketplace gitlinks, or release-only churn.
