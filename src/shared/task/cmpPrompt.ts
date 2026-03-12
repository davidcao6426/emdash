export interface CmpPromptContext {
  workItemId: number | string;
  title?: string | null;
  repo: string;
  branch: string;
  targetBranch?: string | null;
  bucket?: string | null;
  specRef?: string | null;
  acceptanceCriteria?: string[] | null;
  validationExpectations?: string[] | null;
}

export interface BuildCmpPromptInput {
  policyPrompt: string;
  context: CmpPromptContext;
  additionalInstructions?: string | null;
}

function cleanLine(value: string | null | undefined): string | null {
  const trimmed = String(value ?? '').trim();
  return trimmed.length > 0 ? trimmed : null;
}

function cleanList(values?: string[] | null): string[] {
  return (values ?? []).map((value) => cleanLine(value)).filter((value): value is string => Boolean(value));
}

function formatList(values: string[]): string[] {
  return values.map((value, index) => `${index + 1}. ${value}`);
}

export function buildCmpBootstrapPrompt(input: BuildCmpPromptInput): string {
  const policyPrompt = cleanLine(input.policyPrompt);
  if (!policyPrompt) {
    throw new Error('CMP policy prompt is required');
  }

  const title = cleanLine(input.context.title);
  const targetBranch = cleanLine(input.context.targetBranch);
  const bucket = cleanLine(input.context.bucket);
  const specRef = cleanLine(input.context.specRef);
  const additionalInstructions = cleanLine(input.additionalInstructions);
  const acceptanceCriteria = cleanList(input.context.acceptanceCriteria);
  const validationExpectations = cleanList(input.context.validationExpectations);

  const lines: string[] = [policyPrompt, '', '【CMP Runtime Context】'];
  lines.push(`- Work Item: ${String(input.context.workItemId).trim()}`);
  if (title) lines.push(`- Title: ${title}`);
  lines.push(`- Repo: ${cleanLine(input.context.repo) ?? 'unknown'}`);
  if (bucket) lines.push(`- Bucket: ${bucket}`);
  lines.push(`- Branch: ${cleanLine(input.context.branch) ?? 'unknown'}`);
  if (targetBranch) lines.push(`- Target Branch: ${targetBranch}`);
  if (specRef) lines.push(`- specRef: ${specRef}`);

  lines.push('', '【Acceptance Criteria】');
  lines.push(...(acceptanceCriteria.length > 0 ? formatList(acceptanceCriteria) : ['1. Follow the linked Work Item acceptance criteria.']));

  lines.push('', '【Validation Expectations】');
  lines.push(
    ...(validationExpectations.length > 0
      ? formatList(validationExpectations)
      : [
          '1. Run build before handoff.',
          '2. Run available tests or explain why they could not be run.',
          '3. Summarize self-review findings before PR creation.',
        ])
  );

  if (additionalInstructions) {
    lines.push('', '【Additional Instructions】', additionalInstructions);
  }

  lines.push(
    '',
    '【Execution Reminder】',
    '- Do not include PAT, tokens, or other secrets in prompts, logs, or summaries.',
    '- Work only inside the assigned worktree and branch.',
    '- Keep the final summary traceable to the Work Item, specRef, and validation results.'
  );

  return lines.join('\n');
}
