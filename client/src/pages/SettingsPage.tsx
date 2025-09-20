import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { api } from '../lib/api';

const SettingsPage = () => {
  const [message, setMessage] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleBackup = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await fetch('/api/backup');
      if (!response.ok) throw new Error('Impossibile eseguire il backup');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'database.sqlite';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setMessage('Backup completato.');
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!window.confirm('Ripristinare il database sovrascriverà i dati esistenti. Continuare?')) {
      return;
    }
    const formData = new FormData();
    formData.append('database', file);
    setLoading(true);
    setMessage(null);
    try {
      await api.restore(formData);
      setMessage('Database ripristinato con successo.');
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Backup e Ripristino</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-2 md:flex-row">
          <Button onClick={handleBackup} disabled={loading}>
            Esegui Backup
          </Button>
          <label className="inline-flex items-center space-x-2 text-sm">
            <Button asChild variant="secondary" disabled={loading}>
              <span>Ripristina da File</span>
            </Button>
            <input type="file" className="hidden" accept=".sqlite" onChange={handleRestore} />
          </label>
        </div>
        {message && <p className="text-sm">{message}</p>}
      </CardContent>
    </Card>
  );
};

export default SettingsPage;
