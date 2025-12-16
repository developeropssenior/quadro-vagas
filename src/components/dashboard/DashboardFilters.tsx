/**
 * Componente de Filtros Globais do Dashboard
 * Filtros automáticos - atualizam imediatamente sem botão Filtrar
 */

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Building2, Calendar, X, Briefcase } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export interface DashboardFiltersProps {
  empresaId?: string;
  periodo?: string;
  centroCustoId?: string;
  postoId?: string;
  onFiltersChange?: (filters: {
    empresaId?: string;
    periodo?: string;
    centroCustoId?: string;
    postoId?: string;
  }) => void;
}

export function DashboardFilters({
  empresaId: initialEmpresaId,
  periodo: initialPeriodo,
  centroCustoId: initialCentroCustoId,
  postoId: initialPostoId,
  onFiltersChange,
}: DashboardFiltersProps) {
  const [empresaId, setEmpresaId] = useState(initialEmpresaId);
  const [periodo, setPeriodo] = useState(initialPeriodo);
  const [centroCustoId, setCentroCustoId] = useState(initialCentroCustoId);
  const [postoId, setPostoId] = useState(initialPostoId);
  const [isUpdating, setIsUpdating] = useState(false);

  // Atualização automática ao alterar qualquer filtro
  useEffect(() => {
    setIsUpdating(true);
    const timer = setTimeout(() => {
      onFiltersChange?.({
        empresaId,
        periodo,
        centroCustoId,
        postoId,
      });
      setIsUpdating(false);
    }, 300); // Debounce de 300ms

    return () => clearTimeout(timer);
  }, [empresaId, periodo, centroCustoId, postoId, onFiltersChange]);

  const handleClear = () => {
    setEmpresaId(undefined);
    setPeriodo(undefined);
    setCentroCustoId(undefined);
    setPostoId(undefined);
    onFiltersChange?.({
      empresaId: undefined,
      periodo: undefined,
      centroCustoId: undefined,
      postoId: undefined,
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Filtro Empresa - Multi-select (simulado com single por enquanto) */}
      <Select 
        value={empresaId || 'all'} 
        onValueChange={(value) => setEmpresaId(value === 'all' ? undefined : value)}
      >
        <SelectTrigger className="w-[180px]">
          <Building2 className="h-4 w-4 mr-2" />
          <SelectValue placeholder="Empresa" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as empresas</SelectItem>
          {/* TODO: Carregar empresas dinamicamente */}
        </SelectContent>
      </Select>

      {/* Filtro Período - Date picker OU Plano de Vagas */}
      <Select 
        value={periodo || 'current'} 
        onValueChange={(value) => setPeriodo(value === 'current' ? undefined : value)}
      >
        <SelectTrigger className="w-[180px]">
          <Calendar className="h-4 w-4 mr-2" />
          <SelectValue placeholder="Período" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="current">Plano Vigente</SelectItem>
          {/* TODO: Carregar planos de vagas dinamicamente */}
        </SelectContent>
      </Select>

      {/* Filtro Posto de Trabalho - Opcional, multi-select */}
      <Select 
        value={postoId || 'all'} 
        onValueChange={(value) => setPostoId(value === 'all' ? undefined : value)}
      >
        <SelectTrigger className="w-[180px]">
          <Briefcase className="h-4 w-4 mr-2" />
          <SelectValue placeholder="Posto de Trabalho" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os postos</SelectItem>
          {/* TODO: Carregar postos dinamicamente */}
        </SelectContent>
      </Select>

      {/* Indicador de loading durante atualização */}
      {isUpdating && (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      )}

      {/* Botão Limpar */}
      {(empresaId || periodo || centroCustoId || postoId) && (
        <Button onClick={handleClear} variant="ghost" size="sm">
          <X className="h-4 w-4 mr-2" />
          Limpar
        </Button>
      )}
    </div>
  );
}

