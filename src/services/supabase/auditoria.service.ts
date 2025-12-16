/**
 * Serviço para consulta de Auditoria e Rastreabilidade Completa
 * Conforme RN-004 do PRD PARTE 4
 */

import { supabase } from '@/integrations/supabase/client';
import type { Auditoria } from '@/types';

export interface AuditoriaFilters {
  tabela?: string;
  registro_id?: string;
  user_id?: string;
  acao?: string;
  data_inicio?: string;
  data_fim?: string;
  search?: string;
}

export const auditoriaService = {
  /**
   * Lista registros de auditoria com filtros
   */
  async list(filters?: AuditoriaFilters, limit = 100): Promise<Auditoria[]> {
    let query = supabase
      .from('auditoria')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (filters) {
      if (filters.tabela) {
        query = query.eq('tabela', filters.tabela);
      }
      if (filters.registro_id) {
        query = query.eq('registro_id', filters.registro_id);
      }
      if (filters.user_id) {
        query = query.eq('user_id', filters.user_id);
      }
      if (filters.acao) {
        query = query.eq('acao', filters.acao);
      }
      if (filters.data_inicio) {
        query = query.gte('created_at', filters.data_inicio);
      }
      if (filters.data_fim) {
        query = query.lte('created_at', filters.data_fim);
      }
      if (filters.search) {
        query = query.or(
          `tabela.ilike.%${filters.search}%,acao.ilike.%${filters.search}%,user_email.ilike.%${filters.search}%`
        );
      }
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Erro ao listar auditoria: ${error.message}`);
    }

    return data || [];
  },

  /**
   * Busca histórico de alterações de um registro específico
   */
  async getHistoricoRegistro(
    tabela: string,
    registroId: string
  ): Promise<Auditoria[]> {
    const { data, error } = await supabase
      .from('auditoria')
      .select('*')
      .eq('tabela', tabela)
      .eq('registro_id', registroId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Erro ao buscar histórico: ${error.message}`);
    }

    return data || [];
  },

  /**
   * Busca auditoria por usuário
   */
  async getByUser(userId: string, limit = 50): Promise<Auditoria[]> {
    const { data, error } = await supabase
      .from('auditoria')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(`Erro ao buscar auditoria do usuário: ${error.message}`);
    }

    return data || [];
  },

  /**
   * Exporta auditoria para formato estruturado
   */
  async export(filters?: AuditoriaFilters): Promise<Auditoria[]> {
    // Buscar sem limite para exportação completa
    return this.list(filters, 10000);
  },

  /**
   * Registra ação de auditoria completa (RN-004)
   * Registra QUEM, QUANDO, ANTES, DEPOIS, MOTIVO
   * Usa a tabela 'auditoria' existente com estrutura adaptada
   */
  async registrarAcao(params: {
    tipo_acao: string;
    posto_trabalho_id?: string;
    colaborador_id?: string;
    colaborador_nome?: string;
    valor_antes: number | string | Record<string, unknown>;
    valor_depois: number | string | Record<string, unknown>;
    motivo: string;
    usuario_id?: string;
    proposta_id?: string;
    normalizacao_id?: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    // Preparar dados anteriores e novos para auditoria
    const dadosAnteriores: Record<string, unknown> = {
      valor: params.valor_antes,
      posto_trabalho_id: params.posto_trabalho_id,
      colaborador_id: params.colaborador_id,
      colaborador_nome: params.colaborador_nome,
      ...params.metadata,
    };

    const dadosNovos: Record<string, unknown> = {
      valor: params.valor_depois,
      posto_trabalho_id: params.posto_trabalho_id,
      colaborador_id: params.colaborador_id,
      colaborador_nome: params.colaborador_nome,
      ...params.metadata,
    };

    // Usar tabela 'auditoria' existente
    const registroId = params.posto_trabalho_id || params.colaborador_id || 'sistema';
    const tabela = params.posto_trabalho_id ? 'postos_trabalho' : params.colaborador_id ? 'vagas_efetivas' : 'sistema';

    // Incluir informações adicionais nos dados novos
    if (params.proposta_id || params.normalizacao_id) {
      dadosNovos.proposta_id = params.proposta_id;
      dadosNovos.normalizacao_id = params.normalizacao_id;
    }

    const { error } = await supabase.from('auditoria').insert({
      tabela: tabela,
      registro_id: registroId,
      acao: params.tipo_acao,
      dados_anteriores: dadosAnteriores,
      dados_novos: dadosNovos,
      motivo: params.motivo,
      user_id: params.usuario_id || null,
    });

    if (error) {
      console.error('Erro ao registrar auditoria:', error);
      // Não falhar a operação principal se auditoria falhar
    }
  },
};

