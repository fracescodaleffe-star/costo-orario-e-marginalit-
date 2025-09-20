import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { api } from '../../lib/api';
import { Employee } from '../../types';

const defaultSchedule = {
  monday_hours: 8,
  tuesday_hours: 8,
  wednesday_hours: 8,
  thursday_hours: 8,
  friday_hours: 8,
  saturday_hours: 0,
  sunday_hours: 0
};

export const AddEmployeeForm: React.FC<{ onCreated: (employee: Employee) => void }> = ({ onCreated }) => {
  const [form, setForm] = React.useState({
    first_name: '',
    last_name: '',
    contract_hours_per_week: 40,
    vacation_days_per_year: 22,
    ...defaultSchedule,
    non_working_hours: ''
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleChange = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = (await api.addEmployee({
        ...form,
        contract_hours_per_week: Number(form.contract_hours_per_week),
        vacation_days_per_year: Number(form.vacation_days_per_year)
      })) as Employee;
      onCreated(result);
      setForm({
        first_name: '',
        last_name: '',
        contract_hours_per_week: 40,
        vacation_days_per_year: 22,
        ...defaultSchedule,
        non_working_hours: ''
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nuovo Dipendente</CardTitle>
      </CardHeader>
      <CardContent>
        {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Nome</label>
              <Input value={form.first_name} onChange={(event) => handleChange('first_name', event.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Cognome</label>
              <Input value={form.last_name} onChange={(event) => handleChange('last_name', event.target.value)} required />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Ore Contrattuali/Settimana</label>
              <Input
                type="number"
                min={0}
                value={form.contract_hours_per_week}
                onChange={(event) => handleChange('contract_hours_per_week', Number(event.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Giorni di Ferie/Anno</label>
              <Input
                type="number"
                min={0}
                value={form.vacation_days_per_year}
                onChange={(event) => handleChange('vacation_days_per_year', Number(event.target.value))}
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Object.entries(defaultSchedule).map(([key]) => (
              <div key={key} className="space-y-2">
                <label className="text-sm font-medium capitalize">{key.replace('_hours', '')}</label>
                <Input
                  type="number"
                  min={0}
                  step="0.25"
                  value={(form as any)[key]}
                  onChange={(event) => handleChange(key, Number(event.target.value))}
                />
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Ore non lavorative (formato JSON)</label>
            <Input value={form.non_working_hours} onChange={(event) => handleChange('non_working_hours', event.target.value)} />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? 'Salvataggio...' : 'Aggiungi'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
