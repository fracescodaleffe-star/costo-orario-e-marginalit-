export function cn(...classes: Array<string | undefined | null | false>) {
  return classes.filter(Boolean).join(' ');
}

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(value);

export const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat('it-IT').format(typeof value === 'string' ? new Date(value) : value);
