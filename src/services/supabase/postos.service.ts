/**
 * Serviço para gerenciamento de Postos de Trabalho
 */

import { supabase } from '@/integrations/supabase/client';
import type {
  PostoTrabalho,
  CreatePostoTrabalhoInput,
  PostoTrabalhoFilters,
} from '@/types';

export interface PostoWithRelations extends PostoTrabalho {
  empresa?: { id: string; nome_fantasia?: string; razao_social: string };
  filial?: { id: string; nome: string; codigo: string };
  centro_custo?: { id: string; nome: string; codigo: string };
  cargo?: { id: string; nome: string; codigo: string };
  vagas_previstas?: number;
  vagas_efetivas?: number;
  vagas_reservadas?: number;
}

export const postosService = {
  /**
   * Lista todos os postos de trabalho com filtros opcionais
   */
  async list(filters?: PostoTrabalhoFilters): Promise<PostoWithRelations[]> {
    let query = supabase
      .from('postos_trabalho')
      .select(`
        *,
        empresas:empresa_id(id, nome_fantasia, razao_social),
        filiais:filial_id(id, nome, codigo),
        centros_custo:centro_custo_id(id, nome, codigo),
        cargos:cargo_id(id, nome, codigo)
      `);

    if (filters) {
      if (filters.empresa_id) {
        query = query.eq('empresa_id', filters.empresa_id);
      }
      if (filters.filial_id) {
        query = query.eq('filial_id', filters.filial_id);
      }
      if (filters.centro_custo_id) {
        query = query.eq('centro_custo_id', filters.centro_custo_id);
      }
      if (filters.cargo_id) {
        query = query.eq('cargo_id', filters.cargo_id);
      }
      if (filters.ativo !== undefined) {
        query = query.eq('ativo', filters.ativo);
      }
      if (filters.pcd_exclusivo !== undefined) {
        query = query.eq('pcd_exclusivo', filters.pcd_exclusivo);
      }
      if (filters.search) {
        query = query.or(
          `nome.ilike.%${filters.search}%,codigo.ilike.%${filters.search}%`
        );
      }
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Erro ao listar postos: ${error.message}`);
    }

    // Buscar contagens de vagas para cada posto
    const postosWithVagas = await Promise.all(
      (data || []).map(async (posto) => {
        const [previstas, efetivas, reservadas] = await Promise.all([
          this.getVagasPrevistas(posto.id),
          this.getVagasEfetivas(posto.id),
          this.getVagasReservadas(posto.id),
        ]);

        return {
          ...posto,
          vagas_previstas: previstas,
          vagas_efetivas: efetivas,
          vagas_reservadas: reservadas,
        } as PostoWithRelations;
      })
    );

    return postosWithVagas;
  },

  /**
   * Busca um posto por ID com todas as relações
   */
  async getById(id: string): Promise<PostoWithRelations | null> {
    const { data, error } = await supabase
      .from('postos_trabalho')
      .select(`
        *,
        empresas:empresa_id(id, nome_fantasia, razao_social),
        filiais:filial_id(id, nome, codigo),
        centros_custo:centro_custo_id(id, nome, codigo),
        cargos:cargo_id(id, nome, codigo)
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; // Não encontrado
      }
      throw new Error(`Erro ao buscar posto: ${error.message}`);
    }

    const [previstas, efetivas, reservadas] = await Promise.all([
      this.getVagasPrevistas(id),
      this.getVagasEfetivas(id),
      this.getVagasReservadas(id),
    ]);

    return {
      ...data,
      vagas_previstas: previstas,
      vagas_efetivas: efetivas,
      vagas_reservadas: reservadas,
    } as PostoWithRelations;
  },

  /**
   * Cria um novo posto de trabalho
   */
  async create(input: CreatePostoTrabalhoInput): Promise<PostoTrabalho> {
    const { data, error } = await supabase
      .from('postos_trabalho')
      .insert({
        ...input,
        pcd_exclusivo: input.pcd_exclusivo ?? false,
        ativo: true,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao criar posto: ${error.message}`);
    }

    return data;
  },

  /**
   * Atualiza um posto de trabalho
   */
  async update(
    id: string,
    updates: Partial<CreatePostoTrabalhoInput>
  ): Promise<PostoTrabalho> {
    const { data, error } = await supabase
      .from('postos_trabalho')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar posto: ${error.message}`);
    }

    return data;
  },

  /**
   * Deleta um posto de trabalho (soft delete - marca como inativo)
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('postos_trabalho')
      .update({ ativo: false })
      .eq('id', id);

    if (error) {
      throw new Error(`Erro ao deletar posto: ${error.message}`);
    }
  },

  /**
   * Busca vagas previstas de um posto
   */
  async getVagasPrevistas(postoId: string): Promise<number> {
    const { data, error } = await supabase
      .from('vagas_previstas')
      .select('quantidade')
      .eq('posto_trabalho_id', postoId);

    if (error) {
      console.error('Erro ao buscar vagas previstas:', error);
      return 0;
    }

    return data?.reduce((sum, v) => sum + v.quantidade, 0) || 0;
  },

  /**
   * Busca vagas efetivas (ocupadas) de um posto
   */
  async getVagasEfetivas(postoId: string): Promise<number> {
    const { data, error } = await supabase
      .from('vagas_efetivas')
      .select('id')
      .eq('posto_trabalho_id', postoId)
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    if (error) {
      console.error('Erro ao buscar vagas efetivas:', error);
      return 0;
    }

    return data?.length || 0;
  },

  /**
   * Busca vagas reservadas de um posto
   */
  async getVagasReservadas(postoId: string): Promise<number> {
    const { data, error } = await supabase
      .from('vagas_reservadas')
      .select('quantidade')
      .eq('posto_trabalho_id', postoId)
      .eq('status', 'reservada');

    if (error) {
      console.error('Erro ao buscar vagas reservadas:', error);
      return 0;
    }

    return data?.reduce((sum, v) => sum + v.quantidade, 0) || 0;
  },

  /**
   * Atualiza vagas previstas de um posto no plano ativo
   */
  async updateVagasPrevistas(
    postoId: string,
    quantidade: number,
    planoId: string,
    userId: string
  ): Promise<void> {
    // Verificar se existe vaga prevista para este posto no plano
    const { data: existing } = await supabase
      .from('vagas_previstas')
      .select('id')
      .eq('plano_id', planoId)
      .eq('posto_trabalho_id', postoId)
      .maybeSingle();

    if (existing) {
      // Atualizar existente
      const { error } = await supabase
        .from('vagas_previstas')
        .update({ quantidade, updated_at: new Date().toISOString() })
        .eq('id', existing.id);

      if (error) {
        throw new Error(`Erro ao atualizar vagas previstas: ${error.message}`);
      }
    } else {
      // Criar nova
      const { error } = await supabase.from('vagas_previstas').insert({
        plano_id: planoId,
        posto_trabalho_id: postoId,
        quantidade,
        created_by: userId,
      });

      if (error) {
        throw new Error(`Erro ao criar vagas previstas: ${error.message}`);
      }
    }
  },
};

