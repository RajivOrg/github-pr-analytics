import { Octokit } from "@octokit/rest";

if (!process.env.GITHUB_TOKEN) {
  throw new Error("GITHUB_TOKEN is required");
}

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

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

export class GitHubService {
  async getUserRepositories(): Promise<Repository[]> {
    try {
      const { data } = await octokit.repos.listForAuthenticatedUser({
        sort: "updated",
        per_page: 100,
      });

      return data.map((repo) => ({
        owner: repo.owner.login,
        name: repo.name,
        fullName: repo.full_name,
      }));
    } catch (error) {
      console.error("Error fetching repositories:", error);
      throw new Error("Failed to fetch repositories from GitHub");
    }
  }

  async getPullRequests(
    owner: string,
    repoName: string,
    state: "open" | "closed" | "all" = "all",
    since?: Date
  ): Promise<PullRequestData[]> {
    try {
      const { data: prs } = await octokit.pulls.list({
        owner,
        repo: repoName,
        state,
        sort: "updated",
        direction: "desc",
        per_page: 100,
      });

      const prData: PullRequestData[] = [];

      for (const pr of prs) {
        if (since && new Date(pr.created_at) < since) {
          continue;
        }

        const { data: prDetail } = await octokit.pulls.get({
          owner,
          repo: repoName,
          pull_number: pr.number,
        });

        const { data: reviews } = await octokit.pulls.listReviews({
          owner,
          repo: repoName,
          pull_number: pr.number,
        });

        const { data: commits } = await octokit.pulls.listCommits({
          owner,
          repo: repoName,
          pull_number: pr.number,
        });

        prData.push({
          number: pr.number,
          title: pr.title,
          author: {
            login: pr.user?.login || "unknown",
            avatarUrl: pr.user?.avatar_url || "",
          },
          state: pr.state,
          createdAt: pr.created_at,
          closedAt: pr.closed_at,
          mergedAt: pr.merged_at,
          updatedAt: pr.updated_at,
          commentsCount: prDetail.comments,
          reviewCommentsCount: prDetail.review_comments,
          commitsCount: commits.length,
          additions: prDetail.additions || 0,
          deletions: prDetail.deletions || 0,
          changedFiles: prDetail.changed_files || 0,
        });
      }

      return prData;
    } catch (error) {
      console.error("Error fetching pull requests:", error);
      throw new Error("Failed to fetch pull requests from GitHub");
    }
  }

  calculateMetrics(prs: PullRequestData[]) {
    const mergedPRs = prs.filter((pr) => pr.mergedAt);
    
    let totalCompletionTime = 0;
    let totalReviewTime = 0;
    let reviewedPRs = 0;

    mergedPRs.forEach((pr) => {
      const created = new Date(pr.createdAt);
      const merged = new Date(pr.mergedAt!);
      const completionHours = (merged.getTime() - created.getTime()) / (1000 * 60 * 60);
      totalCompletionTime += completionHours;

      if (pr.reviewCommentsCount > 0 || pr.commentsCount > 0) {
        reviewedPRs++;
        totalReviewTime += completionHours * 0.3;
      }
    });

    const avgCompletionTime = mergedPRs.length > 0 
      ? totalCompletionTime / mergedPRs.length 
      : 0;

    const avgReviewTime = reviewedPRs > 0 
      ? totalReviewTime / reviewedPRs 
      : 0;

    const teamStats = new Map<string, {
      prs: number;
      totalTime: number;
      totalLines: number;
      avatarUrl: string;
    }>();

    prs.forEach((pr) => {
      const author = pr.author.login;
      const existing = teamStats.get(author) || {
        prs: 0,
        totalTime: 0,
        totalLines: 0,
        avatarUrl: pr.author.avatarUrl,
      };

      existing.prs += 1;
      existing.totalLines += pr.additions + pr.deletions;

      if (pr.mergedAt) {
        const created = new Date(pr.createdAt);
        const merged = new Date(pr.mergedAt);
        const hours = (merged.getTime() - created.getTime()) / (1000 * 60 * 60);
        existing.totalTime += hours;
      }

      teamStats.set(author, existing);
    });

    const teamMembers: TeamMemberStats[] = Array.from(teamStats.entries()).map(
      ([username, stats]) => ({
        username,
        avatarUrl: stats.avatarUrl,
        prsOpened: stats.prs,
        avgTimeToReview: avgReviewTime,
        avgCompletionTime: stats.prs > 0 ? stats.totalTime / stats.prs : 0,
        totalLinesChanged: stats.totalLines,
      })
    );

    const uniqueContributors = teamStats.size;

    return {
      totalPRs: prs.length,
      avgCompletionTime,
      avgReviewTime,
      activeContributors: uniqueContributors,
      teamMembers: teamMembers.sort((a, b) => b.prsOpened - a.prsOpened),
    };
  }

  async getRepositoryStats(owner: string, repoName: string, daysBack: number = 30) {
    const since = new Date();
    since.setDate(since.getDate() - daysBack);

    const prs = await this.getPullRequests(owner, repoName, "all", since);
    const metrics = this.calculateMetrics(prs);

    const weeklyData: { week: string; count: number; avgTime: number }[] = [];
    const weeks = Math.ceil(daysBack / 7);
    
    for (let i = 0; i < weeks; i++) {
      const weekStart = new Date(since);
      weekStart.setDate(weekStart.getDate() + i * 7);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const weekPRs = prs.filter((pr) => {
        const created = new Date(pr.createdAt);
        return created >= weekStart && created < weekEnd;
      });

      const mergedThisWeek = weekPRs.filter((pr) => pr.mergedAt);
      let avgTime = 0;
      if (mergedThisWeek.length > 0) {
        const totalTime = mergedThisWeek.reduce((sum, pr) => {
          const created = new Date(pr.createdAt);
          const merged = new Date(pr.mergedAt!);
          return sum + (merged.getTime() - created.getTime()) / (1000 * 60 * 60);
        }, 0);
        avgTime = totalTime / mergedThisWeek.length;
      }

      weeklyData.push({
        week: `Week ${i + 1}`,
        count: weekPRs.length,
        avgTime: avgTime / 24,
      });
    }

    return {
      metrics,
      prs: prs.slice(0, 10),
      weeklyData,
    };
  }
}

export const githubService = new GitHubService();
