/**
 * Serviço de conformidade Lei 8.213/91
 * Validação de cálculos PcD e rastreabilidade
 * Conforme PRD PARTE 4 e PARTE 8
 */

import { supabase } from '@/integrations/supabase/client';
import { auditoriaService } from './auditoria.service';
import {
  calcularQuotaPcD,
  calcularQuantidadeObrigatoriaPcD,
  verificarConformidadePcD,
} from '@/lib/calculations';
import { createLGPDAuditLogSync } from '@/lib/lgpd';

export interface PcDComplianceValidation {
  empresaId: string;
  totalColaboradores: number;
  colaboradoresPcD: number;
  quotaLegal: number;
  quantidadeObrigatoria: number;
  emConformidade: boolean;
  deficit?: number;
  ultimaValidacao: string;
  historicoConformidade: Array<{
    data: string;
    totalColaboradores: number;
    colaboradoresPcD: number;
    emConformidade: boolean;
  }>;
}

export interface PcDTraceabilityRecord {
  id: string;
  tipoOperacao: 'admissao' | 'desligamento' | 'alteracao' | 'validacao';
  colaboradorId?: string;
  colaboradorNome?: string;
  indicadorPcDAntes: boolean;
  indicadorPcDDepois: boolean;
  tipoDeficiencia?: string;
  motivo: string;
  usuarioId: string;
  usuarioEmail?: string;
  dataOperacao: string;
  complianceAntes: {
    totalColaboradores: number;
    colaboradoresPcD: number;
    emConformidade: boolean;
  };
  complianceDepois: {
    totalColaboradores: number;
    colaboradoresPcD: number;
    emConformidade: boolean;
  };
  metadata?: Record<string, unknown>;
}

export interface PcDQuotaValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  compliance: {
    emConformidade: boolean;
    quotaLegal: number;
    quotaAtual: number;
    quantidadeObrigatoria: number;
    deficit?: number;
  };
}

export const lei8213ComplianceService = {
  /**
   * Valida conformidade PcD conforme Lei 8.213
   * Calcula quota obrigatória e verifica se está em conformidade
   */
  async validatePcDCompliance(empresaId: string): Promise<PcDComplianceValidation> {
    // Buscar total de colaboradores ativos
    const { data: vagasEfetivas, error } = await supabase
      .from('vagas_efetivas')
      .select('colaborador_pcd, status, data_desligamento')
      .eq('empresa_id', empresaId)
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    if (error) {
      throw new Error(`Erro ao buscar dados de conformidade: ${error.message}`);
    }

    const totalColaboradores = vagasEfetivas?.length || 0;
    const colaboradoresPcD = vagasEfetivas?.filter((v) => v.colaborador_pcd).length || 0;

    // Calcular conformidade
    const compliance = verificarConformidadePcD(totalColaboradores, colaboradoresPcD);

    // Buscar histórico de conformidade (últimos 12 meses)
    const { data: historico } = await supabase
      .from('auditoria')
      .select('created_at, dados_anteriores, dados_novos')
      .eq('tabela', 'compliance_pcd')
      .eq('registro_id', empresaId)
      .gte('created_at', new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false })
      .limit(12);

    const historicoConformidade = historico?.map((h) => {
      const dados = h.dados_novos as Record<string, unknown>;
      return {
        data: h.created_at,
        totalColaboradores: (dados.totalColaboradores as number) || 0,
        colaboradoresPcD: (dados.colaboradoresPcD as number) || 0,
        emConformidade: (dados.emConformidade as boolean) || false,
      };
    }) || [];

    return {
      empresaId,
      totalColaboradores,
      colaboradoresPcD,
      quotaLegal: compliance.quotaLegal,
      quantidadeObrigatoria: compliance.quantidadeObrigatoria,
      emConformidade: compliance.emConformidade,
      deficit: compliance.deficit,
      ultimaValidacao: new Date().toISOString(),
      historicoConformidade,
    };
  },

  /**
   * Valida cálculo de quota PcD
   * Verifica se os cálculos estão corretos conforme Lei 8.213
   */
  async validatePcDQuotaCalculation(
    totalColaboradores: number,
    colaboradoresPcD: number
  ): Promise<PcDQuotaValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validar entrada
    if (totalColaboradores < 0) {
      errors.push('Total de colaboradores não pode ser negativo');
    }

    if (colaboradoresPcD < 0) {
      errors.push('Número de colaboradores PcD não pode ser negativo');
    }

    if (colaboradoresPcD > totalColaboradores) {
      errors.push('Número de colaboradores PcD não pode ser maior que o total');
    }

    // Validar se empresa está sujeita à lei (mínimo 50 colaboradores)
    if (totalColaboradores < 50) {
      warnings.push('Empresa com menos de 50 colaboradores não está sujeita à Lei 8.213');
    }

    // Calcular conformidade
    const compliance = verificarConformidadePcD(totalColaboradores, colaboradoresPcD);

    // Validar cálculo da quota legal
    const quotaEsperada = calcularQuotaPcD(totalColaboradores);
    if (Math.abs(compliance.quotaLegal - quotaEsperada) > 0.01) {
      errors.push(
        `Quota legal calculada incorretamente. Esperado: ${quotaEsperada}%, Obtido: ${compliance.quotaLegal}%`
      );
    }

    // Validar cálculo da quantidade obrigatória (arredondamento para cima)
    const quantidadeEsperada = calcularQuantidadeObrigatoriaPcD(totalColaboradores);
    if (compliance.quantidadeObrigatoria !== quantidadeEsperada) {
      errors.push(
        `Quantidade obrigatória calculada incorretamente. Esperado: ${quantidadeEsperada}, Obtido: ${compliance.quantidadeObrigatoria}`
      );
    }

    // Validar arredondamento
    if (totalColaboradores >= 50) {
      const calculoExato = (compliance.quotaLegal / 100) * totalColaboradores;
      const arredondado = Math.ceil(calculoExato);
      if (compliance.quantidadeObrigatoria !== arredondado) {
        errors.push(
          `Arredondamento incorreto. Deve arredondar para cima. Cálculo exato: ${calculoExato}, Arredondado: ${arredondado}`
        );
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      compliance,
    };
  },

  /**
   * Registra rastreabilidade de operações PcD
   * Conforme RN-004 do PRD PARTE 4
   */
  async registerPcDTraceability(
    record: Omit<PcDTraceabilityRecord, 'id' | 'dataOperacao' | 'complianceAntes' | 'complianceDepois'>
  ): Promise<void> {
    // Calcular compliance antes e depois
    const complianceAntes = await this.validatePcDCompliance(record.metadata?.empresaId as string);
    
    // Simular compliance depois (em produção, calcularia baseado na operação)
    const complianceDepois = {
      ...complianceAntes,
      colaboradoresPcD: record.indicadorPcDDepois
        ? complianceAntes.colaboradoresPcD + (record.indicadorPcDAntes ? 0 : 1)
        : complianceAntes.colaboradoresPcD - (record.indicadorPcDAntes ? 1 : 0),
    };
    
    complianceDepois.emConformidade = 
      complianceDepois.colaboradoresPcD >= complianceDepois.quantidadeObrigatoria;

    // Criar registro de rastreabilidade
    const traceabilityRecord: PcDTraceabilityRecord = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      ...record,
      dataOperacao: new Date().toISOString(),
      complianceAntes: {
        totalColaboradores: complianceAntes.totalColaboradores,
        colaboradoresPcD: complianceAntes.colaboradoresPcD,
        emConformidade: complianceAntes.emConformidade,
      },
      complianceDepois: {
        totalColaboradores: complianceDepois.totalColaboradores,
        colaboradoresPcD: complianceDepois.colaboradoresPcD,
        emConformidade: complianceDepois.emConformidade,
      },
    };

    // Registrar em auditoria com detalhes completos
    await auditoriaService.registrarAcao({
      tipo_acao: `PCD_${record.tipoOperacao.toUpperCase()}`,
      colaborador_id: record.colaboradorId,
      colaborador_nome: record.colaboradorNome,
      valor_antes: {
        indicadorPcD: record.indicadorPcDAntes,
        compliance: traceabilityRecord.complianceAntes,
      },
      valor_depois: {
        indicadorPcD: record.indicadorPcDDepois,
        tipoDeficiencia: record.tipoDeficiencia,
        compliance: traceabilityRecord.complianceDepois,
      },
      motivo: record.motivo,
      usuario_id: record.usuarioId,
      metadata: {
        lei8213_traceability: traceabilityRecord,
        tipo_operacao: record.tipoOperacao,
      },
    });

    // Registrar também em auditoria LGPD (dados sensíveis)
    try {
      const lgpdAuditLog = createLGPDAuditLogSync({
        userId: record.usuarioId,
        action: record.tipoOperacao === 'admissao' ? 'CREATE' : 'UPDATE',
        resource: `PcD_Data_${record.colaboradorId || 'unknown'}`,
        dataCategory: 'sensitive',
        justification: `Operação ${record.tipoOperacao} - ${record.motivo}`,
        metadata: {
          tipo_operacao: record.tipoOperacao,
          indicador_pcd_antes: record.indicadorPcDAntes,
          indicador_pcd_depois: record.indicadorPcDDepois,
          tipo_deficiencia: record.tipoDeficiencia,
        },
      });

      await auditoriaService.registrarAcao({
        tipo_acao: 'LGPD_PCD_OPERATION',
        colaborador_id: record.colaboradorId,
        valor_antes: {},
        valor_depois: lgpdAuditLog,
        motivo: `Operação PcD rastreada - ${record.motivo}`,
        usuario_id: record.usuarioId,
        metadata: { lgpd_audit: lgpdAuditLog },
      });
    } catch (error) {
      console.error('Erro ao registrar auditoria LGPD para operação PcD:', error);
      // Não falhar a operação principal
    }
  },

  /**
   * Busca histórico de rastreabilidade PcD
   */
  async getPcDTraceabilityHistory(
    empresaId: string,
    colaboradorId?: string,
    limit = 100
  ): Promise<PcDTraceabilityRecord[]> {
    let query = supabase
      .from('auditoria')
      .select('*')
      .or('acao.ilike.PCD_%,acao.ilike.LGPD_PCD_%')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (colaboradorId) {
      query = query.eq('registro_id', colaboradorId);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Erro ao buscar histórico de rastreabilidade: ${error.message}`);
    }

    // Converter registros de auditoria para formato de rastreabilidade
    return (data || []).map((audit) => {
      const metadata = (audit.metadata as Record<string, unknown>) || {};
      const traceability = metadata.lei8213_traceability as Partial<PcDTraceabilityRecord>;
      const dadosAntes = (audit.dados_anteriores as Record<string, unknown>) || {};
      const dadosDepois = (audit.dados_novos as Record<string, unknown>) || {};

      return {
        id: audit.id,
        tipoOperacao: (traceability.tipoOperacao || 'alteracao') as PcDTraceabilityRecord['tipoOperacao'],
        colaboradorId: audit.registro_id || traceability.colaboradorId,
        colaboradorNome: audit.colaborador_nome as string || traceability.colaboradorNome,
        indicadorPcDAntes: (dadosAntes.indicadorPcD as boolean) || false,
        indicadorPcDDepois: (dadosDepois.indicadorPcD as boolean) || false,
        tipoDeficiencia: dadosDepois.tipoDeficiencia as string || traceability.tipoDeficiencia,
        motivo: audit.motivo || '',
        usuarioId: audit.user_id || '',
        dataOperacao: audit.created_at,
        complianceAntes: (dadosAntes.compliance as PcDTraceabilityRecord['complianceAntes']) || {
          totalColaboradores: 0,
          colaboradoresPcD: 0,
          emConformidade: false,
        },
        complianceDepois: (dadosDepois.compliance as PcDTraceabilityRecord['complianceDepois']) || {
          totalColaboradores: 0,
          colaboradoresPcD: 0,
          emConformidade: false,
        },
        metadata: metadata,
      } as PcDTraceabilityRecord;
    });
  },

  /**
   * Gera relatório de conformidade Lei 8.213
   */
  async generateComplianceReport(empresaId: string): Promise<{
    compliance: PcDComplianceValidation;
    traceability: PcDTraceabilityRecord[];
    validation: PcDQuotaValidationResult;
  }> {
    const compliance = await this.validatePcDCompliance(empresaId);
    const traceability = await this.getPcDTraceabilityHistory(empresaId);
    const validation = await this.validatePcDQuotaCalculation(
      compliance.totalColaboradores,
      compliance.colaboradoresPcD
    );

    return {
      compliance,
      traceability,
      validation,
    };
  },
};

