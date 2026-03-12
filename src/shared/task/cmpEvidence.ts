export type CmpExecutionEvidenceStatus =
  | 'passed'
  | 'failed'
  | 'skipped'
  | 'running'
  | 'unknown';

export type CmpExecutionEvidenceKind = 'build' | 'test' | 'lint' | 'validation' | 'other';

export interface CmpValidationRunEvidence {
  id?: string | null;
  kind: CmpExecutionEvidenceKind;
  label?: string | null;
  command: string;
  status: CmpExecutionEvidenceStatus;
  summary?: string | null;
  details?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;
}

export interface CmpSelfReviewEvidence {
  summary: string;
  findings?: string[] | null;
  status?: 'approved' | 'needs_changes' | 'informational' | null;
  updatedAt: string;
}

export interface CmpExecutionEvidence {
  validationRuns?: CmpValidationRunEvidence[] | null;
  selfReview?: CmpSelfReviewEvidence | null;
  updatedAt?: string | null;
}

export interface CmpExecutionEvidencePatch {
  appendValidationRuns?: CmpValidationRunEvidence[] | null;
  selfReview?: CmpSelfReviewEvidence | null;
}

function normalizeValidationRun(
  run: CmpValidationRunEvidence
): CmpValidationRunEvidence | null {
  const command = String(run.command ?? '').trim();
  if (!command) {
    return null;
  }

  return {
    id: run.id?.trim() || null,
    kind: run.kind || 'other',
    label: run.label?.trim() || null,
    command,
    status: run.status || 'unknown',
    summary: run.summary?.trim() || null,
    details: run.details?.trim() || null,
    startedAt: run.startedAt?.trim() || null,
    finishedAt: run.finishedAt?.trim() || null,
  };
}

function normalizeSelfReview(
  review: CmpSelfReviewEvidence | null | undefined
): CmpSelfReviewEvidence | null {
  if (!review) {
    return null;
  }

  const summary = String(review.summary ?? '').trim();
  const updatedAt = String(review.updatedAt ?? '').trim();
  if (!summary || !updatedAt) {
    return null;
  }

  const findings =
    review.findings
      ?.map((item) => String(item ?? '').trim())
      .filter((item) => item.length > 0) ?? null;

  return {
    summary,
    findings: findings && findings.length > 0 ? findings : null,
    status: review.status || null,
    updatedAt,
  };
}

export function mergeCmpExecutionEvidence(
  current: CmpExecutionEvidence | null | undefined,
  patch: CmpExecutionEvidencePatch,
  updatedAt: string = new Date().toISOString()
): CmpExecutionEvidence {
  const existingRuns = Array.isArray(current?.validationRuns)
    ? current.validationRuns.map(normalizeValidationRun).filter(Boolean)
    : [];
  const nextRuns = Array.isArray(patch.appendValidationRuns)
    ? patch.appendValidationRuns.map(normalizeValidationRun).filter(Boolean)
    : [];
  const selfReview =
    patch.selfReview !== undefined
      ? normalizeSelfReview(patch.selfReview)
      : normalizeSelfReview(current?.selfReview);

  return {
    validationRuns: [...existingRuns, ...nextRuns],
    selfReview,
    updatedAt,
  };
}
