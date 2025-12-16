/**
 * Tipos TypeScript para o Sistema de Gestão de Quadro de Lotação
 * Baseado no schema do banco de dados e PRD
 */

// =============================================
// ENUMS
// =============================================

export type AppRole = 'rh_admin' | 'gerente' | 'coordenador' | 'analista_rh' | 'diretor';

export type TipoColaborador = 'clt' | 'pj' | 'estagiario' | 'temporario' | 'terceirizado';

export type StatusPlano = 'ativo' | 'inativo' | 'encerrado';

export type StatusVaga = 'aberta' | 'ocupada' | 'reservada' | 'bloqueada';

export type TurnoTipo = 'diurno' | 'noturno' | 'misto' | 'flexivel';

export type TipoProposta = 'inclusao' | 'alteracao' | 'exclusao' | 'transferencia';

export type StatusProposta = 'rascunho' | 'nivel_1' | 'nivel_2' | 'nivel_3' | 'rh' | 'aprovada' | 'rejeitada' | 'efetivada';

export type NivelAprovacao = 'nivel_1' | 'nivel_2' | 'nivel_3' | 'rh';

export type AcaoWorkflow = 'aprovado' | 'rejeitado' | 'solicita_ajuste' | 'aguardando';

export type TipoNormalizacao = 'diaria' | 'competencia';

export type StatusNormalizacao = 'pendente' | 'processando' | 'concluida' | 'erro';

export type TipoNotificacao = 'email' | 'sms' | 'in_app' | 'push';

export type StatusNotificacao = 'pendente' | 'enviada' | 'lida' | 'erro';

// =============================================
// ENTIDADES PRINCIPAIS
// =============================================

export interface Empresa {
  id: string;
  codigo: string;
  razao_social: string;
  nome_fantasia?: string;
  cnpj: string;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Filial {
  id: string;
  empresa_id: string;
  codigo: string;
  nome: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  matriz: boolean;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface CentroCusto {
  id: string;
  empresa_id: string;
  codigo: string;
  nome: string;
  descricao?: string;
  responsavel_id?: string;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Cargo {
  id: string;
  empresa_id: string;
  codigo: string;
  nome: string;
  descricao?: string;
  nivel?: string;
  cbo?: string;
  salario_base?: number;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlanoVagas {
  id: string;
  empresa_id: string;
  codigo: string;
  nome: string;
  descricao?: string;
  data_inicio: string;
  data_fim: string;
  status: StatusPlano;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PostoTrabalho {
  id: string;
  empresa_id: string;
  filial_id: string;
  centro_custo_id: string;
  cargo_id: string;
  codigo: string;
  nome: string;
  tipo_colaborador: TipoColaborador;
  turno?: TurnoTipo;
  escala?: string;
  local?: string;
  pcd_exclusivo: boolean;
  sindicato?: string;
  projeto?: string;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface VagaPrevista {
  id: string;
  plano_id: string;
  posto_trabalho_id: string;
  quantidade: number;
  justificativa?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface VagaEfetiva {
  id: string;
  posto_trabalho_id: string;
  colaborador_matricula: string;
  colaborador_nome: string;
  colaborador_pcd: boolean;
  data_admissao: string;
  data_desligamento?: string;
  status: StatusVaga;
  created_at: string;
  updated_at: string;
}

export interface VagaReservada {
  id: string;
  posto_trabalho_id: string;
  quantidade: number;
  motivo: string;
  data_reserva: string;
  data_expiracao?: string;
  status: StatusVaga;
  reservado_por: string;
  created_at: string;
  updated_at: string;
}

// =============================================
// PROPOSTAS
// =============================================

export interface Proposta {
  id: string;
  numero: number;
  tipo: TipoProposta;
  descricao: string;
  detalhamento: string;
  empresa_id: string;
  plano_id: string;
  posto_trabalho_id: string;
  posto_destino_id?: string;
  vagas_atuais: number;
  vagas_solicitadas: number;
  quantidade_transferencia?: number;
  impacto_orcamentario?: string;
  analise_impacto?: string;
  anexos?: Record<string, unknown>;
  status: StatusProposta;
  solicitante_id: string;
  motivo_rejeicao?: string;
  data_envio?: string;
  data_aprovacao?: string;
  data_efetivacao?: string;
  created_at: string;
  updated_at: string;
}

export interface PropostaWorkflow {
  id: string;
  proposta_id: string;
  nivel: NivelAprovacao;
  acao: AcaoWorkflow;
  comentario?: string;
  aprovador_id?: string;
  data_acao: string;
  created_at: string;
}

export interface PropostaWithDetails extends Proposta {
  posto_trabalho?: PostoTrabalho;
  posto_destino?: PostoTrabalho;
  solicitante?: {
    id: string;
    nome_completo: string;
    email: string;
  };
  workflow?: PropostaWorkflow[];
}

// =============================================
// NORMALIZAÇÕES
// =============================================

export interface Normalizacao {
  id: string;
  codigo: string;
  tipo: TipoNormalizacao;
  empresa_id: string;
  plano_id: string;
  data_referencia: string;
  data_competencia?: string;
  status: StatusNormalizacao;
  total_postos: number;
  total_alteracoes: number;
  observacoes?: string;
  executado_por?: string;
  data_inicio?: string;
  data_fim?: string;
  created_at: string;
  updated_at: string;
}

export interface NormalizacaoDetalhe {
  id: string;
  normalizacao_id: string;
  posto_trabalho_id: string;
  tipo_operacao: string;
  vagas_antes: number;
  vagas_depois: number;
  colaborador_matricula?: string;
  colaborador_nome?: string;
  motivo?: string;
  created_at: string;
}

export interface NormalizacaoWithDetails extends Normalizacao {
  detalhes?: NormalizacaoDetalhe[];
  posto_trabalho?: PostoTrabalho[];
}

// =============================================
// FUNÇÕES E PERMISSÕES
// =============================================

export interface FuncaoPermissao {
  id: string;
  empresa_id?: string;
  centro_custo_id?: string;
  nome: string;
  descricao?: string;
  permissoes: Record<string, boolean>;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface DefinicaoUsuario {
  id: string;
  user_id: string;
  empresa_id?: string;
  centro_custo_id?: string;
  posto_trabalho_id?: string;
  tipo_excecao: 'permitir' | 'bloquear' | 'apenas_leitura';
  permissoes_especificas?: Record<string, unknown>;
  motivo?: string;
  ativo: boolean;
  criado_por?: string;
  created_at: string;
  updated_at: string;
}

// =============================================
// NOTIFICAÇÕES
// =============================================

export interface Notificacao {
  id: string;
  user_id: string;
  tipo: TipoNotificacao;
  titulo: string;
  mensagem: string;
  link?: string;
  metadata?: Record<string, unknown>;
  status: StatusNotificacao;
  lida: boolean;
  data_leitura?: string;
  data_envio?: string;
  created_at: string;
}

// =============================================
// INSIGHTS IA
// =============================================

export interface InsightIA {
  id: string;
  empresa_id?: string;
  tipo_insight: 'previsao_demanda' | 'analise_competitividade' | 'recomendacao';
  cargo_id?: string;
  periodo_inicio: string;
  periodo_fim: string;
  dados: Record<string, unknown>;
  confianca?: number;
  gerado_por: string;
  created_at: string;
  updated_at: string;
}

// =============================================
// CONFIGURAÇÕES
// =============================================

export interface ConfiguracaoWorkflow {
  id: string;
  empresa_id?: string;
  centro_custo_id?: string;
  numero_niveis: number;
  nivel_1_role?: AppRole;
  nivel_2_role?: AppRole;
  nivel_3_role?: AppRole;
  rejeicao_retorna_rascunho: boolean;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

// =============================================
// AUDITORIA
// =============================================

export interface Auditoria {
  id: string;
  tabela: string;
  registro_id: string;
  acao: string;
  dados_anteriores?: Record<string, unknown>;
  dados_novos?: Record<string, unknown>;
  motivo?: string;
  user_id?: string;
  user_email?: string;
  ip_address?: string;
  created_at: string;
}

// =============================================
// TIPOS DE FORMULÁRIOS
// =============================================

export interface CreatePropostaInput {
  tipo: TipoProposta;
  descricao: string;
  detalhamento: string;
  plano_id: string;
  posto_trabalho_id: string;
  posto_destino_id?: string;
  vagas_solicitadas: number;
  quantidade_transferencia?: number;
  impacto_orcamentario?: string;
  analise_impacto?: string;
  anexos?: Record<string, unknown>;
}

export interface UpdatePropostaInput extends Partial<CreatePropostaInput> {
  status?: StatusProposta;
  motivo_rejeicao?: string;
}

export interface CreatePostoTrabalhoInput {
  empresa_id: string;
  filial_id: string;
  centro_custo_id: string;
  cargo_id: string;
  codigo: string;
  nome: string;
  tipo_colaborador: TipoColaborador;
  turno?: TurnoTipo;
  escala?: string;
  local?: string;
  pcd_exclusivo?: boolean;
  sindicato?: string;
  projeto?: string;
}

export interface CreateNormalizacaoInput {
  codigo: string;
  tipo: TipoNormalizacao;
  empresa_id: string;
  plano_id: string;
  data_referencia: string;
  data_competencia?: string;
  observacoes?: string;
}

export interface NormalizacaoEfetivoParaPrevistoInput {
  data_historicos: string; // Data para buscar colaboradores alocados
  data_geracao: string; // Data que será gravada no quadro previsto
  tipo_controle: 'diario' | 'competencia';
  plano_id: string;
}

export interface NormalizacaoPrevistoParaPrevistoInput {
  data_quadro: string; // Data de onde será captado o quadro previsto
  periodo_inicial: string; // Competência inicial (MM/YYYY)
  periodo_final: string; // Competência final (MM/YYYY)
  considerar_observacao: boolean;
  plano_id: string;
}

export interface NormalizacaoEfetivoInput {
  plano_id: string;
  periodo_inicial: string; // Data inicial
  periodo_final?: string; // Data final (opcional)
}

// =============================================
// TIPOS DE QUERIES/FILTROS
// =============================================

export interface PropostaFilters {
  status?: StatusProposta[];
  tipo?: TipoProposta[];
  empresa_id?: string;
  plano_id?: string;
  posto_trabalho_id?: string;
  solicitante_id?: string;
  search?: string;
}

export interface PostoTrabalhoFilters {
  empresa_id?: string;
  filial_id?: string;
  centro_custo_id?: string;
  cargo_id?: string;
  ativo?: boolean;
  pcd_exclusivo?: boolean;
  search?: string;
}

export interface NormalizacaoFilters {
  empresa_id?: string;
  plano_id?: string;
  tipo?: TipoNormalizacao;
  status?: StatusNormalizacao;
  data_referencia_inicio?: string;
  data_referencia_fim?: string;
}

// =============================================
// TIPOS DE RESPOSTAS DE API
// =============================================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

// =============================================
// TIPOS DE KPIs E ANALYTICS
// =============================================

export interface KPIData {
  taxa_ocupacao: number;
  vagas_previstas: number;
  vagas_efetivas: number;
  vagas_reservadas: number;
  vagas_abertas: number;
  custo_medio_contratacao?: number;
  turnover_mensal?: number;
  tempo_medio_contratacao?: number;
}

export interface PcDCompliance {
  total_colaboradores: number;
  colaboradores_pcd: number;
  quota_legal: number;
  quota_atual: number;
  em_conformidade: boolean;
  quantidade_obrigatoria?: number;
  deficit?: number;
}

export interface PrevisaoDemanda {
  cargo_id: string;
  cargo_nome: string;
  vagas_previstas: number;
  periodo_inicio: string;
  periodo_fim: string;
  confianca: number;
  tendencia: 'alta' | 'crescente' | 'estavel' | 'queda';
}

export interface DashboardKPIs extends KPIData {
  qualidade?: number;
  salario_vs_mercado?: number;
  beneficios?: number;
  retencao?: {
    status: 'critico' | 'atencao' | 'ok';
    cargos_criticos?: number;
    risco_alto?: boolean;
  };
  trabalho_remoto?: {
    percentual: number;
    tendencia: 'alta' | 'baixa' | 'estavel';
  };
}

export interface CompetitivenessAnalysis {
  salario_medio_vs_mercado: number; // Percentual
  beneficios_competitivos: number; // Score 0-10
  retencao_talentos: {
    status: 'critico' | 'atencao' | 'ok';
    cargos_criticos: number;
    risco_alto: boolean;
  };
}

