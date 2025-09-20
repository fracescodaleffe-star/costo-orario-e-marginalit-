import React from 'react';
import * as XLSX from 'xlsx';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { CollaboratorAnalysisDialog } from './CollaboratorAnalysisDialog';
import { api } from '../../lib/api';
import { ReportResponse, ReportItem } from '../../types';
import { formatCurrency } from '../../lib/utils';

const months = [
  'Gennaio',
  'Febbraio',
  'Marzo',
  'Aprile',
  'Maggio',
  'Giugno',
  'Luglio',
  'Agosto',
  'Settembre',
  'Ottobre',
  'Novembre',
  'Dicembre'
];

export const MonthlyReportGenerator: React.FC = () => {
  const today = new Date();
  const [month, setMonth] = React.useState(today.getMonth() + 1);
  const [year, setYear] = React.useState(today.getFullYear());
  const [report, setReport] = React.useState<ReportResponse | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = (await api.getMonthlyReport(year, month)) as ReportResponse;
      setReport(result);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = () => {
    if (!report) return;
    const rows: any[] = [];
    report.items.forEach((item) => {
      item.services.forEach((service) => {
        rows.push({
          Collaboratore: item.collaborator.name,
          Prestazione: service.service.name,
          Quantità: service.quantity,
          Totale: service.total
        });
      });
    });
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
    XLSX.writeFile(workbook, `report-${year}-${String(month).padStart(2, '0')}.xlsx`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Report Mensile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-medium">Mese</label>
            <select className="h-10 rounded-md border px-3" value={month} onChange={(event) => setMonth(Number(event.target.value))}>
              {months.map((label, index) => (
                <option key={label} value={index + 1}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Anno</label>
            <input
              className="h-10 rounded-md border px-3"
              type="number"
              min={2000}
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
            />
          </div>
          <div className="flex items-end space-x-2">
            <Button onClick={generate} disabled={loading}>
              {loading ? 'Generazione...' : 'Genera'}
            </Button>
            <Button variant="secondary" onClick={exportExcel} disabled={!report}>
              Esporta Excel
            </Button>
          </div>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {report && <ReportTable report={report} />}
      </CardContent>
    </Card>
  );
};

const ReportTable: React.FC<{ report: ReportResponse }> = ({ report }) => {
  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Collaboratore</TableHead>
              <TableHead>Prestazioni</TableHead>
              <TableHead>Totale</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {report.items.map((item) => (
              <TableRow key={item.collaborator.id}>
                <TableCell>{item.collaborator.name}</TableCell>
                <TableCell>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {item.services.map((service) => (
                      <li key={service.service.id}>
                        {service.service.name} · {service.quantity} · {formatCurrency(service.total)}
                      </li>
                    ))}
                  </ul>
                </TableCell>
                <TableCell>{formatCurrency(item.total)}</TableCell>
                <TableCell>
                  <CollaboratorAnalysisDialog item={item} />
                </TableCell>
              </TableRow>
            ))}
            {!report.items.length && (
              <TableRow>
                <TableCell colSpan={4} className="py-4 text-center text-sm text-muted-foreground">
                  Nessun dato disponibile.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <p className="text-right text-base font-semibold">Totale complessivo: {formatCurrency(report.grandTotal)}</p>
    </div>
  );
};
