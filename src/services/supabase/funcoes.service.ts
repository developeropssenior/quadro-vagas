/**
 * Serviço para gerenciamento de Funções e Permissões
 */

import { supabase } from '@/integrations/supabase/client';
import type { FuncaoPermissao } from '@/types';

export interface CreateFuncaoPermissaoInput {
  empresa_id?: string;
  centro_custo_id?: string;
  nome: string;
  descricao?: string;
  permissoes: Record<string, boolean>; // JSONB com permissões granulares
  ativo?: boolean;
}

export interface UpdateFuncaoPermissaoInput {
  nome?: string;
  descricao?: string;
  permissoes?: Record<string, boolean>;
  ativo?: boolean;
}

export interface FuncaoPermissaoFilters {
  empresa_id?: string;
  centro_custo_id?: string;
  ativo?: boolean;
  search?: string;
}

export const funcoesService = {
  /**
   * Lista funções com filtros opcionais
   */
  async list(filters?: FuncaoPermissaoFilters): Promise<FuncaoPermissao[]> {
    let query = supabase.from('funcoes_permissoes').select('*');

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
      if (filters.search) {
        query = query.or(`nome.ilike.%${filters.search}%,descricao.ilike.%${filters.search}%`);
      }
    }

    const { data, error } = await query.order('nome', { ascending: true });

    if (error) {
      throw new Error(`Erro ao listar funções: ${error.message}`);
    }

    return (data || []) as FuncaoPermissao[];
  },

  /**
   * Busca uma função por ID
   */
  async getById(id: string): Promise<FuncaoPermissao | null> {
    const { data, error } = await supabase
      .from('funcoes_permissoes')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Erro ao buscar função: ${error.message}`);
    }

    return data as FuncaoPermissao;
  },

  /**
   * Cria uma nova função
   */
  async create(input: CreateFuncaoPermissaoInput): Promise<FuncaoPermissao> {
    const { data, error } = await supabase
      .from('funcoes_permissoes')
      .insert({
        ...input,
        ativo: input.ativo ?? true,
        permissoes: input.permissoes || {},
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao criar função: ${error.message}`);
    }

    return data as FuncaoPermissao;
  },

  /**
   * Atualiza uma função
   */
  async update(id: string, input: UpdateFuncaoPermissaoInput): Promise<FuncaoPermissao> {
    const { data, error } = await supabase
      .from('funcoes_permissoes')
      .update(input)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar função: ${error.message}`);
    }

    return data as FuncaoPermissao;
  },

  /**
   * Deleta uma função (soft delete)
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('funcoes_permissoes')
      .update({ ativo: false })
      .eq('id', id);

    if (error) {
      throw new Error(`Erro ao deletar função: ${error.message}`);
    }
  },
};

