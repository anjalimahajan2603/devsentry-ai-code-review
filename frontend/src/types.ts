export type Role = 'USER' | 'ADMIN';

export type ReviewStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export type FindingSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export type FindingSource = 'RULE' | 'AI';

export interface User {
  id: string;
  login: string;
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
  role: Role;
  createdAt: string;
}

export interface GitHubAuthorizeResponse {
  authorizeUrl: string;
}

export interface RepositoryConnection {
  id: string;
  githubRepoId: number;
  owner: string;
  name: string;
  fullName: string;
  htmlUrl: string | null;
  description: string | null;
  defaultBranch: string | null;
  webhookEnabled: boolean;
  active: boolean;
  connectedAt: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  owner: string | null;
  fullName: string;
  description: string | null;
  privateRepository: boolean;
  defaultBranch: string | null;
  htmlUrl: string | null;
  connected: boolean;
}

export interface GitHubPullRequest {
  number: number;
  title: string;
  author: string | null;
  authorAvatarUrl: string | null;
  htmlUrl: string | null;
  headSha: string | null;
  headBranch: string | null;
  baseBranch: string | null;
  state: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ReviewSummary {
  id: string;
  repositoryId: string;
  repositoryFullName: string;
  prNumber: number;
  prTitle: string | null;
  prAuthor: string | null;
  headSha: string | null;
  status: ReviewStatus;
  score: number | null;
  summary: string | null;
  filesChanged: number;
  triggerSource: string;
  createdAt: string;
  findingCount: number;
  criticalCount: number;
  highCount: number;
}

export interface Finding {
  id: string;
  ruleId: string;
  category: string;
  severity: FindingSeverity;
  source: FindingSource;
  filePath: string | null;
  lineNumber: number | null;
  title: string;
  description: string;
  suggestion: string | null;
}

export interface ReviewDetail {
  id: string;
  repositoryId: string;
  repositoryFullName: string;
  prNumber: number;
  prTitle: string | null;
  prAuthor: string | null;
  headSha: string | null;
  baseBranch: string | null;
  headBranch: string | null;
  htmlUrl: string | null;
  status: ReviewStatus;
  score: number | null;
  summary: string | null;
  filesChanged: number;
  triggerSource: string;
  triggeredBy: string | null;
  createdAt: string;
  findings: Finding[];
  criticalCount: number;
  highCount: number;
}

export interface Dashboard {
  totalReviews: number;
  completedReviews: number;
  pendingReviews: number;
  failedReviews: number;
  averageScore: number;
  totalFindings: number;
  findingsBySeverity: Record<string, number>;
  findingsBySource: Record<string, number>;
  connectedRepositories: number;
  recentReviews: ReviewSummary[];
}
