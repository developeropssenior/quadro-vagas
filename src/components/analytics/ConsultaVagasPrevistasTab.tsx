/**
 * Tab de Consulta de Vagas Previstas
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ExportMenu } from './ExportMenu';
import { Search, Download, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/supabase/analytics.service';
import { useExport } from '@/hooks/useExport';

export function ConsultaVagasPrevistasTab() {
  const [filters, setFilters] = useState({
    periodo_inicio: '',
    periodo_fim: '',
    empresa_id: '',
    centro_custo_id: '',
    cargo_id: '',
    tipo_controle: 'diario' as 'diario' | 'competencia',
  });

  const [shouldFetch, setShouldFetch] = useState(false);

  const { data: resultados, isLoading } = useQuery({
    queryKey: ['consulta-vagas-previstas', filters],
    queryFn: () => analyticsService.consultaVagasPrevistas(filters),
    enabled: shouldFetch,
  });

  const exportMutation = useExport();

  const handleConsultar = () => {
    setShouldFetch(true);
  };

  const handleLimpar = () => {
    setFilters({
      periodo_inicio: '',
      periodo_fim: '',
      empresa_id: '',
      centro_custo_id: '',
      cargo_id: '',
      tipo_controle: 'diario',
    });
  };

  const handleExport = async (format: 'excel' | 'pdf' | 'csv') => {
    if (!resultados || resultados.length === 0) {
      return;
    }

    const data = resultados.map((r) => ({
      Centro: r.centro_custo,
      Posto: r.posto,
      Cargo: r.cargo,
      Previstas: r.previstas,
      Efetivas: r.efetivas,
      Reservadas: r.reservadas,
      Percentual: `${r.percentual}%`,
    }));

    await exportMutation.mutateAsync({
      data,
      format,
      columns: ['Centro', 'Posto', 'Cargo', 'Previstas', 'Efetivas', 'Reservadas', 'Percentual'],
      options: {
        filename: `consulta_vagas_previstas_${new Date().toISOString().split('T')[0]}`,
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="border rounded-md p-4 space-y-4">
        <h3 className="font-semibold">Filtros</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
            <Label htmlFor="tipo_controle">Tipo Controle</Label>
            <div className="flex gap-4 mt-2">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="diario"
                  checked={filters.tipo_controle === 'diario'}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, tipo_controle: e.target.value as 'diario' | 'competencia' }))
                  }
                />
                Diário
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="competencia"
                  checked={filters.tipo_controle === 'competencia'}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, tipo_controle: e.target.value as 'diario' | 'competencia' }))
                  }
                />
                Competência
              </label>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleConsultar}>
            <Search className="h-4 w-4 mr-2" />
            Consultar
          </Button>
          <Button variant="outline" onClick={handleLimpar}>
            <X className="h-4 w-4 mr-2" />
            Limpar Filtros
          </Button>
          {resultados && resultados.length > 0 && (
            <ExportMenu onExport={handleExport} />
          )}
        </div>
      </div>

      {/* Resultados */}
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Centro</TableHead>
              <TableHead>Posto</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Previstas</TableHead>
              <TableHead>Efetivas</TableHead>
              <TableHead>Reservadas</TableHead>
              <TableHead>%</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : !resultados || resultados.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  Nenhum resultado encontrado. Clique em "Consultar" para buscar dados.
                </TableCell>
              </TableRow>
            ) : (
              resultados.map((r, index) => (
                <TableRow key={index}>
                  <TableCell>{r.centro_custo}</TableCell>
                  <TableCell>{r.posto}</TableCell>
                  <TableCell>{r.cargo}</TableCell>
                  <TableCell>{r.previstas}</TableCell>
                  <TableCell>{r.efetivas}</TableCell>
                  <TableCell>{r.reservadas}</TableCell>
                  <TableCell>{r.percentual.toFixed(1)}%</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

