/**
 * Serviço para gerenciar centros de custo
 */

import { supabase } from '@/integrations/supabase/client';

export interface CentroCusto {
  id: string;
  codigo: string;
  nome: string;
  descricao: string | null;
  empresa_id: string;
  responsavel_id: string | null;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface CentroCustoFilters {
  empresa_id?: string;
  ativo?: boolean;
  search?: string;
}

export const centrosCustoService = {
  /**
   * Lista todos os centros de custo com filtros opcionais
   */
  async list(filters?: CentroCustoFilters): Promise<CentroCusto[]> {
    let query = supabase
      .from('centros_custo')
      .select('*');

    if (filters) {
      if (filters.empresa_id) {
        query = query.eq('empresa_id', filters.empresa_id);
      }
      if (filters.ativo !== undefined) {
        query = query.eq('ativo', filters.ativo);
      }
      if (filters.search) {
        query = query.or(
          `nome.ilike.%${filters.search}%,codigo.ilike.%${filters.search}%`
        );
      }
    }

    // Filtrar apenas centros ativos por padrão
    if (!filters?.ativo) {
      query = query.eq('ativo', true);
    }

    const { data, error } = await query.order('nome', { ascending: true });

    if (error) {
      throw new Error(`Erro ao listar centros de custo: ${error.message}`);
    }

    return (data || []) as CentroCusto[];
  },

  /**
   * Busca um centro de custo por ID
   */
  async getById(id: string): Promise<CentroCusto | null> {
    const { data, error } = await supabase
      .from('centros_custo')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Erro ao buscar centro de custo: ${error.message}`);
    }

    return data as CentroCusto;
  },
};

