import React from 'react';
import { AddServiceForm } from '../components/services/AddServiceForm';
import { ServicesList } from '../components/services/ServicesList';
import { ExcelImportDialog } from '../components/services/ExcelImportDialog';
import { api } from '../lib/api';
import { Service } from '../types';

const ServicesPage = () => {
  const [services, setServices] = React.useState<Service[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api
      .getServices()
      .then((response) => setServices(response as Service[]))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <AddServiceForm onCreated={(service) => setServices((prev) => [service, ...prev])} />
        <ExcelImportDialog
          onImported={(imported) =>
            setServices((prev) => {
              const existingIds = new Set(prev.map((service) => service.id));
              return [...imported.filter((service) => !existingIds.has(service.id)), ...prev];
            })
          }
        />
      </div>
      <div>
        {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
        {loading ? <p>Caricamento...</p> : <ServicesList services={services} onChange={setServices} />}
      </div>
    </div>
  );
};

export default ServicesPage;
