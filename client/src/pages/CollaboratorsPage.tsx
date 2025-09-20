import React from 'react';
import { AddCollaboratorForm } from '../components/collaborators/AddCollaboratorForm';
import { CollaboratorsList } from '../components/collaborators/CollaboratorsList';
import { api } from '../lib/api';
import { Collaborator } from '../types';

const CollaboratorsPage = () => {
  const [collaborators, setCollaborators] = React.useState<Collaborator[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api
      .getCollaborators()
      .then((response) => setCollaborators(response as Collaborator[]))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <AddCollaboratorForm onCreated={(collaborator) => setCollaborators((prev) => [collaborator, ...prev])} />
      <div>
        {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
        {loading ? <p>Caricamento...</p> : <CollaboratorsList collaborators={collaborators} onChange={setCollaborators} />}
      </div>
    </div>
  );
};

export default CollaboratorsPage;
