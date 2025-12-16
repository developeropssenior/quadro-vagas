/**
 * Serviço para gerenciamento de Definições de Usuário (Exceções de Permissão)
 */

import { supabase } from '@/integrations/supabase/client';
import type { DefinicaoUsuario } from '@/types';

export interface CreateDefinicaoUsuarioInput {
  user_id: string;
  empresa_id?: string;
  centro_custo_id?: string;
  posto_trabalho_id?: string;
  tipo_excecao: 'permitir' | 'bloquear' | 'apenas_leitura';
  permissoes_especificas?: Record<string, unknown>;
  motivo?: string;
  ativo?: boolean;
}

export interface UpdateDefinicaoUsuarioInput {
  tipo_excecao?: 'permitir' | 'bloquear' | 'apenas_leitura';
  permissoes_especificas?: Record<string, unknown>;
  motivo?: string;
  ativo?: boolean;
}

export interface DefinicaoUsuarioFilters {
  user_id?: string;
  empresa_id?: string;
  centro_custo_id?: string;
  posto_trabalho_id?: string;
  tipo_excecao?: string;
  ativo?: boolean;
}

export const definicoesService = {
  /**
   * Lista definições com filtros opcionais
   */
  async list(filters?: DefinicaoUsuarioFilters): Promise<DefinicaoUsuario[]> {
    let query = supabase
      .from('definicoes_usuario')
      .select(`
        *,
        user:user_id(id, email),
        empresa:empresa_id(id, nome_fantasia, razao_social),
        centro_custo:centro_custo_id(id, nome, codigo),
        posto_trabalho:posto_trabalho_id(id, codigo, descricao)
      `);

    if (filters) {
      if (filters.user_id) {
        query = query.eq('user_id', filters.user_id);
      }
      if (filters.empresa_id) {
        query = query.eq('empresa_id', filters.empresa_id);
      }
      if (filters.centro_custo_id) {
        query = query.eq('centro_custo_id', filters.centro_custo_id);
      }
      if (filters.posto_trabalho_id) {
        query = query.eq('posto_trabalho_id', filters.posto_trabalho_id);
      }
      if (filters.tipo_excecao) {
        query = query.eq('tipo_excecao', filters.tipo_excecao);
      }
      if (filters.ativo !== undefined) {
        query = query.eq('ativo', filters.ativo);
      }
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Erro ao listar definições: ${error.message}`);
    }

    return (data || []) as DefinicaoUsuario[];
  },

  /**
   * Busca uma definição por ID
   */
  async getById(id: string): Promise<DefinicaoUsuario | null> {
    const { data, error } = await supabase
      .from('definicoes_usuario')
      .select(`
        *,
        user:user_id(id, email),
        empresa:empresa_id(id, nome_fantasia, razao_social),
        centro_custo:centro_custo_id(id, nome, codigo),
        posto_trabalho:posto_trabalho_id(id, codigo, descricao)
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Erro ao buscar definição: ${error.message}`);
    }

    return data as DefinicaoUsuario;
  },

  /**
   * Cria uma nova definição
   */
  async create(input: CreateDefinicaoUsuarioInput, criadoPor: string): Promise<DefinicaoUsuario> {
    const { data, error } = await supabase
      .from('definicoes_usuario')
      .insert({
        ...input,
        ativo: input.ativo ?? true,
        criado_por: criadoPor,
        permissoes_especificas: input.permissoes_especificas || {},
      })
      .select(`
        *,
        user:user_id(id, email),
        empresa:empresa_id(id, nome_fantasia, razao_social),
        centro_custo:centro_custo_id(id, nome, codigo),
        posto_trabalho:posto_trabalho_id(id, codigo, descricao)
      `)
      .single();

    if (error) {
      throw new Error(`Erro ao criar definição: ${error.message}`);
    }

    return data as DefinicaoUsuario;
  },

  /**
   * Atualiza uma definição
   */
  async update(id: string, input: UpdateDefinicaoUsuarioInput): Promise<DefinicaoUsuario> {
    const { data, error } = await supabase
      .from('definicoes_usuario')
      .update(input)
      .eq('id', id)
      .select(`
        *,
        user:user_id(id, email),
        empresa:empresa_id(id, nome_fantasia, razao_social),
        centro_custo:centro_custo_id(id, nome, codigo),
        posto_trabalho:posto_trabalho_id(id, codigo, descricao)
      `)
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar definição: ${error.message}`);
    }

    return data as DefinicaoUsuario;
  },

  /**
   * Deleta uma definição (soft delete)
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('definicoes_usuario')
      .update({ ativo: false })
      .eq('id', id);

    if (error) {
      throw new Error(`Erro ao deletar definição: ${error.message}`);
    }
  },
};

