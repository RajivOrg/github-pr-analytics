import MetricCard from '../MetricCard';
import { Clock } from 'lucide-react';

export default function MetricCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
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
      />
      <MetricCard
        label="Avg Review Time"
        value="4.5 hrs"
        trend={{ value: 15, isPositive: true }}
      />
      <MetricCard
        label="Active Contributors"
        value="12"
      />
    </div>
  );
}
