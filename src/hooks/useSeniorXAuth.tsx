import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';

// =============================================
// INTEGRAÇÃO SENIOR X PLATFORM AUTHENTICATION
// =============================================
// Recebe dados de autenticação via postMessage da plataforma Senior X

const SENIOR_DOMAIN_PATTERN = /^https:\/\/[a-z0-9-]+\.senior\.com\.br$/;
const STORAGE_KEY_USER = 'senior_user';
const STORAGE_KEY_TOKEN = 'senior_token';

// Verifica se a origem é um subdomínio válido de senior.com.br
function isValidSeniorOrigin(origin: string): boolean {
  return SENIOR_DOMAIN_PATTERN.test(origin);
}

export interface SeniorXUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  tenantDomain: string;
}

export interface SeniorXToken {
  access_token: string;
  expires_at?: number;
}

export interface SeniorXSession {
  user: SeniorXUser;
  token: SeniorXToken;
}

interface SeniorXAuthContextType {
  user: SeniorXUser | null;
  session: SeniorXSession | null;
  loading: boolean;
  isAuthenticated: boolean;
  isInIframe: boolean;
  getAccessToken: () => string | null;
  clearAuth: () => void;
}

const SeniorXAuthContext = createContext<SeniorXAuthContextType | undefined>(undefined);

// Normaliza username removendo @tenant
function normalizeUsername(username: string): string {
  if (username && username.includes('@')) {
    return username.split('@')[0];
  }
  return username || '';
}

// Normaliza nome completo (+ vira espaço)
function normalizeFullName(fullName: string): string {
  return fullName?.replace(/\+/g, ' ') || '';
}

export function SeniorXAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SeniorXSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [isInIframe, setIsInIframe] = useState(false);

  // Bypass para desenvolvimento local
  const isDevelopment = import.meta.env.VITE_DISABLE_AUTH_GUARD === 'true' || 
                        import.meta.env.DEV;

  const handleAuthMessage = useCallback((data: unknown, origin: string) => {
    console.log('[SeniorX Auth] 📨 Processando mensagem recebida:', { data, origin });
    
    try {
      // Aceita string JSON ou objeto
      const payload = typeof data === 'string' ? JSON.parse(data) : data;
      console.log('[SeniorX Auth] 📦 Payload parseado:', payload);
      
      // Extrai o token
      const token = (payload as { token?: Record<string, unknown> })?.token || {};
      console.log('[SeniorX Auth] 🔑 Token extraído:', token);
      
      if (token?.access_token) {
        const accessToken = token.access_token as string;
        const username = (token.username as string) || '';
        
        const user: SeniorXUser = {
          id: normalizeUsername(username),
          username: normalizeUsername(username),
          fullName: normalizeFullName((token.fullName as string) || ''),
          email: (token.email as string) || '',
          tenantDomain: (token.tenantName as string) || ''
        };

        const newSession: SeniorXSession = {
          user,
          token: {
            access_token: accessToken,
            expires_at: Date.now() + 3600 * 1000 // 1 hora
          }
        };

        // Armazena em localStorage como fallback
        localStorage.setItem(STORAGE_KEY_TOKEN, accessToken);
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));

        setSession(newSession);
        setLoading(false);
        
        console.log('[SeniorX Auth] ✅ Usuário autenticado:', user.fullName);
      } else {
        console.log('[SeniorX Auth] ⚠️ Mensagem não contém access_token válido');
      }
    } catch (error) {
      console.error('[SeniorX Auth] ❌ Erro ao processar mensagem:', error);
    }
  }, []);

  // Função para carregar dados fake do .env
  const loadFakeSession = useCallback((): SeniorXSession | null => {
    const fakeUsername = import.meta.env.VITE_FAKE_USER_USERNAME;
    const fakeToken = import.meta.env.VITE_FAKE_ACCESS_TOKEN;
    
    if (!fakeUsername || !fakeToken) {
      console.log('[SeniorX Auth] ⚠️ Dados fake não configurados no .env');
      return null;
    }

    const fakeSession: SeniorXSession = {
      user: {
        id: normalizeUsername(fakeUsername),
        username: normalizeUsername(fakeUsername),
        fullName: normalizeFullName(import.meta.env.VITE_FAKE_USER_FULLNAME || 'Usuário Fake'),
        email: import.meta.env.VITE_FAKE_USER_EMAIL || '',
        tenantDomain: import.meta.env.VITE_FAKE_USER_TENANT || ''
      },
      token: {
        access_token: fakeToken,
        expires_at: Date.now() + 3600 * 1000
      }
    };

    return fakeSession;
  }, []);

  useEffect(() => {
    console.log('[SeniorX Auth] 🚀 Iniciando autenticação...');
    console.log('[SeniorX Auth] 🔧 isDevelopment:', isDevelopment);
    
    // Verifica se está em iframe
    const inIframe = window.self !== window.top;
    setIsInIframe(inIframe);
    console.log('[SeniorX Auth] 🖼️ Está em iframe:', inIframe);

    // Carrega dados do localStorage se existirem
    const storedUser = localStorage.getItem(STORAGE_KEY_USER);
    const storedToken = localStorage.getItem(STORAGE_KEY_TOKEN);

    if (storedUser && storedToken) {
      try {
        const user = JSON.parse(storedUser) as SeniorXUser;
        console.log('[SeniorX Auth] 📂 Sessão restaurada do localStorage:', user.fullName);
        setSession({
          user,
          token: { access_token: storedToken }
        });
        setLoading(false);
        return;
      } catch {
        console.log('[SeniorX Auth] ⚠️ Erro ao parsear localStorage, limpando...');
        localStorage.removeItem(STORAGE_KEY_USER);
        localStorage.removeItem(STORAGE_KEY_TOKEN);
      }
    }

    // Listener para mensagens da plataforma pai
    const handleMessage = (event: MessageEvent) => {
      console.log('[SeniorX Auth] 📩 Mensagem recebida:', { 
        origin: event.origin, 
        isValidOrigin: isValidSeniorOrigin(event.origin)
      });
      
      // Valida origem (aceita qualquer *.senior.com.br)
      if (!isValidSeniorOrigin(event.origin)) {
        console.log('[SeniorX Auth] 🚫 Origem ignorada (não é *.senior.com.br):', event.origin);
        return;
      }

      handleAuthMessage(event.data, event.origin);
    };

    window.addEventListener('message', handleMessage);
    console.log('[SeniorX Auth] 👂 Listener de mensagens configurado');

    // Solicita dados de autenticação à plataforma pai
    if (inIframe && window.parent) {
      console.log('[SeniorX Auth] 📤 Enviando requestInitialData para plataforma pai...');
      window.parent.postMessage('requestInitialData', '*');
    }

    // Timeout de 10 segundos - se não receber postMessage, usa dados fake do .env
    const timeout = setTimeout(() => {
      if (!session) {
        console.log('[SeniorX Auth] ⏰ Timeout de 10s atingido - verificando dados fake...');
        const fakeSession = loadFakeSession();
        
        if (fakeSession) {
          console.log('[SeniorX Auth] 🎭 Usando dados fake do .env:', fakeSession.user.fullName);
          localStorage.setItem(STORAGE_KEY_TOKEN, fakeSession.token.access_token);
          localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(fakeSession.user));
          setSession(fakeSession);
        } else {
          console.log('[SeniorX Auth] ❌ Sem dados fake disponíveis');
        }
        setLoading(false);
      }
    }, 10000);

    return () => {
      console.log('[SeniorX Auth] 🧹 Cleanup - removendo listener');
      window.removeEventListener('message', handleMessage);
      clearTimeout(timeout);
    };
  }, [isDevelopment, handleAuthMessage, loadFakeSession, session]);

  const getAccessToken = useCallback((): string | null => {
    return session?.token?.access_token ?? null;
  }, [session]);

  const clearAuth = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    setSession(null);
  }, []);

  const isAuthenticated = !!session?.token?.access_token && !!session?.user;

  return (
    <SeniorXAuthContext.Provider
      value={{
        user: session?.user ?? null,
        session,
        loading,
        isAuthenticated,
        isInIframe,
        getAccessToken,
        clearAuth
      }}
    >
      {children}
    </SeniorXAuthContext.Provider>
  );
}

export function useSeniorXAuth() {
  const context = useContext(SeniorXAuthContext);
  if (context === undefined) {
    throw new Error('useSeniorXAuth must be used within a SeniorXAuthProvider');
  }
  return context;
}
