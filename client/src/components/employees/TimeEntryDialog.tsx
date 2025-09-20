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
import { Select } from '../ui/select';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Employee, EmployeeTimeEntry } from '../../types';
import { api } from '../../lib/api';

const entryOptions = [
  { label: 'Lavoro', value: 'work' },
  { label: 'Ferie', value: 'vacation' },
  { label: 'Straordinario', value: 'overtime' }
];

type Props = {
  employee: Employee;
  date: string;
  entry?: EmployeeTimeEntry;
  onSaved: (entry: EmployeeTimeEntry) => void;
};

export const TimeEntryDialog: React.FC<Props> = ({ employee, date, entry, onSaved }) => {
  const [open, setOpen] = React.useState(false);
  const [entryType, setEntryType] = React.useState<EmployeeTimeEntry['entry_type']>(entry?.entry_type ?? 'work');
  const [hours, setHours] = React.useState(entry?.hours_worked ?? 0);
  const [notes, setNotes] = React.useState(entry?.notes ?? '');
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setEntryType(entry?.entry_type ?? 'work');
      setHours(entry?.hours_worked ?? 0);
      setNotes(entry?.notes ?? '');
      setMessage(null);
    }
  }, [entry, open]);

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const payload = {
        employee_id: employee.id,
        date,
        entry_type: entryType,
        hours_worked: Number(hours),
        notes
      };
      let result: EmployeeTimeEntry;
      if (entry) {
        result = (await api.updateEmployeeTimeEntry(entry.id, payload)) as EmployeeTimeEntry;
      } else {
        result = (await api.addEmployeeTimeEntry(payload)) as EmployeeTimeEntry;
      }
      onSaved(result);
      setMessage('Salvato');
      setOpen(false);
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="w-full text-left text-xs">
        {entry ? `${entry.hours_worked}h · ${entry.entry_type === 'vacation' ? 'Ferie' : entry.entry_type === 'overtime' ? 'Straord.' : 'Lavoro'}` : '—'}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {employee.first_name} {employee.last_name}
          </DialogTitle>
          <DialogDescription>Modifica l&apos;attività del {new Date(date).toLocaleDateString('it-IT')}.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Select
            value={entryType}
            onChange={(event) => setEntryType(event.target.value as EmployeeTimeEntry['entry_type'])}
            options={entryOptions}
          />
          <Input type="number" step="0.25" value={hours} onChange={(event) => setHours(Number(event.target.value))} />
          <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Note" />
          {message && <p className="text-sm">{message}</p>}
        </div>
        <DialogFooter>
          <DialogCloseButton>Annulla</DialogCloseButton>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? 'Salvataggio...' : 'Salva'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
