/**
 * Hook para gerenciamento de Normalizações
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { normalizacoesService } from '@/services/supabase/normalizacoes.service';
import type {
  Normalizacao,
  NormalizacaoWithDetails,
  CreateNormalizacaoInput,
  NormalizacaoFilters,
} from '@/types';
import { toast } from 'sonner';
import { useAuth } from './useAuth';

export function useNormalizacoes(filters?: NormalizacaoFilters) {
  return useQuery({
    queryKey: ['normalizacoes', filters],
    queryFn: () => normalizacoesService.list(filters),
  });
}

export function useNormalizacao(id: string | null) {
  return useQuery({
    queryKey: ['normalizacao', id],
    queryFn: () => (id ? normalizacoesService.getById(id) : null),
    enabled: !!id,
  });
}

export function useCreateNormalizacao() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (input: CreateNormalizacaoInput) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return normalizacoesService.create(input, user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['normalizacoes'] });
      toast.success('Normalização criada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar normalização: ${error.message}`);
    },
  });
}

export function useExecutarNormalizacao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => normalizacoesService.executar(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['normalizacoes'] });
      queryClient.invalidateQueries({ queryKey: ['normalizacao', id] });
      queryClient.invalidateQueries({ queryKey: ['postos'] }); // Invalida postos também
      toast.success('Normalização executada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao executar normalização: ${error.message}`);
    },
  });
}

export function useDeleteNormalizacao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => normalizacoesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['normalizacoes'] });
      toast.success('Normalização removida com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao remover normalização: ${error.message}`);
    },
  });
}

