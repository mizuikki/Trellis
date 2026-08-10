# Normalize Windows shell cwd before root discovery

## Goal

Ensure the shared pre-shell hook can discover a Trellis project on Windows when
the host supplies `cwd` in MSYS, Cygwin, or WSL mount syntax, so session shell
tickets are not silently skipped.

## Background

- CodeRabbit identified the missing normalization while reviewing PR #13.
- `packages/cli/src/templates/shared-hooks/inject-shell-session-context.py`
  currently passes the payload `cwd` directly to `Path`, which misinterprets
  `/c/...`, `/cygdrive/c/...`, and `/mnt/c/...` on native Windows Python.
- The adjacent shared `session-start.py` already defines the required
  conservative Windows-shell path normalization behavior.
- The affected hook template is distributed to Cursor, Gemini, Qoder,
  CodeBuddy, Droid, Trae, and ZCode.

## Requirements

- Normalize a non-empty payload `cwd` before constructing its `Path` candidate
  for Trellis-root discovery.
- Support MSYS/Git Bash (`/c/...`), Cygwin (`/cygdrive/c/...`), and WSL mount
  (`/mnt/c/...`) drive paths on Windows.
- Preserve native Windows paths, non-Windows paths, malformed/unrecognized
  values, candidate ordering, and the existing `os.getcwd()` fallback.
- Keep normalization behavior consistent with the shared session-start hook;
  avoid a divergent second path contract.
- Add regression coverage that fails when a supported shell path is passed
  directly to native Windows `Path` handling.

## Acceptance Criteria

- [x] On Windows, each supported shell path form is converted to the expected
  drive-letter path before `_find_trellis_root` receives it.
- [x] An already-native Windows drive path remains unchanged.
- [x] Non-Windows execution leaves all input path forms unchanged.
- [x] If payload `cwd` is absent or does not locate a project, root discovery
  still falls back to `os.getcwd()` and tolerates `os.getcwd()` raising
  `OSError`.
- [x] Shared-hook tests cover the normalization and fallback behavior, and the
  repository lint, typecheck, build, and test suites pass.

## Out of Scope

- Changing package versions, release tags, or migration manifests.
- Manually editing generated root dogfood hook copies or template hashes; a
  deployment update remains a separate operation.
- Refactoring unrelated session-start or platform detection behavior.
