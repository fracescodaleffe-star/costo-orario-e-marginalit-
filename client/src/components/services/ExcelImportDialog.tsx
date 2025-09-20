import React from 'react';
import * as XLSX from 'xlsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogCloseButton
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { api } from '../../lib/api';
import { Service } from '../../types';

export const ExcelImportDialog: React.FC<{ onImported: (services: Service[]) => void }> = ({ onImported }) => {
  const [rows, setRows] = React.useState<any[]>([]);
  const [message, setMessage] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const parsed = XLSX.utils.sheet_to_json(sheet);
    setRows(parsed);
  };

  const handleImport = async () => {
    setLoading(true);
    try {
      const result = (await api.importServices({ services: rows })) as Service[];
      onImported(result);
      setMessage(`Importate ${result.length} prestazioni.`);
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger>Importa da Excel</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Importa Prestazioni</DialogTitle>
          <DialogDescription>Carica un file Excel (.xlsx, .xls) con le colonne Nome, Descrizione, Prezzo.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <input type="file" accept=".xlsx,.xls" onChange={handleFileChange} />
          {rows.length > 0 && (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Descrizione</TableHead>
                    <TableHead>Prezzo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.slice(0, 10).map((row, index) => (
                    <TableRow key={index}>
                      <TableCell>{row.nome ?? row.Name ?? row.Nome ?? ''}</TableCell>
                      <TableCell>{row.descrizione ?? row.Description ?? row.Descrizione ?? ''}</TableCell>
                      <TableCell>{row.prezzo ?? row.Price ?? row.Prezzo ?? ''}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {rows.length > 10 && <p className="p-2 text-xs text-muted-foreground">Mostrate solo le prime 10 righe.</p>}
            </div>
          )}
          {message && <p className="text-sm">{message}</p>}
        </div>
        <DialogFooter>
          <DialogCloseButton>Chiudi</DialogCloseButton>
          <Button onClick={handleImport} disabled={!rows.length || loading}>
            {loading ? 'Importazione...' : 'Importa'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
