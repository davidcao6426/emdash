import { describe, expect, it, vi } from 'vitest';

import { createCmpTaskFromPickup } from '../../renderer/lib/cmpTaskCreationService';

describe('createCmpTaskFromPickup', () => {
  it('creates a worktree-backed local task from CMP pickup bootstrap', async () => {
    const createTaskFn = vi.fn(async (input: any) => ({
      task: {
        id: 'local-74',
        name: input.taskName,
        branch: 'feature/74-cmp-worktree-bootstrap',
      },
    }));

    (globalThis as any).window = {
      electronAPI: {
        cmpPickupTask: vi.fn(async () => ({
          success: true,
          bootstrap: {
            initialPrompt: 'cmp prompt',
            cmpMetadata: {
              workItemId: 74,
              shortName: 'cmp-worktree-bootstrap',
              repository: 'emdash',
              targetBranch: 'main',
              branchName: 'feature/74-cmp-worktree-bootstrap',
            },
            taskContext: {
              task: {
                id: 74,
                title: 'Integrate CMP worktree bootstrap into emdash task creation lifecycle',
              },
            },
          },
        })),
      },
    };

    const result = await createCmpTaskFromPickup(
      {
        project: {
          id: 'project-1',
          name: 'emdash',
          path: 'D:/project/emdash',
          gitInfo: { isGitRepo: true, remote: 'origin', branch: 'main', baseRef: 'origin/main' },
        } as any,
        org: 'https://dev.azure.com/example',
        adoProject: 'CMPSpec',
        taskId: 74,
        agentId: 'codex',
        agentRuns: [{ agent: 'claude' as any, runs: 1 }],
      },
      createTaskFn as any
    );

    expect(createTaskFn).toHaveBeenCalledTimes(1);
    expect(createTaskFn).toHaveBeenCalledWith(
      expect.objectContaining({
        taskName: 'cmp-worktree-bootstrap',
        initialPrompt: 'cmp prompt',
        cmpMetadata: expect.objectContaining({
          workItemId: 74,
          branchName: 'feature/74-cmp-worktree-bootstrap',
        }),
        useWorktree: true,
        baseRef: 'origin/main',
      })
    );
    expect(result.task.id).toBe('local-74');
  });

  it('fails before local task creation when CMP pickup fails', async () => {
    const createTaskFn = vi.fn();
    (globalThis as any).window = {
      electronAPI: {
        cmpPickupTask: vi.fn(async () => ({
          success: false,
          error: 'Failed to lock CMP task.',
        })),
      },
    };

    await expect(
      createCmpTaskFromPickup(
        {
          project: {
            id: 'project-1',
            name: 'emdash',
            path: 'D:/project/emdash',
            gitInfo: { isGitRepo: true, remote: 'origin', branch: 'main', baseRef: 'origin/main' },
          } as any,
          org: 'https://dev.azure.com/example',
          adoProject: 'CMPSpec',
          taskId: 74,
          agentId: 'codex',
          agentRuns: [{ agent: 'claude' as any, runs: 1 }],
        },
        createTaskFn as any
      )
    ).rejects.toThrow('Failed to lock CMP task.');

    expect(createTaskFn).not.toHaveBeenCalled();
  });
});
