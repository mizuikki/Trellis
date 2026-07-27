# Sync upstream to v0.6.9

## Goal

Selectively bring applicable upstream `v0.6.9` behavior into this fork while
preserving fork-owned workflow, bounded-context, verified-progress,
distribution, and repository-topology contracts, then advance the fork source
compatibility version from `1.0.1` to `1.0.2`.

## Background

- The task is tracked at `.trellis/tasks/07-27-sync-upstream-v0-6-9` on
  branch `chore/sync-upstream-v0.6.9`, based on `main` at `079a3b84`.
- Upstream tag `v0.6.9` resolves to `12e279a8`; the shared ancestor is
  `a0d749e9`. The fork has 55 unique commits and the tag has 33.
- The previous `v0.6.8` sync established a selective-import policy and
  adapted Kimi support without merging the release tag.
- A trial merge reports 48 conflict messages across generated/runtime twins,
  workflow contracts, package identity, deleted publishing/docs surfaces,
  and the vendored Marketplace.
- The authoritative commit disposition map is
  `research/upstream-v0.6.9-assessment.md`.

## Requirements

### R1 — Auditable selective-import boundary

Every upstream-only functional area through `v0.6.9` must have exactly one
normalized disposition in the assessment ledger:

- **Previously assessed** — handled by the approved `v0.6.8` sync.
- **Superseded** — the fork already has a stricter/current contract; preserve
  it and add regression evidence where required.
- **Accept/adapt** — import the behavior into current fork owners and tests.
- **Exclude** — do not import the change or topology.

No complete-tag merge or wholesale cherry-pick is allowed.

### R2 — Snow platform

Adapt upstream `3dc7ba07` into the fork's current platform architecture:

- `trellis init --snow` (and upstream alias `--snocli`) creates Snow skills,
  prompt commands, project agents, hooks, and operator guidance under
  `.snow/`.
- Init-time writes and update-time template collection produce identical
  paths and bytes.
- Snow participates in current workflow markers, active-task resolution, and
  sub-agent-capable task-context seeding.
- Snow implement/check agents retain the fork's stable-item-ID,
  verification-evidence, and main-session-only execution-checkbox contract.
- Snow's platform-specific hook implementation preserves the fork's
  metadata-only bounded-context contract: manifest source bodies are never
  eagerly injected, artifacts/indexes are UTF-8-byte bounded, and limit
  notices name the on-disk source to read.
- Root `.gitignore` treats `/.snow/` as generated local runtime state.

### R3 — Per-turn `no-trellis` escape hatch

Port the one-turn skip keyword to the two upstream-supported prompt-visible
runtime families:

- shared Python `inject-workflow-state.py` hook consumers; and
- OpenCode's prompt plugin.

The default keyword is standalone, case-insensitive `no-trellis`; a configured
empty string disables it. The skip affects only that turn's
`<workflow-state>` injection, never SessionStart or sub-agent context.

Pi, OMP, and Snow are explicit coverage gaps for this selective sync: their
current/pinned host paths do not share the accepted upstream implementation.
Do not add speculative prompt interception to those hosts.

### R4 — Python script QoL

Port current-compatible behavior for:

- repeatable `add_session.py --change`, `--test`, and `--next-step` flags,
  with empty sections omitted;
- `task.py list` parent/child rendering with dangling-parent and cycle safety;
  and
- repeatable `task.py create --meta key=value` plus
  `task.py set-meta <task> <key> <value>`.

Live `.trellis/scripts/` copies and canonical package templates must remain
byte-identical for changed files.

### R5 — Codex and Kimi behavior

- Codex regeneration preserves exactly the user-owned top-level
  `model` and `model_reasoning_effort` keys in Trellis agent TOML files while
  all managed prompt fields come from current fork templates.
- Fresh Codex TOML files contain commented model hints without pinning a
  runtime model.
- Kimi research dispatch uses the writable built-in `coder` sub-agent.
  Workflow, bundled `trellis-meta`, generated/local mirrors, Kimi role
  instructions, and tests must contain no remaining
  `trellis-research → explore` guidance.

### R6 — Channel trusted context roots

Port the complete security surface from upstream `530d2091`:

- resolve configured trusted realpaths plus narrow auto-trust for top-level
  `.trellis/tasks` and `.trellis/workspace` symlinks;
- resolve the trust set once in channel spawn and pass it through context and
  agent loaders;
- use one normalized containment predicate for CLI loaders;
- mirror the same contract in the standalone OMP extension; and
- continue rejecting unrelated external paths, traversal, and nested
  attacker-controlled symlinks.

### R7 — Journal merge conflict relief

- Fresh init and update install `.gitattributes` containing only
  `.trellis/workspace/*/journal-*.md merge=union`.
- User-customized `.gitattributes` is not silently clobbered or duplicated.
- `index.md` retains normal three-way merge behavior.
- `add_session.py` emits the documented non-blocking worktree warning only
  when auto-commit is enabled.

### R8 — Preserve fork-only contracts

- Keep referenced manifest files metadata-only and on-demand across shared
  Python, OpenCode, Pi, and OMP runtimes; binary referenced files must not
  inject body bytes or NUL content.
- Preserve verified implementation progress, task scaffolding,
  dogfood-update, stale-hash repair, package namespace, source-only
  distribution, deleted surfaces, and vendored Marketplace topology.
- Synchronize canonical templates and required live source twins without
  changing dogfood deployment metadata.

### R9 — Fork version and provenance

- Advance `@mizuikki/trellis` and `@mizuikki/trellis-core` together to
  `1.0.2`; keep the Core dependency at `workspace:*`.
- Add a non-breaking fork manifest
  `packages/cli/src/migrations/manifests/1.0.2.json`; do not add upstream
  `0.6.9.json`.
- Use `configSectionsAdded` in `1.0.2` to append the top-level commented
  `prompt_injection` section to modified consumer configs when absent.
- Channel's nested trusted-root keys remain template/spec/manifest-note
  discovery: unmodified configs update normally, while customized configs
  add the optional nested keys manually. Do not append a duplicate top-level
  `channel:` section.
- Update `UPSTREAM_SYNC.md` with accepted, superseded, previously assessed,
  and excluded areas plus compatibility impact.

## Acceptance Criteria

- [ ] The assessment ledger gives every upstream-only functional area exactly
  one normalized R1 disposition, and the final diff contains only
  Accept/adapt work plus required fork metadata.
- [ ] `trellis init --snow` produces the documented `.snow/` skills,
  commands, agents, hooks, and guide; update collection is byte-identical;
  Snow seeds task context and its implement/check prompts enforce current fork
  progress-reporting rules.
- [ ] Shared Python hook consumers and OpenCode skip per-turn workflow-state
  injection on a matching default/custom keyword; negative boundary cases,
  disabled configuration, and unaffected SessionStart/sub-agent paths pass.
  Pi, OMP, and Snow are documented—not silently claimed—as unsupported for
  this escape hatch.
- [ ] `add_session.py` structured flags, placeholder omission, task tree
  orphan/cycle fallback, and task metadata create/set behavior are observable
  through CLI integration tests.
- [ ] Codex model keys survive update without preserving unrelated edits;
  fresh files contain commented hints only.
- [ ] Every Kimi dispatch writer routes research through `coder`, and the
  writable research skill persists task-local findings.
- [ ] Trusted configured/top-level symlink roots load through channel and OMP;
  disabled auto-trust, traversal, unrelated external paths, and nested
  malicious symlinks remain rejected.
- [ ] Fresh init and update install the journal-only union rule; a real
  two-branch journal merge keeps both entries while `index.md` still
  conflicts; user `.gitattributes` content is preserved.
- [ ] Binary or oversized manifest references remain metadata-only and
  UTF-8-byte bounded across shared Python, OpenCode, Pi, OMP, and Snow.
- [ ] Package manifests and fork migration metadata resolve to `1.0.2`;
  `prompt_injection` discovery is appended idempotently; no upstream
  `0.6.9.json` manifest exists.
- [ ] Public publishing, `README_CN.md`, and docs-site remain absent;
  Marketplace remains vendored; fork workflow/update/hash-repair behavior and
  required generated twins remain intact.
- [ ] Focused tests, lint, type-check, build, full tests, release preflight,
  and structural invariant checks all pass.
- [ ] `UPSTREAM_SYNC.md` records the `v0.6.9` boundary as provenance only and
  fork target `1.0.2`.

## Out of Scope

- Importing commits newer than upstream `v0.6.9`.
- A complete upstream merge or upstream commit-history preservation.
- Adding `no-trellis` interception to Pi, OMP, or Snow.
- Restoring upstream eager referenced-file inlining or its
  `context_injection` configuration section.
- Publishing or releasing the fork.
- Updating downstream consumer checkouts.
- Updating root dogfood `.trellis/.version`,
  `.trellis/.template-hashes.json`, or `.trellis/config.yaml`; deployment
  remains a separate post-release `dogfood-update`.
- Importing upstream task archives, developer journals, WeChat assets,
  package versions, release manifest, publish workflow, docs-site,
  `README_CN.md`, or Marketplace gitlink.

## Key Decisions

- The user approved the selective-import strategy, fork version `1.0.2`, and
  exclusion of root dogfood deployment.
- The user requested every evidence-backed Workflow review recommendation be
  incorporated into this revision.
- The assessment ledger is the single authoritative disposition map; final
  approval of this revised planning summary also approves that map before
  `task.py start`.
- Canonical/live source twin synchronization is not dogfood deployment:
  required scripts/workflow copies may change, while dogfood version, hashes,
  and project config remain untouched.
