# Add verified implementation progress tracking

## Goal

Make execution progress for complex Trellis tasks durable, resumable, and trustworthy. Each `implement.md` checklist item should only become complete after its work is implemented and its item-level verification passes, without allowing delegated or parallel workers to race while editing the shared plan.

## Background

- The current `implement.md` scaffold uses Markdown checkboxes and describes ordered, checkable work.
- The Phase 2 workflow and implement-agent templates read `implement.md`, but they do not require progress to be written back.
- Artifact readiness checks file shape and the scaffold sentinel; it does not parse or enforce checklist completion.
- Mainstream spec-driven tools persist progress per implementation item, while general coding agents commonly keep structured execution state separate from planning artifacts.
- Trellis supports inline execution, platform sub-agents, and channel workers, so progress ownership must remain deterministic when work is delegated or parallelized.

## Requirements

- Treat the checklist in `implement.md` as the durable, human-readable progress record for complex tasks.
- Give each new executable checklist item a stable identifier that an implementer can report without relying on ambiguous prose matching.
- In inline mode, the executing main agent must mark an item complete immediately after the item is implemented and its declared verification passes.
- In sub-agent and channel modes, workers must report the item identifier, outcome, and verification evidence; the supervising main session is the sole writer that marks shared checklist items complete.
- Partially implemented, blocked, skipped without authorization, or unverified items must remain incomplete and be reported explicitly.
- If a later check invalidates an item's evidence or implementation, the main session must reopen that item until it is fixed and reverified.
- The final quality check must compare checked items with the implementation and verification evidence, and must report unchecked required items.
- Keep workflow guidance, planning guidance, platform implement/check agents, channel-runtime agents, generated dogfood files, and regression tests semantically aligned.
- Preserve compatibility with existing plans that lack stable identifiers and with PRD-only lightweight tasks.

## Key Decision

The first release is a prompt/template contract backed by regression tests. It does not add a structured progress store, synchronization command, task schema field, or machine-enforced archive gate. New stable item identifiers and a single-writer ownership rule preserve a forward path to machine-managed progress later.

## Out of Scope

- A general-purpose project-management UI.
- Inferring completion solely by scanning the codebase.
- Allowing multiple workers to edit the same `implement.md` concurrently.
- Adding `progress.json`, `progress.jsonl`, progress commands, or task-state migrations in this release.
- Changing archived task history.

## Acceptance Criteria

- [x] A newly deployed Trellis workflow explicitly defines verification-gated checklist progress for Phase 2.
- [x] New `implement.md` scaffolds demonstrate stable checklist item identifiers and item-level verification references.
- [x] Inline execution marks only verified checklist items complete in `implement.md`.
- [x] Delegated and parallel workers return stable item IDs and evidence without directly mutating the shared checklist; the main session owns completion writes.
- [x] Blocked, partial, and failed-verification items remain unchecked and are visible in reports.
- [x] The final check detects unchecked required work, reopens invalidated items, and does not treat a checkbox alone as proof of implementation.
- [x] Existing lightweight tasks without `implement.md` and legacy plans without stable item IDs continue to work without migration.
- [x] Fresh-init, update-managed, and generated platform artifacts carry consistent instructions, including channel-runtime agent definitions.
- [x] Regression tests cover the complete managed implement/check agent inventory and the workflow progress contract.
- [x] Focused tests, lint, type-check, and the relevant test suite pass.

## Technical Notes

- For a legacy checklist item without an ID, agents may quote the exact checklist text in reports; this compatibility fallback is not added to new scaffolds.
- Prompt-contract tests prove that required instructions are shipped consistently. They do not claim to prove model compliance at runtime.
- Machine-managed structured progress remains a future option if Trellis later needs independent worker writes, query APIs, or archive enforcement.
