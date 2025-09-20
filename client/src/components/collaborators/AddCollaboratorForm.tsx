import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { api } from '../../lib/api';
import { Collaborator } from '../../types';

export const AddCollaboratorForm: React.FC<{ onCreated: (collaborator: Collaborator) => void }> = ({ onCreated }) => {
  const [form, setForm] = React.useState({ name: '', email: '', phone: '', price_percentage: 100 });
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
      const result = (await api.addCollaborator({
        ...form,
        price_percentage: Number(form.price_percentage)
      })) as Collaborator;
      onCreated(result);
      setForm({ name: '', email: '', phone: '', price_percentage: 100 });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nuovo Collaboratore</CardTitle>
      </CardHeader>
      <CardContent>
        {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium">Nome</label>
            <Input value={form.name} onChange={(event) => handleChange('name', event.target.value)} required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>
            <Input type="email" value={form.email} onChange={(event) => handleChange('email', event.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Telefono</label>
            <Input value={form.phone} onChange={(event) => handleChange('phone', event.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Percentuale Prezzo</label>
            <Input
              type="number"
              min={0}
              max={200}
              step="0.1"
              value={form.price_percentage}
              onChange={(event) => handleChange('price_percentage', Number(event.target.value))}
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
