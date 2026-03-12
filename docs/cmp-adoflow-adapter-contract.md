# CMP AdoFlow Adapter Contract

This document defines the adapter contract between `emdash` and `AdoFlow`.

The contract is for CMP integration work only. It does not replace existing GitHub, Linear, Jira, or GitLab integrations.

## Scope

This contract covers these commands:

- `priority`
- `breakdown`
- `task-lock`
- `pr`
- `link`
- `design-sync`

These are the commands required for CMP board loading, task pickup, task lock, PR creation, work item linking, and controlled docs synchronization.

## Command execution model

`emdash` must invoke `AdoFlow` through `dotnet run --project <repo>/tools/AdoFlow -- <command> ...args`.

Execution rules:

- prefer `--pat-file` over raw token input
- never log the PAT value
- treat stdout as the machine-readable JSON payload
- treat non-zero exit as a structured command failure
- use timeouts to prevent hanging UI flows

Recommended timeouts:

- `priority`: 30s
- `breakdown`: 30s
- `task-lock`: 30s
- `link`: 30s
- `pr`: 60s
- `design-sync`: 60s

## Common request fields

Every request must include:

- `org`
- `project`

Optional security fields:

- `patFile`
- `patFileKey`
- `patFileIndex`

For repo-specific commands also include:

- `repo`

## Command contracts

### `priority`

Purpose:

- load top candidate backlog items for the shared board

Inputs:

- `org`
- `project`
- `top`
- `backlogItemType` optional

Expected output:

- backlog item type
- top limit
- item list with id, type, title, state, priority, assignee, changed date

### `breakdown`

Purpose:

- load task pickup context before local task creation

Inputs:

- `org`
- `project`
- `backlogId`
- `specFile` optional
- `maxSuggestedTasks` optional

Expected output:

- backlog id/title
- backlog description
- acceptance criteria
- existing child tasks
- suggested task summaries
- optional spec excerpt

### `task-lock`

Purpose:

- acquire or release a CMP task lock in Azure Boards

Inputs:

- `org`
- `project`
- `taskId`
- `agentId`
- `branch`
- `mode`
- `inProgressState`
- `specRef` optional
- `dryRun` optional

Expected output:

- action
- task id/title
- old state
- new state
- resulting `agentLock`
- resulting `specRef`

Failure rules:

- lock must fail if another agent already owns the task
- unlock must fail if another agent owns the task
- unsupported state transitions must be surfaced as explicit errors

### `pr`

Purpose:

- create or update an Azure Repos pull request

Inputs:

- `org`
- `project`
- `repo`
- `prId` optional
- `prTitle`
- `sourceBranch`
- `targetBranch`
- `prDescriptionFile` optional
- `prDescriptionLines` optional
- `specRef` optional
- `dryRun` optional

Expected output:

- PR action
- pull request id
- web URL

### `link`

Purpose:

- ensure work items are linked to an Azure Repos PR

Inputs:

- `org`
- `project`
- `repo`
- `prId`
- `workItemIds`
- `dryRun` optional

Expected output:

- PR id
- requested work item ids
- link actions per work item

### `design-sync`

Purpose:

- synchronize board/doc state only when CMP workflow allows it

Inputs:

- `org`
- `project`
- `specFile`
- `featureTitle`
- `assignedTo` optional
- `specRef` optional
- `backlogId` optional
- `backlogItemType` optional
- `syncMode`
- `dryRun` optional

Expected output:

- action
- backlog id
- board updated flag
- doc updated flag
- effective `specRef`

## Error contract

Adapter callers must normalize these failures:

- `auth_error`
- `command_not_found`
- `invalid_json`
- `timeout`
- `ado_validation_error`
- `ado_conflict`
- `unknown_error`

Examples:

- invalid state transition from `task-lock` -> `ado_validation_error`
- task already locked by another agent -> `ado_conflict`
- non-JSON stdout -> `invalid_json`

## Security rules

- use PAT file or environment variable discovery only
- do not expose PAT values to renderer logs, telemetry, or prompt content
- if command logging is added later, redact `--pat` and PAT file contents

## Code contract

The current shared code contract lives in:

- [`src/shared/adoflow/types.ts`](/d:/project/_worktrees/emdash/feature/67-adoflow-adapter-contract/src/shared/adoflow/types.ts)

The current main-process builder scaffold lives in:

- [`src/main/services/AdoFlowService.ts`](/d:/project/_worktrees/emdash/feature/67-adoflow-adapter-contract/src/main/services/AdoFlowService.ts)

## Notes for next story

The next story should implement actual command execution on top of this contract:

- spawn `dotnet`
- pass command args from the service builder
- parse JSON output into typed result envelopes
- surface normalized errors to renderer callers
