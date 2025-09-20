import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { MonthlyReportGenerator } from '../components/reports/MonthlyReportGenerator';
import { AnnualReportGenerator } from '../components/reports/AnnualReportGenerator';

const ReportsPage = () => {
  return (
    <Tabs defaultValue="monthly">
      <TabsList>
        <TabsTrigger value="monthly">Report Mensile</TabsTrigger>
        <TabsTrigger value="annual">Report Annuale</TabsTrigger>
      </TabsList>
      <TabsContent value="monthly">
        <MonthlyReportGenerator />
      </TabsContent>
      <TabsContent value="annual">
        <AnnualReportGenerator />
      </TabsContent>
    </Tabs>
  );
};

export default ReportsPage;
