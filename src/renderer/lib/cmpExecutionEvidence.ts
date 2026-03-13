import type { Task } from '../types/chat';
import type { TaskMetadata } from '../types/chat';
import { rpc } from './rpc';
import {
  mergeCmpExecutionEvidence,
  type CmpExecutionEvidencePatch,
} from '@shared/task/cmpEvidence';

function mergeTaskMetadata(
  metadata: TaskMetadata | null | undefined,
  patch: CmpExecutionEvidencePatch,
  updatedAt?: string
): TaskMetadata {
  const nextCmp = {
    ...(metadata?.cmp ?? {}),
    evidence: mergeCmpExecutionEvidence(metadata?.cmp?.evidence, patch, updatedAt),
  };

  return {
    ...(metadata ?? {}),
    cmp: nextCmp,
  };
}

export async function persistCmpExecutionEvidence(
  task: Task,
  patch: CmpExecutionEvidencePatch,
  updatedAt?: string
): Promise<Task> {
  const metadata = mergeTaskMetadata(task.metadata ?? null, patch, updatedAt);
  const nextTask: Task = {
    ...task,
    metadata,
  };

  await rpc.db.saveTask({
    id: nextTask.id,
    projectId: nextTask.projectId,
    name: nextTask.name,
    branch: nextTask.branch,
    path: nextTask.path,
    status: nextTask.status,
    agentId: nextTask.agentId,
    metadata: nextTask.metadata,
    useWorktree: nextTask.useWorktree,
    archivedAt: nextTask.archivedAt ?? null,
  });

  return nextTask;
}

export { mergeTaskMetadata as mergeCmpExecutionEvidenceIntoTaskMetadata };
