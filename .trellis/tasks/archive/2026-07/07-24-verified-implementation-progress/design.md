# Design - Verified implementation progress tracking

## Boundaries

This release changes the authored and deployed prompt contract for complex-task execution. It covers:

- the canonical `implement.md` scaffold and planning guidance;
- Phase 2 workflow instructions and workflow-state breadcrumbs;
- all managed platform implement/check agent templates;
- the platform-neutral channel runtime implement/check agents;
- corresponding dogfood-generated files in this repository;
- focused regression and scaffold tests.

It does not add a progress parser, state file, task schema field, synchronization command, archive gate, hook writer, or migration. `implement.md` remains the only durable progress record, and lightweight PRD-only tasks remain unchanged.

## Mechanism

### Stable checklist references

New implementation plans use stable identifiers such as `I-001`, `I-002`, and so on. Each executable item includes or references a reproducible item-level verification condition. The scaffold demonstrates the contract, while the brainstorm guidance explains it without turning headings or IDs into a runtime-parsed schema.

Legacy plans remain valid. When a legacy item has no stable ID, a worker reports the exact checklist line so the main session can identify it without rewriting the whole plan first.

### Completion ownership

The main session owns every execution-checkbox write to `implement.md` during execution:

- Inline mode: the main session implements, runs the item's declared verification, and changes only that item from `[ ]` to `[x]`.
- Platform sub-agent mode: the implement worker does not edit `implement.md`; it returns item IDs, outcomes, and verification evidence. The main session reconciles the report and marks verified items.
- Channel mode: channel workers follow the same report-only rule. The supervising main session consumes their messages and remains the sole checklist writer.

An item stays unchecked when work is partial, blocked, skipped without authorization, or verification fails. If later review shows that a checked item is unsupported, the main session changes it back to `[ ]` until the defect is fixed and verification passes again.

### Quality-check contract

Check agents review both directions:

1. Every `[x]` required item must be supported by implementation and verification evidence.
2. Every remaining `[ ]` required item must be reported as unfinished unless it is explicitly out of the current approved scope.

Check agents may fix product code, but they do not directly edit the shared checklist. They report invalidated and newly verified item IDs to the main session, which performs the reconciliation.

### Prompt delivery

The full Phase 2 instructions define the detailed behavior. The compact `in_progress` and `in_progress-inline` workflow-state blocks retain the ownership and verification reminder because they are the per-turn enforcement channel. Platform role templates repeat only worker-specific responsibilities required when task context is pulled or injected without the full main-session workflow.

Source templates remain authoritative. The repository's installed `.trellis/` and platform files are updated as dogfood twins where they are tracked, following existing source/generated synchronization rules.

## Flow

```text
reviewed implement.md item
        |
        v
inline main session OR delegated worker implements item
        |
        v
item-level verification runs
        |
        +-- fail/blocked/partial --> keep [ ] and report reason
        |
        +-- pass ---------------> worker reports ID + evidence
                                      |
                                      v
                              main session marks [x]
                                      |
                                      v
                         check agent audits code + evidence
                                      |
                   +------------------+------------------+
                   |                                     |
              evidence valid                      evidence invalid
                   |                                     |
              keep [x]                       main session reopens [ ]
```

## Contracts

- New checklist ID format: `I-` followed by a zero-padded sequence, for example `I-001`.
- Completion evidence: the item-specific command/check performed and its pass result; prose such as "done" alone is insufficient.
- Worker report: item ID or exact legacy checklist line, outcome, verification evidence, and blocker/failure reason when applicable.
- Write ownership: only the supervising main session edits execution checkboxes.
- Compatibility: no reader rejects an existing `implement.md` because IDs or checkboxes are absent; these remain prompt conventions, not a parsed runtime schema.

## Alternatives Considered

### Machine-managed structured progress

A structured store and synchronization command would enable deterministic transitions, querying, and archive gates. It was deferred because it would require a new source-of-truth decision, concurrency control, old-task initialization, corruption handling, task lifecycle integration, migrations, and substantially broader tests.

### Let every worker edit `implement.md`

This is simpler for a single worker but unsafe for parallel execution. Concurrent read-modify-write operations can overwrite unrelated checkbox changes, so delegated workers remain report-only.

### Keep progress only in host-native todo tools

Host todo state is useful during one session but is not portable across platforms or reliably committed with task artifacts. It cannot replace the repository-owned `implement.md` record.

## Risks, Compatibility, and Failure Modes

- Agents can still ignore a prompt contract. Contract tests verify delivery, while final check guidance reduces but cannot eliminate runtime non-compliance.
- Repeated role text can drift across platforms. A complete-inventory regression test must assert the role-specific clauses in every managed implement/check template, including channel agents.
- Legacy checklist lines may be ambiguous. Exact-line reporting is the compatibility fallback; new plans avoid the problem with stable IDs.
- A worker report can be lost or incomplete. The main session must not infer success or mark the item without evidence.
- User edits to task artifacts remain protected. No updater migration rewrites existing task plans.

Rollback is prompt-only: revert the workflow, planning, agent-template, dogfood, and contract-test changes. No persisted schema or user task migration requires reversal.

## Test Strategy

- Extend scaffold integration/template tests to assert the new stable-ID and verification-reference example.
- Extend the existing all-agent regression pattern to cover the complete implement/check source-template inventory and channel-runtime definitions.
- Assert implement roles are report-only and check roles audit/reopen through the main session.
- Assert both `in_progress` workflow-state variants carry the correct ownership reminder.
- Run focused tests first, then lint, type-check, and the relevant CLI test suite.
