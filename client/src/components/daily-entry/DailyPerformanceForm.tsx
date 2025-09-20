import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select } from '../ui/select';
import { api } from '../../lib/api';
import { Collaborator, Service } from '../../types';

type PerformanceFormState = {
  date: string;
  patient_code: string;
  collaborator_id: string;
  service_id: string;
  quantity: number;
  notes: string;
};

const defaultPerformanceState = (date: string): PerformanceFormState => ({
  date,
  patient_code: '',
  collaborator_id: '',
  service_id: '',
  quantity: 1,
  notes: ''
});

export const DailyPerformanceForm: React.FC<{ onCreated: () => void }> = ({ onCreated }) => {
  const today = React.useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [collaborators, setCollaborators] = React.useState<Collaborator[]>([]);
  const [services, setServices] = React.useState<Service[]>([]);
  const [primary, setPrimary] = React.useState<PerformanceFormState>(defaultPerformanceState(today));
  const [secondary, setSecondary] = React.useState<PerformanceFormState | null>(null);
  const [includeSecond, setIncludeSecond] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    Promise.all([api.getCollaborators(), api.getServices()])
      .then(([collaboratorsResponse, servicesResponse]) => {
        setCollaborators(collaboratorsResponse as Collaborator[]);
        setServices(servicesResponse as Service[]);
      })
      .catch((err) => setError(err.message));
  }, []);

  const handlePrimaryChange = (field: keyof PerformanceFormState, value: string | number) => {
    setPrimary((prev) => ({ ...prev, [field]: value }));
    if (field === 'collaborator_id' && includeSecond) {
      setSecondary((prev) => (prev ? { ...prev, collaborator_id: value as string } : null));
    }
  };

  const handleSecondaryChange = (field: keyof PerformanceFormState, value: string | number) => {
    setSecondary((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payloads = [primary, includeSecond && secondary ? secondary : null]
        .filter(Boolean)
        .map((item) => ({
          ...item,
          collaborator_id: Number(item!.collaborator_id),
          service_id: Number(item!.service_id)
        }));

      for (const payload of payloads) {
        await api.addDailyPerformance(payload);
      }

      setPrimary(defaultPerformanceState(primary.date));
      setSecondary(includeSecond ? defaultPerformanceState(primary.date) : null);
      onCreated();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (includeSecond && !secondary) {
      setSecondary({ ...defaultPerformanceState(primary.date), collaborator_id: primary.collaborator_id });
    } else if (!includeSecond) {
      setSecondary(null);
    }
  }, [includeSecond, primary.collaborator_id, primary.date, secondary]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Inserisci Prestazione</CardTitle>
      </CardHeader>
      <CardContent>
        {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="date">Data</Label>
              <Input
                id="date"
                type="date"
                value={primary.date}
                onChange={(event) => handlePrimaryChange('date', event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="patient">Codice Paziente</Label>
              <Input
                id="patient"
                value={primary.patient_code}
                onChange={(event) => handlePrimaryChange('patient_code', event.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Collaboratore</Label>
              <Select
                value={primary.collaborator_id}
                onChange={(event) => handlePrimaryChange('collaborator_id', event.target.value)}
                options={[{ label: 'Seleziona', value: '' }, ...collaborators.map((c) => ({ label: c.name, value: c.id }))]}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Prestazione</Label>
              <Select
                value={primary.service_id}
                onChange={(event) => handlePrimaryChange('service_id', event.target.value)}
                options={[{ label: 'Seleziona', value: '' }, ...services.map((s) => ({ label: s.name, value: s.id }))]}
                required
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Quantità</Label>
              <Input
                type="number"
                min={1}
                value={primary.quantity}
                onChange={(event) => handlePrimaryChange('quantity', Number(event.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Note</Label>
              <Textarea value={primary.notes} onChange={(event) => handlePrimaryChange('notes', event.target.value)} />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center space-x-2 text-sm">
              <input
                type="checkbox"
                checked={includeSecond}
                onChange={(event) => setIncludeSecond(event.target.checked)}
              />
              <span>Aggiungi seconda prestazione</span>
            </label>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvataggio...' : 'Salva'}
            </Button>
          </div>
          {includeSecond && secondary && (
            <div className="rounded-md border bg-muted/40 p-4">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">Seconda prestazione</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Collaboratore</Label>
                  <Select
                    value={secondary.collaborator_id}
                    onChange={(event) => handleSecondaryChange('collaborator_id', event.target.value)}
                    options={[{ label: 'Seleziona', value: '' }, ...collaborators.map((c) => ({ label: c.name, value: c.id }))]}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Prestazione</Label>
                  <Select
                    value={secondary.service_id}
                    onChange={(event) => handleSecondaryChange('service_id', event.target.value)}
                    options={[{ label: 'Seleziona', value: '' }, ...services.map((s) => ({ label: s.name, value: s.id }))]}
                    required
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Quantità</Label>
                  <Input
                    type="number"
                    min={1}
                    value={secondary.quantity}
                    onChange={(event) => handleSecondaryChange('quantity', Number(event.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Note</Label>
                  <Textarea value={secondary.notes} onChange={(event) => handleSecondaryChange('notes', event.target.value)} />
                </div>
              </div>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
};
