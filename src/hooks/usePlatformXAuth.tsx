import { useState, useEffect, createContext, useContext, ReactNode } from 'react';

// =============================================
// SIMULAÇÃO DO PLATFORM X AUTHENTICATION (SENIOR)
// =============================================
// Esta implementação simula o comportamento do Platform Authentication
// da Senior X Platform. Em produção, substituir por integração real.

export interface PlatformXUser {
  id: string;
  email: string;
  nome_completo: string;
  avatar_url?: string;
  tenant_id: string;
  roles: AppRole[];
}

export type AppRole = 'rh_admin' | 'gerente' | 'coordenador' | 'analista_rh';

export interface PlatformXToken {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  token_type: 'Bearer';
}

export interface PlatformXSession {
  user: PlatformXUser;
  token: PlatformXToken;
}

interface PlatformXAuthContextType {
  user: PlatformXUser | null;
  session: PlatformXSession | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, nomeCompleto: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  hasRole: (role: AppRole) => boolean;
  isRHStaff: () => boolean;
  getAccessToken: () => string | null;
}

const PlatformXAuthContext = createContext<PlatformXAuthContextType | undefined>(undefined);

// Storage key para persistência
const STORAGE_KEY = 'platform_x_session';

// Usuários mockados para simulação
const MOCK_USERS: Record<string, { password: string; user: PlatformXUser }> = {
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

// Gerar token JWT mockado
function generateMockToken(): PlatformXToken {
  const now = Date.now();
  const expiresIn = 3600 * 1000; // 1 hora
  
  // Simula estrutura de JWT (não é criptograficamente válido, apenas para demo)
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ 
    iat: Math.floor(now / 1000),
    exp: Math.floor((now + expiresIn) / 1000),
    iss: 'platform-x-auth',
  }));
  const signature = btoa('mock_signature_' + Math.random().toString(36).substring(7));
  
  return {
    access_token: `${header}.${payload}.${signature}`,
    refresh_token: 'refresh_' + Math.random().toString(36).substring(7),
    expires_at: now + expiresIn,
    token_type: 'Bearer',
  };
}

export function PlatformXAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<PlatformXSession | null>(null);
  const [loading, setLoading] = useState(true);

  // Carregar sessão do storage ao iniciar
  useEffect(() => {
    const storedSession = localStorage.getItem(STORAGE_KEY);
    if (storedSession) {
      try {
        const parsed = JSON.parse(storedSession) as PlatformXSession;
        // Verificar se token não expirou
        if (parsed.token.expires_at > Date.now()) {
          setSession(parsed);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setLoading(false);
  }, []);

  // Persistir sessão
  useEffect(() => {
    if (session) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    }
  }, [session]);

  const signIn = async (email: string, password: string): Promise<{ error: Error | null }> => {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const normalizedEmail = email.toLowerCase().trim();
    const mockUser = MOCK_USERS[normalizedEmail];
    
    if (!mockUser) {
      // Permitir qualquer email para demo, criando usuário coordenador
      const newSession: PlatformXSession = {
        user: {
          id: 'usr_' + Math.random().toString(36).substring(7),
          email: normalizedEmail,
          nome_completo: normalizedEmail.split('@')[0].replace(/[._]/g, ' '),
          tenant_id: 'tenant_001',
          roles: ['coordenador'],
        },
        token: generateMockToken(),
      };
      setSession(newSession);
      return { error: null };
    }
    
    if (mockUser.password !== password) {
      return { error: new Error('Invalid login credentials') };
    }
    
    const newSession: PlatformXSession = {
      user: mockUser.user,
      token: generateMockToken(),
    };
    
    setSession(newSession);
    return { error: null };
  };

  const signUp = async (email: string, password: string, nomeCompleto: string): Promise<{ error: Error | null }> => {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const normalizedEmail = email.toLowerCase().trim();
    
    // Verificar se já existe
    if (MOCK_USERS[normalizedEmail]) {
      return { error: new Error('User already registered') };
    }
    
    // Criar novo usuário (em produção, seria via API Platform X)
    const newSession: PlatformXSession = {
      user: {
        id: 'usr_' + Math.random().toString(36).substring(7),
        email: normalizedEmail,
        nome_completo: nomeCompleto,
        tenant_id: 'tenant_001',
        roles: ['coordenador'], // Role padrão para novos usuários
      },
      token: generateMockToken(),
    };
    
    setSession(newSession);
    return { error: null };
  };

  const signOut = async () => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  };

  const hasRole = (role: AppRole): boolean => {
    return session?.user?.roles?.includes(role) ?? false;
  };

  const isRHStaff = (): boolean => {
    return hasRole('rh_admin') || hasRole('analista_rh');
  };

  const getAccessToken = (): string | null => {
    return session?.token?.access_token ?? null;
  };

  return (
    <PlatformXAuthContext.Provider 
      value={{ 
        user: session?.user ?? null, 
        session, 
        loading, 
        signIn, 
        signUp, 
        signOut,
        hasRole,
        isRHStaff,
        getAccessToken,
      }}
    >
      {children}
    </PlatformXAuthContext.Provider>
  );
}

export function usePlatformXAuth() {
  const context = useContext(PlatformXAuthContext);
  if (context === undefined) {
    throw new Error('usePlatformXAuth must be used within a PlatformXAuthProvider');
  }
  return context;
}

// Alias para compatibilidade
export const useAuth = usePlatformXAuth;
export const AuthProvider = PlatformXAuthProvider;
