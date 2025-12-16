/**
 * Cliente HTTP com interceptor para Platform Authentication
 * Conforme PRD PARTE 5 - Integração Platform Authentication
 */

import { authService } from '@/services/platform/auth.service';

export interface HttpClientConfig {
  baseURL?: string;
  timeout?: number;
  headers?: Record<string, string>;
}

export interface HttpClientResponse<T = unknown> {
  data: T;
  status: number;
  statusText: string;
  headers: Headers;
}

export class HttpClient {
  private baseURL: string;
  private timeout: number;
  private defaultHeaders: Record<string, string>;

  constructor(config: HttpClientConfig = {}) {
    this.baseURL = config.baseURL || '';
    this.timeout = config.timeout || 30000;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...config.headers,
    };
  }

  /**
   * Interceptor de requisição: adiciona Authorization header automaticamente
   * Conforme PRD PARTE 5 - Segurança e Conformidade
   */
  private async interceptRequest(
    url: string,
    options: RequestInit = {}
  ): Promise<{ url: string; options: RequestInit }> {
    // Validar HTTPS (conforme PRD PARTE 5)
    const fullUrl = url.startsWith('http') ? url : `${this.baseURL}${url}`;
    const { validateHTTPS } = await import('./security');
    if (!validateHTTPS(fullUrl)) {
      throw new Error(`URL deve usar HTTPS: ${fullUrl}`);
    }

    // Obter token do Platform Auth
    const token = await authService.getAccessToken();

    // Preparar headers
    const headers = new Headers({
      ...this.defaultHeaders,
      ...options.headers,
    });

    // Adicionar Authorization header se token disponível
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    // Criar opções de requisição
    const interceptedOptions: RequestInit = {
      ...options,
      headers,
      credentials: 'include', // Incluir cookies se necessário
    };

    return { url: fullUrl, options: interceptedOptions };
  }

  /**
   * Interceptor de resposta: trata erros 401
   */
  private async interceptResponse<T>(
    response: Response
  ): Promise<HttpClientResponse<T>> {
    // Tratar erro 401 (Unauthorized)
    if (response.status === 401) {
      // Tentar renovar token
      const refreshedToken = await authService.refreshToken();
      
      if (!refreshedToken) {
        // Token não pode ser renovado, redirecionar para login
        await authService.signOut();
        window.location.href = '/auth';
        throw new Error('Sessão expirada. Redirecionando para login...');
      }
      
      // Token renovado, mas a requisição já falhou
      // Em produção, poderia retry automático aqui
      throw new Error('Token expirado. Por favor, tente novamente.');
    }

    // Verificar se resposta é OK
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    // Parsear resposta
    const data = await response.json().catch(() => null);

    return {
      data: data as T,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    };
  }

  /**
   * Requisição GET
   */
  async get<T = unknown>(url: string, options?: RequestInit): Promise<HttpClientResponse<T>> {
    const { url: fullUrl, options: interceptedOptions } = await this.interceptRequest(url, {
      ...options,
      method: 'GET',
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(fullUrl, {
        ...interceptedOptions,
        signal: controller.signal,
      });
      return await this.interceptResponse<T>(response);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout após ${this.timeout}ms`);
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Requisição POST
   */
  async post<T = unknown>(
    url: string,
    data?: unknown,
    options?: RequestInit
  ): Promise<HttpClientResponse<T>> {
    const { url: fullUrl, options: interceptedOptions } = await this.interceptRequest(url, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(fullUrl, {
        ...interceptedOptions,
        signal: controller.signal,
      });
      return await this.interceptResponse<T>(response);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout após ${this.timeout}ms`);
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Requisição PUT
   */
  async put<T = unknown>(
    url: string,
    data?: unknown,
    options?: RequestInit
  ): Promise<HttpClientResponse<T>> {
    const { url: fullUrl, options: interceptedOptions } = await this.interceptRequest(url, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(fullUrl, {
        ...interceptedOptions,
        signal: controller.signal,
      });
      return await this.interceptResponse<T>(response);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout após ${this.timeout}ms`);
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Requisição DELETE
   */
  async delete<T = unknown>(url: string, options?: RequestInit): Promise<HttpClientResponse<T>> {
    const { url: fullUrl, options: interceptedOptions } = await this.interceptRequest(url, {
      ...options,
      method: 'DELETE',
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(fullUrl, {
        ...interceptedOptions,
        signal: controller.signal,
      });
      return await this.interceptResponse<T>(response);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout após ${this.timeout}ms`);
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }
}

// Instância singleton para uso geral
export const httpClient = new HttpClient({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 30000,
});

// Instância específica para Platform APIs
export const platformHttpClient = new HttpClient({
  baseURL: import.meta.env.VITE_PLATFORM_API_URL || 'https://api.senior.com.br',
  timeout: 30000,
});

