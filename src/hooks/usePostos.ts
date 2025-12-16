/**
 * Hook para gerenciamento de Postos de Trabalho
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { postosService, type PostoWithRelations } from '@/services/supabase/postos.service';
import type { CreatePostoTrabalhoInput, PostoTrabalhoFilters } from '@/types';
import { toast } from 'sonner';

export function usePostos(filters?: PostoTrabalhoFilters) {
  return useQuery({
    queryKey: ['postos', filters],
    queryFn: () => postosService.list(filters),
  });
}

export function usePosto(id: string | null) {
  return useQuery({
    queryKey: ['posto', id],
    queryFn: () => (id ? postosService.getById(id) : null),
    enabled: !!id,
  });
}

export function useCreatePosto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePostoTrabalhoInput) => postosService.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['postos'] });
      toast.success('Posto criado com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar posto: ${error.message}`);
    },
  });
}

export function useUpdatePosto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<CreatePostoTrabalhoInput> }) =>
      postosService.update(id, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['postos'] });
      queryClient.invalidateQueries({ queryKey: ['posto', variables.id] });
      toast.success('Posto atualizado com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar posto: ${error.message}`);
    },
  });
}

export function useDeletePosto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => postosService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['postos'] });
      toast.success('Posto removido com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao remover posto: ${error.message}`);
    },
  });
}

