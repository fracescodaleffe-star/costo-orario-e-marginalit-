import React from 'react';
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
import { ReportItem } from '../../types';
import { formatCurrency } from '../../lib/utils';

export const CollaboratorAnalysisDialog: React.FC<{ item: ReportItem }> = ({ item }) => {
  const [withholding, setWithholding] = React.useState(false);
  const subtotal = item.total;
  const withholdingAmount = withholding ? subtotal * 0.2 : 0;
  const finalTotal = subtotal - withholdingAmount;

  return (
    <Dialog>
      <DialogTrigger>Analizza</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{item.collaborator.name}</DialogTitle>
          <DialogDescription>Dettaglio prestazioni e calcolo ritenuta.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Prestazione</TableHead>
                  <TableHead>Quantità</TableHead>
                  <TableHead>Totale</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {item.services.map((service) => (
                  <TableRow key={service.service.id}>
                    <TableCell>{service.service.name}</TableCell>
                    <TableCell>{service.quantity}</TableCell>
                    <TableCell>{formatCurrency(service.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <label className="flex items-center space-x-2 text-sm">
            <input type="checkbox" checked={withholding} onChange={(event) => setWithholding(event.target.checked)} />
            <span>Applica ritenuta d&apos;acconto 20%</span>
          </label>
          <div className="space-y-1 text-sm">
            <p>Totale lordo: {formatCurrency(subtotal)}</p>
            {withholding && <p>Ritenuta (20%): -{formatCurrency(withholdingAmount)}</p>}
            <p className="text-base font-semibold">Totale netto: {formatCurrency(finalTotal)}</p>
          </div>
        </div>
        <DialogFooter>
          <DialogCloseButton>Chiudi</DialogCloseButton>
          <Button variant="secondary">Stampa</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
