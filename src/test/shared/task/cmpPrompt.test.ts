import { describe, expect, it } from 'vitest';
import { buildCmpBootstrapPrompt } from '../../../shared/task/cmpPrompt';

describe('buildCmpBootstrapPrompt', () => {
  it('produces deterministic prompt sections from CMP context', () => {
    const prompt = buildCmpBootstrapPrompt({
      policyPrompt: 'Base policy line',
      context: {
        workItemId: 71,
        title: 'Build CMP prompt builder',
        repo: 'emdash',
        bucket: 'EXFE',
        branch: 'feature/71-cmp-prompt-builder',
        targetBranch: 'main',
        specRef: 'CMP-EMDASH-INT-001',
        acceptanceCriteria: ['Use strato-execute-prompt.md', 'Keep prompt deterministic'],
        validationExpectations: ['Run unit tests', 'Record self-review notes'],
      },
      additionalInstructions: 'Prefer minimal diffs.',
    });

    expect(prompt).toContain('Base policy line');
    expect(prompt).toContain('【CMP Runtime Context】');
    expect(prompt).toContain('- Work Item: 71');
    expect(prompt).toContain('- Repo: emdash');
    expect(prompt).toContain('1. Use strato-execute-prompt.md');
    expect(prompt).toContain('2. Keep prompt deterministic');
    expect(prompt).toContain('1. Run unit tests');
    expect(prompt).toContain('Prefer minimal diffs.');
  });

  it('provides default acceptance and validation guidance when optional lists are empty', () => {
    const prompt = buildCmpBootstrapPrompt({
      policyPrompt: 'Base policy line',
      context: {
        workItemId: 71,
        repo: 'emdash',
        branch: 'feature/71-cmp-prompt-builder',
      },
    });

    expect(prompt).toContain('1. Follow the linked Work Item acceptance criteria.');
    expect(prompt).toContain('1. Run build before handoff.');
    expect(prompt).toContain('3. Summarize self-review findings before PR creation.');
  });
});
