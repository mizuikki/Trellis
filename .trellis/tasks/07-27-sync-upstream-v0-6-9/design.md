# Design - Sync upstream v0.6.9

## Boundary

This task selectively imports applicable behavior through upstream tag
`v0.6.9` (`12e279a8`) and prepares fork source version `1.0.2`.
`research/upstream-v0.6.9-assessment.md` owns the exhaustive disposition map.
Upstream commits are semantic sources; no merge commit or wholesale
cherry-pick is created.

The accepted surface covers Snow, prompt injection, Python script QoL,
Codex/Kimi behavior, channel trusted roots, journal merge handling,
generated/runtime twins, tests, specs, provenance, and fork release metadata.
Current fork behavior wins where upstream conflicts with metadata-only bounded
context, verified progress, dogfood-update, task scaffolding, stale-hash
repair, namespace, or source-only distribution.

Root dogfood `.trellis/.version`, `.trellis/.template-hashes.json`, and
`.trellis/config.yaml` remain unchanged. Public publishing, upstream package
versions/manifest, task/journal churn, `README_CN.md`, docs-site, and
Marketplace gitlink remain excluded.

## Selective Import Flow

For every ledger row:

1. **Previously assessed:** verify the prior decision remains present; write no
   duplicate implementation.
2. **Superseded:** keep the fork mechanism and add a named regression test for
   the upstream failure mode.
3. **Accept/adapt:** port the behavior into current owners, explicitly
   port/adapt upstream tests, and add fork-only assertions.
4. **Exclude:** add structural checks that prevent accidental import.

Canonical package templates are authoritative. Required live source twins are
synchronized only when repository tests define byte parity. This twin sync is
separate from dogfood deployment metadata.

## Prompt and Bounded-Context Contracts

### `no-trellis` host matrix

| Runtime | Decision | Mechanism |
| --- | --- | --- |
| Shared Python prompt hooks | Implement | Read `prompt_injection.skip_keyword` through current Python config owner and exit with empty injection before expensive work. |
| OpenCode | Implement | Mirror the same standalone-word, case-insensitive match in its prompt-visible plugin. |
| Pi | Explicit gap | Preserve upstream's raw-prompt/cache-stability limitation; document and do not register speculative input interception. |
| OMP | Explicit gap | Not part of accepted upstream implementation; OMP changes in this task are only trusted-root and bounded-context regression work. |
| Snow | Explicit gap | Pinned `3dc7ba07` Snow hook set is imported without extending skip-keyword semantics. |

Empty keyword disables skipping. SessionStart and sub-agent context never
consult the keyword.

### Superseded context caps and binary safety

The fork keeps its metadata-only model: referenced manifest files/directories
contribute bounded metadata indexes, never body bytes. Task artifacts remain
UTF-8-byte bounded with path-bearing notices. Add binary/NUL regression
fixtures for shared Python, OpenCode, Pi, OMP, and Snow; the assertion is that
the body marker/NUL never appears and an on-disk path remains discoverable.

Do not add upstream `context_injection` config or eager truncation behavior.

## Python Script and Journal Ownership

`add_session.py` and `task.py` keep CLI routing in their current modules and
reuse existing shared task/config/storage owners. No new shallow common module
is introduced for one-off parsing. New CLI shapes and orphan/cycle states are
probe-tested through canonical templates.

`.gitattributes` is a generated root file:

```text
template gitattributes.txt
  -> fresh init write
  -> update collect/analyze/write
  -> root source .gitattributes
```

Only journals receive `merge=union`; `index.md` remains derived and
conflict-capable. `commands/update.ts` is a shared seam with Codex key
preservation, so journal and Codex tests must run together before final
validation.

## Codex and Kimi

Codex's configurator parses only `model` and `model_reasoning_effort` from an
existing Trellis agent TOML and reinserts them into the freshly rendered
current-fork template after `sandbox_mode`. Every other key/body stays managed
and follows normal conflict behavior. Fresh templates show commented hints.

Kimi research persistence is a multi-writer contract:

- `.kimi-code/skills/trellis-research/SKILL.md` uses writable `coder`;
- canonical/live `.trellis/workflow.md` dispatch prose uses `coder`;
- canonical bundled `trellis-meta` platform-map/agent references use `coder`;
- tracked `.agents`, `.claude`, and `.cursor` trellis-meta mirrors stay
  consistent; and
- tests grep the managed source/mirror set to reject remaining
  `trellis-research`/`explore` pairings.

## Snow Architecture

Snow is a **class-1 capability implemented by Snow-specific hooks**, not by
copying the shared hook bundle. The port updates:

- `AITool`/flags/data registry, Commander option, and `InitOptions`;
- `PLATFORM_FUNCTIONS`, managed/detection directories, configurator helpers,
  configure/collect byte parity, and template reader;
- Snow skills, commands, agents, hooks, guide, and focused executable hook
  tests;
- workflow platform marker lists and dispatch protocol;
- Python `active_task` Snow identity and task-store
  `_SUBAGENT_CONFIG_DIRS` for context-manifest seeding;
- trellis-meta platform documentation and registry invariants; and
- root `/.snow/` ignore rule.

No Python `cli_adapter` run/resume entry is added without a pinned supported
Snow command contract.

Snow agent bodies combine Snow-native tools/routing with current fork
stable-ID, outcome, verification-evidence, and main-session-only checkbox
wording. Snow's `write-trellis-context.py` is adapted from upstream to the
fork metadata-only and UTF-8-byte-limit contract rather than accepted
verbatim.

Immediately after the Snow port, verify Marketplace remains a normal vendored
directory and no `marketplace~*` path exists.

## Channel Trusted-Root Security

`context-trust.ts` owns:

- `resolveTrustedRoots(cwd)` — configured root realpaths plus narrow
  top-level Trellis symlink targets;
- `isInsideRoot(real, root)` / `isInsideAnyRoot(real, roots)` — one
  separator-safe normalized containment predicate.

`spawn.ts` resolves roots once and passes them to `context-loader.ts` and
`agent-loader.ts`. All candidate and root values use realpaths before
comparison. Invalid configured roots warn and are skipped. Disabling
auto-trust leaves only cwd and explicit roots.

The OMP extension is standalone and mirrors the same parser/containment
semantics. Tests cover configured roots, auto-trusted top-level symlinks,
disabled auto-trust, macOS `/tmp` normalization, Windows-compatible configured
paths, traversal, unrelated external files, and nested malicious symlinks.

## Config, Version, and Provenance

The template adds:

- optional nested channel trusted-root keys; and
- top-level commented `prompt_injection`.

Manifest `1.0.2` is non-breaking with no file migration actions. It includes:

```json
{
  "configSectionsAdded": [
    {
      "file": ".trellis/config.yaml",
      "sentinel": "prompt_injection:",
      "sectionHeading": "Per-turn prompt injection"
    }
  ]
}
```

The nested channel keys are described in manifest notes/specs instead of
misusing the top-level append mechanism. Package manifests move together to
`1.0.2`; the lockfile changes only if dependency resolution changes.
`UPSTREAM_SYNC.md` records provenance and all normalized dispositions.

## Risks, Compatibility, and Failure Modes

- **Fork regressions from broad conflict resolution:** semantic imports and
  exclusion assertions prevent restored publish/docs/submodule surfaces.
- **Mixed context contracts:** Snow and binary fixtures must satisfy the fork
  metadata-only limits before release.
- **Snow registration omissions:** compile-time option assertions, registry
  invariants, task-store seeding, workflow marker tests, and configure/collect
  parity cover parallel registries.
- **Snow progress-contract drift:** tests assert stable ID, outcome,
  verification evidence, and single-writer checkbox language.
- **Trusted-root escape:** one CLI predicate plus full negative symlink matrix;
  OMP mirror receives equivalent executable tests.
- **Codex/Kimi template overwrite:** preserve exactly two Codex keys and grep
  all Kimi dispatch writers after synchronization.
- **Config duplication:** only append the new top-level prompt section;
  nested channel keys remain manual for customized configs.
- **Version/dogfood drift:** explicit `1.0.2` assertions and baseline diffs for
  root dogfood metadata/config.

Rollback before commit restores task-owned diff paths to `079a3b84` and
removes new files. After commit, revert the selective-sync/release commit set
together. No consumer or dogfood rollback is required because neither update
is applied.

## Test Strategy

Every executable item creates/ports its named test files before running its
Verify command. Focused suites cover prompt hosts, metadata-only binary
behavior, Python CLI behavior, Codex/Kimi writers, Snow registration/hooks,
trusted-root CLI+OMP security, and journal init/update/real merges. Final gates
run registry invariants, migration tests, all concrete twin comparisons,
lint, type-check, build, full tests, release preflight, and topology/dogfood
assertions.
