import { PerformanceChart } from '../components/dashboard/PerformanceChart';
import { CollaboratorPerformanceChart } from '../components/dashboard/CollaboratorPerformanceChart';

const DashboardPage = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <PerformanceChart />
      <CollaboratorPerformanceChart />
    </div>
  );
};

export default DashboardPage;
