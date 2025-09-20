import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Collaborator } from '../../types';
import { api } from '../../lib/api';
import { CollaboratorPricesDialog } from './CollaboratorPricesDialog';

export const CollaboratorsList: React.FC<{ collaborators: Collaborator[]; onChange: (collaborators: Collaborator[]) => void }> = ({
  collaborators,
  onChange
}) => {
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [percentage, setPercentage] = React.useState<number>(0);
  const [error, setError] = React.useState<string | null>(null);

  const startEdit = (collaborator: Collaborator) => {
    setEditingId(collaborator.id);
    setPercentage(collaborator.price_percentage);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (collaborator: Collaborator) => {
    try {
      await api.updateCollaboratorPercentage(collaborator.id, percentage);
      onChange(collaborators.map((item) => (item.id === collaborator.id ? { ...item, price_percentage: percentage } : item)));
      setEditingId(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Collaboratori</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="space-y-4">
          {collaborators.map((collaborator) => (
            <div key={collaborator.id} className="rounded-md border bg-card p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{collaborator.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {collaborator.email ?? 'Nessuna email'} · {collaborator.phone ?? 'Nessun telefono'}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2 md:flex-row md:items-center">
                  {editingId === collaborator.id ? (
                    <div className="flex items-center space-x-2">
                      <Input
                        type="number"
                        step="0.1"
                        value={percentage}
                        onChange={(event) => setPercentage(Number(event.target.value))}
                        className="w-24"
                      />
                      <Button size="sm" onClick={() => saveEdit(collaborator)}>
                        Salva
                      </Button>
                      <Button size="sm" variant="secondary" onClick={cancelEdit}>
                        Annulla
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-semibold">{collaborator.price_percentage}%</span>
                      <Button size="sm" variant="outline" onClick={() => startEdit(collaborator)}>
                        Modifica
                      </Button>
                    </div>
                  )}
                  <CollaboratorPricesDialog collaborator={collaborator} />
                </div>
              </div>
            </div>
          ))}
          {!collaborators.length && <p className="text-sm text-muted-foreground">Nessun collaboratore.</p>}
        </div>
      </CardContent>
    </Card>
  );
};
