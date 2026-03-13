# CMP Worktree Bootstrap Lifecycle

`createCmpTaskFromPickup` connects the CMP pickup bootstrap payload to `emdash` local task creation.

## Flow

1. call `cmpPickupTask`
2. receive CMP bootstrap payload with lock result, branch name, prompt, and metadata
3. call `createTask` with:
   - `useWorktree: true`
   - `initialPrompt` from CMP bootstrap
   - `cmpMetadata` from CMP bootstrap
   - `baseRef` resolved from CMP target branch
4. `taskCreationService` creates the worktree before saving the local task

## Outcome

- branch and worktree naming follow CMP rules through persisted CMP metadata
- task creation fails fast when pickup or lock fails
- no edits are directed to the main workspace
