/**
 * Serviço ROPA (Registro de Operações de Tratamento)
 * Conforme PRD PARTE 8 - ROPA Automatizado
 */

import { supabase } from '@/integrations/supabase/client';

export interface ROPAConfig {
  id: string;
  controlador: string;
  dpo_nome?: string;
  dpo_email?: string;
  dpo_telefone?: string;
  operadores: string[];
  categorias_titulares: string[];
  dados_tratados: string[];
  finalidades: string[];
  bases_legais: string[];
  compartilhamento: string[];
  transferencia_internacional: string[];
  periodo_retencao: number;
  medidas_seguranca: string[];
  created_at: string;
  updated_at: string;
}

export interface ROPAReport {
  config: ROPAConfig;
  data_mapping: {
    total_titulares: number;
    total_colaboradores_ativos: number;
    total_colaboradores_pcd: number;
  };
  last_updated: string;
}

export const ropaService = {
  /**
   * Busca configuração ROPA atual
   */
  async getConfig(): Promise<ROPAConfig | null> {
    const { data, error } = await supabase
      .from('ropa_config')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.error('Erro ao buscar ROPA:', error);
      return null;
    }

    return data;
  },

  /**
   * Atualiza configuração ROPA
   */
  async updateConfig(config: Partial<ROPAConfig>): Promise<ROPAConfig> {
    // Buscar configuração existente
    const existing = await this.getConfig();

    if (existing) {
      // Atualizar
      const { data, error } = await supabase
        .from('ropa_config')
        .update({
          ...config,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select()
        .single();

      if (error) {
        throw new Error(`Erro ao atualizar ROPA: ${error.message}`);
      }

      return data;
    } else {
      // Criar novo
      const { data, error } = await supabase
        .from('ropa_config')
        .insert({
          ...config,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        throw new Error(`Erro ao criar ROPA: ${error.message}`);
      }

      return data;
    }
  },

  /**
   * Gera relatório ROPA completo
   */
  async generateReport(): Promise<ROPAReport> {
    const config = await this.getConfig();

    if (!config) {
      throw new Error('Configuração ROPA não encontrada');
    }

    // Buscar dados atualizados
    const { data: colaboradores } = await supabase
      .from('vagas_efetivas')
      .select('colaborador_pcd, status, data_desligamento')
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    const total_colaboradores_ativos = colaboradores?.length || 0;
    const total_colaboradores_pcd = colaboradores?.filter((c) => c.colaborador_pcd).length || 0;

    return {
      config,
      data_mapping: {
        total_titulares: total_colaboradores_ativos,
        total_colaboradores_ativos,
        total_colaboradores_pcd,
      },
      last_updated: new Date().toISOString(),
    };
  },

  /**
   * Exporta ROPA em formato estruturado (para PDF)
   */
  async exportROPA(): Promise<ROPAReport> {
    return this.generateReport();
  },
};

