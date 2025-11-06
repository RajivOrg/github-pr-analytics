import PRListItem from '../PRListItem';

export default function PRListItemExample() {
  const mockPRs = [
    {
      title: "Add user authentication with OAuth",
      author: { name: "Sarah Chen" },
      status: "merged" as const,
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
      status: "open" as const,
      openedAt: "5 hours ago",
      reviewCount: 1,
      filesChanged: 8,
    },
  ];

  return (
    <div className="space-y-4 p-6">
      {mockPRs.map((pr, idx) => (
        <PRListItem key={idx} pr={pr} />
      ))}
    </div>
  );
}
