import { Clock, GitPullRequest, Users, TrendingUp } from "lucide-react";
import MetricCard from "@/components/MetricCard";
import PRChart from "@/components/PRChart";
import PRTable, { type TeamMember } from "@/components/PRTable";
import PRListItem, { type PullRequest } from "@/components/PRListItem";
import DateRangeFilter from "@/components/DateRangeFilter";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export default function Dashboard() {
  const teamData: TeamMember[] = [
    {
      name: "Sarah Chen",
      prsOpened: 24,
      avgTimeToReview: "3.2 hrs",
      avgCompletionTime: "2.8 days",
      linesChanged: 4521,
    },
    {
      name: "Mike Johnson",
      prsOpened: 18,
      avgTimeToReview: "4.1 hrs",
      avgCompletionTime: "3.5 days",
      linesChanged: 3205,
    },
    {
      name: "Alex Kumar",
      prsOpened: 31,
      avgTimeToReview: "2.9 hrs",
      avgCompletionTime: "2.1 days",
      linesChanged: 5892,
    },
    {
      name: "Emma Williams",
      prsOpened: 15,
      avgTimeToReview: "3.8 hrs",
      avgCompletionTime: "3.2 days",
      linesChanged: 2847,
    },
  ];

  const recentPRs: PullRequest[] = [
    {
      title: "Add user authentication with OAuth",
      author: { name: "Sarah Chen" },
      status: "merged",
      openedAt: "2 days ago",
      mergedAt: "1 day ago",
      timeToComplete: "1.2 days",
      reviewCount: 3,
      filesChanged: 12,
      commits: [
        { message: "Initial OAuth setup", date: "2d ago" },
        { message: "Add login UI", date: "2d ago" },
        { message: "Fix callback handling", date: "1d ago" },
      ],
    },
    {
      title: "Refactor database queries for performance",
      author: { name: "Mike Johnson" },
      status: "open",
      openedAt: "5 hours ago",
      reviewCount: 1,
      filesChanged: 8,
    },
    {
      title: "Update dependencies and fix vulnerabilities",
      author: { name: "Alex Kumar" },
      status: "merged",
      openedAt: "3 days ago",
      mergedAt: "2 days ago",
      timeToComplete: "0.9 days",
      reviewCount: 2,
      filesChanged: 5,
    },
  ];

  const completionTimeData = [
    { date: "Jan 1", value: 3.5 },
    { date: "Jan 8", value: 2.8 },
    { date: "Jan 15", value: 3.2 },
    { date: "Jan 22", value: 2.5 },
    { date: "Jan 29", value: 3.8 },
    { date: "Feb 5", value: 2.9 },
  ];

  const volumeData = [
    { date: "Week 1", value: 18 },
    { date: "Week 2", value: 24 },
    { date: "Week 3", value: 21 },
    { date: "Week 4", value: 27 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track your team's pull request performance and velocity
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
          value="3.2 days"
          trend={{ value: 12, isPositive: false }}
          icon={<Clock className="h-4 w-4" />}
        />
        <MetricCard
          label="Total PRs"
          value="127"
          trend={{ value: 8, isPositive: true }}
          icon={<GitPullRequest className="h-4 w-4" />}
        />
        <MetricCard
          label="Avg Review Time"
          value="4.5 hrs"
          trend={{ value: 15, isPositive: true }}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <MetricCard
          label="Active Contributors"
          value="12"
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

      <div>
        <h2 className="text-lg font-medium mb-4">Team Performance</h2>
        <PRTable data={teamData} />
      </div>

      <div>
        <h2 className="text-lg font-medium mb-4">Recent Pull Requests</h2>
        <div className="space-y-4">
          {recentPRs.map((pr, idx) => (
            <PRListItem key={idx} pr={pr} />
          ))}
        </div>
      </div>
    </div>
  );
}
