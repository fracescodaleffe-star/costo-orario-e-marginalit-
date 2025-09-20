import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { api } from '../../lib/api';

type CollaboratorStats = Array<{
  collaborator: string;
  count: number;
}>;

export const CollaboratorPerformanceChart: React.FC = () => {
  const [data, setData] = React.useState<CollaboratorStats>([]);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api
      .getCollaboratorPerformanceStats()
      .then((response) => setData(response as CollaboratorStats))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Prestazioni per Collaboratore (mese corrente)</CardTitle>
      </CardHeader>
      <CardContent>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="collaborator" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
