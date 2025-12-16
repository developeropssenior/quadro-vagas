/**
 * Utilitários de conformidade LGPD
 * Conforme PRD PARTE 8 - Adequação à LGPD
 */

/**
 * Cria hash SHA-256 usando Web Crypto API (browser)
 */
async function createSHA256Hash(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Tipos de dados conforme LGPD
 */
export type LGPDDataCategory = 'regular' | 'sensitive';
export type LGPDLegalBasis = 
  | 'execucao_contrato'      // Art. 7º, V
  | 'obrigacao_legal'        // Art. 7º, II
  | 'legitimo_interesse'     // Art. 7º, IX
  | 'tutela_saude'           // Art. 11, II, f
  | 'cumprimento_legal_pcd';  // Art. 11, II, a

export interface DataPurpose {
  category: 'gestao_rh' | 'conformidade_legal' | 'auditoria';
  description: string;
  legalBasis: LGPDLegalBasis;
  retentionPeriod: number; // em dias
}

/**
 * Pseudonimiza CPF mantendo apenas últimos 2 dígitos
 * Exemplo: 123.456.789-01 → XXX.XXX.XXX-01
 */
export function pseudonymizeCPF(cpf: string): string {
  if (!cpf || cpf.length < 11) return 'XXX.XXX.XXX-XX';
  
  const cleaned = cpf.replace(/\D/g, '');
  if (cleaned.length !== 11) return 'XXX.XXX.XXX-XX';
  
  const lastTwo = cleaned.slice(-2);
  return `XXX.XXX.XXX-${lastTwo}`;
}

/**
 * Pseudonimiza ID de usuário usando SHA-256
 * Nota: Esta função é assíncrona devido ao uso de Web Crypto API
 */
export async function pseudonymizeUserId(userId: string): Promise<string> {
  if (!userId) return 'anonymous';
  const hash = await createSHA256Hash(userId);
  return hash.substring(0, 16);
}

/**
 * Pseudonimiza ID de usuário (versão síncrona simplificada)
 * Usa hash simples para casos onde async não é viável
 */
export function pseudonymizeUserIdSync(userId: string): string {
  if (!userId) return 'anonymous';
  // Hash simples usando algoritmo básico (não criptograficamente seguro, mas suficiente para pseudonimização)
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).substring(0, 16);
}

/**
 * Anonimiza endereço IP removendo último octeto (IPv4)
 * Exemplo: 192.168.1.100 → 192.168.1.0/24
 */
export function anonymizeIP(ip: string): string {
  if (!ip) return '0.0.0.0/24';
  
  // IPv4
  if (ip.includes('.')) {
    const parts = ip.split('.');
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`;
    }
  }
  
  // IPv6 - remover últimos 64 bits
  if (ip.includes(':')) {
    const parts = ip.split(':');
    if (parts.length >= 4) {
      return `${parts.slice(0, 4).join(':')}::/64`;
    }
  }
  
  return '0.0.0.0/24';
}

/**
 * Valida se dado é considerado sensível conforme LGPD
 */
export function isSensitiveData(fieldName: string, value: unknown): boolean {
  const sensitiveFields = [
    'cpf',
    'rg',
    'cnpj',
    'colaborador_pcd',
    'tipo_deficiencia',
    'cid',
    'laudo_medico',
    'data_validade_laudo',
    'salario',
    'faixa_salarial',
    'dados_pcd',
    'indicador_pcd',
  ];
  
  const lowerField = fieldName.toLowerCase();
  return sensitiveFields.some(field => lowerField.includes(field));
}

/**
 * Obtém categoria LGPD de um campo
 */
export function getDataCategory(fieldName: string): LGPDDataCategory {
  const sensitiveFields = [
    'colaborador_pcd',
    'tipo_deficiencia',
    'cid',
    'laudo_medico',
    'dados_pcd',
    'indicador_pcd',
  ];
  
  const lowerField = fieldName.toLowerCase();
  return sensitiveFields.some(field => lowerField.includes(field))
    ? 'sensitive'
    : 'regular';
}

/**
 * Obtém base legal para tratamento de dados
 */
export function getLegalBasis(fieldName: string, isPcD: boolean = false): LGPDLegalBasis {
  if (isPcD) {
    return 'cumprimento_legal_pcd'; // Art. 11, II, a - Lei 8.213
  }
  
  const lowerField = fieldName.toLowerCase();
  
  if (lowerField.includes('salario') || lowerField.includes('remuneracao')) {
    return 'obrigacao_legal'; // CLT, tributação
  }
  
  if (lowerField.includes('log') || lowerField.includes('auditoria')) {
    return 'legitimo_interesse'; // Segurança da informação
  }
  
  return 'execucao_contrato'; // Gestão de RH
}

/**
 * Valida finalidade do tratamento conforme Art. 6º, I LGPD
 */
export function validateDataPurpose(
  purpose: DataPurpose,
  dataCategory: LGPDDataCategory
): { valid: boolean; reason?: string } {
  // Dados sensíveis só podem ser tratados para finalidades específicas
  if (dataCategory === 'sensitive') {
    const allowedPurposes: DataPurpose['category'][] = [
      'conformidade_legal',
      'gestao_rh', // Apenas se necessário para cota PcD
    ];
    
    if (!allowedPurposes.includes(purpose.category)) {
      return {
        valid: false,
        reason: 'Dados sensíveis só podem ser tratados para conformidade legal ou gestão RH específica',
      };
    }
  }
  
  // Validar período de retenção
  if (purpose.retentionPeriod <= 0) {
    return {
      valid: false,
      reason: 'Período de retenção deve ser maior que zero',
    };
  }
  
  return { valid: true };
}

/**
 * Cria objeto de log de auditoria LGPD conforme PRD PARTE 8
 * Versão assíncrona (usa pseudonimização com hash real)
 */
export async function createLGPDAuditLog(params: {
  userId: string;
  action: 'VIEW' | 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT' | 'SHARE';
  resource: string;
  dataCategory: LGPDDataCategory;
  justification?: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
}): Promise<{
  timestamp: string;
  userId: string; // Pseudonimizado
  action: string;
  resource: string;
  dataCategory: LGPDDataCategory;
  justification?: string;
  ipAddress: string; // Anonimizado
  success: boolean;
  metadata: Record<string, unknown>;
}> {
  const { userId, action, resource, dataCategory, justification, ipAddress, metadata } = params;
  
  // Justificativa obrigatória para dados sensíveis
  if (dataCategory === 'sensitive' && !justification) {
    throw new Error('Justificativa obrigatória para acesso a dados sensíveis (LGPD Art. 11)');
  }
  
  return {
    timestamp: new Date().toISOString(),
    userId: await pseudonymizeUserId(userId),
    action,
    resource,
    dataCategory,
    justification,
    ipAddress: ipAddress ? anonymizeIP(ipAddress) : '0.0.0.0/24',
    success: true,
    metadata: metadata || {},
  };
}

/**
 * Cria objeto de log de auditoria LGPD (versão síncrona)
 * Usa pseudonimização simplificada para casos onde async não é viável
 */
export function createLGPDAuditLogSync(params: {
  userId: string;
  action: 'VIEW' | 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT' | 'SHARE';
  resource: string;
  dataCategory: LGPDDataCategory;
  justification?: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
}): {
  timestamp: string;
  userId: string; // Pseudonimizado
  action: string;
  resource: string;
  dataCategory: LGPDDataCategory;
  justification?: string;
  ipAddress: string; // Anonimizado
  success: boolean;
  metadata: Record<string, unknown>;
} {
  const { userId, action, resource, dataCategory, justification, ipAddress, metadata } = params;
  
  // Justificativa obrigatória para dados sensíveis
  if (dataCategory === 'sensitive' && !justification) {
    throw new Error('Justificativa obrigatória para acesso a dados sensíveis (LGPD Art. 11)');
  }
  
  return {
    timestamp: new Date().toISOString(),
    userId: pseudonymizeUserIdSync(userId),
    action,
    resource,
    dataCategory,
    justification,
    ipAddress: ipAddress ? anonymizeIP(ipAddress) : '0.0.0.0/24',
    success: true,
    metadata: metadata || {},
  };
}

/**
 * Valida consentimento quando necessário
 * Nota: Para este sistema, a maioria dos dados usa base legal diferente de consentimento
 */
export function validateConsent(
  legalBasis: LGPDLegalBasis,
  hasConsent: boolean
): { required: boolean; valid: boolean; reason?: string } {
  // Consentimento só é necessário quando não há outra base legal
  // Para este sistema, dados são tratados por obrigação legal ou execução de contrato
  if (legalBasis === 'execucao_contrato' || legalBasis === 'obrigacao_legal') {
    return { required: false, valid: true };
  }
  
  // Se base legal requer consentimento, validar
  if (!hasConsent) {
    return {
      required: true,
      valid: false,
      reason: 'Consentimento necessário para esta operação',
    };
  }
  
  return { required: true, valid: true };
}

/**
 * Valida período de retenção de dados conforme LGPD
 */
export function validateRetentionPeriod(
  retentionPeriod: number,
  dataCategory: LGPDDataCategory
): { valid: boolean; reason?: string } {
  // Dados de RH devem ser mantidos por pelo menos 5 anos (CLT)
  const minRetentionDays = dataCategory === 'sensitive' ? 1825 : 1825; // 5 anos
  
  if (retentionPeriod < minRetentionDays) {
    return {
      valid: false,
      reason: `Período de retenção mínimo é ${minRetentionDays} dias (5 anos) para dados de RH`,
    };
  }
  
  return { valid: true };
}

/**
 * Mascara dados sensíveis para exibição
 */
export function maskSensitiveData(data: Record<string, unknown>): Record<string, unknown> {
  const masked = { ...data };
  
  for (const [key, value] of Object.entries(masked)) {
    if (isSensitiveData(key, value)) {
      if (key.toLowerCase().includes('cpf') && typeof value === 'string') {
        masked[key] = pseudonymizeCPF(value);
      } else if (key.toLowerCase().includes('email') && typeof value === 'string') {
        const email = value as string;
        const [local, domain] = email.split('@');
        masked[key] = `${local.substring(0, 2)}***@${domain}`;
      } else if (typeof value === 'string' && value.length > 0) {
        masked[key] = '***';
      }
    }
  }
  
  return masked;
}

