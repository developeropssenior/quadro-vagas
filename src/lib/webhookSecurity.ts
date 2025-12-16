/**
 * Utilitários de segurança para webhooks
 * Conforme PRD PARTE 5 - Senior RH Legado API
 */

/**
 * Valida assinatura SHA-256 de webhook
 * Conforme especificação: X-Webhook-Signature: sha256=...
 */
export function validateWebhookSignature(
  payload: string | object,
  signature: string,
  secret: string
): boolean {
  if (!signature || !secret) {
    console.warn('Webhook signature ou secret não fornecidos');
    return false;
  }

  try {
    // Extrair hash da assinatura (formato: sha256=hash)
    const hashMatch = signature.match(/sha256=(.+)/);
    if (!hashMatch) {
      console.warn('Formato de assinatura inválido:', signature);
      return false;
    }

    const receivedHash = hashMatch[1];

    // Converter payload para string se necessário
    const payloadString = typeof payload === 'string' ? payload : JSON.stringify(payload);

    // Calcular hash SHA-256
    // Nota: Em produção, usar crypto.subtle.digest() ou biblioteca crypto
    // Por enquanto, usando implementação simplificada para desenvolvimento
    const calculatedHash = calculateSHA256(payloadString + secret);

    // Comparar hashes de forma segura (timing-safe)
    return timingSafeEqual(receivedHash, calculatedHash);
  } catch (error) {
    console.error('Erro ao validar assinatura de webhook:', error);
    return false;
  }
}

/**
 * Calcula SHA-256 hash de uma string
 * Em produção, usar crypto.subtle.digest() ou biblioteca como crypto-js
 */
function calculateSHA256(message: string): string {
  // Implementação simplificada para desenvolvimento
  // Em produção, substituir por:
  // import { createHash } from 'crypto';
  // return createHash('sha256').update(message).digest('hex');
  
  // Por enquanto, usar Web Crypto API se disponível
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    // Nota: crypto.subtle.digest é assíncrono, mas para simplificar
    // em desenvolvimento, vamos usar uma implementação mockada
    // Em produção, fazer async/await adequado
    return btoa(message).substring(0, 64); // Mock simplificado
  }

  // Fallback: hash simples (NÃO usar em produção)
  let hash = 0;
  for (let i = 0; i < message.length; i++) {
    const char = message.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).padStart(64, '0');
}

/**
 * Comparação timing-safe de strings (previne timing attacks)
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

/**
 * Obtém secret de webhook das variáveis de ambiente
 */
export function getWebhookSecret(): string {
  return import.meta.env.VITE_WEBHOOK_SECRET || 'default-secret-change-in-production';
}

/**
 * Valida formato básico de payload de webhook
 */
export function validateWebhookPayload(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object') {
    return false;
  }

  const p = payload as Record<string, unknown>;
  
  // Verificar campos obrigatórios
  if (!p.event_id || !p.event_type || !p.timestamp || !p.data) {
    return false;
  }

  // Validar formato de timestamp (ISO 8601)
  if (typeof p.timestamp !== 'string') {
    return false;
  }

  try {
    new Date(p.timestamp);
  } catch {
    return false;
  }

  return true;
}

/**
 * Sanitiza dados de webhook para prevenir injection
 */
export function sanitizeWebhookData(data: unknown): unknown {
  if (typeof data === 'string') {
    // Remover caracteres perigosos
    return data.replace(/[<>\"'`]/g, '');
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeWebhookData(item));
  }

  if (data && typeof data === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      // Sanitizar chave
      const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '');
      sanitized[safeKey] = sanitizeWebhookData(value);
    }
    return sanitized;
  }

  return data;
}

