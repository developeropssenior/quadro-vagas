/**
 * Hook de autenticação integrado com auth.service.ts
 * Mantém compatibilidade com código existente
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '@/services/platform/auth.service';
import { authorizationService } from '@/services/platform/authorization.service';
import type { PlatformUser, PlatformSession, AppRole } from '@/services/platform/types';

interface AuthContextType {
  user: PlatformUser | null;
  session: PlatformSession | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, nomeCompleto: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  hasRole: (role: AppRole) => boolean;
  isRHStaff: () => boolean;
  getAccessToken: () => string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<PlatformSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carregar sessão ao montar
    const loadSession = async () => {
      try {
        const user = await authService.getCurrentUser();
        if (user) {
          // Reconstruir sessão básica (token será obtido quando necessário)
          const token = await authService.getAccessToken();
          if (token) {
            setSession({
              user,
              token: {
                access_token: token,
                refresh_token: '',
                expires_at: Date.now() + 3600000,
                token_type: 'Bearer',
              },
            });
          }
        }
      } catch (error) {
        console.error('Erro ao carregar sessão:', error);
      } finally {
        setLoading(false);
      }
    };

    loadSession();
  }, []);

  const signIn = async (email: string, password: string): Promise<{ error: Error | null }> => {
    setLoading(true);
    try {
      const { session: newSession, error } = await authService.signIn({ email, password });
      if (error) {
        return { error };
      }
      if (newSession) {
        setSession(newSession);
      }
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (
    email: string,
    password: string,
    nomeCompleto: string
  ): Promise<{ error: Error | null }> => {
    setLoading(true);
    try {
      const { session: newSession, error } = await authService.signUp({ email, password, nome_completo: nomeCompleto });
      if (error) {
        return { error };
      }
      if (newSession) {
        setSession(newSession);
      }
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async (): Promise<void> => {
    setLoading(true);
    try {
      await authService.signOut();
      setSession(null);
    } finally {
      setLoading(false);
    }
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
    <AuthContext.Provider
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
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}

// Re-exportar tipos para compatibilidade
export type { PlatformUser as PlatformXUser, PlatformSession as PlatformXSession };
export type { AppRole };
