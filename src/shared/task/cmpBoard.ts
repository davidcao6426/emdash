export type CmpBoardColumn = 'Available' | 'In Progress' | 'Ready for Review' | 'Blocked';

export interface CmpBoardMappingInput {
  azureState?: string | null;
  hasAgentLock?: boolean | null;
  hasActivePr?: boolean | null;
  hasValidationFailure?: boolean | null;
  hasMissingSpec?: boolean | null;
  hasRepoAmbiguity?: boolean | null;
  hasPermissionFailure?: boolean | null;
}

/**
 * Shared mapping rules for CMP task board state.
 *
 * Precedence:
 * 1. operational blockers
 * 2. active PR / review-ready
 * 3. explicit lock / execution state
 * 4. backlog/task availability
 */
export function mapCmpBoardColumn(input: CmpBoardMappingInput): CmpBoardColumn {
  if (
    input.hasValidationFailure ||
    input.hasMissingSpec ||
    input.hasRepoAmbiguity ||
    input.hasPermissionFailure
  ) {
    return 'Blocked';
  }

  if (input.hasActivePr) {
    return 'Ready for Review';
  }

  const state = (input.azureState || '').trim().toLowerCase();
  if (input.hasAgentLock || state === 'doing' || state === 'in progress') {
    return 'In Progress';
  }

  return 'Available';
}
