# Codex Skill Template Audit

## Finding

The 13 files under `packages/cli/src/templates/codex/skills/` are dead package
payload, not installed Codex skills. The upstream `82fc41a2` deletion is safe
to accept after moving the remaining regression assertions to the active
common-template sources.

## Evidence

- `getAllCodexSkills()` scans `codex-skills/`, not `skills/`, and its focused
  test requires an empty result. The `codex-skills/` directory no longer
  exists.
- `configureCodex()` and `collectCodexTemplates()` install active workflow
  skills from `templates/common/` into `.agents/skills/trellis-*`.
- Repository searches find no runtime reader for
  `templates/codex/skills/*`. Only six tests read three files directly.
- Upstream commit `82fc41a2` documents the same root cause and removes the
  loader, dead directory, and obsolete direct-file assertions.

## Fork Modifications

Four dead copies changed after the previous upstream boundary:

| File | Fork change | Active source |
| --- | --- | --- |
| `before-dev/SKILL.md` | Replace obsolete `docs-site` package example with `core` | `common/skills/before-dev.md` has the same body change |
| `brainstorm/SKILL.md` | Add scaffold lifecycle, design/implement contracts, convergence gates, and planning approval rules | `common/skills/brainstorm.md` contains the same fork contracts and additionally retains the first-principles section |
| `check/SKILL.md` | Add verified implementation-progress auditing and evidence reporting | `common/skills/check.md` has the same body change |
| `start/SKILL.md` | Route complex planning through scaffold validation before `task.py start` | `common/commands/start.md` has the same routing contract |

The other nine dead copies have no fork changes after `v0.6.11`.

## Current Use

- User-facing Codex workflow skills are rendered from common templates with
  generated `trellis-*` frontmatter and written under `.agents/skills/`.
- The dead Codex copies are included only as unused package files.
- Direct tests currently give the dead copies artificial significance:
  `regression.test.ts` reads `brainstorm` twice and `start` once;
  `templates/trellis.test.ts` reads `brainstorm` twice and `check` once.

## Recommended Disposition

Accept the upstream deletion of the complete dead directory and remove the
obsolete `getAllCodexSkills()` path. Retarget or remove direct-file assertions
so the tests validate the active common templates and rendered
`.agents/skills/trellis-*` output instead. Preserve all fork planning and
verified-progress contracts in their existing common-template owners.
