export type AdoFlowCommand =
  | 'priority'
  | 'breakdown'
  | 'task-context'
  | 'task-lock'
  | 'pr'
  | 'link'
  | 'run'
  | 'design-sync';

export interface AdoFlowProjectConfig {
  org: string;
  project: string;
  repo?: string;
  patFile?: string | null;
  patFileKey?: string | null;
  patFileIndex?: number | null;
}

export interface AdoFlowCommandSpec {
  command: AdoFlowCommand;
  args: string[];
  timeoutMs: number;
  cwd?: string;
}

export interface AdoFlowPriorityArgs extends AdoFlowProjectConfig {
  top?: number;
  backlogItemType?: string | null;
}

export interface AdoFlowPriorityItem {
  id: number;
  type: string;
  title: string;
  state: string;
  priority?: number | null;
  assignedTo?: string | null;
  changedDate?: string | null;
}

export interface AdoFlowPriorityResult {
  backlogItemType: string;
  top: number;
  items: AdoFlowPriorityItem[];
}

export interface AdoFlowBreakdownArgs extends AdoFlowProjectConfig {
  backlogId: number;
  specFile?: string | null;
  maxSuggestedTasks?: number;
}

export interface AdoFlowBreakdownBacklog {
  id: number;
  title: string;
  description?: string;
  acceptanceCriteria?: string;
}

export interface AdoFlowExistingTask {
  id: number;
  title: string;
  state: string;
  assignedTo?: string | null;
}

export interface AdoFlowBreakdownResult {
  backlog: AdoFlowBreakdownBacklog;
  existingTasks: AdoFlowExistingTask[];
  suggestedTaskSummaries: string[];
  specExcerpt?: string;
}

export interface AdoFlowTaskContextArgs extends Omit<AdoFlowProjectConfig, 'repo'> {
  taskId: number;
  specFile?: string | null;
  maxSuggestedTasks?: number;
}

export interface AdoFlowTaskContextTask {
  id: number;
  title: string;
  state: string;
  description?: string | null;
  parentBacklogId: number;
  agentLock?: string | null;
  specRef?: string | null;
  bucket?: string | null;
  repo?: string | null;
  sourceBranch?: string | null;
  tags?: string | null;
}

export interface AdoFlowTaskContextResult {
  task: AdoFlowTaskContextTask;
  breakdown: AdoFlowBreakdownResult;
}

export interface AdoFlowTaskLockArgs extends Omit<AdoFlowProjectConfig, 'repo'> {
  taskId: number;
  agentId: string;
  branch: string;
  mode?: 'lock' | 'unlock';
  inProgressState?: string | null;
  specRef?: string | null;
  dryRun?: boolean;
}

export interface AdoFlowTaskLockResult {
  action: 'would_lock' | 'locked' | 'would_unlock' | 'unlocked';
  taskId: number;
  taskTitle: string;
  oldState: string;
  newState: string;
  agentLock?: string | null;
  specRef?: string | null;
  dryRun: boolean;
}

export interface AdoFlowPullRequestArgs extends AdoFlowProjectConfig {
  sourceBranch: string;
  targetBranch: string;
  prTitle: string;
  prDescription?: string | null;
  prDescriptionFile?: string | null;
  prDescriptionLines?: string[];
  prId?: number | null;
  specRef?: string | null;
  dryRun?: boolean;
}

export interface AdoFlowPullRequestResult {
  pullRequestId?: number | null;
  action: 'reused' | 'updated' | 'would_update' | 'created' | 'would_create';
  webUrl: string;
}

export interface AdoFlowLinkArgs extends AdoFlowProjectConfig {
  prId: number;
  workItemIds: number[];
  dryRun?: boolean;
}

export interface AdoFlowLinkResult {
  workItemId: number;
  action: 'linked' | 'already_linked' | 'would_link';
}

export interface AdoFlowDesignSyncArgs extends Omit<AdoFlowProjectConfig, 'repo'> {
  specFile: string;
  featureTitle: string;
  assignedTo?: string | null;
  specRef?: string | null;
  backlogId?: number | null;
  backlogItemType?: string | null;
  syncMode?: 'board-to-doc' | 'doc-to-board' | 'bidirectional';
  dryRun?: boolean;
}

export interface AdoFlowDesignSyncResult {
  action: string;
  backlogId?: number | null;
  boardUpdated?: boolean;
  docUpdated?: boolean;
  specRef?: string | null;
}

export type AdoFlowErrorKind =
  | 'auth_error'
  | 'command_not_found'
  | 'invalid_json'
  | 'timeout'
  | 'ado_validation_error'
  | 'ado_conflict'
  | 'unknown_error';

export interface AdoFlowError {
  command: AdoFlowCommand;
  kind: AdoFlowErrorKind;
  message: string;
  stderr?: string | null;
  stdout?: string | null;
  exitCode?: number | null;
  timedOut?: boolean;
}

export interface AdoFlowCommandResponse<T> {
  success: boolean;
  data?: T;
  error?: AdoFlowError;
}
