# Research: implementation progress tracking patterns

- Query: How mainstream coding-agent and spec-driven products persist implementation-item progress.
- Scope: external product documentation and repository evidence.
- Date: 2026-07-24

## Findings

Two product patterns dominate:

1. Spec-driven tools use a repository task artifact as both the execution plan and durable progress ledger. OpenSpec and GitHub Spec Kit mark completed `tasks.md` items and resume from unchecked items. Kiro adds product-managed in-progress/completed views and parallel task execution around `tasks.md`.
2. General coding agents keep runtime progress in a separate structured todo/task system. Claude Agent SDK, Cursor, and Roo Code expose pending/in-progress/completed state in the host UI instead of mutating an arbitrary plan document.

Both patterns converge on item-level status, durable resume, and a distinction between work in progress and completed work. Verification before completion is stronger than treating a checkbox or worker message as proof.

Parallel workers create a specific ownership problem. OpenSpec issue #805 documents lost completion synchronization when worker prompts say "mark complete" without defining who writes `tasks.md`. The proposed deterministic alternatives centralize the write in a team lead or reconcile completed IDs after the run.

## Product Implication For Trellis

Trellis needs a repository-owned cross-platform record, so `implement.md` remains the MVP progress ledger. Because Trellis also supports parallel sub-agents and channel workers, the main session must be its only checkbox writer. Workers return stable item IDs and verification evidence. A future structured store remains justified only when Trellis needs machine gates, query APIs, or independent concurrent writers.

## Sources

- https://github.com/Fission-AI/OpenSpec/blob/main/docs/commands.md
- https://github.com/Fission-AI/OpenSpec/issues/805
- https://github.com/github/spec-kit/blob/main/docs/concepts/complex-features.md
- https://kiro.dev/docs/specs
- https://code.claude.com/docs/en/agent-sdk/todo-tracking
- https://cursor.com/changelog/1-2
- https://docs.roocode.com/features/task-todo-list
- https://github.com/eyaltoledano/claude-task-master/blob/main/docs/tutorial.md

## Caveats

- Prompt-contract tests prove that instructions are deployed; they cannot prove model compliance.
- Product documentation describes intended behavior, while issue trackers show that multi-agent synchronization can still fail without explicit ownership.
