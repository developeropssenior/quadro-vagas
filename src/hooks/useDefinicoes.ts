/**
 * Hook para gerenciamento de Definições de Usuário (Exceções)
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { definicoesService, type CreateDefinicaoUsuarioInput, type UpdateDefinicaoUsuarioInput, type DefinicaoUsuarioFilters } from '@/services/supabase/definicoes.service';
import type { DefinicaoUsuario } from '@/types';
import { toast } from 'sonner';
import { useAuth } from './useAuth';

export function useDefinicoes(filters?: DefinicaoUsuarioFilters) {
  return useQuery({
    queryKey: ['definicoes', filters],
    queryFn: () => definicoesService.list(filters),
  });
}

export function useDefinicao(id: string) {
  return useQuery({
    queryKey: ['definicoes', id],
    queryFn: () => definicoesService.getById(id),
    enabled: !!id,
  });
}

export function useCreateDefinicao() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (input: CreateDefinicaoUsuarioInput) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return definicoesService.create(input, user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['definicoes'] });
      toast.success('Definição criada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar definição: ${error.message}`);
    },
  });
}

export function useUpdateDefinicao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateDefinicaoUsuarioInput }) =>
      definicoesService.update(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['definicoes'] });
      queryClient.invalidateQueries({ queryKey: ['definicoes', variables.id] });
      toast.success('Definição atualizada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar definição: ${error.message}`);
    },
  });
}

export function useDeleteDefinicao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => definicoesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['definicoes'] });
      toast.success('Definição removida com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao remover definição: ${error.message}`);
    },
  });
}

