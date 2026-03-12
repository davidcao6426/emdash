# CMP Task Metadata Contract

This document defines the CMP-specific task metadata stored in `tasks.metadata`.

The metadata is additive. Existing task metadata for GitHub, Linear, Jira, and multi-agent flows must continue to work unchanged.

## Field location

CMP metadata is stored under:

```json
{
  "cmp": {
    "workItemId": 12345,
    "backlogId": 12001,
    "repo": "Strato",
    "bucket": "EXFE",
    "branchName": "feature/12345-user-profile-edit",
    "targetBranch": "main",
    "specRef": "CMPDocs/modules/profile/architecture/2026-03-01-profile-edit.md@abcdef12",
    "assignedTo": "user@company.com",
    "prId": 678,
    "prUrl": "https://dev.azure.com/...",
    "boardStatus": "In Progress",
    "reviewStatus": "Active"
  }
}
```

## Required fields

- `workItemId`: Azure task id
- `repo`: CMP implementation repo name
- `bucket`: CMP bucket code such as `EXFE`
- `branchName`: CMP branch name used for the task

## Optional fields

- `backlogId`: parent backlog work item id
- `targetBranch`: target branch for PR creation
- `specRef`: traceable spec reference
- `assignedTo`: Azure assignee identity string
- `prId`: Azure Repos pull request id
- `prUrl`: Azure Repos pull request URL
- `boardStatus`: CMP shared board status
- `reviewStatus`: CMP review state

## Fallback rules

- if `cmp` is missing, the task is treated as a non-CMP task
- if optional CMP fields are missing, task loading must still succeed
- malformed metadata must not crash task loading; parsing should fall back to `null`

## Code contract

The shared TypeScript contract lives in:

- [`src/shared/task/cmp.ts`](/d:/project/_worktrees/emdash/feature/66-cmp-task-metadata-contract/src/shared/task/cmp.ts)

Renderer task metadata includes the CMP contract via:

- [`src/renderer/types/chat.ts`](/d:/project/_worktrees/emdash/feature/66-cmp-task-metadata-contract/src/renderer/types/chat.ts)

Main-process task parsing uses the same contract via:

- [`src/main/services/DatabaseService.ts`](/d:/project/_worktrees/emdash/feature/66-cmp-task-metadata-contract/src/main/services/DatabaseService.ts)
