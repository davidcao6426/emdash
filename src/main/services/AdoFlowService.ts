import { execFile } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';
import { log } from '../lib/logger';
import type {
  AdoFlowBreakdownArgs,
  AdoFlowBreakdownResult,
  AdoFlowCommand,
  AdoFlowCommandResponse,
  AdoFlowCommandSpec,
  AdoFlowDesignSyncArgs,
  AdoFlowDesignSyncResult,
  AdoFlowError,
  AdoFlowErrorKind,
  AdoFlowLinkArgs,
  AdoFlowLinkResult,
  AdoFlowPriorityArgs,
  AdoFlowPriorityResult,
  AdoFlowProjectConfig,
  AdoFlowPullRequestArgs,
  AdoFlowPullRequestResult,
  AdoFlowTaskLockArgs,
  AdoFlowTaskLockResult,
  AdoFlowTaskContextArgs,
  AdoFlowTaskContextResult,
} from '@shared/adoflow/types';

const execFileAsync = promisify(execFile);

const DEFAULT_TIMEOUT_MS = 30_000;
const EXTENDED_TIMEOUT_MS = 60_000;

type ExecResult = { stdout: string; stderr: string };
type ExecFileLike = (
  file: string,
  args: string[],
  options: { windowsHide: boolean; timeout: number; maxBuffer: number }
) => Promise<ExecResult>;

const truncate = (input: string | null | undefined, max = 800) =>
  input && input.length > max ? `${input.slice(0, max)}...` : input || '';

function appendCommonArgs(args: string[], request: AdoFlowProjectConfig): string[] {
  args.push('--org', request.org, '--project', request.project);

  if (request.repo) args.push('--repo', request.repo);
  if (request.patFile) args.push('--pat-file', request.patFile);
  if (request.patFileKey) args.push('--pat-file-key', request.patFileKey);
  if (typeof request.patFileIndex === 'number') {
    args.push('--pat-file-index', String(request.patFileIndex));
  }

  return args;
}

export class AdoFlowService {
  private readonly explicitProjectPath: string | null;
  private readonly execRunner: ExecFileLike;

  constructor(projectPath?: string | null, execRunner: ExecFileLike = execFileAsync as ExecFileLike) {
    this.explicitProjectPath = projectPath ?? process.env.EMDASH_ADOFLOW_PROJECT ?? null;
    this.execRunner = execRunner;
  }

  getBinarySpec(): { command: string; args: string[] } {
    const projectPath = this.resolveProjectPath();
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

  buildTaskContextSpec(request: AdoFlowTaskContextArgs): AdoFlowCommandSpec {
    const args = appendCommonArgs(
      ['task-context', '--task-id', String(request.taskId)],
      request
    );
    if (request.specFile) args.push('--spec-file', request.specFile);
    if (typeof request.maxSuggestedTasks === 'number') {
      args.push('--max-suggested-tasks', String(request.maxSuggestedTasks));
    }
    return { command: 'task-context', args, timeoutMs: DEFAULT_TIMEOUT_MS };
  }

  buildPullRequestSpec(request: AdoFlowPullRequestArgs): AdoFlowCommandSpec {
    const args = appendCommonArgs(['pr'], request);
    if (typeof request.prId === 'number') args.push('--pr-id', String(request.prId));
    if (request.prTitle) args.push('--pr-title', request.prTitle);
    if (request.sourceBranch) args.push('--source-branch', request.sourceBranch);
    if (request.targetBranch) args.push('--target-branch', request.targetBranch);
    if (request.prDescription) args.push('--pr-description', request.prDescription);
    if (request.prDescriptionFile) args.push('--pr-description-file', request.prDescriptionFile);
    for (const line of request.prDescriptionLines ?? []) {
      if (line.trim()) args.push('--pr-description', line);
    }
    if (request.specRef) args.push('--spec-ref', request.specRef);
    if (request.dryRun) args.push('--dry-run');
    return { command: 'pr', args, timeoutMs: EXTENDED_TIMEOUT_MS };
  }

  buildLinkSpec(request: AdoFlowLinkArgs): AdoFlowCommandSpec {
    const args = appendCommonArgs(['link', '--pr-id', String(request.prId)], request);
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

  async priority(args: AdoFlowPriorityArgs): Promise<AdoFlowCommandResponse<AdoFlowPriorityResult>> {
    return this.invokeSpec<AdoFlowPriorityResult>(this.buildPrioritySpec(args));
  }

  async breakdown(args: AdoFlowBreakdownArgs): Promise<AdoFlowCommandResponse<AdoFlowBreakdownResult>> {
    return this.invokeSpec<AdoFlowBreakdownResult>(this.buildBreakdownSpec(args));
  }

  async taskLock(args: AdoFlowTaskLockArgs): Promise<AdoFlowCommandResponse<AdoFlowTaskLockResult>> {
    return this.invokeSpec<AdoFlowTaskLockResult>(this.buildTaskLockSpec(args));
  }

  async taskContext(
    args: AdoFlowTaskContextArgs
  ): Promise<AdoFlowCommandResponse<AdoFlowTaskContextResult>> {
    return this.invokeSpec<AdoFlowTaskContextResult>(this.buildTaskContextSpec(args));
  }

  async pullRequest(
    args: AdoFlowPullRequestArgs
  ): Promise<AdoFlowCommandResponse<{ pr: AdoFlowPullRequestResult }>> {
    return this.invokeSpec<{ pr: AdoFlowPullRequestResult }>(this.buildPullRequestSpec(args));
  }

  async link(args: AdoFlowLinkArgs): Promise<AdoFlowCommandResponse<{ links: AdoFlowLinkResult[] }>> {
    return this.invokeSpec<{ links: AdoFlowLinkResult[] }>(this.buildLinkSpec(args));
  }

  async designSync(
    args: AdoFlowDesignSyncArgs
  ): Promise<AdoFlowCommandResponse<AdoFlowDesignSyncResult>> {
    return this.invokeSpec<AdoFlowDesignSyncResult>(this.buildDesignSyncSpec(args));
  }

  async invokeSpec<T>(spec: AdoFlowCommandSpec): Promise<AdoFlowCommandResponse<T>> {
    const binary = this.getBinarySpec();
    const dotnetArgs = [...binary.args, spec.command, ...spec.args];

    try {
      const { stdout } = await this.execRunner(binary.command, dotnetArgs, {
        windowsHide: true,
        timeout: spec.timeoutMs,
        maxBuffer: 2 * 1024 * 1024,
      });
      return {
        success: true,
        data: this.parseJson<T>(stdout, spec.command),
      };
    } catch (error: any) {
      const normalized = this.normalizeError(spec.command, error);
      log.warn('AdoFlow command failed', {
        command: spec.command,
        kind: normalized.kind,
        exitCode: normalized.exitCode,
        timedOut: normalized.timedOut,
        stderr: normalized.stderr,
      });
      return { success: false, error: normalized };
    }
  }

  private parseJson<T>(stdout: string, command: AdoFlowCommand): T {
    try {
      return JSON.parse(stdout) as T;
    } catch (error) {
      const invalid = this.makeError(command, 'invalid_json', {
        message: `AdoFlow ${command} returned invalid JSON.`,
        stdout,
      });
      throw invalid;
    }
  }

  private normalizeError(command: AdoFlowCommand, error: any): AdoFlowError {
    if (error && typeof error === 'object' && 'kind' in error && error.command === command) {
      return error as AdoFlowError;
    }

    const stderr = typeof error?.stderr === 'string' ? error.stderr : null;
    const stdout = typeof error?.stdout === 'string' ? error.stdout : null;
    const message = String(error?.message || `AdoFlow ${command} failed.`);
    const exitCode = typeof error?.code === 'number' ? error.code : null;
    const timedOut = Boolean(error?.killed || error?.signal === 'SIGTERM');

    let kind: AdoFlowErrorKind = 'unknown_error';
    const haystack = `${message}\n${stderr || ''}\n${stdout || ''}`.toLowerCase();

    if (timedOut || haystack.includes('timed out') || haystack.includes('timeout')) {
      kind = 'timeout';
    } else if (haystack.includes('enoent') || haystack.includes('is not recognized')) {
      kind = 'command_not_found';
    } else if (haystack.includes('pat') || haystack.includes('401') || haystack.includes('403')) {
      kind = 'auth_error';
    } else if (haystack.includes('already locked by another agent')) {
      kind = 'ado_conflict';
    } else if (haystack.includes('rulevalidationexception') || haystack.includes('invalid state transition')) {
      kind = 'ado_validation_error';
    }

    return this.makeError(command, kind, {
      message,
      stderr,
      stdout,
      exitCode,
      timedOut,
    });
  }

  private makeError(
    command: AdoFlowCommand,
    kind: AdoFlowErrorKind,
    details: {
      message: string;
      stderr?: string | null;
      stdout?: string | null;
      exitCode?: number | null;
      timedOut?: boolean;
    }
  ): AdoFlowError {
    return {
      command,
      kind,
      message: details.message,
      stderr: truncate(details.stderr),
      stdout: truncate(details.stdout),
      exitCode: details.exitCode ?? null,
      timedOut: Boolean(details.timedOut),
    };
  }

  private resolveProjectPath(): string {
    const candidates = [
      this.explicitProjectPath,
      path.resolve(process.cwd(), 'tools', 'AdoFlow'),
      path.resolve(process.cwd(), '..', 'CMP', 'tools', 'AdoFlow'),
      path.resolve(process.cwd(), '..', '..', 'CMP', 'tools', 'AdoFlow'),
    ].filter(Boolean) as string[];

    for (const candidate of candidates) {
      const csprojPath = candidate.endsWith('.csproj')
        ? candidate
        : path.join(candidate, 'AdoFlow.csproj');
      if (fs.existsSync(csprojPath)) {
        return csprojPath;
      }
    }

    throw new Error('Unable to locate AdoFlow.csproj. Set EMDASH_ADOFLOW_PROJECT to the project path.');
  }
}

export const adoFlowService = new AdoFlowService();
