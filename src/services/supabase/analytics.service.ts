/**
 * Serviço para Analytics e Relatórios
 */

import { supabase } from '@/integrations/supabase/client';
import type {
  KPIData,
  PcDCompliance,
  PrevisaoDemanda,
} from '@/types';

export const analyticsService = {
  /**
   * Calcula KPIs do dashboard
   */
  async getKPIs(empresaId?: string, planoId?: string): Promise<KPIData> {
    // Buscar planos ativos
    let planosQuery = supabase
      .from('planos_vagas')
      .select('id')
      .eq('status', 'ativo');

    if (empresaId) {
      planosQuery = planosQuery.eq('empresa_id', empresaId);
    }

    if (planoId) {
      planosQuery = planosQuery.eq('id', planoId);
    }

    const { data: planos } = await planosQuery;

    if (!planos || planos.length === 0) {
      return {
        taxa_ocupacao: 0,
        vagas_previstas: 0,
        vagas_efetivas: 0,
        vagas_reservadas: 0,
        vagas_abertas: 0,
      };
    }

    const planoIds = planos.map(p => p.id);

    // Buscar vagas previstas
    const { data: previstas } = await supabase
      .from('vagas_previstas')
      .select('quantidade')
      .in('plano_id', planoIds);

    const vagas_previstas = previstas?.reduce((sum, v) => sum + v.quantidade, 0) || 0;

    // Buscar vagas efetivas (ocupadas)
    const { data: efetivas } = await supabase
      .from('vagas_efetivas')
      .select('id')
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    const vagas_efetivas = efetivas?.length || 0;

    // Buscar vagas reservadas
    const { data: reservadas } = await supabase
      .from('vagas_reservadas')
      .select('quantidade')
      .eq('status', 'reservada');

    const vagas_reservadas = reservadas?.reduce((sum, v) => sum + v.quantidade, 0) || 0;

    // Calcular vagas abertas
    const vagas_abertas = vagas_previstas - vagas_efetivas - vagas_reservadas;

    // Calcular taxa de ocupação
    const taxa_ocupacao = vagas_previstas > 0
      ? (vagas_efetivas / vagas_previstas) * 100
      : 0;

    return {
      taxa_ocupacao: Math.round(taxa_ocupacao * 100) / 100,
      vagas_previstas,
      vagas_efetivas,
      vagas_reservadas,
      vagas_abertas: Math.max(0, vagas_abertas),
    };
  },

  /**
   * Calcula conformidade PcD conforme Lei 8.213
   * Usa arredondamento para cima conforme PRD PARTE 4
   */
  async getPcDCompliance(empresaId: string): Promise<PcDCompliance> {
    // Buscar total de colaboradores
    const { data: efetivas } = await supabase
      .from('vagas_efetivas')
      .select('colaborador_pcd')
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    if (!efetivas) {
      return {
        total_colaboradores: 0,
        colaboradores_pcd: 0,
        quota_legal: 0,
        quota_atual: 0,
        em_conformidade: true,
        quantidade_obrigatoria: 0,
      };
    }

    const total_colaboradores = efetivas.length;
    const colaboradores_pcd = efetivas.filter(v => v.colaborador_pcd).length;

    // Usar função melhorada de cálculo
    const { verificarConformidadePcD } = await import('@/lib/calculations');
    const resultado = verificarConformidadePcD(total_colaboradores, colaboradores_pcd);

    return {
      total_colaboradores,
      colaboradores_pcd,
      quota_legal: resultado.quotaLegal,
      quota_atual: resultado.quotaAtual,
      em_conformidade: resultado.emConformidade,
      quantidade_obrigatoria: resultado.quantidadeObrigatoria,
      deficit: resultado.deficit,
    };
  },

  /**
   * Busca previsões de demanda (mock - em produção viria de IA)
   */
  async getPrevisoesDemanda(empresaId?: string): Promise<PrevisaoDemanda[]> {
    // Buscar insights de IA se existirem
    let query = supabase
      .from('insights_ia')
      .select(`
        *,
        cargos:cargo_id(id, nome)
      `)
      .eq('tipo_insight', 'previsao_demanda')
      .gte('periodo_fim', new Date().toISOString().split('T')[0])
      .order('confianca', { ascending: false })
      .limit(10);

    if (empresaId) {
      query = query.eq('empresa_id', empresaId);
    }

    const { data } = await query;

    if (!data || data.length === 0) {
      // Retornar dados mock se não houver insights
      return [];
    }

    return data.map(insight => ({
      cargo_id: insight.cargo_id || '',
      cargo_nome: (insight.cargos as any)?.nome || 'Cargo não especificado',
      vagas_previstas: (insight.dados as any)?.vagas_previstas || 0,
      periodo_inicio: insight.periodo_inicio,
      periodo_fim: insight.periodo_fim,
      confianca: insight.confianca || 0,
      tendencia: (insight.dados as any)?.tendencia || 'estavel',
    }));
  },

  /**
   * Busca ocupação por cargo
   */
  async getOcupacaoPorCargo(empresaId?: string, planoId?: string): Promise<Array<{
    cargo_id: string;
    cargo_nome: string;
    vagas_previstas: number;
    vagas_efetivas: number;
    vagas_reservadas: number;
    taxa_ocupacao: number;
  }>> {
    // Buscar planos
    let planosQuery = supabase
      .from('planos_vagas')
      .select('id')
      .eq('status', 'ativo');

    if (empresaId) {
      planosQuery = planosQuery.eq('empresa_id', empresaId);
    }

    if (planoId) {
      planosQuery = planosQuery.eq('id', planoId);
    }

    const { data: planos } = await planosQuery;
    if (!planos || planos.length === 0) {
      return [];
    }

    const planoIds = planos.map(p => p.id);

    // Buscar vagas previstas agrupadas por cargo
    const { data: previstas } = await supabase
      .from('vagas_previstas')
      .select(`
        quantidade,
        posto_trabalho:posto_trabalho_id(
          cargo_id,
          cargos:cargo_id(id, nome)
        )
      `)
      .in('plano_id', planoIds);

    // Agrupar por cargo
    const porCargo: Record<string, {
      cargo_id: string;
      cargo_nome: string;
      vagas_previstas: number;
    }> = {};

    previstas?.forEach(vp => {
      const cargoId = (vp.posto_trabalho as any)?.cargo_id;
      const cargoNome = (vp.posto_trabalho as any)?.cargos?.nome || 'Desconhecido';

      if (!porCargo[cargoId]) {
        porCargo[cargoId] = {
          cargo_id: cargoId,
          cargo_nome: cargoNome,
          vagas_previstas: 0,
        };
      }

      porCargo[cargoId].vagas_previstas += vp.quantidade;
    });

    // Buscar vagas efetivas por cargo
    const { data: efetivas } = await supabase
      .from('vagas_efetivas')
      .select(`
        posto_trabalho:posto_trabalho_id(
          cargo_id,
          cargos:cargo_id(id, nome)
        )
      `)
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    efetivas?.forEach(ve => {
      const cargoId = (ve.posto_trabalho as any)?.cargo_id;
      if (porCargo[cargoId]) {
        porCargo[cargoId].vagas_previstas = (porCargo[cargoId].vagas_previstas || 0) + 1;
      }
    });

    // Calcular taxas
    return Object.values(porCargo).map(cargo => {
      const vagas_efetivas = efetivas?.filter(e => 
        (e.posto_trabalho as any)?.cargo_id === cargo.cargo_id
      ).length || 0;

      const taxa_ocupacao = cargo.vagas_previstas > 0
        ? (vagas_efetivas / cargo.vagas_previstas) * 100
        : 0;

      return {
        ...cargo,
        vagas_efetivas,
        vagas_reservadas: 0, // TODO: calcular reservadas por cargo
        taxa_ocupacao: Math.round(taxa_ocupacao * 100) / 100,
      };
    });
  },

  /**
   * Consulta detalhada de vagas previstas com filtros
   */
  async consultaVagasPrevistas(filters: {
    periodo_inicio?: string;
    periodo_fim?: string;
    empresa_id?: string;
    centro_custo_id?: string;
    cargo_id?: string;
    tipo_controle?: 'diario' | 'competencia';
  }): Promise<Array<{
    centro_custo: string;
    posto: string;
    cargo: string;
    previstas: number;
    efetivas: number;
    reservadas: number;
    percentual: number;
  }>> {
    // Buscar planos ativos
    let planosQuery = supabase
      .from('planos_vagas')
      .select('id, empresa_id')
      .eq('status', 'ativo');

    if (filters.empresa_id) {
      planosQuery = planosQuery.eq('empresa_id', filters.empresa_id);
    }

    const { data: planos } = await planosQuery;
    if (!planos || planos.length === 0) {
      return [];
    }

    const planoIds = planos.map(p => p.id);

    // Buscar vagas previstas com relacionamentos
    let previstasQuery = supabase
      .from('vagas_previstas')
      .select(`
        quantidade,
        plano_id,
        posto_trabalho:posto_trabalho_id(
          id,
          codigo,
          nome,
          centro_custo_id,
          cargo_id,
          centro_custo:centro_custo_id(nome),
          cargos:cargo_id(nome)
        )
      `)
      .in('plano_id', planoIds);

    if (filters.centro_custo_id) {
      previstasQuery = previstasQuery.eq('posto_trabalho_id.centro_custo_id', filters.centro_custo_id);
    }

    if (filters.cargo_id) {
      previstasQuery = previstasQuery.eq('posto_trabalho_id.cargo_id', filters.cargo_id);
    }

    const { data: previstas } = await previstasQuery;

    if (!previstas) {
      return [];
    }

    // Buscar vagas efetivas
    const postoIds = previstas.map(p => (p.posto_trabalho as any)?.id).filter(Boolean);
    const { data: efetivas } = await supabase
      .from('vagas_efetivas')
      .select('posto_trabalho_id')
      .in('posto_trabalho_id', postoIds)
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    // Buscar vagas reservadas
    const { data: reservadas } = await supabase
      .from('vagas_reservadas')
      .select('posto_trabalho_id, quantidade')
      .in('posto_trabalho_id', postoIds)
      .eq('status', 'reservada');

    // Agrupar e calcular
    const porPosto: Record<string, {
      centro_custo: string;
      posto: string;
      cargo: string;
      previstas: number;
      efetivas: number;
      reservadas: number;
    }> = {};

    previstas.forEach(vp => {
      const posto = vp.posto_trabalho as any;
      const postoId = posto?.id;
      if (!postoId) return;

      if (!porPosto[postoId]) {
        porPosto[postoId] = {
          centro_custo: posto?.centro_custo?.nome || 'N/A',
          posto: `${posto?.codigo} - ${posto?.nome}`,
          cargo: posto?.cargos?.nome || 'N/A',
          previstas: 0,
          efetivas: 0,
          reservadas: 0,
        };
      }

      porPosto[postoId].previstas += vp.quantidade;
    });

    // Contar efetivas
    efetivas?.forEach(ve => {
      if (porPosto[ve.posto_trabalho_id]) {
        porPosto[ve.posto_trabalho_id].efetivas += 1;
      }
    });

    // Contar reservadas
    reservadas?.forEach(vr => {
      if (porPosto[vr.posto_trabalho_id]) {
        porPosto[vr.posto_trabalho_id].reservadas += vr.quantidade;
      }
    });

    // Calcular percentuais
    return Object.values(porPosto).map(item => ({
      ...item,
      percentual: item.previstas > 0
        ? Math.round((item.efetivas / item.previstas) * 100 * 100) / 100
        : 0,
    }));
  },

  /**
   * Compara dois períodos
   */
  async compararPeriodos(
    periodo1: { inicio: string; fim: string; centro_custo_id?: string },
    periodo2: { inicio: string; fim: string; centro_custo_id?: string },
    empresaId?: string
  ): Promise<{
    periodo1: KPIData;
    periodo2: KPIData;
    variacao: {
      taxa_ocupacao: number;
      vagas_previstas: number;
      vagas_efetivas: number;
      vagas_reservadas: number;
      vagas_abertas: number;
    };
  }> {
    // Buscar KPIs para cada período (simplificado - em produção seria mais complexo)
    const kpi1 = await this.getKPIs(empresaId);
    const kpi2 = await this.getKPIs(empresaId);

    return {
      periodo1: kpi1,
      periodo2: kpi2,
      variacao: {
        taxa_ocupacao: kpi2.taxa_ocupacao - kpi1.taxa_ocupacao,
        vagas_previstas: kpi2.vagas_previstas - kpi1.vagas_previstas,
        vagas_efetivas: kpi2.vagas_efetivas - kpi1.vagas_efetivas,
        vagas_reservadas: kpi2.vagas_reservadas - kpi1.vagas_reservadas,
        vagas_abertas: kpi2.vagas_abertas - kpi1.vagas_abertas,
      },
    };
  },

  /**
   * Busca ocupação por centro de custo
   */
  async getOcupacaoPorCentro(
    empresaId?: string,
    periodo?: { inicio: string; fim: string }
  ): Promise<Array<{
    centro_custo_id: string;
    centro_custo_nome: string;
    vagas_previstas: number;
    vagas_efetivas: number;
    taxa_ocupacao: number;
  }>> {
    // Buscar planos
    let planosQuery = supabase
      .from('planos_vagas')
      .select('id')
      .eq('status', 'ativo');

    if (empresaId) {
      planosQuery = planosQuery.eq('empresa_id', empresaId);
    }

    const { data: planos } = await planosQuery;
    if (!planos || planos.length === 0) {
      return [];
    }

    const planoIds = planos.map(p => p.id);

    // Buscar vagas previstas agrupadas por centro
    const { data: previstas } = await supabase
      .from('vagas_previstas')
      .select(`
        quantidade,
        posto_trabalho:posto_trabalho_id(
          centro_custo_id,
          centro_custo:centro_custo_id(id, nome)
        )
      `)
      .in('plano_id', planoIds);

    // Agrupar por centro
    const porCentro: Record<string, {
      centro_custo_id: string;
      centro_custo_nome: string;
      vagas_previstas: number;
    }> = {};

    previstas?.forEach(vp => {
      const centro = (vp.posto_trabalho as any)?.centro_custo;
      const centroId = centro?.id;
      if (!centroId) return;

      if (!porCentro[centroId]) {
        porCentro[centroId] = {
          centro_custo_id: centroId,
          centro_custo_nome: centro?.nome || 'N/A',
          vagas_previstas: 0,
        };
      }

      porCentro[centroId].vagas_previstas += vp.quantidade;
    });

    // Buscar vagas efetivas por centro
    const postoIds = previstas?.map(p => (p.posto_trabalho as any)?.id).filter(Boolean) || [];
    const { data: efetivas } = await supabase
      .from('vagas_efetivas')
      .select(`
        posto_trabalho:posto_trabalho_id(
          centro_custo_id
        )
      `)
      .in('posto_trabalho_id', postoIds)
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    // Contar efetivas por centro
    efetivas?.forEach(ve => {
      const centroId = (ve.posto_trabalho as any)?.centro_custo_id;
      if (porCentro[centroId]) {
        porCentro[centroId].vagas_previstas = (porCentro[centroId].vagas_previstas || 0) + 1;
      }
    });

    // Calcular taxas
    return Object.values(porCentro).map(centro => {
      const vagas_efetivas = efetivas?.filter(e =>
        (e.posto_trabalho as any)?.centro_custo_id === centro.centro_custo_id
      ).length || 0;

      const taxa_ocupacao = centro.vagas_previstas > 0
        ? (vagas_efetivas / centro.vagas_previstas) * 100
        : 0;

      return {
        ...centro,
        vagas_efetivas,
        taxa_ocupacao: Math.round(taxa_ocupacao * 100) / 100,
      };
    });
  },

  /**
   * Busca conformidade PcD por período
   */
  async getPcDCompliancePorPeriodo(
    empresaId: string,
    periodoInicial: string,
    periodoFinal: string,
    centroCustoId?: string
  ): Promise<PcDCompliance & {
    periodo_inicial: string;
    periodo_fim: string;
    distribuicao_por_centro: Array<{
      centro_custo_id: string;
      centro_custo_nome: string;
      total_colaboradores: number;
      colaboradores_pcd: number;
      quota_legal: number;
      quota_atual: number;
      em_conformidade: boolean;
    }>;
  }> {
    // Buscar vagas efetivas no período
    let query = supabase
      .from('vagas_efetivas')
      .select(`
        colaborador_pcd,
        posto_trabalho:posto_trabalho_id(
          centro_custo_id,
          centro_custo:centro_custo_id(id, nome)
        )
      `)
      .eq('status', 'ocupada')
      .is('data_desligamento', null)
      .gte('data_admissao', periodoInicial)
      .lte('data_admissao', periodoFinal);

    if (centroCustoId) {
      query = query.eq('posto_trabalho_id.centro_custo_id', centroCustoId);
    }

    const { data: efetivas } = await query;

    if (!efetivas) {
      return {
        total_colaboradores: 0,
        colaboradores_pcd: 0,
        quota_legal: 0,
        quota_atual: 0,
        em_conformidade: true,
        periodo_inicial: periodoInicial,
        periodo_fim: periodoFinal,
        distribuicao_por_centro: [],
      };
    }

    const total_colaboradores = efetivas.length;
    const colaboradores_pcd = efetivas.filter(v => v.colaborador_pcd).length;

    // Calcular quota legal
    let quota_legal = 0;
    if (total_colaboradores >= 50 && total_colaboradores <= 200) {
      quota_legal = 2.0;
    } else if (total_colaboradores >= 201 && total_colaboradores <= 500) {
      quota_legal = 3.0;
    } else if (total_colaboradores >= 501 && total_colaboradores <= 1000) {
      quota_legal = 4.0;
    } else if (total_colaboradores > 1000) {
      quota_legal = 5.0;
    }

    const quota_atual = total_colaboradores > 0
      ? (colaboradores_pcd / total_colaboradores) * 100
      : 0;

    // Agrupar por centro
    const porCentro: Record<string, {
      centro_custo_id: string;
      centro_custo_nome: string;
      total: number;
      pcd: number;
    }> = {};

    efetivas.forEach(ve => {
      const centro = (ve.posto_trabalho as any)?.centro_custo;
      const centroId = centro?.id || 'unknown';
      
      if (!porCentro[centroId]) {
        porCentro[centroId] = {
          centro_custo_id: centroId,
          centro_custo_nome: centro?.nome || 'N/A',
          total: 0,
          pcd: 0,
        };
      }

      porCentro[centroId].total += 1;
      if (ve.colaborador_pcd) {
        porCentro[centroId].pcd += 1;
      }
    });

    // Calcular distribuição por centro
    const distribuicao_por_centro = Object.values(porCentro).map(centro => {
      const centroQuotaLegal = centro.total >= 50 && centro.total <= 200 ? 2.0 :
        centro.total >= 201 && centro.total <= 500 ? 3.0 :
        centro.total >= 501 && centro.total <= 1000 ? 4.0 :
        centro.total > 1000 ? 5.0 : 0;

      const centroQuotaAtual = centro.total > 0
        ? (centro.pcd / centro.total) * 100
        : 0;

      return {
        ...centro,
        total_colaboradores: centro.total,
        colaboradores_pcd: centro.pcd,
        quota_legal: centroQuotaLegal,
        quota_atual: Math.round(centroQuotaAtual * 100) / 100,
        em_conformidade: centroQuotaAtual >= centroQuotaLegal,
      };
    });

    return {
      total_colaboradores,
      colaboradores_pcd,
      quota_legal,
      quota_atual: Math.round(quota_atual * 100) / 100,
      em_conformidade: quota_atual >= quota_legal,
      deficit: quota_atual >= quota_legal ? 0 : Math.ceil((quota_legal / 100) * total_colaboradores - colaboradores_pcd),
      periodo_inicial: periodoInicial,
      periodo_fim: periodoFinal,
      distribuicao_por_centro,
    };
  },
};

