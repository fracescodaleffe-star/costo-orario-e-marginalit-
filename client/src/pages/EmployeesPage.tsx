import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { TimeTrackingDashboard } from '../components/employees/TimeTrackingDashboard';
import { EmployeeSchedule } from '../components/employees/EmployeeSchedule';
import { AddEmployeeForm } from '../components/employees/AddEmployeeForm';
import { EmployeesList } from '../components/employees/EmployeesList';
import { api } from '../lib/api';
import { Employee, EmployeeSummary } from '../types';
import { Button } from '../components/ui/button';

const EmployeesPage = () => {
  const [employees, setEmployees] = React.useState<Employee[]>([]);
  const [summaries, setSummaries] = React.useState<EmployeeSummary[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  const loadEmployees = React.useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([api.getEmployees(), api.getEmployeeSummaries()])
      .then(([employeesResponse, summariesResponse]) => {
        setEmployees(employeesResponse as Employee[]);
        setSummaries(summariesResponse as EmployeeSummary[]);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Gestione Dipendenti</h2>
        <Button variant="outline" size="sm" onClick={loadEmployees}>
          Aggiorna
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {loading ? (
        <p>Caricamento...</p>
      ) : (
        <Tabs defaultValue="dashboard">
          <TabsList>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="schedule">Orario</TabsTrigger>
            <TabsTrigger value="manage">Gestione</TabsTrigger>
          </TabsList>
          <TabsContent value="dashboard">
            <TimeTrackingDashboard summaries={summaries} />
          </TabsContent>
          <TabsContent value="schedule">
            <EmployeeSchedule employees={employees} />
          </TabsContent>
          <TabsContent value="manage">
            <div className="grid gap-6 lg:grid-cols-2">
              <AddEmployeeForm onCreated={(employee) => setEmployees((prev) => [employee, ...prev])} />
              <EmployeesList employees={employees} />
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default EmployeesPage;
