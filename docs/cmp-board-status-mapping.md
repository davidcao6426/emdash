# CMP Board Status Mapping

This document defines how CMP task state should be mapped into shared board columns inside `emdash`.

The board columns are:

- `Available`
- `In Progress`
- `Ready for Review`
- `Blocked`

## Source-of-truth rule

For shared board visibility:

- Azure Boards state is authoritative for task lifecycle
- Azure PR state is authoritative for review readiness
- local `emdash` activity is supporting evidence only

Local heuristics may enrich the UI, but they must not override Azure truth for the shared board.

## Mapping precedence

Apply these rules in order:

1. `Blocked`
2. `Ready for Review`
3. `In Progress`
4. `Available`

## Column rules

### `Blocked`

Map to `Blocked` when any of these are true:

- required spec is missing
- repo routing is ambiguous
- permission or PAT failure prevents execution
- validation failed and requires manual intervention

This status has the highest precedence.

### `Ready for Review`

Map to `Ready for Review` when:

- an active Azure Repos PR exists for the task

Optional local hints may decorate the card, but PR existence is the canonical shared signal.

### `In Progress`

Map to `In Progress` when:

- the task is currently locked by an agent
- or Azure state is an execution state such as `Doing` or `In Progress`

### `Available`

Map to `Available` when:

- no blocker is present
- no active PR exists
- no active task lock exists
- Azure state does not indicate active execution

## Ambiguous state fallback

If state is incomplete or partially missing:

- prefer `Blocked` if execution cannot proceed safely
- otherwise prefer `Available`

The board must never leave a task unmapped.

## Shared rule function

The initial shared mapping helper lives in:

- [`src/shared/task/cmpBoard.ts`](/d:/project/_worktrees/emdash/feature/69-cmp-board-status-mapping/src/shared/task/cmpBoard.ts)

This helper is intended to be reused later by:

- ADO-backed board data loading
- pickup flow guardrails
- review-ready status rendering
