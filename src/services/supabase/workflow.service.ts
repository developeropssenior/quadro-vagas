/**
 * Serviço para gerenciamento de Configurações de Workflow
 */

import { supabase } from '@/integrations/supabase/client';
import type { ConfiguracaoWorkflow } from '@/types';

export interface CreateWorkflowConfigInput {
  empresa_id?: string;
  centro_custo_id?: string;
  numero_niveis: number;
  nivel_1_role?: string;
  nivel_2_role?: string;
  nivel_3_role?: string;
  rejeicao_retorna_rascunho: boolean;
  ativo?: boolean;
}

export interface UpdateWorkflowConfigInput {
  numero_niveis?: number;
  nivel_1_role?: string;
  nivel_2_role?: string;
  nivel_3_role?: string;
  rejeicao_retorna_rascunho?: boolean;
  ativo?: boolean;
}

export interface WorkflowConfigFilters {
  empresa_id?: string;
  centro_custo_id?: string;
  ativo?: boolean;
}

export const workflowService = {
  /**
   * Lista configurações de workflow com filtros opcionais
   */
  async list(filters?: WorkflowConfigFilters): Promise<ConfiguracaoWorkflow[]> {
    let query = supabase.from('configuracoes_workflow').select('*');

    if (filters) {
      if (filters.empresa_id) {
        query = query.eq('empresa_id', filters.empresa_id);
      }
      if (filters.centro_custo_id) {
        query = query.eq('centro_custo_id', filters.centro_custo_id);
      }
      if (filters.ativo !== undefined) {
        query = query.eq('ativo', filters.ativo);
      }
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Erro ao listar configurações: ${error.message}`);
    }

    return (data || []) as ConfiguracaoWorkflow[];
  },

  /**
   * Busca uma configuração por ID
   */
  async getById(id: string): Promise<ConfiguracaoWorkflow | null> {
    const { data, error } = await supabase
      .from('configuracoes_workflow')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Erro ao buscar configuração: ${error.message}`);
    }

    return data as ConfiguracaoWorkflow;
  },

  /**
   * Busca configuração de workflow para uma empresa/centro
   */
  async getByEmpresaCentro(
    empresaId: string,
    centroCustoId?: string
  ): Promise<ConfiguracaoWorkflow | null> {
    let query = supabase
      .from('configuracoes_workflow')
      .select('*')
      .eq('empresa_id', empresaId)
      .eq('ativo', true);

    if (centroCustoId) {
      query = query.eq('centro_custo_id', centroCustoId);
    } else {
      query = query.is('centro_custo_id', null);
    }

    const { data, error } = await query.order('created_at', { ascending: false }).limit(1);

    if (error) {
      throw new Error(`Erro ao buscar configuração: ${error.message}`);
    }

    return (data && data.length > 0) ? (data[0] as ConfiguracaoWorkflow) : null;
  },

  /**
   * Cria uma nova configuração
   */
  async create(input: CreateWorkflowConfigInput): Promise<ConfiguracaoWorkflow> {
    const { data, error } = await supabase
      .from('configuracoes_workflow')
      .insert({
        ...input,
        ativo: input.ativo ?? true,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao criar configuração: ${error.message}`);
    }

    return data as ConfiguracaoWorkflow;
  },

  /**
   * Atualiza uma configuração
   */
  async update(id: string, input: UpdateWorkflowConfigInput): Promise<ConfiguracaoWorkflow> {
    const { data, error } = await supabase
      .from('configuracoes_workflow')
      .update(input)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar configuração: ${error.message}`);
    }

    return data as ConfiguracaoWorkflow;
  },

  /**
   * Deleta uma configuração (soft delete)
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('configuracoes_workflow')
      .update({ ativo: false })
      .eq('id', id);

    if (error) {
      throw new Error(`Erro ao deletar configuração: ${error.message}`);
    }
  },

  /**
   * Busca usuários que podem aprovar em um nível específico
   */
  async getAprovadoresPorNivel(
    nivel: 'nivel_1' | 'nivel_2' | 'nivel_3',
    empresaId: string,
    centroCustoId?: string
  ): Promise<string[]> {
    const config = await this.getByEmpresaCentro(empresaId, centroCustoId);
    
    if (!config) {
      // Retornar usuários com role padrão se não houver configuração
      const roleMap: Record<string, string> = {
        nivel_1: 'coordenador',
        nivel_2: 'gerente',
        nivel_3: 'diretor',
      };
      
      // Buscar usuários com a role padrão
      const { data } = await supabase
        .from('profiles')
        .select('user_id, roles')
        .contains('roles', [roleMap[nivel]]);
      
      return (data || []).map(u => u.user_id);
    }

    const roleField = `nivel_${nivel.split('_')[1]}_role` as keyof ConfiguracaoWorkflow;
    const role = config[roleField] as string | undefined;

    if (!role) {
      return [];
    }

    // Buscar usuários com a role especificada
    const { data } = await supabase
      .from('profiles')
      .select('user_id, roles')
      .contains('roles', [role]);

    return (data || []).map(u => u.user_id);
  },
};

