/**
 * Serviço de Autenticação - Senior X Platform
 * 
 * Interface abstrata que pode ser facilmente substituída por implementação real.
 * Atualmente usa implementação mockada baseada em usePlatformXAuth.
 */

import type {
  PlatformUser,
  PlatformToken,
  PlatformSession,
  SignInCredentials,
  SignUpData,
} from './types';

export interface IAuthService {
  signIn(credentials: SignInCredentials): Promise<{ session: PlatformSession | null; error: Error | null }>;
  signUp(data: SignUpData): Promise<{ session: PlatformSession | null; error: Error | null }>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<PlatformUser | null>;
  getAccessToken(): Promise<string | null>;
  refreshToken(): Promise<PlatformToken | null>;
  isAuthenticated(): Promise<boolean>;
}

/**
 * Implementação Mockada - Substituir por chamada real à Platform X API
 */
class MockAuthService implements IAuthService {
  private session: PlatformSession | null = null;
  private storageKey = 'platform_x_session';

  constructor() {
    // Carregar sessão do localStorage se existir
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        try {
          this.session = JSON.parse(stored);
        } catch (e) {
          console.error('Erro ao carregar sessão:', e);
        }
      }
    }
  }

  async signIn(credentials: SignInCredentials): Promise<{ session: PlatformSession | null; error: Error | null }> {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 500));

    const normalizedEmail = credentials.email.toLowerCase().trim();

    // Mock de usuários (em produção, isso viria da API)
    const mockUsers: Record<string, { password: string; user: PlatformUser }> = {
      'admin@empresa.com': {
        password: 'admin123',
        user: {
          id: 'usr_001',
          email: 'admin@empresa.com',
          nome_completo: 'Maria Silva',
          tenant_id: 'tenant_001',
          roles: ['rh_admin'],
        },
      },
      'gerente@empresa.com': {
        password: 'gerente123',
        user: {
          id: 'usr_002',
          email: 'gerente@empresa.com',
          nome_completo: 'João Santos',
          tenant_id: 'tenant_001',
          roles: ['gerente'],
        },
      },
      'coordenador@empresa.com': {
        password: 'coord123',
        user: {
          id: 'usr_003',
          email: 'coordenador@empresa.com',
          nome_completo: 'Ana Costa',
          tenant_id: 'tenant_001',
          roles: ['coordenador'],
        },
      },
      'analista@empresa.com': {
        password: 'analista123',
        user: {
          id: 'usr_004',
          email: 'analista@empresa.com',
          nome_completo: 'Carlos Oliveira',
          tenant_id: 'tenant_001',
          roles: ['analista_rh'],
        },
      },
    };

    const userData = mockUsers[normalizedEmail];

    if (!userData || userData.password !== credentials.password) {
      return { session: null, error: new Error('Credenciais inválidas') };
    }

    const token = this.generateMockToken();
    const session: PlatformSession = {
      user: userData.user,
      token,
    };

    this.session = session;
    this.saveSession(session);

    return { session, error: null };
  }

  async signUp(data: SignUpData): Promise<{ session: PlatformSession | null; error: Error | null }> {
    await new Promise(resolve => setTimeout(resolve, 500));

    const normalizedEmail = data.email.toLowerCase().trim();

    // Verificar se já existe (mock)
    if (this.session?.user.email.toLowerCase() === normalizedEmail) {
      return { session: null, error: new Error('Usuário já registrado') };
    }

    const token = this.generateMockToken();
    const session: PlatformSession = {
      user: {
        id: 'usr_' + Math.random().toString(36).substring(7),
        email: normalizedEmail,
        nome_completo: data.nome_completo,
        tenant_id: 'tenant_001',
        roles: ['coordenador'], // Role padrão
      },
      token,
    };

    this.session = session;
    this.saveSession(session);

    return { session, error: null };
  }

  async signOut(): Promise<void> {
    this.session = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.storageKey);
    }
  }

  async getCurrentUser(): Promise<PlatformUser | null> {
    return this.session?.user ?? null;
  }

  async getAccessToken(): Promise<string | null> {
    // Verificar se token expirou
    if (this.session?.token.expires_at && this.session.token.expires_at < Date.now()) {
      // Tentar renovar
      const refreshed = await this.refreshToken();
      if (refreshed) {
        this.session!.token = refreshed;
        this.saveSession(this.session!);
        return refreshed.access_token;
      }
      return null;
    }

    return this.session?.token.access_token ?? null;
  }

  /**
   * Redireciona para página de login da plataforma
   * Conforme PRD PARTE 5 - Platform Authentication
   */
  async redirectToLogin(): Promise<void> {
    await this.signOut();
    // Em produção, redirecionaria para URL da Platform Authentication
    // Por enquanto, redireciona para página de login local
    window.location.href = '/auth';
  }

  async refreshToken(): Promise<PlatformToken | null> {
    if (!this.session) return null;

    // Simular renovação de token
    await new Promise(resolve => setTimeout(resolve, 300));

    const newToken = this.generateMockToken();
    return newToken;
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getAccessToken();
    return token !== null;
  }

  private generateMockToken(): PlatformToken {
    const now = Date.now();
    const expiresIn = 3600 * 1000; // 1 hora

    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(
      JSON.stringify({
        iat: Math.floor(now / 1000),
        exp: Math.floor((now + expiresIn) / 1000),
        iss: 'platform-x-auth',
      })
    );
    const signature = btoa('mock_signature_' + Math.random().toString(36).substring(7));

    return {
      access_token: `${header}.${payload}.${signature}`,
      refresh_token: 'refresh_' + Math.random().toString(36).substring(7),
      expires_at: now + expiresIn,
      token_type: 'Bearer',
    };
  }

  private saveSession(session: PlatformSession): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(session));
    }
  }
}

// Exportar instância singleton
export const authService: IAuthService = new MockAuthService();

/**
 * Para substituir por implementação real:
 * 
 * 1. Criar classe RealAuthService implementando IAuthService
 * 2. Fazer chamadas HTTP para Platform X Authentication API
 * 3. Substituir export acima por: export const authService: IAuthService = new RealAuthService();
 */

