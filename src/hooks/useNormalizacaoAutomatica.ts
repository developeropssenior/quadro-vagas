/**
 * Hook para normalização automática em tempo real
 * Conforme RN-001 do PRD PARTE 4
 */

import { useMutation } from '@tanstack/react-query';
import { normalizarAutomatica, type EventoNormalizacao } from '@/services/supabase/normalizacaoAutomatica.service';
import { toast } from 'sonner';

export function useNormalizacaoAutomatica() {
  return useMutation({
    mutationFn: (evento: EventoNormalizacao) => normalizarAutomatica(evento),
    onSuccess: () => {
      // Normalização automática bem-sucedida
      // Dashboard será atualizado via Realtime
    },
    onError: (error: Error) => {
      console.error('Erro na normalização automática:', error);
      toast.error(`Erro na normalização automática: ${error.message}`);
    },
  });
}

