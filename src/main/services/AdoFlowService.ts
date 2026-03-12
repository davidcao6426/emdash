import path from 'path';
import type {
  AdoFlowBreakdownArgs,
  AdoFlowCommandSpec,
  AdoFlowDesignSyncArgs,
  AdoFlowLinkArgs,
  AdoFlowPriorityArgs,
  AdoFlowProjectConfig,
  AdoFlowPullRequestArgs,
  AdoFlowTaskLockArgs,
} from '@shared/adoflow/types';

const DEFAULT_TIMEOUT_MS = 30_000;
const EXTENDED_TIMEOUT_MS = 60_000;

function appendCommonArgs(args: string[], request: AdoFlowProjectConfig): string[] {
  args.push('--org', request.org, '--project', request.project);

  if (request.patFile) args.push('--pat-file', request.patFile);
  if (request.patFileKey) args.push('--pat-file-key', request.patFileKey);
  if (typeof request.patFileIndex === 'number') args.push('--pat-file-index', String(request.patFileIndex));

  return args;
}

/**
 * Contract-only service for building AdoFlow invocation specs.
 * Command execution is intentionally deferred to the next story.
 */
export class AdoFlowService {
  getBinarySpec(): { command: string; args: string[] } {
    const projectPath = path.resolve(process.cwd(), 'tools', 'AdoFlow');
    return { command: 'dotnet', args: ['run', '--project', projectPath, '--'] };
  }

  buildPrioritySpec(request: AdoFlowPriorityArgs): AdoFlowCommandSpec {
    const args = appendCommonArgs(['priority'], request);
    if (typeof request.top === 'number') args.push('--top', String(request.top));
    if (request.backlogItemType) args.push('--backlog-item-type', request.backlogItemType);
    return { command: 'priority', args, timeoutMs: DEFAULT_TIMEOUT_MS };
  }

  buildBreakdownSpec(request: AdoFlowBreakdownArgs): AdoFlowCommandSpec {
    const args = appendCommonArgs(['breakdown', '--backlog-id', String(request.backlogId)], request);
    if (request.specFile) args.push('--spec-file', request.specFile);
    if (typeof request.maxSuggestedTasks === 'number') {
      args.push('--max-suggested-tasks', String(request.maxSuggestedTasks));
    }
    return { command: 'breakdown', args, timeoutMs: DEFAULT_TIMEOUT_MS };
  }

  buildTaskLockSpec(request: AdoFlowTaskLockArgs): AdoFlowCommandSpec {
    const args = appendCommonArgs(
      ['task-lock', '--task-id', String(request.taskId), '--agent-id', request.agentId, '--branch', request.branch],
      request
    );
    if (request.specRef) args.push('--spec-ref', request.specRef);
    if (request.mode) args.push('--mode', request.mode);
    if (request.inProgressState) args.push('--in-progress-state', request.inProgressState);
    if (request.dryRun) args.push('--dry-run');
    return { command: 'task-lock', args, timeoutMs: DEFAULT_TIMEOUT_MS };
  }

  buildPullRequestSpec(request: AdoFlowPullRequestArgs): AdoFlowCommandSpec {
    const args = appendCommonArgs(['pr', '--repo', request.repo], request);
    if (typeof request.prId === 'number') args.push('--pr-id', String(request.prId));
    if (request.prTitle) args.push('--pr-title', request.prTitle);
    if (request.sourceBranch) args.push('--source-branch', request.sourceBranch);
    if (request.targetBranch) args.push('--target-branch', request.targetBranch);
    if (request.prDescriptionFile) args.push('--pr-description-file', request.prDescriptionFile);
    for (const line of request.prDescriptionLines ?? []) {
      if (line.trim()) args.push('--pr-description', line);
    }
    if (request.specRef) args.push('--spec-ref', request.specRef);
    if (request.dryRun) args.push('--dry-run');
    return { command: 'pr', args, timeoutMs: EXTENDED_TIMEOUT_MS };
  }

  buildLinkSpec(request: AdoFlowLinkArgs): AdoFlowCommandSpec {
    const args = appendCommonArgs(['link', '--repo', request.repo, '--pr-id', String(request.prId)], request);
    for (const id of request.workItemIds) {
      args.push('--work-item-id', String(id));
    }
    if (request.dryRun) args.push('--dry-run');
    return { command: 'link', args, timeoutMs: DEFAULT_TIMEOUT_MS };
  }

  buildDesignSyncSpec(request: AdoFlowDesignSyncArgs): AdoFlowCommandSpec {
    const args = appendCommonArgs(
      ['design-sync', '--spec-file', request.specFile, '--feature-title', request.featureTitle],
      request
    );
    if (request.assignedTo) args.push('--assigned-to', request.assignedTo);
    if (request.specRef) args.push('--spec-ref', request.specRef);
    if (typeof request.backlogId === 'number') args.push('--backlog-id', String(request.backlogId));
    if (request.backlogItemType) args.push('--backlog-item-type', request.backlogItemType);
    if (request.syncMode) args.push('--sync-mode', request.syncMode);
    if (request.dryRun) args.push('--dry-run');
    return { command: 'design-sync', args, timeoutMs: EXTENDED_TIMEOUT_MS };
  }
}

export const adoflowService = new AdoFlowService();
