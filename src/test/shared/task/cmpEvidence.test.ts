import { describe, expect, it } from 'vitest';

import { mergeCmpExecutionEvidence } from '../../../shared/task/cmpEvidence';

describe('mergeCmpExecutionEvidence', () => {
  it('appends validation runs and stamps updatedAt', () => {
    const result = mergeCmpExecutionEvidence(
      {
        validationRuns: [
          {
            kind: 'build',
            command: 'npm run build',
            status: 'passed',
            finishedAt: '2026-03-12T10:00:00.000Z',
          },
        ],
      },
      {
        appendValidationRuns: [
          {
            kind: 'test',
            command: 'npm run test',
            status: 'failed',
            summary: '2 tests failed',
          },
        ],
      },
      '2026-03-12T12:00:00.000Z'
    );

    expect(result.validationRuns).toHaveLength(2);
    expect(result.validationRuns?.[1]).toMatchObject({
      kind: 'test',
      command: 'npm run test',
      status: 'failed',
      summary: '2 tests failed',
    });
    expect(result.updatedAt).toBe('2026-03-12T12:00:00.000Z');
  });

  it('replaces self-review separately from validation runs', () => {
    const result = mergeCmpExecutionEvidence(
      {
        validationRuns: [
          {
            kind: 'test',
            command: 'npm run test',
            status: 'passed',
          },
        ],
        selfReview: {
          summary: 'Previous review',
          findings: ['Old note'],
          updatedAt: '2026-03-12T09:00:00.000Z',
        },
      },
      {
        selfReview: {
          summary: 'Reviewed changed files and branch naming flow.',
          findings: ['No blocking issues found'],
          status: 'approved',
          updatedAt: '2026-03-12T13:00:00.000Z',
        },
      },
      '2026-03-12T13:00:00.000Z'
    );

    expect(result.validationRuns).toHaveLength(1);
    expect(result.selfReview).toEqual({
      summary: 'Reviewed changed files and branch naming flow.',
      findings: ['No blocking issues found'],
      status: 'approved',
      updatedAt: '2026-03-12T13:00:00.000Z',
    });
  });
});
