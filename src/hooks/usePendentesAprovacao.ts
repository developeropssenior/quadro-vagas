/**
 * Hook para buscar propostas pendentes de aprovação do usuário atual
 */

import { useQuery } from '@tanstack/react-query';
import { propostasService } from '@/services/supabase/propostas.service';
import { workflowService } from '@/services/supabase/workflow.service';
import { useAuth } from './useAuth';
import type { PropostaWithDetails } from '@/types';

export function usePendentesAprovacao() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['propostas-pendentes', user?.id],
    queryFn: async () => {
      if (!user?.id) {
        return [];
      }

      // Buscar todas as propostas em aprovação
      const propostas = await propostasService.list({
        status: ['nivel_1', 'nivel_2', 'nivel_3', 'rh'],
      });

      // Filtrar propostas que o usuário pode aprovar
      const pendentes: PropostaWithDetails[] = [];

      for (const proposta of propostas) {
        // Determinar nível atual
        const nivelAtual = proposta.status as 'nivel_1' | 'nivel_2' | 'nivel_3' | 'rh';

        if (nivelAtual === 'rh') {
          // RH pode aprovar qualquer proposta no nível RH
          if (user.roles?.includes('rh_admin')) {
            pendentes.push(proposta);
          }
        } else {
          // Buscar centro_custo_id da proposta através do posto de trabalho
          let centroCustoId: string | undefined;
          
          if (proposta.posto_trabalho) {
            // Se posto_trabalho já vem populado na query
            centroCustoId = proposta.posto_trabalho.centro_custo_id;
          } else if (proposta.posto_trabalho_id) {
            // Se não vier populado, buscar do banco
            try {
              const { postosService } = await import('@/services/supabase/postos.service');
              const posto = await postosService.getById(proposta.posto_trabalho_id);
              centroCustoId = posto?.centro_custo_id;
            } catch (error) {
              // Se falhar ao buscar, continuar sem centro_custo_id
              // Em produção, usar sistema de logging ao invés de console.error
              if (import.meta.env.DEV) {
                console.error('Erro ao buscar centro_custo_id da proposta:', error);
              }
            }
          }

          // Buscar aprovadores do nível atual
          const aprovadores = await workflowService.getAprovadoresPorNivel(
            nivelAtual,
            proposta.empresa_id,
            centroCustoId
          );

          if (aprovadores.includes(user.id)) {
            pendentes.push(proposta);
          }
        }
      }

      return pendentes;
    },
    enabled: !!user?.id,
    refetchInterval: 30000, // Refetch a cada 30 segundos
  });
}

