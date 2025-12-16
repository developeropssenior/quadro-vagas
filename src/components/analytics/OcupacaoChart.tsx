/**
 * Gráfico de ocupação por cargo
 */

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface OcupacaoChartProps {
  data: Array<{
    cargo_nome: string;
    taxa_ocupacao: number;
  }>;
}

export function OcupacaoChart({ data }: OcupacaoChartProps) {
  const chartData = data.map((d) => ({
    cargo: d.cargo_nome.substring(0, 20),
    taxa: d.taxa_ocupacao,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" domain={[0, 100]} />
        <YAxis dataKey="cargo" type="category" width={150} />
        <Tooltip />
        <Legend />
        <Bar dataKey="taxa" fill="hsl(var(--primary))" name="Taxa de Ocupação %" />
      </BarChart>
    </ResponsiveContainer>
  );
}

