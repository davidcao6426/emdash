import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('persistCmpExecutionEvidence', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('persists validation runs and self-review under metadata.cmp.evidence', async () => {
    const invoke = vi.fn(async () => undefined);
    (globalThis as typeof globalThis & { window: unknown }).window = {
      electronAPI: {
        invoke,
      },
    } as unknown as Window & typeof globalThis;

    const {
      persistCmpExecutionEvidence,
      mergeCmpExecutionEvidenceIntoTaskMetadata,
    } = await import('../../renderer/lib/cmpExecutionEvidence');

    const task = {
      id: 'task-75',
      projectId: 'project-1',
      name: 'Store local execution evidence for CMP emdash tasks',
      branch: 'feature/75-cmp-execution-evidence',
      path: 'D:/project/_worktrees/emdash/feature/75-cmp-execution-evidence',
      status: 'idle',
      metadata: {
        cmp: {
          workItemId: 75,
          repository: 'emdash',
        },
      },
      useWorktree: true,
    } as const;

    const merged = mergeCmpExecutionEvidenceIntoTaskMetadata(task.metadata, {
      appendValidationRuns: [
        {
          kind: 'build',
          command: 'npm run build',
          status: 'passed',
          summary: 'Renderer build completed',
        },
      ],
      selfReview: {
        summary: 'Checked the evidence structure against task metadata persistence.',
        findings: ['No schema migration required'],
        status: 'approved',
        updatedAt: '2026-03-12T14:00:00.000Z',
      },
    });

    expect(merged.cmp?.evidence?.validationRuns).toHaveLength(1);
    expect(merged.cmp?.evidence?.selfReview?.summary).toContain('Checked the evidence');

    const updatedTask = await persistCmpExecutionEvidence(
      task as any,
      {
        appendValidationRuns: [
          {
            kind: 'test',
            command: 'npm run test',
            status: 'passed',
            summary: 'Focused vitest suite passed',
          },
        ],
      },
      '2026-03-12T15:00:00.000Z'
    );

    expect(updatedTask.metadata?.cmp?.evidence?.validationRuns).toHaveLength(1);
    expect(updatedTask.metadata?.cmp?.evidence?.updatedAt).toBe('2026-03-12T15:00:00.000Z');
    expect(invoke).toHaveBeenCalledWith(
      'db.saveTask',
      expect.objectContaining({
        id: 'task-75',
        metadata: expect.objectContaining({
          cmp: expect.objectContaining({
            evidence: expect.objectContaining({
              validationRuns: [
                expect.objectContaining({
                  command: 'npm run test',
                  status: 'passed',
                }),
              ],
            }),
          }),
        }),
      })
    );
  });
});
