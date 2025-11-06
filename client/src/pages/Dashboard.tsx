import { useState, useEffect } from "react";
import { Clock, GitPullRequest, Users, TrendingUp } from "lucide-react";
import MetricCard from "@/components/MetricCard";
import PRChart from "@/components/PRChart";
import PRTable, { type TeamMember } from "@/components/PRTable";
import PRListItem, { type PullRequest } from "@/components/PRListItem";
import DateRangeFilter from "@/components/DateRangeFilter";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchRepositoryStats, type Repository } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";

interface DashboardProps {
  selectedRepo?: Repository;
}

export default function Dashboard({ selectedRepo }: DashboardProps) {
  const [daysBack, setDaysBack] = useState(30);

  const { data: stats, isLoading, error } = useQuery({
    queryKey: ["/api/stats", selectedRepo?.owner, selectedRepo?.name, daysBack],
    queryFn: () => fetchRepositoryStats(selectedRepo!.owner, selectedRepo!.name, daysBack),
    enabled: !!selectedRepo,
  });

  if (!selectedRepo) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <GitPullRequest className="h-12 w-12 mx-auto text-muted-foreground" />
          <h2 className="text-xl font-medium">Select a Repository</h2>
          <p className="text-sm text-muted-foreground">
            Choose a repository from the sidebar to view its PR analytics
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">Loading analytics...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-card rounded-md animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <p className="text-destructive">Failed to load repository statistics</p>
          <p className="text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Unknown error occurred"}
          </p>
        </div>
      </div>
    );
  }

  const { metrics, prs, weeklyData } = stats;

  const teamData: TeamMember[] = metrics.teamMembers.map((member) => ({
    name: member.username,
    avatar: member.avatarUrl,
    prsOpened: member.prsOpened,
    avgTimeToReview: `${(member.avgTimeToReview / 24).toFixed(1)} days`,
    avgCompletionTime: `${(member.avgCompletionTime / 24).toFixed(1)} days`,
    linesChanged: member.totalLinesChanged,
  }));

  const recentPRs: PullRequest[] = prs.slice(0, 10).map((pr) => {
    const timeToComplete = pr.mergedAt
      ? ((new Date(pr.mergedAt).getTime() - new Date(pr.createdAt).getTime()) / (1000 * 60 * 60 * 24)).toFixed(1)
      : undefined;

    return {
      title: pr.title,
      author: {
        name: pr.author.login,
        avatar: pr.author.avatarUrl,
      },
      status: pr.mergedAt ? "merged" : pr.state === "open" ? "open" : "draft",
      openedAt: formatDistanceToNow(new Date(pr.createdAt), { addSuffix: true }),
      mergedAt: pr.mergedAt ? formatDistanceToNow(new Date(pr.mergedAt), { addSuffix: true }) : undefined,
      timeToComplete: timeToComplete ? `${timeToComplete} days` : undefined,
      reviewCount: pr.reviewCommentsCount + pr.commentsCount,
      filesChanged: pr.changedFiles,
    };
  });

  const completionTimeData = weeklyData.map((week) => ({
    date: week.week,
    value: parseFloat(week.avgTime.toFixed(1)),
  }));

  const volumeData = weeklyData.map((week) => ({
    date: week.week,
    value: week.count,
  }));

  const avgCompletionDays = (metrics.avgCompletionTime / 24).toFixed(1);
  const avgReviewHours = (metrics.avgReviewTime).toFixed(1);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {selectedRepo.owner}/{selectedRepo.name} - Last {daysBack} days
          </p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <DateRangeFilter />
          <Button variant="outline" size="sm" data-testid="button-export">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          label="Avg Completion Time"
          value={`${avgCompletionDays} days`}
          icon={<Clock className="h-4 w-4" />}
        />
        <MetricCard
          label="Total PRs"
          value={metrics.totalPRs}
          icon={<GitPullRequest className="h-4 w-4" />}
        />
        <MetricCard
          label="Avg Review Time"
          value={`${avgReviewHours} hrs`}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <MetricCard
          label="Active Contributors"
          value={metrics.activeContributors}
          icon={<Users className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PRChart
          title="Avg Completion Time Trend"
          data={completionTimeData}
          type="line"
        />
        <PRChart
          title="PR Volume by Week"
          data={volumeData}
          type="bar"
        />
      </div>

      {teamData.length > 0 && (
        <div>
          <h2 className="text-lg font-medium mb-4">Team Performance</h2>
          <PRTable data={teamData} />
        </div>
      )}

      {recentPRs.length > 0 && (
        <div>
          <h2 className="text-lg font-medium mb-4">Recent Pull Requests</h2>
          <div className="space-y-4">
            {recentPRs.map((pr, idx) => (
              <PRListItem key={idx} pr={pr} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
