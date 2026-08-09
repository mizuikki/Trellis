# Release Process

> Source-managed release, versioning, and provenance rules for this fork.

## Version Invariants

The CLI and Core packages share one fork compatibility version. The first fork
release is `1.0.0`; upstream release numbers are historical ingress versions,
not fork targets.

| Invariant | Rule |
| --- | --- |
| Shared version | `packages/cli/package.json` and `packages/core/package.json` have the same `version`. |
| Optional Git tag | A tag `v<version>`, when used, matches both package versions. |
| Workspace dependency | CLI source uses `workspace:*` for Core. |
| Migration ownership | New manifests use fork versions; imported upstream migrations are copied or re-authored under the next fork version. |
| Provenance | Every selected upstream import is recorded in `UPSTREAM_SYNC.md`. |

Run the local preflight before a release:

```bash
node packages/cli/scripts/release-preflight.js check-versions
pnpm test
pnpm lint
pnpm typecheck
```

## Source Distribution

This fork is used from a source checkout. It does not publish packages, query
package registries for versions, or provide a self-installing `trellis upgrade`
command. Updating the checkout and rebuilding the CLI are maintainer actions
outside the CLI command surface.

## Release Workflow

`packages/cli/scripts/release.js` runs tests, excludes `.trellis/` from its
pre-release staging sweep, bumps both package manifests atomically, verifies
their equality, and can create a local Git tag. It must not add package-registry
checks or publication steps.

Stable releases (`patch`, `minor`, `major`, and `promote`) must run from
`main`. Prereleases (`beta` and `rc`) must run from a named non-`main` branch.
The script pushes `HEAD` explicitly to that same branch and verifies that the
new tag is reachable from the corresponding remote branch before succeeding.
Branch names, tags, versions, and other runtime-derived Git arguments must be
passed through `execFileSync` argument arrays, never interpolated into commands
executed by a shell. Tests must include a legal branch name containing shell
metacharacters as well as detached, wrong-stable, and wrong-prerelease cases.

The `.trellis/` exclusion is required: repository dogfood state, task files,
workspace drafts, and runtime artifacts must never be swept into a release
commit.

```js
run("git add -A -- ':!.trellis'");
```

## Imported Upstream Changes

Before accepting an upstream change, decide whether it affects generated
consumer files. If it does, add a fork-versioned migration manifest and test a
consumer fixture. Record the upstream commit or area and its compatibility
impact in `UPSTREAM_SYNC.md`.

### v0.6.9 boundary → fork `1.0.2`

- Upstream tag `v0.6.9` (`12e279a8`) is **provenance only**.
- Fork packages advance together to `1.0.2` with CLI Core dependency kept at
  `workspace:*`.
- Author non-breaking `1.0.2.json` for top-level `prompt_injection` discovery;
  do not add upstream `0.6.9.json`.
- Record every normalized disposition (Previously assessed / Superseded /
  Accept/adapt / Exclude) in `UPSTREAM_SYNC.md`.
- Root dogfood `.trellis/.version`, `.trellis/.template-hashes.json`, and
  `.trellis/config.yaml` are not deployment targets of the selective-import
  task; dogfood-update remains a separate post-release operation.

### v0.6.11 boundary → fork `1.0.3`

- Upstream tag `v0.6.11` (`a82d4d4c`) is provenance only; the 15-commit range
  after `v0.6.9` is dispositioned in the task assessment ledger.
- Fork packages advance together to `1.0.3`; Core remains `workspace:*`.
- Author non-breaking, no-action `1.0.3.json`; do not import upstream
  `0.6.10`, `0.6.11`, or `0.7.0-beta.*` manifests.
- Accepted behavior includes post-0.6.9 regressions, Pi model/thinking,
  channel reliability, bounded Git probes, UTF-8 hook stdin, tracked platform
  ownership, and Python 3.9 CI. Fork context, release, and topology contracts
  remain authoritative.
- Root dogfood version, template hashes, and config remain a separate
  post-release deployment step.

### v0.6.14 boundary → fork `1.0.4`

- Upstream tag `v0.6.14` (`18c028c2`) is provenance only; all 29 commits after
  `v0.6.11` are dispositioned in the task assessment ledger.
- Fork packages advance together to `1.0.4`; Core remains `workspace:*`.
- Author non-breaking, no-action `1.0.4.json`; do not import upstream
  `0.6.12`, `0.6.13`, `0.6.14`, or `0.7.0-beta.2` manifests.
- Accepted behavior includes native Pi session isolation, archived-context
  validation, verified hook identities, single-inventory configurators,
  complete memory recall with Grok, and release branch safety. Upstream assets,
  task/workspace records, dogfood metadata, docs-site, packages, and release
  topology remain excluded.
- Root dogfood version, template hashes, and config remain a separate
  post-release deployment step.
