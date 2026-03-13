import { describe, expect, it } from 'vitest';

import { mapCmpBoardColumn } from '../../shared/task/cmpBoard';

describe('mapCmpBoardColumn', () => {
  it('maps blockers before every other signal', () => {
    expect(
      mapCmpBoardColumn({
        azureState: 'Doing',
        hasAgentLock: true,
        hasActivePr: true,
        hasValidationFailure: true,
      })
    ).toBe('Blocked');
  });

  it('maps active PRs to Ready for Review before execution state', () => {
    expect(
      mapCmpBoardColumn({
        azureState: 'Doing',
        hasAgentLock: true,
        hasActivePr: true,
      })
    ).toBe('Ready for Review');
  });

  it('maps agent locks to In Progress', () => {
    expect(
      mapCmpBoardColumn({
        hasAgentLock: true,
      })
    ).toBe('In Progress');
  });

  it('maps execution-oriented Azure states to In Progress', () => {
    expect(
      mapCmpBoardColumn({
        azureState: 'Doing',
      })
    ).toBe('In Progress');

    expect(
      mapCmpBoardColumn({
        azureState: 'In Progress',
      })
    ).toBe('In Progress');
  });

  it('falls back to Available for incomplete non-blocking state', () => {
    expect(mapCmpBoardColumn({})).toBe('Available');
    expect(mapCmpBoardColumn({ azureState: 'New' })).toBe('Available');
  });
});
