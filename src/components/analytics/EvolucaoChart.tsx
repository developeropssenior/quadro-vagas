/**
 * Gráfico de evolução mensal
 */

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Dados mock - em produção viriam do analyticsService
const data = [
  { mes: 'Jan', ocupacao: 88 },
  { mes: 'Fev', ocupacao: 89 },
  { mes: 'Mar', ocupacao: 91 },
  { mes: 'Abr', ocupacao: 90 },
  { mes: 'Mai', ocupacao: 92 },
  { mes: 'Jun', ocupacao: 93 },
  { mes: 'Jul', ocupacao: 94 },
  { mes: 'Ago', ocupacao: 95 },
  { mes: 'Set', ocupacao: 96 },
  { mes: 'Out', ocupacao: 95 },
  { mes: 'Nov', ocupacao: 96 },
  { mes: 'Dez', ocupacao: 96.5 },
];

export function EvolucaoChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="mes" />
        <YAxis domain={[80, 100]} />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey="ocupacao"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
          name="Ocupação %"
        />
        <Line
          type="monotone"
          dataKey={() => 95}
          stroke="hsl(var(--success))"
          strokeWidth={2}
          strokeDasharray="5 5"
          name="Meta (95%)"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

