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
import { Input } from '../ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Collaborator, CollaboratorService, Service } from '../../types';
import { api } from '../../lib/api';
import { formatCurrency } from '../../lib/utils';

export const CollaboratorPricesDialog: React.FC<{ collaborator: Collaborator }> = ({ collaborator }) => {
  const [services, setServices] = React.useState<Service[]>([]);
  const [customPrices, setCustomPrices] = React.useState<CollaboratorService[]>([]);
  const [selectedServiceId, setSelectedServiceId] = React.useState<number | null>(null);
  const [customPrice, setCustomPrice] = React.useState<number>(0);
  const [message, setMessage] = React.useState<string | null>(null);

  const loadData = React.useCallback(() => {
    Promise.all([api.getServices(), api.getCollaboratorServices(collaborator.id)])
      .then(([servicesResponse, customResponse]) => {
        setServices(servicesResponse as Service[]);
        setCustomPrices(customResponse as CollaboratorService[]);
      })
      .catch((err) => setMessage(err.message));
  }, [collaborator.id]);

  const handleSave = async () => {
    if (!selectedServiceId) return;
    try {
      const payload = {
        collaborator_id: collaborator.id,
        service_id: selectedServiceId,
        price: customPrice
      };
      const result = (await api.addCollaboratorService(payload)) as CollaboratorService;
      setCustomPrices((prev) => {
        const exists = prev.find((item) => item.service_id === result.service_id);
        if (exists) {
          return prev.map((item) => (item.service_id === result.service_id ? result : item));
        }
        return [result, ...prev];
      });
      setMessage('Prezzo personalizzato salvato.');
    } catch (err) {
      setMessage((err as Error).message);
    }
  };

  const serviceName = (serviceId: number) => services.find((service) => service.id === serviceId)?.name ?? `Servizio #${serviceId}`;

  return (
    <Dialog>
      <DialogTrigger>Gestisci Prestazioni</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Prezzi personalizzati · {collaborator.name}</DialogTitle>
          <DialogDescription>Imposta prezzi dedicati per le prestazioni selezionate.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid gap-2 md:grid-cols-[2fr,1fr]">
            <select
              className="h-10 rounded-md border border-input px-3 text-sm"
              value={selectedServiceId ?? ''}
              onChange={(event) => setSelectedServiceId(event.target.value ? Number(event.target.value) : null)}
            >
              <option value="">Seleziona prestazione</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
            <Input
              type="number"
              step="0.01"
              min={0}
              placeholder="Prezzo personalizzato"
              value={customPrice}
              onChange={(event) => setCustomPrice(Number(event.target.value))}
            />
          </div>
          <Button onClick={handleSave} disabled={!selectedServiceId}>
            Salva prezzo
          </Button>
          {message && <p className="text-sm">{message}</p>}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Prestazione</TableHead>
                  <TableHead>Prezzo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customPrices.map((custom) => (
                  <TableRow key={custom.id}>
                    <TableCell>{serviceName(custom.service_id)}</TableCell>
                    <TableCell>{formatCurrency(custom.price)}</TableCell>
                  </TableRow>
                ))}
                {!customPrices.length && (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center text-sm text-muted-foreground">
                      Nessun prezzo personalizzato.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
        <DialogFooter>
          <DialogCloseButton>Chiudi</DialogCloseButton>
          <Button variant="secondary" onClick={loadData}>
            Aggiorna
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
