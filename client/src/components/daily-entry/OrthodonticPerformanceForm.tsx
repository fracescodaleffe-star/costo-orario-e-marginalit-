import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { api } from '../../lib/api';

export const OrthodonticPerformanceForm: React.FC<{ onCreated: () => void }> = ({ onCreated }) => {
  const today = React.useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [form, setForm] = React.useState({
    date: today,
    patient_first_name: '',
    patient_last_name: '',
    fee: 0,
    notes: ''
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
      await api.addOrthodonticPerformance({ ...form, fee: Number(form.fee) });
      setForm({ date: today, patient_first_name: '', patient_last_name: '', fee: 0, notes: '' });
      onCreated();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Prestazioni Ortodontiche - Laura Ghidotti</CardTitle>
      </CardHeader>
      <CardContent>
        {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Data</Label>
              <Input type="date" value={form.date} onChange={(event) => handleChange('date', event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Parcella</Label>
              <Input type="number" min={0} value={form.fee} onChange={(event) => handleChange('fee', Number(event.target.value))} required />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Nome Paziente</Label>
              <Input value={form.patient_first_name} onChange={(event) => handleChange('patient_first_name', event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Cognome Paziente</Label>
              <Input value={form.patient_last_name} onChange={(event) => handleChange('patient_last_name', event.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Note</Label>
            <Textarea value={form.notes} onChange={(event) => handleChange('notes', event.target.value)} />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? 'Salvataggio...' : 'Salva'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
