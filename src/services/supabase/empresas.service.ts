/**
 * Serviço para gerenciar empresas
 */

import { supabase } from '@/integrations/supabase/client';

export interface Empresa {
  id: string;
  codigo: string;
  cnpj: string;
  razao_social: string;
  nome_fantasia: string | null;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmpresaFilters {
  ativo?: boolean;
  search?: string;
}

export const empresasService = {
  /**
   * Lista todas as empresas com filtros opcionais
   */
  async list(filters?: EmpresaFilters): Promise<Empresa[]> {
    let query = supabase
      .from('empresas')
      .select('*');

    if (filters) {
      if (filters.ativo !== undefined) {
        query = query.eq('ativo', filters.ativo);
      }
      if (filters.search) {
        query = query.or(
          `razao_social.ilike.%${filters.search}%,nome_fantasia.ilike.%${filters.search}%,codigo.ilike.%${filters.search}%`
        );
      }
    }

    // Filtrar apenas empresas ativas por padrão
    if (!filters?.ativo) {
      query = query.eq('ativo', true);
    }

    const { data, error } = await query.order('razao_social', { ascending: true });

    if (error) {
      throw new Error(`Erro ao listar empresas: ${error.message}`);
    }

    return (data || []) as Empresa[];
  },

  /**
   * Busca uma empresa por ID
   */
  async getById(id: string): Promise<Empresa | null> {
    const { data, error } = await supabase
      .from('empresas')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Erro ao buscar empresa: ${error.message}`);
    }

    return data as Empresa;
  },
};

