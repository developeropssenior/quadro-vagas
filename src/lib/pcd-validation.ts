/**
 * Validações de conformidade Lei 8.213 para operações PcD
 * Garante rastreabilidade e validação de cálculos
 */

import { verificarConformidadePcD } from './calculations';
import { lei8213ComplianceService } from '@/services/supabase/lei8213-compliance.service';

export interface PcDOperationValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
  complianceImpact?: {
    antes: {
      totalColaboradores: number;
      colaboradoresPcD: number;
      emConformidade: boolean;
    };
    depois: {
      totalColaboradores: number;
      colaboradoresPcD: number;
      emConformidade: boolean;
    };
  };
}

/**
 * Valida operação de criação/atualização de colaborador PcD
 */
export async function validatePcDOperation(params: {
  empresaId: string;
  operacao: 'admissao' | 'desligamento' | 'alteracao';
  indicadorPcDAntes: boolean;
  indicadorPcDDepois: boolean;
  colaboradorId?: string;
  colaboradorNome?: string;
}): Promise<PcDOperationValidation> {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validar entrada
  if (!params.empresaId) {
    errors.push('ID da empresa é obrigatório');
  }

  if (params.operacao === 'alteracao' && params.indicadorPcDAntes === params.indicadorPcDDepois) {
    warnings.push('Operação não altera status PcD do colaborador');
  }

  // Buscar conformidade atual
  let complianceAntes;
  try {
    const compliance = await lei8213ComplianceService.validatePcDCompliance(params.empresaId);
    complianceAntes = {
      totalColaboradores: compliance.totalColaboradores,
      colaboradoresPcD: compliance.colaboradoresPcD,
      emConformidade: compliance.emConformidade,
    };
  } catch (error) {
    errors.push(`Erro ao buscar conformidade atual: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    return { valid: false, errors, warnings };
  }

  // Calcular impacto da operação
  let colaboradoresPcDDepois = complianceAntes.colaboradoresPcD;
  let totalColaboradoresDepois = complianceAntes.totalColaboradores;

  if (params.operacao === 'admissao') {
    totalColaboradoresDepois += 1;
    if (params.indicadorPcDDepois) {
      colaboradoresPcDDepois += 1;
    }
  } else if (params.operacao === 'desligamento') {
    totalColaboradoresDepois = Math.max(0, totalColaboradoresDepois - 1);
    if (params.indicadorPcDAntes) {
      colaboradoresPcDDepois = Math.max(0, colaboradoresPcDDepois - 1);
    }
  } else if (params.operacao === 'alteracao') {
    if (params.indicadorPcDAntes && !params.indicadorPcDDepois) {
      colaboradoresPcDDepois = Math.max(0, colaboradoresPcDDepois - 1);
    } else if (!params.indicadorPcDAntes && params.indicadorPcDDepois) {
      colaboradoresPcDDepois += 1;
    }
  }

  // Verificar conformidade depois
  const complianceDepois = verificarConformidadePcD(totalColaboradoresDepois, colaboradoresPcDDepois);

  // Avisar se operação causar não conformidade
  if (complianceAntes.emConformidade && !complianceDepois.emConformidade) {
    warnings.push(
      `Atenção: Esta operação causará não conformidade com Lei 8.213. ` +
      `Deficit: ${complianceDepois.deficit || 0} colaboradores PcD`
    );
  }

  // Avisar se operação melhorar conformidade
  if (!complianceAntes.emConformidade && complianceDepois.emConformidade) {
    warnings.push('Esta operação restaurará a conformidade com Lei 8.213');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    complianceImpact: {
      antes: complianceAntes,
      depois: {
        totalColaboradores: totalColaboradoresDepois,
        colaboradoresPcD: colaboradoresPcDDepois,
        emConformidade: complianceDepois.emConformidade,
      },
    },
  };
}

/**
 * Valida se empresa está sujeita à Lei 8.213
 */
export function isSubjectToLei8213(totalColaboradores: number): boolean {
  return totalColaboradores >= 50;
}

/**
 * Valida se operação PcD requer justificativa conforme LGPD
 */
export function requiresLGPDJustification(operacao: 'admissao' | 'desligamento' | 'alteracao'): boolean {
  // Alterações em dados PcD sempre requerem justificativa (dados sensíveis)
  return operacao === 'alteracao';
}

