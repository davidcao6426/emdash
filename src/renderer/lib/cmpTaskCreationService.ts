import type { createTask as CreateTaskFn, CreateTaskResult } from './taskCreationService';
import type { AgentRun } from '../types/chat';
import type { Project } from '../types/app';

export interface CreateCmpTaskFromPickupParams {
  project: Project;
  org: string;
  adoProject: string;
  patFile?: string | null;
  patFileKey?: string | null;
  patFileIndex?: number | null;
  taskId: number;
  agentId: string;
  agentRuns: AgentRun[];
  autoApprove?: boolean;
  policyPromptPath?: string | null;
  targetBranch?: string | null;
  branchType?: string | null;
  additionalInstructions?: string | null;
  validationExpectations?: string[] | null;
  inProgressState?: string | null;
  specFile?: string | null;
  maxSuggestedTasks?: number;
}

function resolveBaseRef(project: Project, targetBranch?: string | null): string | undefined {
  const cleaned = String(targetBranch ?? '').trim();
  if (!cleaned) {
    return undefined;
  }

  const remote = project.gitInfo.remote?.trim();
  return remote ? `${remote}/${cleaned}` : cleaned;
}

export async function createCmpTaskFromPickup(
  params: CreateCmpTaskFromPickupParams,
  createTaskFn?: typeof CreateTaskFn
): Promise<CreateTaskResult> {
  const pickupResult = await window.electronAPI.cmpPickupTask({
    org: params.org,
    project: params.adoProject,
    patFile: params.patFile,
    patFileKey: params.patFileKey,
    patFileIndex: params.patFileIndex,
    projectPath: params.project.path,
    taskId: params.taskId,
    agentId: params.agentId,
    policyPromptPath: params.policyPromptPath,
    targetBranch: params.targetBranch,
    branchType: params.branchType,
    additionalInstructions: params.additionalInstructions,
    validationExpectations: params.validationExpectations,
    inProgressState: params.inProgressState,
    specFile: params.specFile,
    maxSuggestedTasks: params.maxSuggestedTasks,
  });

  if (!pickupResult.success || !pickupResult.bootstrap) {
    throw new Error(pickupResult.error || 'Failed to bootstrap CMP task pickup.');
  }

  const bootstrap = pickupResult.bootstrap;
  const taskName =
    bootstrap.cmpMetadata?.shortName ||
    bootstrap.taskContext?.task?.title ||
    `task-${params.taskId}`;

  const effectiveCreateTask =
    createTaskFn || (await import('./taskCreationService')).createTask;

  return effectiveCreateTask({
    project: params.project,
    taskName,
    initialPrompt: bootstrap.initialPrompt,
    cmpMetadata: bootstrap.cmpMetadata,
    agentRuns: params.agentRuns,
    linkedLinearIssue: null,
    linkedGithubIssue: null,
    linkedJiraIssue: null,
    linkedPlainThread: null,
    linkedGitlabIssue: null,
    linkedForgejoIssue: null,
    autoApprove: params.autoApprove,
    useWorktree: true,
    baseRef: resolveBaseRef(params.project, bootstrap.cmpMetadata?.targetBranch),
  });
}
