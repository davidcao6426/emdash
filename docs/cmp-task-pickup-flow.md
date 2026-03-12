# CMP Task Pickup Flow

This note defines the Azure-backed pickup flow used by `emdash` before local task creation.

## Sequence

1. `emdash` requests `cmp:pickupTask`
2. `AdoFlow task-context` loads the selected Task and its parent backlog breakdown context
3. `emdash` derives CMP branch naming from the Azure task metadata
4. `AdoFlow task-lock` locks the task using the derived branch name
5. the CMP bootstrap prompt is built from policy prompt plus Azure runtime context
6. only after step 4 succeeds may a local task or worktree be created

## Guardrail

- if context loading fails, no local task is created
- if task lock fails, no local task is created
- pickup returns a bootstrap payload for later worktree/task lifecycle integration
