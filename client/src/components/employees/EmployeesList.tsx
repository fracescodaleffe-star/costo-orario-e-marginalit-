import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Employee } from '../../types';

export const EmployeesList: React.FC<{ employees: Employee[] }> = ({ employees }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Dipendenti</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {employees.map((employee) => (
          <div key={employee.id} className="rounded-md border bg-card p-4">
            <h3 className="text-lg font-semibold">
              {employee.first_name} {employee.last_name}
            </h3>
            <p className="text-sm text-muted-foreground">
              Contratto: {employee.contract_hours_per_week}h/settimana · Ferie: {employee.vacation_days_per_year} giorni
            </p>
            <p className="text-sm text-muted-foreground">
              Orario: Lun {employee.monday_hours}h · Mar {employee.tuesday_hours}h · Mer {employee.wednesday_hours}h · Gio {employee.thursday_hours}h · Ven {employee.friday_hours}h
            </p>
          </div>
        ))}
        {!employees.length && <p className="text-sm text-muted-foreground">Nessun dipendente.</p>}
      </CardContent>
    </Card>
  );
};
