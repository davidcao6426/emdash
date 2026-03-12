import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { CmpPromptService } from '../../main/services/CmpPromptService';

describe('CmpPromptService', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }
  });

  it('loads policy prompt from an explicit path and builds the final prompt', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cmp-prompt-service-'));
    tempDirs.push(tempDir);
    const policyPath = path.join(tempDir, 'strato-execute-prompt.md');
    fs.writeFileSync(policyPath, 'Policy from file');

    const service = new CmpPromptService();
    const prompt = service.buildPrompt({
      policyPromptPath: policyPath,
      context: {
        workItemId: 71,
        repo: 'emdash',
        branch: 'feature/71-cmp-prompt-builder',
      },
    });

    expect(prompt).toContain('Policy from file');
    expect(prompt).toContain('- Work Item: 71');
  });
});
