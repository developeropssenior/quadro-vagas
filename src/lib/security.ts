/**
 * Utilitários de segurança e conformidade
 * Conforme PRD PARTE 5 - Segurança e Conformidade
 */

/**
 * Valida se URL usa HTTPS
 */
export function validateHTTPS(url: string): boolean {
  if (!url) return false;
  
  // Permitir localhost em desenvolvimento
  if (url.startsWith('http://localhost') || url.startsWith('http://127.0.0.1')) {
    return true;
  }
  
  return url.startsWith('https://');
}

/**
 * Garante que todas as URLs de API usam HTTPS
 */
export function enforceHTTPS(url: string): string {
  if (!validateHTTPS(url)) {
    throw new Error(`URL deve usar HTTPS: ${url}`);
  }
  return url;
}

/**
 * Sanitiza string para prevenir XSS
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }
  
  return input
    .replace(/[<>\"'`]/g, '') // Remover caracteres perigosos
    .trim();
}

/**
 * Valida formato de email
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Valida formato de CPF (simplificado)
 */
export function isValidCPF(cpf: string): boolean {
  const cleaned = cpf.replace(/\D/g, '');
  return cleaned.length === 11;
}

/**
 * Valida formato de data (ISO 8601)
 */
export function isValidDate(dateString: string): boolean {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
}

/**
 * Rate Limiter simples para webhooks
 */
class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(windowMs: number = 60000, maxRequests: number = 10) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }

  /**
   * Verifica se requisição está dentro do limite
   */
  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];

    // Remover requisições antigas (fora da janela)
    const recentRequests = requests.filter((timestamp) => now - timestamp < this.windowMs);

    // Verificar se excedeu limite
    if (recentRequests.length >= this.maxRequests) {
      return false;
    }

    // Adicionar nova requisição
    recentRequests.push(now);
    this.requests.set(identifier, recentRequests);

    return true;
  }

  /**
   * Limpa requisições antigas periodicamente
   */
  cleanup(): void {
    const now = Date.now();
    for (const [identifier, requests] of this.requests.entries()) {
      const recentRequests = requests.filter((timestamp) => now - timestamp < this.windowMs);
      if (recentRequests.length === 0) {
        this.requests.delete(identifier);
      } else {
        this.requests.set(identifier, recentRequests);
      }
    }
  }
}

// Rate limiter para webhooks (10 requisições por minuto por IP)
export const webhookRateLimiter = new RateLimiter(60000, 10);

// Limpar requisições antigas a cada 5 minutos
if (typeof window !== 'undefined') {
  setInterval(() => {
    webhookRateLimiter.cleanup();
  }, 5 * 60 * 1000);
}

/**
 * Obtém identificador de requisição para rate limiting
 * Pode ser IP, user_id, ou outro identificador único
 */
export function getRateLimitIdentifier(request: {
  ip?: string;
  user_id?: string;
  event_id?: string;
}): string {
  // Priorizar IP se disponível
  if (request.ip) {
    return `ip:${request.ip}`;
  }
  
  // Usar event_id para webhooks
  if (request.event_id) {
    return `event:${request.event_id}`;
  }
  
  // Fallback para user_id
  if (request.user_id) {
    return `user:${request.user_id}`;
  }
  
  // Último recurso: timestamp
  return `anon:${Date.now()}`;
}

/**
 * Valida requisição contra rate limiting
 */
export function checkRateLimit(identifier: string): { allowed: boolean; retryAfter?: number } {
  const allowed = webhookRateLimiter.isAllowed(identifier);
  
  if (!allowed) {
    return {
      allowed: false,
      retryAfter: 60, // Segundos até poder tentar novamente
    };
  }
  
  return { allowed: true };
}

