# CMP Task Metadata Persistence

`emdash` stores CMP bootstrap fields inside `tasks.metadata.cmp` so an Azure-backed task can be reopened without recomputing core context.

Persisted fields include:

- `workItemId`
- `parentBacklogId`
- `branchType`
- `shortName`
- `repository`
- `bucket`
- `specRef`
- `sourceBranch`
- `targetBranch`
- `branchName`
- `agentLock`

Optional fields remain nullable so older tasks and partial bootstrap states continue to load safely.
