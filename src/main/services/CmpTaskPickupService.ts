import { adoFlowService, type AdoFlowService } from './AdoFlowService';
import { cmpPromptService, type CmpPromptService } from './CmpPromptService';
import { buildWorktreeNaming, type CmpNamingMetadata } from '@shared/task/cmpNaming';
import type { AdoFlowTaskContextResult, AdoFlowTaskLockResult } from '@shared/adoflow/types';

export interface CmpTaskPickupInput {
  org: string;
  project: string;
  patFile?: string | null;
  patFileKey?: string | null;
  patFileIndex?: number | null;
  projectPath: string;
  taskId: number;
  agentId: string;
  policyPromptPath?: string | null;
  targetBranch?: string | null;
  branchType?: string | null;
  additionalInstructions?: string | null;
  validationExpectations?: string[] | null;
  inProgressState?: string | null;
  specFile?: string | null;
  maxSuggestedTasks?: number;
}

export interface CmpTaskPickupBootstrap {
  taskContext: AdoFlowTaskContextResult;
  cmpMetadata: CmpNamingMetadata;
  branchName: string;
  initialPrompt: string;
  lock: AdoFlowTaskLockResult;
}

function cleanLine(value: string | null | undefined): string | null {
  const trimmed = String(value ?? '').trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseAcceptanceCriteria(value: string | null | undefined): string[] {
  return String(value ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^[-*]\s*/, ''))
    .filter((line) => line.length > 0);
}

export class CmpTaskPickupService {
  constructor(
    private readonly adoflow: AdoFlowService = adoFlowService,
    private readonly promptService: CmpPromptService = cmpPromptService
  ) {}

  async pickupTask<T>(
    input: CmpTaskPickupInput,
    createLocalTask?: (bootstrap: CmpTaskPickupBootstrap) => Promise<T>
  ): Promise<{ bootstrap: CmpTaskPickupBootstrap; localTask?: T }> {
    const taskContextResult = await this.adoflow.taskContext({
      org: input.org,
      project: input.project,
      patFile: input.patFile,
      patFileKey: input.patFileKey,
      patFileIndex: input.patFileIndex,
      taskId: input.taskId,
      specFile: input.specFile,
      maxSuggestedTasks: input.maxSuggestedTasks,
    });

    if (!taskContextResult.success || !taskContextResult.data) {
      throw new Error(taskContextResult.error?.message || 'Failed to load CMP task context.');
    }

    const taskContext = taskContextResult.data;
    const cmpMetadata: CmpNamingMetadata = {
      branchType: cleanLine(input.branchType) || 'feature',
      workItemId: taskContext.task.id,
      parentBacklogId: taskContext.task.parentBacklogId,
      shortName: cleanLine(taskContext.task.title) || `task-${taskContext.task.id}`,
      repository: cleanLine(taskContext.task.repo) || 'repo',
      bucket: cleanLine(taskContext.task.bucket),
      specRef: cleanLine(taskContext.task.specRef),
      sourceBranch: cleanLine(taskContext.task.sourceBranch),
      targetBranch: cleanLine(input.targetBranch),
      agentLock: cleanLine(taskContext.task.agentLock),
    };

    const naming = buildWorktreeNaming({
      projectPath: input.projectPath,
      taskName: cmpMetadata.shortName || `task-${taskContext.task.id}`,
      hash: 'cmp',
      branchPrefix: cmpMetadata.branchType,
      metadata: { cmp: cmpMetadata },
    });

    const lockResult = await this.adoflow.taskLock({
      org: input.org,
      project: input.project,
      patFile: input.patFile,
      patFileKey: input.patFileKey,
      patFileIndex: input.patFileIndex,
      taskId: input.taskId,
      agentId: input.agentId,
      branch: naming.branchName,
      specRef: cleanLine(taskContext.task.specRef),
      inProgressState: input.inProgressState,
    });

    if (!lockResult.success || !lockResult.data) {
      throw new Error(lockResult.error?.message || 'Failed to lock CMP task.');
    }

    const prompt = this.promptService.buildPrompt({
      policyPromptPath: input.policyPromptPath,
      context: {
        workItemId: taskContext.task.id,
        title: taskContext.task.title,
        repo: cleanLine(cmpMetadata.repository) || 'repo',
        branch: naming.branchName,
        targetBranch: input.targetBranch,
        bucket: taskContext.task.bucket,
        specRef: taskContext.task.specRef,
        acceptanceCriteria: parseAcceptanceCriteria(
          taskContext.breakdown.backlog.acceptanceCriteria
        ),
        validationExpectations: input.validationExpectations ?? undefined,
      },
      additionalInstructions: input.additionalInstructions,
    });

    const bootstrap: CmpTaskPickupBootstrap = {
      taskContext,
      cmpMetadata: {
        ...cmpMetadata,
        branchName: naming.branchName,
      },
      branchName: naming.branchName,
      initialPrompt: prompt,
      lock: lockResult.data,
    };

    if (!createLocalTask) {
      return { bootstrap };
    }

    const localTask = await createLocalTask(bootstrap);
    return { bootstrap, localTask };
  }
}

export const cmpTaskPickupService = new CmpTaskPickupService();
