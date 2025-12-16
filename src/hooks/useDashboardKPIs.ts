/**
 * Hook para buscar KPIs do Dashboard
 */

import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/supabase/analytics.service';
import type { KPIData } from '@/types';

export interface DashboardKPIsFilters {
  empresa_id?: string;
  plano_id?: string;
  periodo_inicio?: string;
  periodo_fim?: string;
}

export function useDashboardKPIs(filters?: DashboardKPIsFilters) {
  return useQuery<KPIData, Error>({
    queryKey: ['dashboard-kpis', filters],
    queryFn: () => analyticsService.getKPIs(filters?.empresa_id, filters?.plano_id),
    refetchInterval: 5 * 60 * 1000, // Atualizar a cada 5 minutos
  });
}

