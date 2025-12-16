/**
 * Hook para previsões de demanda (IA)
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { PrevisaoDemanda } from '@/types';

export interface DemandForecastFilters {
  empresa_id?: string;
  periodo_meses?: number; // Padrão: 3 meses
}

export function useDemandForecast(filters?: DemandForecastFilters) {
  return useQuery({
    queryKey: ['demand-forecast', filters],
    queryFn: async () => {
      // Buscar insights de IA do tipo previsao_demanda
      const { data, error } = await supabase
        .from('insights_ia')
        .select('*')
        .eq('tipo_insight', 'previsao_demanda')
        .order('confianca', { ascending: false })
        .limit(10);

      if (error) {
        throw new Error(`Erro ao buscar previsões: ${error.message}`);
      }

      // Converter para formato PrevisaoDemanda
      const previsoes: PrevisaoDemanda[] = (data || []).map((insight) => ({
        cargo_id: insight.cargo_id || '',
        cargo_nome: (insight.dados as any)?.cargo_nome || 'Cargo não especificado',
        vagas_previstas: (insight.dados as any)?.vagas_previstas || 0,
        periodo_inicio: insight.periodo_inicio,
        periodo_fim: insight.periodo_fim,
        confianca: insight.confianca || 0,
        tendencia: (insight.dados as any)?.tendencia || 'estavel',
      }));

      return previsoes;
    },
    refetchInterval: 5 * 60 * 1000, // Atualizar a cada 5 minutos
  });
}

