# Design - Sync upstream to v0.6.11

## Boundary

The task selectively imports applicable behavior from upstream commits after
`v0.6.9` through tag `v0.6.11`. The upstream tag is provenance only. The
assessment ledger owns the exhaustive disposition map; implementation uses
upstream patches as semantic references and edits current fork owners.

Accepted surfaces are the v0.6.10 regression fixes, Pi model/thinking behavior,
channel terminal/idle handling, bounded Git probes, UTF-8 hook stdin, tracked
platform detection, Python CI, tests, specs, provenance, and fork release
metadata. The existing context model, workflow lifecycle, package namespace,
source-only distribution, deleted upstream surfaces, and Marketplace topology
do not change.

## Selective Import Mechanism

For each ledger row:

1. Previously assessed rows receive no duplicate implementation.
2. Accept/adapt rows are ported into the current owner with upstream tests
   adapted to fork contracts and package names.
3. Superseded rows retain the fork mechanism and add regression evidence when
   needed.
4. Excluded rows receive structural checks preventing accidental import.

No upstream merge commit or cherry-pick is created. Canonical package templates
remain authoritative; tracked live copies change only where repository parity
contracts require them. Root dogfood deployment metadata stays at `1.0.2`.

## Runtime Contracts

### Python scripts and hooks

`common/git.py` absorbs the optional timeout so context callers do not
reimplement subprocess handling. `session_context.py` applies short timeouts to
best-effort probes and caps inferred child repositories before collecting any
polyrepo status. Normal Git operations remain unbounded.

`active_task.py` deletes only the context file actually selected by resolution.
If resolution is ambiguous or invalid, deletion is a no-op. The change remains
in the existing task/session owner and does not add a new utility module.

Hook stdin reconfiguration is a small guarded boundary operation placed in the
three canonical templates and synchronized to the three tracked live hook
copies. It must not change stdout envelopes or bounded-context behavior.

### Pi

The Pi extension derives the invoking model from the extension context as
`provider/id`. Model precedence is per-call, then agent config, then invoking
session. Thinking precedence remains per-call, model suffix, agent config,
agent suffix, then inherited session thinking. `max` joins the existing finite
thinking-level set at every parser/schema boundary. The canonical template and
root live extension stay byte-identical.

### Channel

The Codex adapter keeps a per-turn terminal-error guard. Failed
`turn/completed` and non-retrying top-level errors emit one `error`; retrying
errors emit warning progress; a new outbound turn resets the guard. Existing
supervisor terminal-event ownership remains unchanged.

The idle timer stops only for cancellation, active shutdown, or child exit.
A previously recorded turn-terminal event does not disable the resident
worker's idle cleanup timer.

### Platform ownership detection

`getConfiguredPlatforms(cwd)` intersects the loaded template-hash manifest with
each platform's current collected template paths under its private config root.
This prevents native directories and shared `.agents/skills` from being treated
as Trellis installations. The only path-based compatibility fallback is a
legacy Windsurf workflow whose filename is Trellis-namespaced.

All existing consumers of `getConfiguredPlatforms` receive the same ownership
decision: reporting, init/re-init, update/pruning, and uninstall planning.

## Release and Repository Contracts

The two fork packages advance together to `1.0.3`; Core remains a
`workspace:*` dependency. `1.0.3.json` is a non-breaking, no-action manifest
that tells consumers to run `trellis update` for refreshed scripts/templates.
Upstream stable and beta manifests are not copied.

`UPSTREAM_SYNC.md` records the boundary and disposition summary. Specs are
updated only where accepted behavior changes executable contracts. Public
publishing/docs gitlinks and upstream task/workspace records remain absent.

## Risks and Rollback Strategy

- Hash-based platform detection has broad callers. Tests must cover every
  platform, native-directory false positives, shared-root false positives,
  legacy Windsurf, re-init, update, reporting, and uninstall behavior.
- Pi's fork extension contains additional bounded-context behavior. Port only
  model/thinking semantics and assert live/template parity to avoid replacing
  fork logic with the shorter upstream file.
- Hook changes span canonical and live copies. Exact `cmp` checks prevent
  partial synchronization.
- CI must use `@mizuikki/trellis`, not the upstream package name.
- Before commit, rollback is path-scoped to the task base `e1c18500`. After
  commit, revert the selective-sync commit set together; do not lower or deploy
  dogfood metadata as part of rollback.

## Test Strategy

Adapt the upstream focused regression tests for each behavior, add fork-only
assertions for bounded context, namespace, topology, and twin parity, then run
the full CLI/Core gates. Structural checks verify excluded files, manifests,
conflict markers, package identity, Marketplace topology, and unchanged root
dogfood metadata.
