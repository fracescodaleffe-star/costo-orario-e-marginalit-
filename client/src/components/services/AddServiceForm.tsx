import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { api } from '../../lib/api';
import { Service } from '../../types';

export const AddServiceForm: React.FC<{ onCreated: (service: Service) => void }> = ({ onCreated }) => {
  const [form, setForm] = React.useState({ name: '', description: '', base_price: 0 });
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
      const result = (await api.addService({ ...form, base_price: Number(form.base_price) })) as Service;
      onCreated(result);
      setForm({ name: '', description: '', base_price: 0 });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nuova Prestazione</CardTitle>
      </CardHeader>
      <CardContent>
        {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium">Nome</label>
            <Input value={form.name} onChange={(event) => handleChange('name', event.target.value)} required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Descrizione</label>
            <Textarea value={form.description} onChange={(event) => handleChange('description', event.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Prezzo Base (€)</label>
            <Input
              type="number"
              min={0}
              step="0.01"
              value={form.base_price}
              onChange={(event) => handleChange('base_price', Number(event.target.value))}
            />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? 'Salvataggio...' : 'Aggiungi'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
