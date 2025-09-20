import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { api } from '../../lib/api';

type Stats = {
  today: number;
  week: number;
  month: number;
};

export const PerformanceChart: React.FC = () => {
  const [data, setData] = React.useState<Stats | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api
      .getPerformanceStats()
      .then((response) => setData(response as Stats))
      .catch((err) => setError(err.message));
  }, []);

  const chartData = [
    { name: 'Oggi', value: data?.today ?? 0 },
    { name: 'Questa Settimana', value: data?.week ?? 0 },
    { name: 'Questo Mese', value: data?.month ?? 0 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Prestazioni</CardTitle>
      </CardHeader>
      <CardContent>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#0f172a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
