# Implement - Verified implementation progress tracking

## Ordered Checklist

- [x] I-001 Update the canonical planning contract and scaffold so new `implement.md` items have stable IDs and item-level verification references. Verify with the task scaffold integration/template tests.
- [x] I-002 Update full Phase 2 guidance and both in-progress workflow-state variants for verification-gated progress, main-session write ownership, blocked-item behavior, and reopening invalidated items. Verify with focused workflow-state regressions.
- [x] I-003 Update every managed platform implement/check role plus channel-runtime roles, then synchronize tracked dogfood-generated copies. Verify with a complete-inventory role-contract regression.
- [x] I-004 Audit fresh-init and update collection paths so the changed source templates reach every configured platform without introducing a migration or runtime state writer. Verify with existing platform/template integration coverage.
- [x] I-005 Run the final full-scope quality pass, confirm checked-item evidence and remaining-item reporting, and run the repository validation commands below.

## Validation

Run focused checks while implementing:

```bash
pnpm --filter @mizuikki/trellis exec vitest run test/scripts/task-scaffold.integration.test.ts
pnpm --filter @mizuikki/trellis exec vitest run test/regression.test.ts
pnpm --filter @mizuikki/trellis exec vitest run test/templates/trellis.test.ts
```

Run the final validation gate:

```bash
pnpm lint
pnpm typecheck
pnpm test
```

Pass criteria:

- every focused and full-suite command exits zero;
- every managed implement/check role is covered by the progress-contract regression;
- source templates and tracked dogfood twins contain the same role semantics;
- no structured progress file, command, task schema field, archive gate, or migration is introduced.

## Rollback

Revert the workflow, planning, role-template, dogfood, and test changes made by this task. Because the release does not add a persisted schema or migration, no user-data rollback is required.

## Task-specific Exit Criteria

- All acceptance criteria in `prd.md` are satisfied.
- No required checklist item remains unchecked.
- The final check confirms that each checked item has implementation and verification evidence.
- Any platform that cannot preserve the common ownership and reporting contract blocks completion rather than shipping mixed semantics.
