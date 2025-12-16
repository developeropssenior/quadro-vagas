/**
 * Hook para gerenciamento de Funções e Permissões
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { funcoesService, type CreateFuncaoPermissaoInput, type UpdateFuncaoPermissaoInput, type FuncaoPermissaoFilters } from '@/services/supabase/funcoes.service';
import type { FuncaoPermissao } from '@/types';
import { toast } from 'sonner';

export function useFuncoes(filters?: FuncaoPermissaoFilters) {
  return useQuery({
    queryKey: ['funcoes', filters],
    queryFn: () => funcoesService.list(filters),
  });
}

export function useFuncao(id: string) {
  return useQuery({
    queryKey: ['funcoes', id],
    queryFn: () => funcoesService.getById(id),
    enabled: !!id,
  });
}

export function useCreateFuncao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateFuncaoPermissaoInput) => funcoesService.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['funcoes'] });
      toast.success('Função criada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar função: ${error.message}`);
    },
  });
}

export function useUpdateFuncao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateFuncaoPermissaoInput }) =>
      funcoesService.update(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['funcoes'] });
      queryClient.invalidateQueries({ queryKey: ['funcoes', variables.id] });
      toast.success('Função atualizada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar função: ${error.message}`);
    },
  });
}

export function useDeleteFuncao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => funcoesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['funcoes'] });
      toast.success('Função removida com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao remover função: ${error.message}`);
    },
  });
}

