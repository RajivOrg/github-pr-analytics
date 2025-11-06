import PRChart from '../PRChart';

export default function PRChartExample() {
  const lineData = [
    { date: "Jan 1", value: 3.5 },
    { date: "Jan 8", value: 2.8 },
    { date: "Jan 15", value: 3.2 },
    { date: "Jan 22", value: 2.5 },
    { date: "Jan 29", value: 3.8 },
  ];

  const barData = [
    { date: "Sarah", value: 24 },
    { date: "Mike", value: 18 },
    { date: "Alex", value: 31 },
    { date: "Emma", value: 15 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
      <PRChart title="Avg Completion Time (days)" data={lineData} type="line" />
      <PRChart title="PR Volume by Team Member" data={barData} type="bar" />
    </div>
  );
}
