import { DailyPerformanceForm } from '../components/daily-entry/DailyPerformanceForm';
import { OrthodonticPerformanceForm } from '../components/daily-entry/OrthodonticPerformanceForm';
import { DailyPerformancesList } from '../components/daily-entry/DailyPerformancesList';
import { OrthodonticPerformancesList } from '../components/daily-entry/OrthodonticPerformancesList';
import React from 'react';

const DailyEntryPage = () => {
  const [refreshToken, setRefreshToken] = React.useState(0);
  const triggerRefresh = () => setRefreshToken((token) => token + 1);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <DailyPerformanceForm onCreated={triggerRefresh} />
        <OrthodonticPerformanceForm onCreated={triggerRefresh} />
      </div>
      <div key={refreshToken} className="space-y-6">
        <DailyPerformancesList />
        <OrthodonticPerformancesList />
      </div>
    </div>
  );
};

export default DailyEntryPage;
