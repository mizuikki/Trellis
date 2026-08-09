# Design - Sync upstream to v0.6.14

## Boundary

The task ports selected behavior from the 29 commits after upstream `v0.6.11`
through `v0.6.14`. The upstream tag is provenance only. The assessment ledger
owns the exhaustive disposition map; implementation uses upstream patches as
semantic references and edits the fork's current owners.

Accepted surfaces are Pi isolation, archived-context validation, hook/session
identity fixes, dead Codex payload cleanup, platform configurator convergence,
complete memory recall with Grok, release branch safety, focused tests, specs,
and fork `1.0.4` metadata. Fork workflow/context semantics, package namespace,
source-only distribution, public-topology deletions, vendored Marketplace, and
root dogfood deployment metadata do not change.

## Selective Import Mechanism

Each ledger row is handled as one of:

1. **Accept/adapt**: port the smallest coherent behavior into current owners and
   adapt upstream tests to fork contracts.
2. **Superseded**: accept cleanup only after proving the active fork contract is
   owned elsewhere, as with the dead Codex skill copies.
3. **Exclude**: add no upstream file; represent relevant release notes only in
   fork provenance and the `1.0.4` manifest.

No upstream merge commit or bulk cherry-pick is created. Canonical package
templates are edited first. Required root live copies are synchronized only
where the repository has an explicit parity contract; version, hashes, config,
tasks, and journals are not treated as deployment targets.

## Runtime and Data Flows

### Session identity

Pi derives the main context key from the native session manager, preserves
receiver binding, and adds a digest where normalization can collide. Ambient
singleton state must not override the native window identity; explicit child
context forwarding remains valid.

For shell-hosted platforms, a pre-tool hook resolves the repository, extracts
the real command shape, and writes a short-lived neutral ticket containing the
vendor session identity. `task.py` consumes a fresh, same-repository,
matching-subcommand ticket and otherwise degrades rather than guessing.
Vendor-specific project variables precede shared compatibility aliases.

Archived JSONL context remapping remains inside `task_context.py`: only an entry
whose path names the same live task can bind to its archived counterpart. The
owner validates resolved containment and regular-file constraints before
returning metadata; it does not introduce a parallel path utility or load file
bodies eagerly.

### Platform configuration

Each platform exposes one `Map<relative path, template content>` through
`collect<Platform>Templates()`. Normal platforms configure by rendering and
writing that map. Platforms with non-file residual behavior wrap the same map:
Codex preserves user model keys and creates its custom-skill directory, Claude
retains statusline behavior, and ZCode retains its console notice. Update/hash
collection reads the identical map, removing the duplicated file inventory.

Shared rendering and Python-command rewriting stay in the existing shared
configurator boundary. No new platform registry or second template schema is
introduced.

### Memory recall

Core adapters read persisted dialogue as the recall corpus. Compaction entries
become markers and recovery sources rather than destructive accumulator resets.
Recovered copies are deduplicated by occurrence-aware identity so legitimate
repeated turns remain. Encrypted or unavailable content yields structured
warnings rather than silent completeness claims.

Grok is another Core adapter behind the existing `mem` API. Core owns discovery,
parsing, cleaning, filtering, projects, search, context, extract, and warnings;
the CLI owns argv/platform choices and presentation. Loose event validation
stays local to adapters and uses runtime field guards rather than a new native
or schema dependency.

## Contracts

- CLI and Core versions are `1.0.4`; CLI depends on Core with `workspace:*`.
- `1.0.4.json` is fork-owned, non-breaking, and has no migration actions.
- Upstream tags and versions appear only as provenance.
- Changed Python/template twins remain byte-identical where parity is required.
- Durable state writes keep existing atomic-write and containment guarantees.
- Common templates remain the single active owner of Codex workflow skills.
- Core `mem` stays terminal-agnostic and is exposed only through its existing
  explicit package subpath.

## Risks, Compatibility, and Failure Modes

- The configurator refactor touches all platforms. A clean textual application
  can still regress residual behavior or hash ownership, so equivalence is
  checked per platform before relying on the full suite.
- Session IDs and hook payloads differ across vendors. Missing or ambiguous
  evidence continues to degrade safely; unsupported guessed variables are not
  retained for apparent compatibility.
- Pi has substantial fork-only logic. Replacing the extension wholesale would
  remove bounded context and model/thinking behavior, so only identity mechanics
  are ported into the current file.
- Full recall intentionally increases returned turns. Tests must distinguish
  legitimate repeats from replay duplicates and prove warnings for partial
  recovery; this is an API behavior expansion, not a formatting-only change.
- Release orchestration can create tags and push. Validation inspects/tests its
  branch decisions without running a real release; the implementation preserves
  the fork's source-only and staging exclusions.

Rollback keeps the selective areas separable: revert runtime/template changes,
configurator convergence, memory changes, and release metadata as coherent
groups. Never roll back by restoring an upstream tag or lowering root dogfood
metadata.

## Test Strategy

Use upstream regression intent with fork-owned fixtures. Cover each narrow
runtime fix first, prove all-platform configure/collect parity and Python
rewrite behavior, then test the Core memory vertical slice and CLI wiring.
Finish with full repository gates, exact twin comparisons, version/provenance
checks, and a changed-path audit against the exclusion ledger.
