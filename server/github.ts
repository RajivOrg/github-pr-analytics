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
  firstReviewAt: string | null;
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
      const prData: PullRequestData[] = [];
      let page = 1;
      const perPage = 100;
      let hasMore = true;

      while (hasMore && page <= 3) {
        const { data: prs } = await octokit.pulls.list({
          owner,
          repo: repoName,
          state,
          sort: "updated",
          direction: "desc",
          per_page: perPage,
          page,
        });

        if (prs.length === 0) {
          break;
        }

        const batchPromises = prs.map(async (pr) => {
          if (since && new Date(pr.created_at) < since) {
            return null;
          }

          const [prDetail, reviewsRes, commitsRes] = await Promise.all([
            octokit.pulls.get({
              owner,
              repo: repoName,
              pull_number: pr.number,
            }),
            octokit.pulls.listReviews({
              owner,
              repo: repoName,
              pull_number: pr.number,
            }),
            octokit.pulls.listCommits({
              owner,
              repo: repoName,
              pull_number: pr.number,
            }),
          ]);

          const firstReview = reviewsRes.data.length > 0
            ? reviewsRes.data.sort((a, b) => 
                new Date(a.submitted_at!).getTime() - new Date(b.submitted_at!).getTime()
              )[0]
            : null;

          return {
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
            firstReviewAt: firstReview?.submitted_at || null,
            commentsCount: prDetail.data.comments || 0,
            reviewCommentsCount: prDetail.data.review_comments || 0,
            commitsCount: commitsRes.data.length,
            additions: prDetail.data.additions || 0,
            deletions: prDetail.data.deletions || 0,
            changedFiles: prDetail.data.changed_files || 0,
          };
        });

        const batchResults = await Promise.all(batchPromises);
        prData.push(...batchResults.filter((pr): pr is PullRequestData => pr !== null));

        hasMore = prs.length === perPage;
        page++;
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

      if (pr.firstReviewAt) {
        const firstReview = new Date(pr.firstReviewAt);
        const reviewTimeHours = (firstReview.getTime() - created.getTime()) / (1000 * 60 * 60);
        if (reviewTimeHours > 0) {
          totalReviewTime += reviewTimeHours;
          reviewedPRs++;
        }
      }
    });

    const avgCompletionTime = mergedPRs.length > 0 
      ? totalCompletionTime / mergedPRs.length 
      : 0;

    const avgReviewTime = reviewedPRs > 0 
      ? totalReviewTime / reviewedPRs 
      : 0;

    const teamStats = new Map<string, {
      mergedPRs: PullRequestData[];
      totalPRs: number;
      totalLines: number;
      avatarUrl: string;
    }>();

    prs.forEach((pr) => {
      const author = pr.author.login;
      const existing = teamStats.get(author) || {
        mergedPRs: [],
        totalPRs: 0,
        totalLines: 0,
        avatarUrl: pr.author.avatarUrl,
      };

      existing.totalPRs += 1;
      existing.totalLines += pr.additions + pr.deletions;
      
      if (pr.mergedAt) {
        existing.mergedPRs.push(pr);
      }

      teamStats.set(author, existing);
    });

    const teamMembers: TeamMemberStats[] = Array.from(teamStats.entries()).map(
      ([username, stats]) => {
        let memberCompletionTime = 0;
        let memberReviewTime = 0;
        let memberReviewedCount = 0;

        stats.mergedPRs.forEach((pr) => {
          const created = new Date(pr.createdAt);
          const merged = new Date(pr.mergedAt!);
          memberCompletionTime += (merged.getTime() - created.getTime()) / (1000 * 60 * 60);

          if (pr.firstReviewAt) {
            const firstReview = new Date(pr.firstReviewAt);
            const reviewTime = (firstReview.getTime() - created.getTime()) / (1000 * 60 * 60);
            if (reviewTime > 0) {
              memberReviewTime += reviewTime;
              memberReviewedCount++;
            }
          }
        });

        return {
          username,
          avatarUrl: stats.avatarUrl,
          prsOpened: stats.totalPRs,
          avgTimeToReview: memberReviewedCount > 0 ? memberReviewTime / memberReviewedCount : 0,
          avgCompletionTime: stats.mergedPRs.length > 0 ? memberCompletionTime / stats.mergedPRs.length : 0,
          totalLinesChanged: stats.totalLines,
        };
      }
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
