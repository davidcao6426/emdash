import path from 'path';
import type { CmpExecutionEvidence } from './cmpEvidence';

export interface CmpTaskNamingInput {
  branchType?: string | null;
  workItemId?: number | string | null;
  shortName?: string | null;
  repoName?: string | null;
}

export interface CmpNamingMetadata {
  branchType?: string | null;
  workItemId?: number | string | null;
  parentBacklogId?: number | null;
  shortName?: string | null;
  repository?: string | null;
  bucket?: string | null;
  specRef?: string | null;
  sourceBranch?: string | null;
  targetBranch?: string | null;
  branchName?: string | null;
  agentLock?: string | null;
  evidence?: CmpExecutionEvidence | null;
}

export interface WorktreeNamingMetadata {
  cmp?: CmpNamingMetadata | null;
}

export interface WorktreeNamingInput {
  projectPath: string;
  taskName: string;
  hash: string;
  branchPrefix?: string | null;
  metadata?: WorktreeNamingMetadata | null;
}

export interface WorktreeNamingResult {
  branchName: string;
  worktreePath: string;
  mode: 'default' | 'cmp';
}

function slugifySegment(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function sanitizeWorkItemId(value: number | string | null | undefined): string {
  const normalized = String(value ?? '')
    .trim()
    .replace(/[^0-9a-zA-Z-]/g, '');
  return normalized;
}

function resolveCmpBranchLeaf(taskName: string, cmp: CmpNamingMetadata): string | null {
  const workItemId = sanitizeWorkItemId(cmp.workItemId);
  if (!workItemId) {
    return null;
  }

  const preferredSlug = slugifySegment(cmp.shortName || taskName) || 'task';
  const taskSlug = slugifySegment(taskName);

  let finalSlug = preferredSlug;
  if (taskSlug && taskSlug.startsWith(`${preferredSlug}-`)) {
    const suffix = taskSlug.slice(preferredSlug.length + 1);
    finalSlug = suffix ? `${preferredSlug}-${suffix}` : preferredSlug;
  }

  return `${workItemId}-${finalSlug}`;
}

export function buildCmpBranchName(input: CmpTaskNamingInput): string {
  const branchType = slugifySegment(input.branchType || 'feature') || 'feature';
  const cmpLeaf =
    resolveCmpBranchLeaf(input.shortName || 'task', {
      branchType,
      workItemId: input.workItemId,
      shortName: input.shortName,
    }) || 'task';

  return `${branchType}/${cmpLeaf}`;
}

export function buildCmpWorktreeRelativePath(input: CmpTaskNamingInput): string {
  const branchType = slugifySegment(input.branchType || 'feature') || 'feature';
  const repoName = slugifySegment(input.repoName || 'repo') || 'repo';
  const cmpLeaf =
    resolveCmpBranchLeaf(input.shortName || 'task', {
      branchType,
      workItemId: input.workItemId,
      shortName: input.shortName,
      repository: repoName,
    }) || 'task';

  return path.posix.join('_worktrees', repoName, branchType, cmpLeaf);
}

export function buildWorktreeNaming(input: WorktreeNamingInput): WorktreeNamingResult {
  const sluggedTaskName = slugifySegment(input.taskName) || 'task';
  const cmp = input.metadata?.cmp;
  const cmpLeaf = cmp ? resolveCmpBranchLeaf(input.taskName, cmp) : null;

  if (cmp && cmpLeaf) {
    const branchType = slugifySegment(cmp.branchType || input.branchPrefix || 'feature') || 'feature';
    const repository = slugifySegment(cmp.repository || path.basename(input.projectPath)) || 'repo';
    return {
      branchName: `${branchType}/${cmpLeaf}`,
      worktreePath: path.join(input.projectPath, '..', '_worktrees', repository, branchType, cmpLeaf),
      mode: 'cmp',
    };
  }

  const prefix = slugifySegment(input.branchPrefix || 'emdash') || 'emdash';
  const fallbackLeaf = `${sluggedTaskName}-${input.hash}`;
  return {
    branchName: `${prefix}/${fallbackLeaf}`,
    worktreePath: path.join(input.projectPath, '..', `worktrees/${fallbackLeaf}`),
    mode: 'default',
  };
}
