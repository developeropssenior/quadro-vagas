/**
 * Hook para gerenciamento de Propostas
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { propostasService } from '@/services/supabase/propostas.service';
import type {
  PropostaWithDetails,
  CreatePropostaInput,
  UpdatePropostaInput,
  PropostaFilters,
  NivelAprovacao,
} from '@/types';
import { toast } from 'sonner';
import { useAuth } from './useAuth';

export function usePropostas(filters?: PropostaFilters) {
  return useQuery({
    queryKey: ['propostas', filters],
    queryFn: () => propostasService.list(filters),
  });
}

export function useProposta(id: string | null) {
  return useQuery({
    queryKey: ['proposta', id],
    queryFn: () => (id ? propostasService.getById(id) : null),
    enabled: !!id,
  });
}

export function useCreateProposta() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (input: CreatePropostaInput) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return propostasService.create(input, user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['propostas'] });
      toast.success('Proposta criada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar proposta: ${error.message}`);
    },
  });
}

export function useUpdateProposta() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdatePropostaInput }) =>
      propostasService.update(id, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['propostas'] });
      queryClient.invalidateQueries({ queryKey: ['proposta', variables.id] });
      toast.success('Proposta atualizada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar proposta: ${error.message}`);
    },
  });
}

export function useEnviarPropostaParaAprovacao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => propostasService.enviarParaAprovacao(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['propostas'] });
      queryClient.invalidateQueries({ queryKey: ['proposta', id] });
      toast.success('Proposta enviada para aprovação');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao enviar proposta: ${error.message}`);
    },
  });
}

export function useAprovarProposta() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: ({
      id,
      nivel,
      comentario,
    }: {
      id: string;
      nivel: NivelAprovacao;
      comentario?: string;
    }) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return propostasService.aprovar(id, nivel, user.id, comentario);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['propostas'] });
      queryClient.invalidateQueries({ queryKey: ['proposta', variables.id] });
      toast.success('Proposta aprovada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao aprovar proposta: ${error.message}`);
    },
  });
}

export function useRejeitarProposta() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: ({
      id,
      nivel,
      motivo,
    }: {
      id: string;
      nivel: NivelAprovacao;
      motivo: string;
    }) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return propostasService.rejeitar(id, nivel, user.id, motivo);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['propostas'] });
      queryClient.invalidateQueries({ queryKey: ['proposta', variables.id] });
      toast.success('Proposta rejeitada');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao rejeitar proposta: ${error.message}`);
    },
  });
}

export function useEfetivarProposta() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (id: string) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return propostasService.efetivar(id, user.id);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['propostas'] });
      queryClient.invalidateQueries({ queryKey: ['proposta', id] });
      queryClient.invalidateQueries({ queryKey: ['postos'] }); // Invalida postos também
      toast.success('Proposta efetivada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao efetivar proposta: ${error.message}`);
    },
  });
}

export function useDeleteProposta() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => propostasService.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['propostas'] });
      queryClient.invalidateQueries({ queryKey: ['proposta', id] });
      toast.success('Proposta removida com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao remover proposta: ${error.message}`);
    },
  });
}

