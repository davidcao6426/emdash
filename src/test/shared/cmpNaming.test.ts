import { describe, expect, it } from 'vitest';

import { buildCmpBranchName, buildCmpWorktreeRelativePath } from '../../shared/task/cmpNaming';

describe('cmpNaming', () => {
  it('builds CMP-compliant branch names', () => {
    expect(
      buildCmpBranchName({
        branchType: 'feature',
        workItemId: 70,
        shortName: 'CMP branch naming override',
        repoName: 'emdash',
      })
    ).toBe('feature/70-cmp-branch-naming-override');
  });

  it('builds CMP-compliant worktree paths', () => {
    expect(
      buildCmpWorktreeRelativePath({
        branchType: 'feature',
        workItemId: 70,
        shortName: 'CMP branch naming override',
        repoName: 'emdash',
      })
    ).toBe('_worktrees/emdash/feature/70-cmp-branch-naming-override');
  });

  it('sanitizes invalid characters deterministically', () => {
    expect(
      buildCmpBranchName({
        branchType: 'Feature',
        workItemId: '#70',
        shortName: 'Fix / weird___Name!!!',
        repoName: 'EmDash UI',
      })
    ).toBe('feature/70-fix-weird-name');

    expect(
      buildCmpWorktreeRelativePath({
        branchType: 'Feature',
        workItemId: '#70',
        shortName: 'Fix / weird___Name!!!',
        repoName: 'EmDash UI',
      })
    ).toBe('_worktrees/emdash-ui/feature/70-fix-weird-name');
  });
});
