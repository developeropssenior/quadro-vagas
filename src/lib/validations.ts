/**
 * Schemas Zod para validação de formulários e regras de negócio
 */

import { z } from 'zod';

// =============================================
// VALIDAÇÕES DE POSTO DE TRABALHO
// =============================================

export const createPostoTrabalhoSchema = z.object({
  empresa_id: z.string().uuid('ID da empresa inválido'),
  filial_id: z.string().uuid('ID da filial inválido'),
  centro_custo_id: z.string().uuid('ID do centro de custo inválido'),
  cargo_id: z.string().uuid('ID do cargo inválido'),
  codigo: z.string().min(1, 'Código é obrigatório').max(50, 'Código muito longo'),
  nome: z.string().min(1, 'Nome é obrigatório').max(200, 'Nome muito longo'),
  tipo_colaborador: z.enum(['clt', 'pj', 'estagiario', 'temporario', 'terceirizado']),
  turno: z.enum(['diurno', 'noturno', 'misto', 'flexivel']).optional(),
  escala: z.string().max(100).optional(),
  local: z.string().max(200).optional(),
  pcd_exclusivo: z.boolean().optional().default(false),
  sindicato: z.string().max(100).optional(),
  projeto: z.string().max(200).optional(),
});

// =============================================
// VALIDAÇÕES DE PROPOSTA
// =============================================

export const createPropostaSchema = z
  .object({
    tipo: z.enum(['inclusao', 'alteracao', 'exclusao', 'transferencia']),
    descricao: z.string().min(1, 'Descrição é obrigatória').max(200),
    detalhamento: z.string().min(10, 'Detalhamento deve ter pelo menos 10 caracteres'),
    plano_id: z.string().uuid('ID do plano inválido'),
    posto_trabalho_id: z.string().uuid('ID do posto de trabalho inválido'),
    posto_destino_id: z.string().uuid().optional(),
    vagas_solicitadas: z.number().int().min(0, 'Quantidade deve ser positiva'),
    quantidade_transferencia: z.number().int().positive().optional(),
    impacto_orcamentario: z.string().max(500).optional(),
    analise_impacto: z.string().max(1000).optional(),
    anexos: z.record(z.unknown()).optional(),
  })
  .refine(
    (data) => {
      // Para transferências, posto_destino_id e quantidade_transferencia são obrigatórios
      if (data.tipo === 'transferencia') {
        return !!data.posto_destino_id && !!data.quantidade_transferencia;
      }
      return true;
    },
    {
      message: 'Posto destino e quantidade são obrigatórios para transferências',
      path: ['posto_destino_id'],
    }
  )
  .refine(
    (data) => {
      // Para exclusão, vagas_solicitadas deve ser 0
      if (data.tipo === 'exclusao') {
        return data.vagas_solicitadas === 0;
      }
      return true;
    },
    {
      message: 'Para exclusão, quantidade deve ser 0',
      path: ['vagas_solicitadas'],
    }
  );

export const aprovarPropostaSchema = z.object({
  comentario: z.string().max(500).optional(),
});

export const rejeitarPropostaSchema = z.object({
  motivo: z.string().min(10, 'Motivo deve ter pelo menos 10 caracteres').max(500),
});

// =============================================
// VALIDAÇÕES DE NORMALIZAÇÃO
// =============================================

export const createNormalizacaoSchema = z.object({
  codigo: z.string().min(1, 'Código é obrigatório').max(50),
  tipo: z.enum(['diaria', 'competencia']),
  empresa_id: z.string().uuid('ID da empresa inválido'),
  plano_id: z.string().uuid('ID do plano inválido'),
  data_referencia: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (use YYYY-MM-DD)'),
  data_competencia: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (use YYYY-MM-DD)')
    .optional(),
  observacoes: z.string().max(1000).optional(),
});

// =============================================
// VALIDAÇÕES DE VAGA PREVISTA
// =============================================

export const createVagaPrevistaSchema = z.object({
  plano_id: z.string().uuid('ID do plano inválido'),
  posto_trabalho_id: z.string().uuid('ID do posto de trabalho inválido'),
  quantidade: z.number().int().min(0, 'Quantidade deve ser positiva'),
  justificativa: z.string().max(500).optional(),
});

// =============================================
// VALIDAÇÕES DE VAGA RESERVADA
// =============================================

export const createVagaReservadaSchema = z.object({
  posto_trabalho_id: z.string().uuid('ID do posto de trabalho inválido'),
  quantidade: z.number().int().positive('Quantidade deve ser positiva'),
  motivo: z.string().min(10, 'Motivo deve ter pelo menos 10 caracteres').max(500),
  data_reserva: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida').optional(),
  data_expiracao: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida').optional(),
});

// =============================================
// VALIDAÇÕES DE PLANO DE VAGAS
// =============================================

export const createPlanoVagasSchema = z
  .object({
    codigo: z.string().min(1, 'Código é obrigatório').max(50),
    nome: z.string().min(1, 'Nome é obrigatório').max(200),
    descricao: z.string().max(500).optional(),
    empresa_id: z.string().uuid('ID da empresa inválido'),
    data_inicio: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida'),
    data_fim: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida'),
  })
  .refine(
    (data) => {
      const inicio = new Date(data.data_inicio);
      const fim = new Date(data.data_fim);
      return fim > inicio;
    },
    {
      message: 'Data de fim deve ser posterior à data de início',
      path: ['data_fim'],
    }
  );

// =============================================
// VALIDAÇÕES DE EMAIL
// =============================================

export const emailSchema = z.string().email('Email inválido');

// =============================================
// VALIDAÇÕES DE CNPJ (simplificado)
// =============================================

export const cnpjSchema = z
  .string()
  .regex(/^\d{14}$/, 'CNPJ deve conter 14 dígitos')
  .refine((cnpj) => {
    // Validação básica de CNPJ (pode ser melhorada)
    return cnpj.length === 14;
  }, 'CNPJ inválido');

// =============================================
// HELPERS DE VALIDAÇÃO
// =============================================

export function validateAndParse<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}

export function getValidationErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  error.errors.forEach((err) => {
    const path = err.path.join('.');
    errors[path] = err.message;
  });
  return errors;
}

// =============================================
// VALIDAÇÕES DE NORMALIZAÇÃO (EXPANDIDAS)
// =============================================

export const normalizacaoEfetivoParaPrevistoSchema = z.object({
  data_historicos: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (use YYYY-MM-DD)'),
  data_geracao: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (use YYYY-MM-DD)'),
  tipo_controle: z.enum(['diario', 'competencia']),
  plano_id: z.string().uuid('ID do plano inválido'),
});

export const normalizacaoPrevistoParaPrevistoSchema = z.object({
  data_quadro: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (use YYYY-MM-DD)'),
  periodo_inicial: z.string().regex(/^\d{2}\/\d{4}$/, 'Período inválido (use MM/YYYY)'),
  periodo_final: z.string().regex(/^\d{2}\/\d{4}$/, 'Período inválido (use MM/YYYY)'),
  considerar_observacao: z.boolean().default(false),
  plano_id: z.string().uuid('ID do plano inválido'),
}).refine(
  (data) => {
    const [mesInicial, anoInicial] = data.periodo_inicial.split('/').map(Number);
    const [mesFinal, anoFinal] = data.periodo_final.split('/').map(Number);
    
    if (anoFinal < anoInicial) return false;
    if (anoFinal === anoInicial && mesFinal < mesInicial) return false;
    return true;
  },
  {
    message: 'Período final deve ser posterior ou igual ao período inicial',
    path: ['periodo_final'],
  }
);

export const normalizacaoEfetivoSchema = z.object({
  plano_id: z.string().uuid('ID do plano inválido'),
  periodo_inicial: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (use YYYY-MM-DD)'),
  periodo_final: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (use YYYY-MM-DD)').optional(),
}).refine(
  (data) => {
    if (!data.periodo_final) return true;
    const inicio = new Date(data.periodo_inicial);
    const fim = new Date(data.periodo_final);
    return fim >= inicio;
  },
  {
    message: 'Período final deve ser posterior ou igual ao período inicial',
    path: ['periodo_final'],
  }
);

// =============================================
// VALIDAÇÕES DE FUNÇÕES E PERMISSÕES
// =============================================

export const funcaoPermissaoSchema = z.object({
  empresa_id: z.string().uuid('ID da empresa inválido').optional(),
  centro_custo_id: z.string().uuid('ID do centro de custo inválido').optional(),
  nome: z.string().min(1, 'Nome é obrigatório').max(100, 'Nome muito longo'),
  descricao: z.string().max(500).optional(),
  permissoes: z.record(z.boolean()).default({}),
  ativo: z.boolean().default(true),
});

// =============================================
// VALIDAÇÕES DE DEFINIÇÕES DE USUÁRIO
// =============================================

export const definicaoUsuarioSchema = z.object({
  user_id: z.string().uuid('ID do usuário inválido'),
  empresa_id: z.string().uuid('ID da empresa inválido').optional(),
  centro_custo_id: z.string().uuid('ID do centro de custo inválido').optional(),
  posto_trabalho_id: z.string().uuid('ID do posto de trabalho inválido').optional(),
  tipo_excecao: z.enum(['permitir', 'bloquear', 'apenas_leitura']),
  permissoes_especificas: z.record(z.unknown()).optional(),
  motivo: z.string().max(500).optional(),
  ativo: z.boolean().default(true),
});

