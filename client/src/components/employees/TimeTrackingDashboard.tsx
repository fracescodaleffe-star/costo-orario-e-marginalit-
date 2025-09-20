import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { EmployeeSummary } from '../../types';

export const TimeTrackingDashboard: React.FC<{ summaries: EmployeeSummary[] }> = ({ summaries }) => {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {summaries.map((summary) => {
        const workedRatio = summary.expectedHours
          ? Math.min(100, Math.round((summary.workedHours / summary.expectedHours) * 100))
          : 0;
        const vacationRatio = summary.vacationDays
          ? Math.min(100, Math.round((summary.vacationUsed / summary.vacationDays) * 100))
          : 0;
        return (
          <Card key={summary.employee.id}>
            <CardHeader>
              <CardTitle>
                {summary.employee.first_name} {summary.employee.last_name}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium">Ore lavorate vs previste ({summary.workedHours.toFixed(1)} / {summary.expectedHours.toFixed(1)})</p>
                <Progress value={workedRatio} />
              </div>
              <div>
                <p className="text-sm font-medium">Ferie utilizzate ({summary.vacationUsed} / {summary.vacationDays})</p>
                <Progress value={vacationRatio} />
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Ore settimana corrente</p>
                  <p className="text-lg font-semibold">{summary.weekHours.toFixed(1)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Straordinari totali</p>
                  <p className="text-lg font-semibold">{summary.overtimeHours.toFixed(1)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
      {!summaries.length && <p className="text-sm text-muted-foreground">Nessun dipendente.</p>}
    </div>
  );
};
