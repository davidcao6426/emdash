import { describe, expect, it, vi } from 'vitest';

import { CmpTaskPickupService } from '../../main/services/CmpTaskPickupService';

describe('CmpTaskPickupService', () => {
  it('loads task context before lock and only creates a local task after lock succeeds', async () => {
    const calls: string[] = [];
    const adoflow = {
      taskContext: vi.fn(async () => {
        calls.push('task-context');
        return {
          success: true,
          data: {
            task: {
              id: 72,
              title: 'Implement Azure task pickup and lock flow in emdash',
              state: 'Doing',
              parentBacklogId: 65,
              specRef: 'CMP-EMDASH-INT-001',
              bucket: 'EXFE',
              repo: 'emdash',
            },
            breakdown: {
              backlog: {
                id: 65,
                title: 'CMP: Integrate emdash bootstrap and local execution with AdoFlow',
                acceptanceCriteria:
                  '- pickup starts from emdash\n- task-lock must succeed before local task creation',
              },
              existingTasks: [],
              suggestedTaskSummaries: [],
            },
          },
        };
      }),
      taskLock: vi.fn(async () => {
        calls.push('task-lock');
        return {
          success: true,
          data: {
            action: 'locked',
            taskId: 72,
            taskTitle: 'Implement Azure task pickup and lock flow in emdash',
            oldState: 'New',
            newState: 'Doing',
            agentLock: 'codex|feature/72-implement-azure-task-pickup-and-lock-flow-in-emdash',
            dryRun: false,
          },
        };
      }),
    } as any;
    const promptService = {
      buildPrompt: vi.fn(() => 'cmp prompt'),
    } as any;

    const service = new CmpTaskPickupService(adoflow, promptService);
    const createLocalTask = vi.fn(async (bootstrap: any) => {
      calls.push('create-local-task');
      return { id: 'local-task-72', branch: bootstrap.branchName };
    });

    const result = await service.pickupTask(
      {
        org: 'https://dev.azure.com/example',
        project: 'CMPSpec',
        projectPath: 'D:/project/emdash',
        patFile: 'D:/project/Azure Devops/CMPSpec.txt',
        patFileKey: 'ADO_PAT',
        taskId: 72,
        agentId: 'codex',
        targetBranch: 'main',
      },
      createLocalTask
    );

    expect(calls).toEqual(['task-context', 'task-lock', 'create-local-task']);
    expect(result.bootstrap.branchName).toBe(
      'feature/72-implement-azure-task-pickup-and-lock-flow-in-emdash'
    );
    expect(result.bootstrap.initialPrompt).toBe('cmp prompt');
    expect(result.bootstrap.cmpMetadata.parentBacklogId).toBe(65);
    expect(result.bootstrap.cmpMetadata.bucket).toBe('EXFE');
    expect(result.bootstrap.cmpMetadata.branchName).toBe(
      'feature/72-implement-azure-task-pickup-and-lock-flow-in-emdash'
    );
    expect(createLocalTask).toHaveBeenCalledTimes(1);
  });

  it('does not create a local task when lock fails', async () => {
    const adoflow = {
      taskContext: vi.fn(async () => ({
        success: true,
        data: {
          task: {
            id: 72,
            title: 'Implement Azure task pickup and lock flow in emdash',
            state: 'Doing',
            parentBacklogId: 65,
            repo: 'emdash',
          },
          breakdown: {
            backlog: {
              id: 65,
              title: 'CMP: Integrate emdash bootstrap and local execution with AdoFlow',
            },
            existingTasks: [],
            suggestedTaskSummaries: [],
          },
        },
      })),
      taskLock: vi.fn(async () => ({
        success: false,
        error: { message: 'Task already locked by another agent.' },
      })),
    } as any;

    const service = new CmpTaskPickupService(adoflow, {
      buildPrompt: vi.fn(() => 'cmp prompt'),
    } as any);
    const createLocalTask = vi.fn();

    await expect(
      service.pickupTask(
        {
          org: 'https://dev.azure.com/example',
          project: 'CMPSpec',
          projectPath: 'D:/project/emdash',
          taskId: 72,
          agentId: 'codex',
        },
        createLocalTask
      )
    ).rejects.toThrow('Task already locked by another agent.');

    expect(createLocalTask).not.toHaveBeenCalled();
  });
});
