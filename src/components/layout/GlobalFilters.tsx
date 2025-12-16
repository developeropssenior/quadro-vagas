/**
 * Componente de Filtros Globais para o Header
 * Conforme PRD PARTE 6 - Toolbar/Header com Filtros
 */

import { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Building2, Calendar, X, Filter } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { empresasService } from '@/services/supabase/empresas.service';
import { centrosCustoService } from '@/services/supabase/centrosCusto.service';

export interface GlobalFiltersState {
  empresaId?: string;
  periodo?: string;
  centroCustoId?: string;
}

interface GlobalFiltersProps {
  filters?: GlobalFiltersState;
  onFiltersChange?: (filters: GlobalFiltersState) => void;
  onClear?: () => void;
  className?: string;
}

export function GlobalFilters({
  filters: externalFilters,
  onFiltersChange,
  onClear,
  className,
}: GlobalFiltersProps) {
  const [localFilters, setLocalFilters] = useState<GlobalFiltersState>(
    externalFilters || {}
  );

  const filters = externalFilters || localFilters;

  // Buscar empresas
  const { data: empresas } = useQuery({
    queryKey: ['empresas'],
    queryFn: () => empresasService.list(),
  });

  // Buscar centros de custo (quando empresa selecionada)
  const { data: centrosCusto } = useQuery({
    queryKey: ['centros-custo', filters.empresaId],
    queryFn: () => centrosCustoService.list({ empresa_id: filters.empresaId }),
    enabled: !!filters.empresaId,
  });

  const handleFilterChange = (key: keyof GlobalFiltersState, value: string) => {
    const newFilters = { ...filters, [key]: value === 'all' ? undefined : value };
    
    if (key === 'empresaId') {
      // Limpar centro de custo quando empresa muda
      newFilters.centroCustoId = undefined;
    }
    
    if (externalFilters) {
      onFiltersChange?.(newFilters);
    } else {
      setLocalFilters(newFilters);
      onFiltersChange?.(newFilters);
    }
  };

  const handleApply = () => {
    onFiltersChange?.(filters);
  };

  const handleClear = () => {
    const clearedFilters: GlobalFiltersState = {};
    if (externalFilters) {
      onFiltersChange?.(clearedFilters);
    } else {
      setLocalFilters(clearedFilters);
      onFiltersChange?.(clearedFilters);
    }
    onClear?.();
  };

  const hasActiveFilters = !!(filters.empresaId || filters.periodo || filters.centroCustoId);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Dropdown Empresa */}
      <Select
        value={filters.empresaId || 'all'}
        onValueChange={(value) => handleFilterChange('empresaId', value)}
      >
        <SelectTrigger className="w-[200px] h-9 border-border">
          <Building2 className="h-4 w-4 mr-2 text-muted-foreground" />
          <SelectValue placeholder="Empresa" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as empresas</SelectItem>
          {empresas?.map((empresa) => (
            <SelectItem key={empresa.id} value={empresa.id}>
              {empresa.nome_fantasia || empresa.razao_social}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Seletor Período */}
      <div className="relative">
        <Calendar className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          type="month"
          value={filters.periodo || ''}
          onChange={(e) => handleFilterChange('periodo', e.target.value)}
          className="w-[140px] h-9 pl-8 border-border"
          placeholder="Período"
        />
      </div>

      {/* Autocomplete Centro de Custo */}
      <Select
        value={filters.centroCustoId || 'all'}
        onValueChange={(value) => handleFilterChange('centroCustoId', value)}
        disabled={!filters.empresaId}
      >
        <SelectTrigger className="w-[180px] h-9 border-border">
          <SelectValue placeholder="Centro de Custo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os centros</SelectItem>
          {centrosCusto?.map((cc) => (
            <SelectItem key={cc.id} value={cc.id}>
              {cc.nome}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Botão Filtrar */}
      <Button
        onClick={handleApply}
        size="sm"
        className="h-9 px-4"
        aria-label="Aplicar filtros"
      >
        <Filter className="h-4 w-4 mr-2" />
        Filtrar
      </Button>

      {/* Botão Limpar */}
      {hasActiveFilters && (
        <Button
          onClick={handleClear}
          variant="outline"
          size="sm"
          className="h-9 px-3"
          aria-label="Limpar filtros"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

