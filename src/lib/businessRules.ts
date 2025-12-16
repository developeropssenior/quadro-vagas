/**
 * Regras de negócio e validações
 * Conforme PRD PARTE 4 - Validações V1-V5
 */

import { supabase } from '@/integrations/supabase/client';

export interface BusinessValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
  requiresConfirmation?: boolean;
}

/**
 * V1: Validação de duplicação de cargo por posto
 */
export async function validateDuplicateCargo(
  cargoId: string,
  postoId: string,
  empresaId: string
): Promise<BusinessValidationResult> {
  try {
    // Buscar se já existe posto com mesmo cargo na mesma empresa
    const { data: existingPostos, error } = await supabase
      .from('postos_trabalho')
      .select('id, nome, codigo, cargos:cargo_id(nome)')
      .eq('cargo_id', cargoId)
      .eq('empresa_id', empresaId)
      .eq('ativo', true)
      .neq('id', postoId || ''); // Excluir o próprio posto se estiver editando

    if (error) {
      return {
        valid: false,
        error: `Erro ao verificar duplicação: ${error.message}`,
      };
    }

    if (existingPostos && existingPostos.length > 0) {
      const cargoNome = existingPostos[0].cargos?.nome || 'este cargo';
      const postoNome = existingPostos[0].nome || existingPostos[0].codigo;
      return {
        valid: false,
        error: `Já existe ${cargoNome} cadastrado em ${postoNome}. Edite o existente para aumentar vagas ou remova.`,
      };
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: `Erro ao validar duplicação: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
    };
  }
}

/**
 * V2: Validação de quadro negativo
 */
export async function validateNegativeVacancies(
  postoId: string,
  novaQuantidade: number
): Promise<BusinessValidationResult> {
  try {
    // Buscar quantidade atual de colaboradores efetivos
    const { data: efetivas, error } = await supabase
      .from('vagas_efetivas')
      .select('id')
      .eq('posto_trabalho_id', postoId)
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    if (error) {
      return {
        valid: false,
        error: `Erro ao verificar vagas efetivas: ${error.message}`,
      };
    }

    const colaboradoresAtuais = efetivas?.length || 0;

    if (novaQuantidade < colaboradoresAtuais) {
      const deficit = colaboradoresAtuais - novaQuantidade;
      return {
        valid: true, // Permite, mas requer confirmação
        warning: `Isto criaria um déficit de ${deficit} vaga(s). Tem certeza?`,
        requiresConfirmation: true,
      };
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: `Erro ao validar quadro negativo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
    };
  }
}

/**
 * V3: Validação de cargo não cadastrado
 */
export async function validateCargoExists(
  cargoId: string,
  modoRestritivo: boolean = true
): Promise<BusinessValidationResult> {
  try {
    const { data: cargo, error } = await supabase
      .from('cargos')
      .select('id, nome, ativo')
      .eq('id', cargoId)
      .single();

    if (error || !cargo) {
      if (modoRestritivo) {
        return {
          valid: false,
          error: 'Cargo não encontrado no cadastro. Crie o cargo antes ou selecione existente.',
        };
      } else {
        return {
          valid: true,
          warning: 'Cargo não encontrado no cadastro. Verifique se está correto.',
        };
      }
    }

    if (!cargo.ativo) {
      return {
        valid: true,
        warning: `Cargo '${cargo.nome}' está inativo. Ative antes de prosseguir?`,
      };
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: `Erro ao validar cargo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
    };
  }
}

/**
 * V4: Validação de centro de custo inativo
 */
export async function validateCentroCustoAtivo(
  centroCustoId: string
): Promise<BusinessValidationResult> {
  try {
    const { data: centro, error } = await supabase
      .from('centros_custo')
      .select('id, nome, ativo, updated_at')
      .eq('id', centroCustoId)
      .single();

    if (error || !centro) {
      return {
        valid: false,
        error: 'Centro de custo não encontrado.',
      };
    }

    if (!centro.ativo) {
      const dataInativacao = centro.updated_at
        ? new Date(centro.updated_at).toLocaleDateString('pt-BR')
        : 'data desconhecida';
      return {
        valid: true, // Permite, mas avisa
        warning: `Centro '${centro.nome}' está inativo desde ${dataInativacao}. Ativar antes de prosseguir?`,
      };
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: `Erro ao validar centro de custo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
    };
  }
}

/**
 * V5: Validação de período de normalização inválido
 */
export function validateNormalizationPeriod(
  dataInicio: string,
  dataFim?: string
): BusinessValidationResult {
  try {
    if (!dataFim) {
      return { valid: true }; // Data fim é opcional
    }

    const inicio = new Date(dataInicio);
    const fim = new Date(dataFim);

    if (isNaN(inicio.getTime()) || isNaN(fim.getTime())) {
      return {
        valid: false,
        error: 'Datas inválidas. Verifique o formato.',
      };
    }

    if (fim < inicio) {
      return {
        valid: false,
        error: 'Data Fim deve ser posterior a Data Início. Verifique as datas informadas.',
      };
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: `Erro ao validar período: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
    };
  }
}

/**
 * Executa múltiplas validações de negócio
 */
export async function validateBusinessRules(
  validations: Array<() => Promise<BusinessValidationResult> | BusinessValidationResult>
): Promise<BusinessValidationResult[]> {
  const results = await Promise.all(validations.map((v) => v()));
  return results;
}

