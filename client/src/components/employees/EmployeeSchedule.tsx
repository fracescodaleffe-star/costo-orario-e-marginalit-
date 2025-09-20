import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Employee, EmployeeTimeEntry } from '../../types';
import { api } from '../../lib/api';
import { TimeEntryDialog } from './TimeEntryDialog';

const months = [
  'Gennaio',
  'Febbraio',
  'Marzo',
  'Aprile',
  'Maggio',
  'Giugno',
  'Luglio',
  'Agosto',
  'Settembre',
  'Ottobre',
  'Novembre',
  'Dicembre'
];

type Props = {
  employees: Employee[];
};

type EntryMap = Record<number, Record<string, EmployeeTimeEntry>>;

export const EmployeeSchedule: React.FC<Props> = ({ employees }) => {
  const now = new Date();
  const [month, setMonth] = React.useState(now.getMonth());
  const [year, setYear] = React.useState(now.getFullYear());
  const [entries, setEntries] = React.useState<EntryMap>({});
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const loadEntries = React.useCallback(() => {
    if (!employees.length) return;
    setLoading(true);
    setError(null);
    Promise.all(employees.map((employee) => api.getEmployeeTimeEntries(employee.id, { year, month: month + 1 })))
      .then((responses) => {
        const map: EntryMap = {};
        responses.forEach((response, index) => {
          const employee = employees[index];
          map[employee.id] = {};
          (response as EmployeeTimeEntry[]).forEach((entry) => {
            map[employee.id][entry.date] = entry;
          });
        });
        setEntries(map);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [employees, month, year]);

  React.useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleSaved = (employeeId: number, entry: EmployeeTimeEntry) => {
    setEntries((prev) => ({
      ...prev,
      [employeeId]: {
        ...(prev[employeeId] ?? {}),
        [entry.date]: entry
      }
    }));
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(year, month + offset, 1);
    setYear(newDate.getFullYear());
    setMonth(newDate.getMonth());
  };

  const dates = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    const date = new Date(year, month, day).toISOString().slice(0, 10);
    return { day, date };
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Orario Mensile</CardTitle>
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" onClick={() => changeMonth(-1)}>
              &larr;
            </Button>
            <span className="text-sm font-medium">
              {months[month]} {year}
            </span>
            <Button size="sm" variant="outline" onClick={() => changeMonth(1)}>
              &rarr;
            </Button>
          </div>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </CardHeader>
      <CardContent className="overflow-x-auto">
        {loading ? (
          <p>Caricamento...</p>
        ) : (
          <table className="min-w-[800px] text-xs">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-background px-2 py-1 text-left">Dipendente</th>
                {dates.map((date) => (
                  <th key={date.date} className="px-2 py-1 text-center">
                    {date.day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee.id} className="border-t">
                  <td className="sticky left-0 z-10 bg-background px-2 py-1 text-sm font-semibold">
                    {employee.first_name} {employee.last_name}
                  </td>
                  {dates.map((date) => (
                    <td key={date.date} className="px-1 py-1 text-center">
                      <TimeEntryDialog
                        employee={employee}
                        date={date.date}
                        entry={entries[employee.id]?.[date.date]}
                        onSaved={(entry) => handleSaved(employee.id, entry)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
              {!employees.length && (
                <tr>
                  <td colSpan={dates.length + 1} className="py-4 text-center text-sm text-muted-foreground">
                    Nessun dipendente.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
};
