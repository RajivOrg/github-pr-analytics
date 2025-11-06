export interface Repository {
  owner: string;
  name: string;
  fullName: string;
}

export interface PullRequestData {
  number: number;
  title: string;
  author: {
    login: string;
    avatarUrl: string;
  };
  state: string;
  createdAt: string;
  closedAt: string | null;
  mergedAt: string | null;
  updatedAt: string;
  commentsCount: number;
  reviewCommentsCount: number;
  commitsCount: number;
  additions: number;
  deletions: number;
  changedFiles: number;
}

export interface TeamMemberStats {
  username: string;
  avatarUrl: string;
  prsOpened: number;
  avgTimeToReview: number;
  avgCompletionTime: number;
  totalLinesChanged: number;
}

export interface RepositoryStats {
  metrics: {
    totalPRs: number;
    avgCompletionTime: number;
    avgReviewTime: number;
    activeContributors: number;
    teamMembers: TeamMemberStats[];
  };
  prs: PullRequestData[];
  weeklyData: {
    week: string;
    count: number;
    avgTime: number;
  }[];
}

export async function fetchRepositories(): Promise<Repository[]> {
  const response = await fetch("/api/repositories");
  if (!response.ok) {
    throw new Error("Failed to fetch repositories");
  }
  return response.json();
}

export async function fetchRepositoryStats(
  owner: string,
  repo: string,
  days: number = 30
): Promise<RepositoryStats> {
  const response = await fetch(`/api/stats/${owner}/${repo}?days=${days}`);
  if (!response.ok) {
    throw new Error("Failed to fetch repository stats");
  }
  return response.json();
}

export async function fetchPullRequests(
  owner: string,
  repo: string,
  state: "open" | "closed" | "all" = "all",
  days: number = 30
): Promise<PullRequestData[]> {
  const response = await fetch(`/api/pulls/${owner}/${repo}?state=${state}&days=${days}`);
  if (!response.ok) {
    throw new Error("Failed to fetch pull requests");
  }
  return response.json();
}
