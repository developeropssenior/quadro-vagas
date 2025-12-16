/**
 * Hook para gerenciamento de Configurações de Workflow
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workflowService, type CreateWorkflowConfigInput, type UpdateWorkflowConfigInput, type WorkflowConfigFilters } from '@/services/supabase/workflow.service';
import type { ConfiguracaoWorkflow } from '@/types';
import { toast } from 'sonner';

export function useWorkflowConfigs(filters?: WorkflowConfigFilters) {
  return useQuery({
    queryKey: ['workflow-configs', filters],
    queryFn: () => workflowService.list(filters),
  });
}

export function useWorkflowConfig(id: string | null) {
  return useQuery({
    queryKey: ['workflow-config', id],
    queryFn: () => (id ? workflowService.getById(id) : null),
    enabled: !!id,
  });
}

export function useWorkflowByEmpresaCentro(empresaId: string | null, centroCustoId?: string | null) {
  return useQuery({
    queryKey: ['workflow-config', empresaId, centroCustoId],
    queryFn: () => (empresaId ? workflowService.getByEmpresaCentro(empresaId, centroCustoId || undefined) : null),
    enabled: !!empresaId,
  });
}

export function useCreateWorkflowConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWorkflowConfigInput) => workflowService.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow-configs'] });
      toast.success('Configuração de workflow criada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar configuração: ${error.message}`);
    },
  });
}

export function useUpdateWorkflowConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateWorkflowConfigInput }) =>
      workflowService.update(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workflow-configs'] });
      queryClient.invalidateQueries({ queryKey: ['workflow-config', variables.id] });
      toast.success('Configuração atualizada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar configuração: ${error.message}`);
    },
  });
}

export function useDeleteWorkflowConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => workflowService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow-configs'] });
      toast.success('Configuração removida com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao remover configuração: ${error.message}`);
    },
  });
}

