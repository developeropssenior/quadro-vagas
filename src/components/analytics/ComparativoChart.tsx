/**
 * Gráfico comparativo de períodos
 */

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ComparativoChartProps {
  comparativo: {
    periodo1: {
      vagas_previstas: number;
      vagas_efetivas: number;
    };
    periodo2: {
      vagas_previstas: number;
      vagas_efetivas: number;
    };
  };
}

export function ComparativoChart({ comparativo }: ComparativoChartProps) {
  const data = [
    {
      name: 'Vagas Previstas',
      'Período 1': comparativo.periodo1.vagas_previstas,
      'Período 2': comparativo.periodo2.vagas_previstas,
    },
    {
      name: 'Vagas Efetivas',
      'Período 1': comparativo.periodo1.vagas_efetivas,
      'Período 2': comparativo.periodo2.vagas_efetivas,
    },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="Período 1" fill="hsl(var(--primary))" />
        <Bar dataKey="Período 2" fill="hsl(var(--success))" />
      </BarChart>
    </ResponsiveContainer>
  );
}

