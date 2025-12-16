/**
 * Gráfico de conformidade PcD
 */

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface PcDChartProps {
  data: {
    quota_atual: number;
    quota_legal: number;
    em_conformidade: boolean;
  };
}

export function PcDChart({ data }: PcDChartProps) {
  const chartData = [
    {
      name: 'PcD Atuais',
      valor: data.quota_atual,
    },
    {
      name: 'Meta (Lei 8.213)',
      valor: data.quota_legal,
    },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis domain={[0, Math.max(data.quota_legal, data.quota_atual) + 1]} />
        <Tooltip />
        <Legend />
        <Bar
          dataKey="valor"
          fill={data.em_conformidade ? 'hsl(var(--success))' : 'hsl(var(--danger))'}
          name="Percentual %"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

