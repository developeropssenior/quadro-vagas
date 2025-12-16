/**
 * Tipos e interfaces para integração com Senior X Platform
 * Estrutura preparada para substituição fácil por implementação real
 */

export type AppRole = 'rh_admin' | 'gerente' | 'coordenador' | 'analista_rh' | 'diretor';

export interface PlatformUser {
  id: string;
  email: string;
  nome_completo: string;
  tenant_id: string;
  roles: AppRole[];
  avatar_url?: string;
}

export interface PlatformToken {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  token_type: 'Bearer';
}

export interface PlatformSession {
  user: PlatformUser;
  token: PlatformToken;
}

export interface SignInCredentials {
  email: string;
  password: string;
}

export interface SignUpData {
  email: string;
  password: string;
  nome_completo: string;
}

export interface Permission {
  resource: string;
  action: string;
}

export interface NotificationPayload {
  user_id: string;
  tipo: 'email' | 'sms' | 'in_app' | 'push';
  titulo: string;
  mensagem: string;
  link?: string;
  metadata?: Record<string, unknown>;
}

