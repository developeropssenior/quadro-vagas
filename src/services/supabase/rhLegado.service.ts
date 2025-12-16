/**
 * Serviço para integração com Senior RH Legado API
 * Conforme PRD PARTE 5 - Senior RH Legado API
 */

import { supabase } from '@/integrations/supabase/client';
import { platformHttpClient } from '@/lib/httpClient';

export interface ColaboradorRH {
  colaborador_id: string;
  nome: string;
  cargo: string;
  cargo_id?: string;
  centro: string;
  centro_custo_id?: string;
  turno?: string;
  data_inicio: string;
  data_fim: string | null;
  status: 'ativo' | 'inativo';
  pcd?: boolean;
}

export interface MovimentacaoRH {
  tipo: 'admissao' | 'transferencia' | 'desligamento' | 'mudanca_cargo' | 'mudanca_turno';
  data: string;
  colaborador_id: string;
  colaborador_nome?: string;
  cargo_id?: string;
  centro_custo_id?: string;
}

export interface ColaboradoresPorCentroResponse {
  total: number;
  colaboradores: ColaboradorRH[];
  movimentacoes: MovimentacaoRH[];
}

/**
 * Busca colaboradores por centro de custo em um período
 * Conforme PRD PARTE 5 - Endpoint GET /api/colaboradores/centro/{centro_id}
 */
export async function getColaboradoresPorCentro(
  centroId: string,
  dataInicio: string,
  dataFim?: string
): Promise<ColaboradoresPorCentroResponse> {
  try {
    // Se API real estiver configurada, usar ela
    const useRealApi = import.meta.env.VITE_USE_RH_LEGADO_API === 'true';
    const rhLegadoApiUrl = import.meta.env.VITE_RH_LEGADO_API_URL || 'https://rh-legado.senior.com/api';

    if (useRealApi) {
      const params = new URLSearchParams({
        data_inicio: dataInicio,
        ...(dataFim && { data_fim: dataFim }),
      });

      const response = await platformHttpClient.get<ColaboradoresPorCentroResponse>(
        `${rhLegadoApiUrl}/colaboradores/centro/${centroId}?${params.toString()}`
      );

      return response.data;
    }

    // Fallback: Buscar do Supabase (dados já sincronizados via webhooks)
    const query = supabase
      .from('vagas_efetivas')
      .select(`
        id,
        colaborador_id,
        colaborador_nome,
        posto_trabalho_id,
        data_admissao,
        data_desligamento,
        status,
        postos_trabalho!inner(
          centro_custo_id,
          cargo_id,
          turno,
          centros_custo(nome),
          cargos(nome)
        )
      `)
      .eq('postos_trabalho.centro_custo_id', centroId)
      .gte('data_admissao', dataInicio);

    if (dataFim) {
      query.lte('data_admissao', dataFim);
    }

    const { data: vagasEfetivas, error } = await query;

    if (error) {
      throw new Error(`Erro ao buscar colaboradores: ${error.message}`);
    }

    // Mapear para formato ColaboradorRH
    const colaboradores: ColaboradorRH[] = (vagasEfetivas || []).map((vaga) => {
      const posto = vaga.postos_trabalho as any;
      return {
        colaborador_id: vaga.colaborador_id || '',
        nome: vaga.colaborador_nome || '',
        cargo: posto?.cargos?.nome || '',
        cargo_id: posto?.cargo_id,
        centro: posto?.centros_custo?.nome || '',
        centro_custo_id: posto?.centro_custo_id,
        turno: posto?.turno,
        data_inicio: vaga.data_admissao || '',
        data_fim: vaga.data_desligamento || null,
        status: vaga.status === 'ocupada' && !vaga.data_desligamento ? 'ativo' : 'inativo',
      };
    });

    // Buscar movimentações do período
    const movimentacoes: MovimentacaoRH[] = [];
    
    // Admissões
    const admissoes = colaboradores.filter((c) => c.data_inicio >= dataInicio && (!dataFim || c.data_inicio <= dataFim));
    admissoes.forEach((c) => {
      movimentacoes.push({
        tipo: 'admissao',
        data: c.data_inicio,
        colaborador_id: c.colaborador_id,
        colaborador_nome: c.nome,
        cargo_id: c.cargo_id,
        centro_custo_id: c.centro_custo_id,
      });
    });

    // Desligamentos
    const desligamentos = colaboradores.filter(
      (c) => c.data_fim && c.data_fim >= dataInicio && (!dataFim || c.data_fim <= dataFim)
    );
    desligamentos.forEach((c) => {
      movimentacoes.push({
        tipo: 'desligamento',
        data: c.data_fim!,
        colaborador_id: c.colaborador_id,
        colaborador_nome: c.nome,
      });
    });

    return {
      total: colaboradores.length,
      colaboradores,
      movimentacoes,
    };
  } catch (error) {
    console.error('Erro ao buscar colaboradores por centro:', error);
    throw error;
  }
}

/**
 * Busca histórico de movimentações de um colaborador
 */
export async function getHistoricoColaborador(
  colaboradorId: string
): Promise<MovimentacaoRH[]> {
  try {
    const { data: vagasEfetivas, error } = await supabase
      .from('vagas_efetivas')
      .select('*')
      .eq('colaborador_id', colaboradorId)
      .order('data_admissao', { ascending: false });

    if (error) {
      throw new Error(`Erro ao buscar histórico: ${error.message}`);
    }

    const movimentacoes: MovimentacaoRH[] = [];

    (vagasEfetivas || []).forEach((vaga) => {
      if (vaga.data_admissao) {
        movimentacoes.push({
          tipo: 'admissao',
          data: vaga.data_admissao,
          colaborador_id: vaga.colaborador_id || '',
          colaborador_nome: vaga.colaborador_nome || undefined,
        });
      }

      if (vaga.data_desligamento) {
        movimentacoes.push({
          tipo: 'desligamento',
          data: vaga.data_desligamento,
          colaborador_id: vaga.colaborador_id || '',
          colaborador_nome: vaga.colaborador_nome || undefined,
        });
      }
    });

    return movimentacoes;
  } catch (error) {
    console.error('Erro ao buscar histórico do colaborador:', error);
    throw error;
  }
}

export const rhLegadoService = {
  getColaboradoresPorCentro,
  getHistoricoColaborador,
};

