import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { api } from '../../lib/api';
import { Service } from '../../types';
import { formatCurrency } from '../../lib/utils';

export const ServicesList: React.FC<{ services: Service[]; onChange: (services: Service[]) => void }> = ({ services, onChange }) => {
  const [search, setSearch] = React.useState('');
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [editForm, setEditForm] = React.useState({ name: '', description: '', base_price: 0 });
  const [error, setError] = React.useState<string | null>(null);

  const filtered = services.filter((service) => service.name.toLowerCase().includes(search.toLowerCase()));

  const startEdit = (service: Service) => {
    setEditingId(service.id);
    setEditForm({ name: service.name, description: service.description ?? '', base_price: service.base_price });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (service: Service) => {
    try {
      const payload = { ...editForm, base_price: Number(editForm.base_price) };
      const updated = (await api.updateService(service.id, payload)) as Service;
      onChange(services.map((item) => (item.id === service.id ? updated : item)));
      setEditingId(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDelete = async (service: Service) => {
    try {
      await api.deleteService(service.id);
      onChange(services.filter((item) => item.id !== service.id));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Elenco Prestazioni</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input placeholder="Cerca" value={search} onChange={(event) => setSearch(event.target.value)} />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="space-y-4">
          {filtered.map((service) => (
            <div key={service.id} className="rounded-md border bg-card p-4">
              {editingId === service.id ? (
                <div className="space-y-3">
                  <Input value={editForm.name} onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))} />
                  <Textarea
                    value={editForm.description}
                    onChange={(event) => setEditForm((prev) => ({ ...prev, description: event.target.value }))}
                  />
                  <Input
                    type="number"
                    step="0.01"
                    value={editForm.base_price}
                    onChange={(event) => setEditForm((prev) => ({ ...prev, base_price: Number(event.target.value) }))}
                  />
                  <div className="flex space-x-2">
                    <Button size="sm" onClick={() => saveEdit(service)}>
                      Salva
                    </Button>
                    <Button size="sm" variant="secondary" onClick={cancelEdit}>
                      Annulla
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{service.name}</h3>
                    {service.description && <p className="text-sm text-muted-foreground">{service.description}</p>}
                    <p className="mt-2 text-sm font-medium">{formatCurrency(service.base_price)}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" onClick={() => startEdit(service)}>
                      Modifica
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(service)}>
                      Elimina
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
          {!filtered.length && <p className="text-sm text-muted-foreground">Nessuna prestazione trovata.</p>}
        </div>
      </CardContent>
    </Card>
  );
};
