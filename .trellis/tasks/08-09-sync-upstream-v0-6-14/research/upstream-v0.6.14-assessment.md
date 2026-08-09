# Research: Upstream v0.6.14 selective-sync assessment

- Query: Account for every upstream commit in `v0.6.11..v0.6.14`, classify
  each functional area for this fork, and recommend a conflict-aware import
  strategy for fork version `1.0.4`.
- Scope: mixed
- Date: 2026-08-09

## Findings

### Boundary and conflict evidence

- Previous assessed boundary: upstream `v0.6.11` at `a82d4d4c`; the prior
  selective import is fork `1.0.3`.
- Target boundary: upstream `v0.6.14` at `18c028c2`. Intermediate release tags
  are `v0.6.12` at `516b34e3` and `v0.6.13` at `7a821367`.
- GitHub's compare API reports exactly 29 commits in the range. The commits run
  from `dd442c33` (authored 2026-07-31 UTC) through `18c028c2` (authored
  2026-08-06 UTC).
- The current PRD records 219 changed files, 51 paths that conflict or fail in
  a trial three-way application of the incremental range, and 116 conflict
  records across 93 unique paths for a direct tag merge
  (`.trellis/tasks/08-09-sync-upstream-v0-6-14/prd.md:9`). These metrics make a
  merge or wholesale cherry-pick an unnecessarily broad conflict-resolution
  exercise.
- The fork policy explicitly makes upstream tags provenance-only semantic
  sources and requires fork-versioned manifests (`UPSTREAM_SYNC.md:25`,
  `UPSTREAM_SYNC.md:73`). The user approved `1.0.4` for this boundary.

### Functional-area disposition

| Area and explicit SHA(s) | Disposition | Fork treatment |
| --- | --- | --- |
| Pi native session isolation: `58f51a04` | Accept/adapt | Make `sessionManager.getSessionId()` authoritative, bind method calls to their receiver, hash lossy-normalized IDs to prevent collisions, remove ambient main-session `TRELLIS_CONTEXT_ID` precedence, and delete singleton pointer adoption. Preserve the fork's bounded-context reader, model inheritance, `max` thinking, and explicit child-context forwarding. Keep live/template Pi twins aligned; exclude the commit's archived task and workspace journal. |
| Archived task-context validation: `e3c91ba0` | Accept/adapt | Remap only exact same-task historical `.trellis/tasks/<name>/...` JSONL entries to the archive copy, reject traversal/symlink escape, and leave unrelated entries rooted at the repository. Preserve JSONL bytes and the fork's metadata-only, UTF-8-byte-bounded context contract. |
| Dead Codex skill copies and loader: `82fc41a2`, `57ea914b` | Superseded | Accept removal because active Codex workflow skills already come from common templates. Remove the unused `getAllCodexSkills()` path and retarget direct-file tests to common sources/rendered `.agents/skills/trellis-*`; retain fork planning and verified-progress text in the active owners. The detailed audit is `.trellis/tasks/08-09-sync-upstream-v0-6-14/research/codex-skill-template-audit.md:3`. |
| SessionStart env-file/parity fixes: `c5465d04` | Accept/adapt, with exclusion | Accept last-effective-export deduplication for `CLAUDE_ENV_FILE`, test env scrubbing, and byte-parity coverage for live/template Python trees. Exclude the public installed-version lookup/update reminder because this fork deliberately has no registry version checks or public update notices (`UPSTREAM_SYNC.md:51`; `.trellis/spec/cli/backend/release-process.md:30`). |
| Session identity audit records: `cb3d0396` | Exclude | This SHA contains upstream planning tasks/research only. Use its conclusions through the executable follow-up commits; do not import its task records. |
| Invented platform env variables: `8ab47a77` | Accept/adapt | Remove session-variable names unsupported by their hosts and keep only verified native variables/aliases plus explicit `TRELLIS_CONTEXT_ID`. Preserve fork additions only where there is current evidence, notably Snow's documented native ID. Keep live/template `active_task.py` identical. |
| Dogfood regeneration: `7b17052d` | Exclude | Do not import upstream live platform files, `.trellis/.version`, config, hashes, or task records. Apply accepted template changes to canonical owners; root dogfood deployment remains a separate operation. |
| Six-platform shell-ticket bridge: `2e90b149` | Accept/adapt | Generalize the existing Cursor ticket writer/reader to Gemini, Qoder, CodeBuddy, Droid, Trae, and ZCode; read both top-level and `tool_input.command` payloads; derive identity from install roots; write a neutral ticket directory while reading the legacy Cursor directory during the transition. Bind hook registration to `SHARED_HOOKS_BY_PLATFORM` and preserve ambiguity-to-degraded behavior. |
| Cursor dogfood hook sync: `5f80c9c2` | Exclude | The canonical shell-ticket behavior is covered by `2e90b149`; this SHA only deploys a generated live Cursor copy plus hashes/task records. |
| Single-description configurators: `6ddd9412` | Accept/adapt | Move each platform's managed file set into one `collect<Platform>Templates()` map consumed by init and update. Preserve fork-only platform behavior, Codex model-key preservation, Snow/Kimi details, neutral shared-skill rendering, tracked-hash ownership, and Python rewrite parity. Adapt rather than replace the registry wholesale. |
| Stale shipped architecture/session docs: `599455b7` | Accept/adapt, with exclusion | Update canonical `trellis-meta`, OpenCode, shared-hook, spec, and tests to describe the post-refactor owners; remove dead `OPENCODE_RUN_ID` behavior. Generate only required tracked mirrors from canonical templates. Exclude upstream live dogfood files, template hashes, and task records. |
| `0.6.13` release manifest: `2deb5a5f` | Exclude | Do not add upstream `0.6.13.json`. Re-author applicable compatibility notes under fork `1.0.4`; upstream's manifest has no migration actions. |
| `0.6.13` release preparation: `e575dcca` | Exclude | The submodule reachability instructions, docs-site pointer, upstream manifest wording, namespace, and public release topology do not match this source-managed fork. |
| Pre-release repository churn: `370699c1` | Exclude | Do not import upstream workspace journals or the unrelated `.codegraph/` ignore entry. |
| Upstream `0.6.13` package bump: `7a821367` | Exclude | Keep `@mizuikki/*`, synchronized fork version `1.0.4`, and CLI Core dependency `workspace:*`; never write upstream `0.6.13`. |
| Release branch safety: `f6f51ffa` | Accept/adapt | Port the fail-fast detached/wrong-branch guard and post-push reachability check into the fork release orchestrator, while retaining `@mizuikki/*`, `.trellis/` staging exclusion, source-managed release rules, and no docs/publication logic. Do not import the docs-site pointer in this SHA. |
| Shared `CLAUDE_PROJECT_DIR` alias and hook/tool-name fixes: `a1d2ae75` | Accept/adapt | Detect vendor-specific project variables before the shared Claude alias; fall back from bogus hook cwd such as `/` to process cwd; use real CodeBuddy, Trae, and Qoder tool matchers. Keep template/test parity and the fork's session-key contracts. |
| Full `trellis mem` recall and Grok: `08d43351` | Accept/adapt | Treat persisted dialogue as the recall corpus instead of resetting to the last compacted context window; preserve compaction markers, occurrence-aware deduplication, explicit encrypted/unrecoverable-content warnings, and existing noise filtering. Add zero-native-dependency Grok JSONL discovery and wire it through Core, CLI platform filters, projects, search, context, extract, and tests. Exclude the commit's task records and corpus-specific research artifacts. |
| `0.6.14` manifest and changelog: `9aae24cd`, `8102a3eb` | Exclude | Do not add upstream `0.6.14.json`. Re-author relevant non-breaking notes in fork `1.0.4`; the upstream manifest has no migration actions. |
| Docs-site pointers: `4ee34b05`, `e4b8bb3b`, `02e6068a` | Exclude | Do not restore the deleted docs-site topology or alter root dogfood `.trellis/.version`. |
| Backfilled beta manifest: `ede06b9b` | Exclude | Do not import upstream `0.7.0-beta.2.json` into the fork's stable compatibility line. |
| Upstream `0.6.14` package bump: `18c028c2` | Exclude | Keep fork package identity and set both fork packages to `1.0.4`; never write upstream `0.6.14`. |
| WeChat asset refresh: `dd442c33` | Exclude | Release/community asset churn is unrelated to fork behavior and explicitly outside the PRD. |
| `0.6.12` release metadata: `43e82239`, `516b34e3` | Exclude | Do not import docs-site, `0.6.12.json`, or upstream package versions. Record the adapted Pi behavior under fork `1.0.4`. |

### Commit-by-commit freeze (29/29)

Grouping above is semantic; this table keeps every SHA explicit and ordered.

| # | SHA | Upstream subject | Disposition |
| ---: | --- | --- | --- |
| 1 | `dd442c33` | docs: refresh WeChat community QR code (#509) | Exclude |
| 2 | `58f51a04` | fix(pi): isolate Trellis context by native session (#513) | Accept/adapt code/tests; Exclude task/workspace records |
| 3 | `43e82239` | chore(release): prepare v0.6.12 | Exclude |
| 4 | `516b34e3` | 0.6.12 | Exclude |
| 5 | `e3c91ba0` | fix(cli): validate archived task context paths (#519) | Accept/adapt |
| 6 | `82fc41a2` | chore(templates): remove unused codex skills directory | Superseded dead copies; accept deletion |
| 7 | `57ea914b` | chore(templates): drop dead getAllCodexSkills loader | Superseded dead loader; accept deletion |
| 8 | `c5465d04` | fix(hooks): stop env-file bloat and surface the update reminder | Accept/adapt env/parity; Exclude update reminder |
| 9 | `cb3d0396` | chore(task): session identity audit across 21 platforms | Exclude records |
| 10 | `8ab47a77` | fix(scripts): drop invented platform session env var names | Accept/adapt code/tests; Exclude task records |
| 11 | `7b17052d` | chore(dogfood): regenerate platform config from templates | Exclude |
| 12 | `2e90b149` | feat(hooks): generalize the shell-ticket session bridge to six platforms | Accept/adapt code/tests; Exclude task records |
| 13 | `5f80c9c2` | chore(dogfood): sync cursor shell-ticket hook after migrate | Exclude |
| 14 | `6ddd9412` | refactor(configurators): describe each platform's file set once | Accept/adapt code/spec/tests; Exclude upstream task records |
| 15 | `599455b7` | fix(skills): correct shipped docs that describe deleted machinery | Accept/adapt canonical sources/tests; Exclude dogfood/hash/task records |
| 16 | `2deb5a5f` | chore(release): add 0.6.13 migration manifest | Exclude; re-author fork metadata |
| 17 | `e575dcca` | chore(release): prepare v0.6.13 | Exclude |
| 18 | `370699c1` | chore: pre-release updates | Exclude |
| 19 | `7a821367` | 0.6.13 | Exclude |
| 20 | `f6f51ffa` | fix(release): refuse to release from the wrong branch | Accept/adapt release safety; Exclude docs-site |
| 21 | `a1d2ae75` | fix(hooks): stop hosts that set CLAUDE_PROJECT_DIR being detected as claude | Accept/adapt |
| 22 | `08d43351` | feat(mem): recover conversations hidden behind compaction; add Grok | Accept/adapt code/tests; Exclude task/research records |
| 23 | `9aae24cd` | chore(release): add 0.6.14 migration manifest | Exclude; re-author fork metadata |
| 24 | `4ee34b05` | chore(release): point docs-site at v0.6.14 changelog | Exclude |
| 25 | `8102a3eb` | chore(release): plain-language changelog for 0.6.14 | Exclude; re-author relevant fork notes |
| 26 | `ede06b9b` | chore(release): backfill the 0.7.0-beta.2 manifest | Exclude |
| 27 | `e4b8bb3b` | chore(release): point docs-site at updated mem-recall page | Exclude |
| 28 | `02e6068a` | chore(release): point docs-site at updated mem-recall page | Exclude |
| 29 | `18c028c2` | 0.6.14 | Exclude |

### Current fork code patterns that constrain adaptation

- Package identity is already fork-owned: CLI is `@mizuikki/trellis@1.0.3`,
  Core is `@mizuikki/trellis-core@1.0.3`, and the source dependency is
  `workspace:*` (`packages/cli/package.json:2`,
  `packages/cli/package.json:54`, `packages/core/package.json:2`). Advance both
  to `1.0.4`; do not transplant any upstream version.
- Pi currently lets ambient `TRELLIS_CONTEXT_ID` win and still contains
  singleton pointer adoption
  (`packages/cli/src/templates/pi/extensions/trellis/index.ts.txt:964`,
  `packages/cli/src/templates/pi/extensions/trellis/index.ts.txt:1011`). Port
  the native-session identity fix into this fork-expanded extension rather
  than overwriting the file.
- Archived context validation currently resolves every JSONL entry as
  `repo_root / file_path`
  (`packages/cli/src/templates/trellis/scripts/common/task_context.py:133`,
  `packages/cli/src/templates/trellis/scripts/common/task_context.py:168`). The
  upstream archive binding is additive, but must retain metadata-only manifests.
- Configurator file ownership is duplicated between per-platform configure
  functions and the central collection registry
  (`packages/cli/src/configurators/index.ts:222`,
  `packages/cli/src/configurators/index.ts:624`). The upstream convergence is
  desirable, but Codex model-key preservation is a fork contract
  (`packages/cli/src/configurators/codex.ts:120`) and must wrap the collected
  map before write/hash comparison.
- The active Codex workflow path is the common neutral renderer into
  `.agents/skills/` (`packages/cli/src/configurators/codex.ts:145`); the empty
  platform loader loop at `packages/cli/src/configurators/codex.ts:167` is the
  removable dead path.
- Current memory extraction reconstructs the post-compaction working window:
  Codex clears `turns` at a compacted event
  (`packages/core/src/mem/adapters/codex.ts:167`) and Claude replaces history
  with one summary turn (`packages/core/src/mem/adapters/claude.ts:142`). The
  requested behavior is a deliberate recall-contract change, not a cosmetic
  adapter addition. Current public source kinds also omit Grok
  (`packages/core/src/mem/types.ts:10`; `packages/cli/src/commands/mem.ts:68`).
- The fork release script already excludes `.trellis/` from its broad staging
  sweep (`packages/cli/scripts/release.js:74`) and uses fork package names
  (`packages/cli/scripts/release.js:71`). Any upstream branch-safety port must
  preserve both.

### Recommended selective-import strategy

1. Freeze the 29-SHA ledger and structural exclusions first. Add checks that no
   upstream `0.6.12`, `0.6.13`, `0.6.14`, or `0.7.0-beta.2` manifest, package
   namespace, docs-site/gitlink, asset, task, workspace, or dogfood metadata is
   introduced.
2. Port narrow behavioral fixes before the configurator refactor: Pi isolation;
   archive-path validation; env/session identity cleanup; shell-ticket bridge;
   vendor-before-Claude detection and actual tool matchers. Update canonical
   template plus mandatory live twin together and add focused regression tests.
3. Remove the superseded Codex skill directory/loader and retarget tests to the
   active common/rendered owners. This reduces the configurator refactor's
   conflict surface without losing fork prompt contracts.
4. Adapt `6ddd9412` platform by platform, preserving every fork-only transform.
   For each platform, prove `configure` output and `collectPlatformTemplates()`
   output are byte-identical before moving to the next platform. Apply
   `599455b7` only after the new ownership model exists.
5. Port memory recall as a coherent Core/CLI vertical slice: shared types and
   warnings, each existing adapter, Grok adapter, dispatch/project/search
   wiring, then CLI filters and integration tests. Preserve zero-native-
   dependency policy and verify occurrence-aware deduplication and explicit
   partial-recall warnings.
6. Adapt release branch safety separately from upstream release metadata.
   Advance both fork packages to `1.0.4`, keep `workspace:*`, and author a
   non-breaking fork `1.0.4.json`. The upstream `0.6.13` and `0.6.14`
   manifests contain no migration actions, and the dead Codex directory was
   never installed, so a no-action manifest is sufficient unless implementation
   reveals a consumer-file cleanup need.
7. Run focused suites after each area, then the complete fork gates: Python
   live/template byte parity and 3.9 compilation, configurator/template parity,
   Core and CLI tests, build, lint, and typecheck. Inspect the final changed-path
   set against the exclusion list before recording `v0.6.14` provenance in
   `UPSTREAM_SYNC.md`.

### Files found

- `UPSTREAM_SYNC.md` - authoritative fork baseline, prior selective boundaries,
  and deliberately excluded release/distribution surfaces.
- `.trellis/tasks/archive/2026-08/08-01-sync-upstream-v0-6-11/research/upstream-v0.6.11-assessment.md`
  - previous boundary ledger and semantic-port strategy.
- `.trellis/tasks/08-09-sync-upstream-v0-6-14/prd.md` - current requirements,
  conflict metrics, and exclusion boundary.
- `.trellis/tasks/08-09-sync-upstream-v0-6-14/research/codex-skill-template-audit.md`
  - evidence that the old Codex skill copies and loader are dead.
- `packages/cli/src/templates/pi/extensions/trellis/index.ts.txt` and
  `.pi/extensions/trellis/index.ts` - canonical/live Pi extension twins.
- `.trellis/scripts/common/task_context.py` and
  `packages/cli/src/templates/trellis/scripts/common/task_context.py` - live and
  packaged task-context validation twins.
- `packages/cli/src/configurators/` - platform init/update ownership and the
  fork's platform-specific transforms.
- `packages/core/src/mem/` and `packages/cli/src/commands/mem.ts` - current
  post-compaction memory model and CLI platform surface.
- `packages/cli/scripts/release.js` - fork release orchestration and staging
  exclusions.

### Related specs

- `.trellis/spec/cli/backend/release-process.md` - fork versions, provenance,
  source distribution, and `.trellis/` release exclusion.
- `.trellis/spec/cli/backend/platform-integration.md` - platform identity,
  hook/template parity, and task-context contracts.
- `.trellis/spec/cli/backend/configurator-shared.md` - common rendering,
  neutral shared-skill output, and configure/collect parity.
- `.trellis/spec/cli/backend/commands-mem.md` - memory adapters, cleaning,
  compaction, project routing, and zero-native-dependency expectations.
- `.trellis/spec/cli/backend/migrations.md` - fork-versioned manifest ownership
  and safe consumer-file cleanup.
- `.trellis/spec/cli/unit-test/index.md` - Vitest and full quality-gate
  expectations.

### External references

- GitHub compare, upstream `v0.6.11...v0.6.14` (queried 2026-08-09):
  https://github.com/mindfold-ai/Trellis/compare/v0.6.11...v0.6.14
- Upstream target tag `v0.6.14` (`18c028c2`, 2026-08-06 UTC):
  https://github.com/mindfold-ai/Trellis/tree/v0.6.14
- Pi session isolation (`58f51a04`):
  https://github.com/mindfold-ai/Trellis/commit/58f51a04a2fd2583519b6d4be7d632c18179289d
- Archive path validation (`e3c91ba0`):
  https://github.com/mindfold-ai/Trellis/commit/e3c91ba019a4ed4668ec92729b6f3a57d5e00b1e
- Configurator convergence (`6ddd9412`):
  https://github.com/mindfold-ai/Trellis/commit/6ddd94125465cafe57206dc8fa6d8df733608ac0
- Full memory recall and Grok (`08d43351`):
  https://github.com/mindfold-ai/Trellis/commit/08d43351044eee01155dac9779c45bc0285fea97

## Caveats / Not Found

- Local refs include `v0.6.11` but did not include local `v0.6.12`-`v0.6.14`
  tags during research. Commit enumeration, tag targets, dates, and file lists
  were therefore verified against the upstream GitHub API/raw commit patches;
  no local upstream ref was updated.
- The 51-path incremental and 116-record/93-path direct-merge conflict metrics
  are established planning evidence from the current PRD. This research did
  not rerun a merge simulation because its scope permits writing only this
  artifact and forbids repository-changing Git operations.
- Upstream host observations for some shell-ticket platforms were test/config
  based rather than verified against every installed vendor CLI. Keep the
  registry-derived regression matrix and treat missing native-host confirmation
  as residual platform risk.
- `f6f51ffa` is functionally valuable but touches release orchestration. Its
  port should be reviewed against this fork's exact branch policy before code
  is changed; the upstream docs-site and public publication assumptions are not
  transferable.
