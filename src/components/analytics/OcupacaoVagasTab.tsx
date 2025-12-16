/**
 * Tab de Ocupação de Vagas
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { OcupacaoChart } from './OcupacaoChart';
import { ExportMenu } from './ExportMenu';
import { RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/supabase/analytics.service';
import { useExport } from '@/hooks/useExport';
import { Badge } from '@/components/ui/badge';

export function OcupacaoVagasTab() {
  const [filters, setFilters] = useState({
    periodo_inicio: '',
    periodo_fim: '',
    agrupar_por: 'cargo' as 'cargo' | 'centro' | 'turno',
    centro_custo_id: '',
  });

  const [shouldFetch, setShouldFetch] = useState(false);

  const { data: ocupacao, isLoading } = useQuery({
    queryKey: ['ocupacao-vagas', filters],
    queryFn: () => analyticsService.getOcupacaoPorCargo(undefined, undefined),
    enabled: shouldFetch,
  });

  const exportMutation = useExport();

  const handleGerarAnalise = () => {
    setShouldFetch(true);
  };

  const handleExport = async (format: 'excel' | 'pdf' | 'csv') => {
    if (!ocupacao || ocupacao.length === 0) return;

    const data = ocupacao.map((o) => ({
      Cargo: o.cargo_nome,
      Previstas: o.vagas_previstas,
      Ocupadas: o.vagas_efetivas,
      Vagas: o.vagas_previstas - o.vagas_efetivas,
      Taxa: `${o.taxa_ocupacao}%`,
      Tendência: o.taxa_ocupacao >= 90 ? 'Melhorando' : o.taxa_ocupacao >= 70 ? 'Estável' : 'Crítico',
    }));

    await exportMutation.mutateAsync({
      data,
      format,
      columns: ['Cargo', 'Previstas', 'Ocupadas', 'Vagas', 'Taxa', 'Tendência'],
      options: {
        filename: `ocupacao_vagas_${new Date().toISOString().split('T')[0]}`,
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="periodo_inicio">Período Início</Label>
              <Input
                id="periodo_inicio"
                type="date"
                value={filters.periodo_inicio}
                onChange={(e) => setFilters((f) => ({ ...f, periodo_inicio: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="periodo_fim">Período Fim</Label>
              <Input
                id="periodo_fim"
                type="date"
                value={filters.periodo_fim}
                onChange={(e) => setFilters((f) => ({ ...f, periodo_fim: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="agrupar_por">Agrupar por</Label>
              <Select
                value={filters.agrupar_por}
                onValueChange={(value: 'cargo' | 'centro' | 'turno') =>
                  setFilters((f) => ({ ...f, agrupar_por: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cargo">Por Cargo</SelectItem>
                  <SelectItem value="centro">Por Centro</SelectItem>
                  <SelectItem value="turno">Por Turno</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={handleGerarAnalise}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Gerar Análise
            </Button>
            {ocupacao && ocupacao.length > 0 && <ExportMenu onExport={handleExport} />}
          </div>
        </CardContent>
      </Card>

      {/* Resultados */}
      {ocupacao && ocupacao.length > 0 && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Análise de Ocupação</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cargo</TableHead>
                    <TableHead>Previstas</TableHead>
                    <TableHead>Ocupadas</TableHead>
                    <TableHead>Vagas</TableHead>
                    <TableHead>Taxa</TableHead>
                    <TableHead>Tendência</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ocupacao.map((o) => {
                    const isCritico = o.taxa_ocupacao < 70;
                    const tendencia =
                      o.taxa_ocupacao >= 90 ? '↑ Melhorando' : o.taxa_ocupacao >= 70 ? '→ Estável' : '↓ Crítico';

                    return (
                      <TableRow key={o.cargo_id} className={isCritico ? 'bg-danger/10' : ''}>
                        <TableCell>{o.cargo_nome}</TableCell>
                        <TableCell>{o.vagas_previstas}</TableCell>
                        <TableCell>{o.vagas_efetivas}</TableCell>
                        <TableCell>{o.vagas_previstas - o.vagas_efetivas}</TableCell>
                        <TableCell>
                          <Badge variant={isCritico ? 'destructive' : 'default'}>
                            {o.taxa_ocupacao.toFixed(1)}%
                          </Badge>
                        </TableCell>
                        <TableCell>{tendencia}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Gráfico de Ocupação</CardTitle>
            </CardHeader>
            <CardContent>
              <OcupacaoChart data={ocupacao} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

