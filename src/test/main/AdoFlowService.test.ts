import { describe, expect, it } from 'vitest';
import { adoflowService } from '../../main/services/AdoFlowService';

describe('AdoFlowService', () => {
  it('builds a task-lock spec with PAT file arguments and lock parameters', () => {
    const spec = adoflowService.buildTaskLockSpec({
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

  it('builds a pull request spec with repeated description lines', () => {
    const spec = adoflowService.buildPullRequestSpec({
      org: 'https://dev.azure.com/example',
      project: 'CMPSpec',
      repo: 'CMP Spec KIT',
      prTitle: 'feature: wi66 contract',
      sourceBranch: 'feature/66-cmp-task-metadata-contract',
      targetBranch: 'master',
      prDescriptionLines: ['Summary', '- add CMP metadata contract'],
      dryRun: true,
    });

    expect(spec.command).toBe('pr');
    expect(spec.timeoutMs).toBe(60_000);
    expect(spec.args).toEqual([
      'pr',
      '--repo',
      'CMP Spec KIT',
      '--org',
      'https://dev.azure.com/example',
      '--project',
      'CMPSpec',
      '--pr-title',
      'feature: wi66 contract',
      '--source-branch',
      'feature/66-cmp-task-metadata-contract',
      '--target-branch',
      'master',
      '--pr-description',
      'Summary',
      '--pr-description',
      '- add CMP metadata contract',
      '--dry-run',
    ]);
  });
});
