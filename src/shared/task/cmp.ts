export type CmpBoardStatus = 'Available' | 'In Progress' | 'Ready for Review' | 'Blocked';

export type CmpReviewStatus = 'Active' | 'Approved' | 'Completed' | 'Changes Requested';

/**
 * CMP-specific task context stored in the task metadata JSON blob.
 * This contract is additive and must remain backward-compatible with
 * existing task metadata used by other integrations.
 */
export interface CmpTaskMetadata {
  workItemId: number;
  backlogId?: number | null;
  repo: string;
  bucket: string;
  branchName: string;
  targetBranch?: string | null;
  specRef?: string | null;
  assignedTo?: string | null;
  prId?: number | null;
  prUrl?: string | null;
  boardStatus?: CmpBoardStatus | null;
  reviewStatus?: CmpReviewStatus | null;
}

export interface TaskMetadataWithCmp {
  cmp?: CmpTaskMetadata | null;
}
