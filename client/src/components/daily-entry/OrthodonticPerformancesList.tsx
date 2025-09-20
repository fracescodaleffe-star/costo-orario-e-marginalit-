import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { api } from '../../lib/api';
import { OrthodonticPerformance } from '../../types';
import { formatCurrency, formatDate } from '../../lib/utils';

export const OrthodonticPerformancesList: React.FC = () => {
  const today = React.useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [date, setDate] = React.useState(today);
  const [performances, setPerformances] = React.useState<OrthodonticPerformance[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const loadPerformances = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .getOrthodonticPerformances(date)
      .then((response) => setPerformances(response as OrthodonticPerformance[]))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [date]);

  React.useEffect(() => {
    loadPerformances();
  }, [loadPerformances]);

  const handleDelete = async (id: number) => {
    await api.deleteOrthodonticPerformance(id);
    loadPerformances();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Prestazioni Ortodontiche del Giorno</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-2">
          <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          <Button onClick={loadPerformances} disabled={loading}>
            Aggiorna
          </Button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <ScrollArea className="max-h-[400px]">
          <ul className="space-y-3">
            {performances.map((performance) => (
              <li key={performance.id} className="rounded-md border bg-card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold">
                      {performance.patient_first_name} {performance.patient_last_name}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(performance.date)} · {formatCurrency(performance.fee)}
                    </p>
                    {performance.notes && <p className="mt-2 text-sm">{performance.notes}</p>}
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(performance.id)}>
                    Elimina
                  </Button>
                </div>
              </li>
            ))}
            {!performances.length && <p className="text-sm text-muted-foreground">Nessuna prestazione per questa data.</p>}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
