import fs from 'fs';
import path from 'path';
import { buildCmpBootstrapPrompt, type BuildCmpPromptInput } from '@shared/task/cmpPrompt';

export class CmpPromptService {
  constructor(private readonly policyPromptPath?: string) {}

  resolvePolicyPromptPath(explicitPath?: string): string {
    const candidates = [
      explicitPath,
      this.policyPromptPath,
      process.env.EMDASH_CMP_POLICY_PROMPT,
      path.resolve(process.cwd(), '..', 'CMP', '.github', 'prompts', 'strato-execute-prompt.md'),
      path.resolve(process.cwd(), '..', '..', 'CMP', '.github', 'prompts', 'strato-execute-prompt.md'),
      path.resolve(process.cwd(), '..', '..', '..', 'CMP', '.github', 'prompts', 'strato-execute-prompt.md'),
    ].filter((candidate): candidate is string => Boolean(candidate && candidate.trim()));

    for (const candidate of candidates) {
      const resolved = path.resolve(candidate);
      if (fs.existsSync(resolved)) {
        return resolved;
      }
    }

    throw new Error(
      'CMP policy prompt not found. Set EMDASH_CMP_POLICY_PROMPT or provide an explicit policyPromptPath.'
    );
  }

  loadPolicyPrompt(explicitPath?: string): string {
    const resolvedPath = this.resolvePolicyPromptPath(explicitPath);
    return fs.readFileSync(resolvedPath, 'utf8').trim();
  }

  buildPrompt(
    input: Omit<BuildCmpPromptInput, 'policyPrompt'> & { policyPromptPath?: string | null }
  ): string {
    const policyPrompt = this.loadPolicyPrompt(input.policyPromptPath ?? undefined);
    return buildCmpBootstrapPrompt({
      policyPrompt,
      context: input.context,
      additionalInstructions: input.additionalInstructions,
    });
  }
}

export const cmpPromptService = new CmpPromptService();
