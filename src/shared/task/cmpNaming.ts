export interface CmpTaskNamingInput {
  branchType: string;
  workItemId: number | string;
  shortName: string;
  repoName: string;
}

const DEFAULT_BRANCH_TYPE = 'feature';
const DEFAULT_REPO_NAME = 'repo';
const DEFAULT_SHORT_NAME = 'task';
const MAX_SEGMENT_LENGTH = 48;

function sanitizeSegment(value: string, fallback: string): string {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, MAX_SEGMENT_LENGTH)
    .replace(/^-|-$/g, '');

  return normalized || fallback;
}

function sanitizeWorkItemId(value: number | string): string {
  const normalized = String(value)
    .trim()
    .replace(/[^0-9a-zA-Z-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return normalized || '0';
}

export function buildCmpBranchName(input: CmpTaskNamingInput): string {
  const branchType = sanitizeSegment(input.branchType, DEFAULT_BRANCH_TYPE);
  const workItemId = sanitizeWorkItemId(input.workItemId);
  const shortName = sanitizeSegment(input.shortName, DEFAULT_SHORT_NAME);

  return `${branchType}/${workItemId}-${shortName}`;
}

export function buildCmpWorktreeRelativePath(input: CmpTaskNamingInput): string {
  const branchType = sanitizeSegment(input.branchType, DEFAULT_BRANCH_TYPE);
  const workItemId = sanitizeWorkItemId(input.workItemId);
  const shortName = sanitizeSegment(input.shortName, DEFAULT_SHORT_NAME);
  const repoName = sanitizeSegment(input.repoName, DEFAULT_REPO_NAME);

  return `_worktrees/${repoName}/${branchType}/${workItemId}-${shortName}`;
}
