/**
 * Hook para Insights e Recomendações de IA
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { InsightIA } from '@/types';

export interface InsightsIAFilters {
  empresa_id?: string;
  tipo_insight?: 'previsao_demanda' | 'analise_competitividade' | 'recomendacao';
  limit?: number;
}

export function useInsightsIA(filters?: InsightsIAFilters) {
  return useQuery({
    queryKey: ['insights-ia', filters],
    queryFn: async () => {
      let query = supabase
        .from('insights_ia')
        .select('*')
        .order('created_at', { ascending: false });

      if (filters?.empresa_id) {
        query = query.eq('empresa_id', filters.empresa_id);
      }

      if (filters?.tipo_insight) {
        query = query.eq('tipo_insight', filters.tipo_insight);
      }

      const limit = filters?.limit || 10;
      query = query.limit(limit);

      const { data, error } = await query;

      if (error) {
        throw new Error(`Erro ao buscar insights: ${error.message}`);
      }

      return (data || []) as InsightIA[];
    },
    refetchInterval: 5 * 60 * 1000, // Atualizar a cada 5 minutos
  });
}

