import { describe, expect, it, vi } from 'vitest';
import { AdoFlowService } from '../../main/services/AdoFlowService';

describe('AdoFlowService', () => {
  it('builds a task-lock spec with PAT file arguments and lock parameters', () => {
    const service = new AdoFlowService('D:/project/CMP/tools/AdoFlow/AdoFlow.csproj');
    const spec = service.buildTaskLockSpec({
      org: 'https://dev.azure.com/example',
      project: 'CMPSpec',
      patFile: 'C:/secrets/pat.txt',
      patFileKey: 'ADO_PAT',
      taskId: 66,
      agentId: 'codex',
      branch: 'feature/66-cmp-task-metadata-contract',
      inProgressState: 'Doing',
      dryRun: true,
    });

    expect(spec.command).toBe('task-lock');
    expect(spec.timeoutMs).toBe(30_000);
    expect(spec.args).toEqual([
      'task-lock',
      '--task-id',
      '66',
      '--agent-id',
      'codex',
      '--branch',
      'feature/66-cmp-task-metadata-contract',
      '--org',
      'https://dev.azure.com/example',
      '--project',
      'CMPSpec',
      '--pat-file',
      'C:/secrets/pat.txt',
      '--pat-file-key',
      'ADO_PAT',
      '--in-progress-state',
      'Doing',
      '--dry-run',
    ]);
  });

  it('builds a task-context spec for task pickup bootstrap', () => {
    const service = new AdoFlowService('D:/project/CMP/tools/AdoFlow/AdoFlow.csproj');
    const spec = service.buildTaskContextSpec({
      org: 'https://dev.azure.com/example',
      project: 'CMPSpec',
      patFile: 'C:/secrets/pat.txt',
      patFileKey: 'ADO_PAT',
      taskId: 72,
      specFile: 'D:/project/CMP/docs/spec.md',
      maxSuggestedTasks: 7,
    });

    expect(spec.command).toBe('task-context');
    expect(spec.args).toEqual([
      'task-context',
      '--task-id',
      '72',
      '--org',
      'https://dev.azure.com/example',
      '--project',
      'CMPSpec',
      '--pat-file',
      'C:/secrets/pat.txt',
      '--pat-file-key',
      'ADO_PAT',
      '--spec-file',
      'D:/project/CMP/docs/spec.md',
      '--max-suggested-tasks',
      '7',
    ]);
  });

  it('returns parsed JSON on successful command execution', async () => {
    const execRunner = vi.fn().mockResolvedValue({
      stdout: JSON.stringify({ backlogItemType: 'User Story', top: 5, items: [] }),
      stderr: '',
    });
    const service = new AdoFlowService('D:/project/CMP/tools/AdoFlow/AdoFlow.csproj', execRunner);

    const result = await service.priority({
      org: 'https://dev.azure.com/example',
      project: 'CMPSpec',
      top: 5,
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ backlogItemType: 'User Story', top: 5, items: [] });
  });

  it('normalizes invalid JSON into invalid_json errors', async () => {
    const execRunner = vi.fn().mockResolvedValue({
      stdout: 'not-json',
      stderr: '',
    });
    const service = new AdoFlowService('D:/project/CMP/tools/AdoFlow/AdoFlow.csproj', execRunner);

    const result = await service.priority({
      org: 'https://dev.azure.com/example',
      project: 'CMPSpec',
    });

    expect(result.success).toBe(false);
    expect(result.error?.kind).toBe('invalid_json');
  });

  it('normalizes task lock conflicts into ado_conflict errors', async () => {
    const execRunner = vi.fn().mockRejectedValue({
      message: 'Task already locked by another agent: codex|feature/x',
      stderr: 'Task already locked by another agent: codex|feature/x',
      stdout: '',
      code: 1,
    });
    const service = new AdoFlowService('D:/project/CMP/tools/AdoFlow/AdoFlow.csproj', execRunner);

    const result = await service.taskLock({
      org: 'https://dev.azure.com/example',
      project: 'CMPSpec',
      taskId: 68,
      agentId: 'codex',
      branch: 'feature/68-adoflow-command-runner',
    });

    expect(result.success).toBe(false);
    expect(result.error?.kind).toBe('ado_conflict');
  });

  it('normalizes timeouts into timeout errors', async () => {
    const execRunner = vi.fn().mockRejectedValue({
      message: 'Command timed out',
      killed: true,
      signal: 'SIGTERM',
      stderr: '',
      stdout: '',
    });
    const service = new AdoFlowService('D:/project/CMP/tools/AdoFlow/AdoFlow.csproj', execRunner);

    const result = await service.link({
      org: 'https://dev.azure.com/example',
      project: 'CMPSpec',
      repo: 'CMP Spec KIT',
      prId: 12,
      workItemIds: [66, 67],
    });

    expect(result.success).toBe(false);
    expect(result.error?.kind).toBe('timeout');
  });
});
