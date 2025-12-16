/**
 * Hook para consultar auditoria e rastreabilidade
 * Conforme RN-004 do PRD PARTE 4
 */

import { useQuery } from '@tanstack/react-query';
import { auditoriaService, type AuditoriaFilters } from '@/services/supabase/auditoria.service';
import type { Auditoria } from '@/types';

export function useAuditoria(filters?: AuditoriaFilters, limit?: number) {
  return useQuery({
    queryKey: ['auditoria', filters, limit],
    queryFn: () => auditoriaService.list(filters, limit),
  });
}

export function useHistoricoRegistro(tabela: string | null, registroId: string | null) {
  return useQuery({
    queryKey: ['auditoria-historico', tabela, registroId],
    queryFn: () => {
      if (!tabela || !registroId) return [];
      return auditoriaService.getHistoricoRegistro(tabela, registroId);
    },
    enabled: !!tabela && !!registroId,
  });
}

export function useAuditoriaPorUsuario(userId: string | null, limit?: number) {
  return useQuery({
    queryKey: ['auditoria-usuario', userId, limit],
    queryFn: () => {
      if (!userId) return [];
      return auditoriaService.getByUser(userId, limit);
    },
    enabled: !!userId,
  });
}

