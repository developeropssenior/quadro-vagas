/**
 * Data Loss Prevention (DLP) - Regras e Validações
 * Conforme PRD PARTE 8 - Segurança e Proteção de Dados
 */

import { isSensitiveData, getDataCategory, type LGPDDataCategory } from './lgpd';

export interface DLPValidationResult {
  allowed: boolean;
  reason?: string;
  warnings?: string[];
  requiresJustification: boolean;
  sensitiveDataDetected: boolean;
}

export interface ExportValidationParams {
  data: Record<string, unknown>[];
  userId: string;
  justification?: string;
  format: 'excel' | 'pdf' | 'csv' | 'json';
}

/**
 * Regra 1: Limite de Volume de Exportação
 * Máximo: 1000 registros por exportação
 */
export function validateVolumeLimit(recordCount: number): {
  allowed: boolean;
  reason?: string;
} {
  const MAX_RECORDS = 1000;

  if (recordCount > MAX_RECORDS) {
    return {
      allowed: false,
      reason: `Exportação em massa bloqueada. Máximo permitido: ${MAX_RECORDS} registros. Você tentou exportar ${recordCount} registros.`,
    };
  }

  return { allowed: true };
}

/**
 * Regra 2: Detecção de Dados Sensíveis
 * Verifica se os dados contêm informações sensíveis
 */
export function detectSensitiveData(records: Record<string, unknown>[]): {
  hasSensitiveData: boolean;
  sensitiveFields: string[];
} {
  const sensitiveFields: string[] = [];

  for (const record of records) {
    for (const [key, value] of Object.entries(record)) {
      if (isSensitiveData(key, value)) {
        const category = getDataCategory(key);
        if (category === 'sensitive' && !sensitiveFields.includes(key)) {
          sensitiveFields.push(key);
        }
      }
    }
  }

  return {
    hasSensitiveData: sensitiveFields.length > 0,
    sensitiveFields,
  };
}

/**
 * Regra 3: Validação de Justificativa para Dados Sensíveis
 * Justificativa obrigatória quando há dados sensíveis
 */
export function validateJustification(
  hasSensitiveData: boolean,
  justification?: string
): {
  required: boolean;
  valid: boolean;
  reason?: string;
} {
  if (!hasSensitiveData) {
    return { required: false, valid: true };
  }

  if (!justification || justification.trim().length < 10) {
    return {
      required: true,
      valid: false,
      reason: 'Justificativa obrigatória para exportar dados sensíveis (mínimo 10 caracteres)',
    };
  }

  return { required: true, valid: true };
}

/**
 * Validação completa de exportação conforme regras DLP
 */
export function validateExportDLP(params: ExportValidationParams): DLPValidationResult {
  const { data, justification } = params;
  const recordCount = data.length;

  // Validar volume
  const volumeCheck = validateVolumeLimit(recordCount);
  if (!volumeCheck.allowed) {
    return {
      allowed: false,
      reason: volumeCheck.reason,
      requiresJustification: false,
      sensitiveDataDetected: false,
    };
  }

  // Detectar dados sensíveis
  const sensitiveCheck = detectSensitiveData(data);
  const hasSensitiveData = sensitiveCheck.hasSensitiveData;

  // Validar justificativa se necessário
  const justificationCheck = validateJustification(hasSensitiveData, justification);

  const warnings: string[] = [];
  if (hasSensitiveData) {
    warnings.push(
      `Dados sensíveis detectados: ${sensitiveCheck.sensitiveFields.join(', ')}. Esta exportação será notificada ao DPO.`
    );
  }

  if (recordCount > 500) {
    warnings.push('Exportação de grande volume. Certifique-se de que é necessária.');
  }

  return {
    allowed: justificationCheck.valid,
    reason: justificationCheck.reason,
    warnings,
    requiresJustification: justificationCheck.required,
    sensitiveDataDetected: hasSensitiveData,
  };
}

/**
 * Gera metadata para watermark
 */
export function generateWatermarkMetadata(userId: string, userName?: string): {
  user: string;
  userName?: string;
  timestamp: string;
  watermark: string;
} {
  return {
    user: userId,
    userName,
    timestamp: new Date().toISOString(),
    watermark: 'Confidencial - Uso Interno',
  };
}

