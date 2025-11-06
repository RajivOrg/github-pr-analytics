import PRTable from '../PRTable';

export default function PRTableExample() {
  const mockData = [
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
  ];

  return (
    <div className="p-6">
      <PRTable data={mockData} />
    </div>
  );
}
