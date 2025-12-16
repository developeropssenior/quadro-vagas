/**
 * Constantes do sistema
 */

// =============================================
// ROLES E PERMISSÕES
// =============================================

export const ROLES = {
  RH_ADMIN: 'rh_admin',
  GERENTE: 'gerente',
  COORDENADOR: 'coordenador',
  ANALISTA_RH: 'analista_rh',
  DIRETOR: 'diretor',
} as const;

// =============================================
// STATUS DE PROPOSTAS
// =============================================

export const STATUS_PROPOSTA = {
  RASCUNHO: 'rascunho',
  NIVEL_1: 'nivel_1',
  NIVEL_2: 'nivel_2',
  NIVEL_3: 'nivel_3',
  RH: 'rh',
  APROVADA: 'aprovada',
  REJEITADA: 'rejeitada',
  EFETIVADA: 'efetivada',
} as const;

// =============================================
// TIPOS DE PROPOSTAS
// =============================================

export const TIPO_PROPOSTA = {
  INCLUSAO: 'inclusao',
  ALTERACAO: 'alteracao',
  EXCLUSAO: 'exclusao',
  TRANSFERENCIA: 'transferencia',
} as const;

export const TIPO_PROPOSTA_LABEL: Record<string, string> = {
  inclusao: 'Inclusão de Posto',
  alteracao: 'Alteração de Vagas',
  exclusao: 'Exclusão de Posto',
  transferencia: 'Transferência',
};

// =============================================
// STATUS DE NORMALIZAÇÃO
// =============================================

export const STATUS_NORMALIZACAO = {
  PENDENTE: 'pendente',
  PROCESSANDO: 'processando',
  CONCLUIDA: 'concluida',
  ERRO: 'erro',
} as const;

// =============================================
// TIPOS DE NORMALIZAÇÃO
// =============================================

export const TIPO_NORMALIZACAO = {
  DIARIA: 'diaria',
  COMPETENCIA: 'competencia',
} as const;

export const TIPO_NORMALIZACAO_LABEL: Record<string, string> = {
  diaria: 'Diária',
  competencia: 'Por Competência',
};

// =============================================
// TIPOS DE COLABORADOR
// =============================================

export const TIPO_COLABORADOR = {
  CLT: 'clt',
  PJ: 'pj',
  ESTAGIARIO: 'estagiario',
  TEMPORARIO: 'temporario',
  TERCEIRIZADO: 'terceirizado',
} as const;

export const TIPO_COLABORADOR_LABEL: Record<string, string> = {
  clt: 'CLT',
  pj: 'PJ',
  estagiario: 'Estagiário',
  temporario: 'Temporário',
  terceirizado: 'Terceirizado',
};

// =============================================
// TURNOS
// =============================================

export const TURNO = {
  DIURNO: 'diurno',
  NOTURNO: 'noturno',
  MISTO: 'misto',
  FLEXIVEL: 'flexivel',
} as const;

export const TURNO_LABEL: Record<string, string> = {
  diurno: 'Diurno',
  noturno: 'Noturno',
  misto: 'Misto',
  flexivel: 'Flexível',
};

// =============================================
// STATUS DE VAGAS
// =============================================

export const STATUS_VAGA = {
  ABERTA: 'aberta',
  OCUPADA: 'ocupada',
  RESERVADA: 'reservada',
  BLOQUEADA: 'bloqueada',
} as const;

// =============================================
// KPIs E METAS
// =============================================

export const METAS = {
  TAXA_OCUPACAO: 95, // %
  QUALIDADE_CONTRATACAO: 8.0, // Score de 0-10
  TEMPO_MEDIO_CONTRATACAO: 25, // dias
} as const;

// =============================================
// CÁLCULOS E LIMITES
// =============================================

export const LIMITES = {
  QUOTA_PCD_50_200: 2.0, // %
  QUOTA_PCD_201_500: 3.0, // %
  QUOTA_PCD_501_1000: 4.0, // %
  QUOTA_PCD_1000_PLUS: 5.0, // %
  CUSTO_VAGA_ABERTA_DIA: 450, // R$
} as const;

// =============================================
// CONFIGURAÇÕES DE PAGINAÇÃO
// =============================================

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;

// =============================================
// MENSAGENS DE ERRO COMUNS
// =============================================

export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Você não tem permissão para realizar esta ação',
  NOT_FOUND: 'Registro não encontrado',
  VALIDATION_ERROR: 'Dados inválidos',
  NETWORK_ERROR: 'Erro de conexão. Verifique sua internet',
  SERVER_ERROR: 'Erro no servidor. Tente novamente mais tarde',
} as const;

// =============================================
// MENSAGENS DE SUCESSO
// =============================================

export const SUCCESS_MESSAGES = {
  CREATED: 'Registro criado com sucesso',
  UPDATED: 'Registro atualizado com sucesso',
  DELETED: 'Registro removido com sucesso',
  SENT: 'Enviado com sucesso',
  APPROVED: 'Aprovado com sucesso',
  REJECTED: 'Rejeitado com sucesso',
} as const;

// =============================================
// FORMATOS DE DATA
// =============================================

export const DATE_FORMATS = {
  DISPLAY: 'dd/MM/yyyy',
  DISPLAY_WITH_TIME: 'dd/MM/yyyy HH:mm',
  API: 'yyyy-MM-dd',
  API_WITH_TIME: "yyyy-MM-dd'T'HH:mm:ss",
} as const;

// =============================================
// ROTAS
// =============================================

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  QUADRO: '/quadro',
  NORMALIZACAO: '/normalizacao',
  PROPOSTAS: '/propostas',
  ANALYTICS: '/analytics',
  CONFIGURACOES: '/configuracoes',
  AUTH: '/auth',
} as const;

// =============================================
// QUERY KEYS (React Query)
// =============================================

export const QUERY_KEYS = {
  POSTOS: 'postos',
  POSTO: 'posto',
  PROPOSTAS: 'propostas',
  PROPOSTA: 'proposta',
  NORMALIZACOES: 'normalizacoes',
  NORMALIZACAO: 'normalizacao',
  NOTIFICACOES: 'notificacoes',
  KPIS: 'kpis',
  PERMISSIONS: 'permissions',
} as const;

