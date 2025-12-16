/**
 * Tab de Parâmetros de Comparação
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ComparativoChart } from './ComparativoChart';
import { ExportMenu } from './ExportMenu';
import { RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/supabase/analytics.service';
import { useExport } from '@/hooks/useExport';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function ParametrosComparacaoTab() {
  const [periodo1, setPeriodo1] = useState({ inicio: '', fim: '', centro: '' });
  const [periodo2, setPeriodo2] = useState({ inicio: '', fim: '', centro: '' });

  const [shouldFetch, setShouldFetch] = useState(false);

  const { data: comparativo, isLoading } = useQuery({
    queryKey: ['comparacao-periodos', periodo1, periodo2],
    queryFn: () =>
      analyticsService.compararPeriodos(
        { inicio: periodo1.inicio, fim: periodo1.fim, centro_custo_id: periodo1.centro },
        { inicio: periodo2.inicio, fim: periodo2.fim, centro_custo_id: periodo2.centro }
      ),
    enabled: shouldFetch && !!periodo1.inicio && !!periodo1.fim && !!periodo2.inicio && !!periodo2.fim,
  });

  const exportMutation = useExport();

  const handleGerarComparativo = () => {
    if (!periodo1.inicio || !periodo1.fim || !periodo2.inicio || !periodo2.fim) {
      return;
    }
    setShouldFetch(true);
  };

  const handleExport = async (format: 'excel' | 'pdf' | 'csv') => {
    if (!comparativo) return;

    const data = [
      {
        Métrica: 'Vagas Previstas',
        'Período 1': comparativo.periodo1.vagas_previstas,
        'Período 2': comparativo.periodo2.vagas_previstas,
        Variação: comparativo.variacao.vagas_previstas,
      },
      {
        Métrica: 'Vagas Efetivas',
        'Período 1': comparativo.periodo1.vagas_efetivas,
        'Período 2': comparativo.periodo2.vagas_efetivas,
        Variação: comparativo.variacao.vagas_efetivas,
      },
      {
        Métrica: 'Taxa Ocupação',
        'Período 1': `${comparativo.periodo1.taxa_ocupacao}%`,
        'Período 2': `${comparativo.periodo2.taxa_ocupacao}%`,
        Variação: `${comparativo.variacao.taxa_ocupacao.toFixed(2)}%`,
      },
    ];

    await exportMutation.mutateAsync({
      data,
      format,
      columns: ['Métrica', 'Período 1', 'Período 2', 'Variação'],
      options: {
        filename: `comparativo_periodos_${new Date().toISOString().split('T')[0]}`,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Formulário */}
      <Card>
        <CardHeader>
          <CardTitle>Comparação de Períodos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Período 1 */}
            <div className="space-y-4">
              <h3 className="font-semibold">Período 1</h3>
              <div className="space-y-2">
                <div>
                  <Label htmlFor="p1_inicio">Data Início</Label>
                  <Input
                    id="p1_inicio"
                    type="date"
                    value={periodo1.inicio}
                    onChange={(e) => setPeriodo1((p) => ({ ...p, inicio: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="p1_fim">Data Fim</Label>
                  <Input
                    id="p1_fim"
                    type="date"
                    value={periodo1.fim}
                    onChange={(e) => setPeriodo1((p) => ({ ...p, fim: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* Período 2 */}
            <div className="space-y-4">
              <h3 className="font-semibold">Período 2</h3>
              <div className="space-y-2">
                <div>
                  <Label htmlFor="p2_inicio">Data Início</Label>
                  <Input
                    id="p2_inicio"
                    type="date"
                    value={periodo2.inicio}
                    onChange={(e) => setPeriodo2((p) => ({ ...p, inicio: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="p2_fim">Data Fim</Label>
                  <Input
                    id="p2_fim"
                    type="date"
                    value={periodo2.fim}
                    onChange={(e) => setPeriodo2((p) => ({ ...p, fim: e.target.value }))}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <Button onClick={handleGerarComparativo}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Gerar Comparativo
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Resultado */}
      {comparativo && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Resultado do Comparativo</CardTitle>
              <ExportMenu onExport={handleExport} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Métrica</TableHead>
                    <TableHead>Período 1</TableHead>
                    <TableHead>Período 2</TableHead>
                    <TableHead>Variação</TableHead>
                    <TableHead>Tendência</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Vagas Previstas</TableCell>
                    <TableCell>{comparativo.periodo1.vagas_previstas}</TableCell>
                    <TableCell>{comparativo.periodo2.vagas_previstas}</TableCell>
                    <TableCell>
                      {comparativo.variacao.vagas_previstas > 0 ? '+' : ''}
                      {comparativo.variacao.vagas_previstas}
                    </TableCell>
                    <TableCell>
                      {comparativo.variacao.vagas_previstas > 0 ? '↑ Crescimento' : comparativo.variacao.vagas_previstas < 0 ? '↓ Queda' : '→ Estável'}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Vagas Efetivas</TableCell>
                    <TableCell>{comparativo.periodo1.vagas_efetivas}</TableCell>
                    <TableCell>{comparativo.periodo2.vagas_efetivas}</TableCell>
                    <TableCell>
                      {comparativo.variacao.vagas_efetivas > 0 ? '+' : ''}
                      {comparativo.variacao.vagas_efetivas}
                    </TableCell>
                    <TableCell>
                      {comparativo.variacao.vagas_efetivas > 0 ? '↑ Crescimento' : comparativo.variacao.vagas_efetivas < 0 ? '↓ Queda' : '→ Estável'}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Taxa Ocupação</TableCell>
                    <TableCell>{comparativo.periodo1.taxa_ocupacao.toFixed(1)}%</TableCell>
                    <TableCell>{comparativo.periodo2.taxa_ocupacao.toFixed(1)}%</TableCell>
                    <TableCell>
                      {comparativo.variacao.taxa_ocupacao > 0 ? '+' : ''}
                      {comparativo.variacao.taxa_ocupacao.toFixed(1)}%
                    </TableCell>
                    <TableCell>
                      {comparativo.variacao.taxa_ocupacao > 0 ? '↑ Crescimento' : comparativo.variacao.taxa_ocupacao < 0 ? '↓ Queda' : '→ Estável'}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              <ComparativoChart comparativo={comparativo} />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

