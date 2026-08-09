# Upgrade root dogfood deployment to 1.0.4

## Goal

Upgrade this repository's self-hosted Trellis deployment from fork version
`1.0.3` to the already released source version `1.0.4`, using the reviewed
`dogfood-update` preview/apply workflow so generated deployment files and hash
metadata stay consistent with their canonical templates.

## Background

- `.trellis/.version` currently records deployed version `1.0.3`.
- `packages/cli/package.json` and `packages/core/package.json` both declare
  source version `1.0.4`, and the release version preflight passes.
- The repository contract keeps root dogfood deployment separate from the
  source release task.
- `trellis dogfood-update --migrate` generates and validates an isolated patch;
  `trellis dogfood-update --apply <preview-manifest>` applies only that reviewed
  patch when the source commit, tree, versions, patch path, and patch digest
  still match.

## Requirements

- Build the local `1.0.4` CLI before creating the deployment preview.
- Generate the upgrade through `dogfood-update --migrate`; do not edit managed
  deployment copies or `.trellis/.version` by hand.
- Review the generated patch before applying it and reject unexpected changes,
  especially changes to protected task, workspace, backlog, spec, or user-owned
  configuration content.
- Apply the exact reviewed preview manifest without changing the source state
  between preview and apply.
- Keep package versions at `1.0.4`; this task changes deployment state, not the
  already released source version.

## Acceptance Criteria

- [x] The reviewed dogfood preview reports deployed version `1.0.3` and target
  version `1.0.4`.
- [x] The applied patch contains only expected self-hosted deployment files and
  deployment metadata; protected task/workspace/backlog/spec content and
  user-owned configuration remain unchanged.
- [x] `.trellis/.version` records exactly `1.0.4` after applying the preview.
- [x] CLI and Core package manifests remain aligned at `1.0.4`, and
  `release-preflight.js check-versions` passes.
- [x] The dogfood preview's built-in `lint`, `typecheck`, `build`, and `test`
  quality gates pass before a patch is accepted.
- [x] The resulting staged diff is reviewed and contains no preview manifest,
  temporary worktree, backup, credential, or other local-only artifact.

## Verification Record

- Preview source commit: `3849e742a900074e382fa0949beae3b5456dd696`.
- Preview target: `1.0.4`; applied patch contains 10 expected deployment files.
- Built-in preview gates passed: `pnpm lint`, `pnpm typecheck`, `pnpm build`,
  and `pnpm test`.
- Post-apply checks passed: package version preflight, staged diff check, and
  protected-path preservation check.

## Out of Scope

- Changing product source code, package versions, or migration manifests.
- Publishing packages, creating a release tag, or synchronizing additional
  upstream changes.
- Refactoring the dogfood update workflow or modifying unrelated deployment
  files.
