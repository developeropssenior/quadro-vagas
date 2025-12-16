/**
 * Serviço de Autorização - Senior X Platform
 * 
 * Interface para verificação de roles e permissões granulares.
 * Pode ser facilmente substituída por implementação real.
 */

import type { AppRole, Permission } from './types';
import { authService } from './auth.service';

export interface IAuthorizationService {
  hasRole(role: AppRole): Promise<boolean>;
  hasAnyRole(roles: AppRole[]): Promise<boolean>;
  hasAllRoles(roles: AppRole[]): Promise<boolean>;
  hasPermission(permission: Permission): Promise<boolean>;
  checkPermission(resource: string, action: string): Promise<boolean>;
  getUserRoles(): Promise<AppRole[]>;
  isRHStaff(): Promise<boolean>;
}

/**
 * Permissões granulares do sistema (conforme PRD Parte 5)
 */
export const PERMISSIONS = {
  DASHBOARD_READ: { resource: 'quadro_vagas', action: 'dashboard:read' },
  QUADRO_READ: { resource: 'quadro_vagas', action: 'quadro:read' },
  QUADRO_CREATE: { resource: 'quadro_vagas', action: 'quadro:create' },
  QUADRO_UPDATE: { resource: 'quadro_vagas', action: 'quadro:update' },
  QUADRO_DELETE: { resource: 'quadro_vagas', action: 'quadro:delete' },
  PROPOSTAS_CREATE: { resource: 'quadro_vagas', action: 'propostas:create' },
  PROPOSTAS_APPROVE_N1: { resource: 'quadro_vagas', action: 'propostas:approve_n1' },
  PROPOSTAS_APPROVE_N2: { resource: 'quadro_vagas', action: 'propostas:approve_n2' },
  PROPOSTAS_APPROVE_N3: { resource: 'quadro_vagas', action: 'propostas:approve_n3' },
  PROPOSTAS_APPROVE_RH: { resource: 'quadro_vagas', action: 'propostas:approve_rh' },
  NORMALIZACAO_READ: { resource: 'quadro_vagas', action: 'normalizacao:read' },
  NORMALIZACAO_EXECUTE: { resource: 'quadro_vagas', action: 'normalizacao:execute' },
  ANALYTICS_READ: { resource: 'quadro_vagas', action: 'analytics:read' },
  ANALYTICS_EXPORT: { resource: 'quadro_vagas', action: 'analytics:export' },
  HISTORICO_READ: { resource: 'quadro_vagas', action: 'historico:read' },
  CONFIGURACOES_MANAGE: { resource: 'quadro_vagas', action: 'configuracoes:manage' },
} as const;

/**
 * Mapeamento de roles para permissões (conforme PRD)
 */
const ROLE_PERMISSIONS: Record<AppRole, Permission[]> = {
  rh_admin: Object.values(PERMISSIONS), // Todas as permissões
  analista_rh: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.QUADRO_READ,
    PERMISSIONS.QUADRO_CREATE,
    PERMISSIONS.QUADRO_UPDATE,
    PERMISSIONS.QUADRO_DELETE,
    PERMISSIONS.NORMALIZACAO_READ,
    PERMISSIONS.NORMALIZACAO_EXECUTE,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.ANALYTICS_EXPORT,
    PERMISSIONS.HISTORICO_READ,
  ],
  gerente: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.QUADRO_READ,
    PERMISSIONS.QUADRO_CREATE,
    PERMISSIONS.PROPOSTAS_CREATE,
    PERMISSIONS.PROPOSTAS_APPROVE_N1,
    PERMISSIONS.NORMALIZACAO_READ,
    PERMISSIONS.ANALYTICS_READ,
  ],
  coordenador: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.QUADRO_READ,
    PERMISSIONS.PROPOSTAS_CREATE,
    PERMISSIONS.ANALYTICS_READ,
  ],
  diretor: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.QUADRO_READ,
    PERMISSIONS.PROPOSTAS_APPROVE_N3,
    PERMISSIONS.ANALYTICS_READ,
  ],
};

/**
 * Implementação que tenta usar Platform Authorization API real
 * Fallback para mock se API não disponível
 */
class AuthorizationService implements IAuthorizationService {
  private platformApiUrl = import.meta.env.VITE_PLATFORM_API_URL || 'https://dev.senior.com.br/api_publica/platform_authorization';
  private useRealApi = import.meta.env.VITE_USE_PLATFORM_AUTH_API === 'true';

  async hasRole(role: AppRole): Promise<boolean> {
    const user = await authService.getCurrentUser();
    if (!user) return false;
    return user.roles.includes(role);
  }

  async hasAnyRole(roles: AppRole[]): Promise<boolean> {
    const user = await authService.getCurrentUser();
    if (!user) return false;
    return roles.some(role => user.roles.includes(role));
  }

  async hasAllRoles(roles: AppRole[]): Promise<boolean> {
    const user = await authService.getCurrentUser();
    if (!user) return false;
    return roles.every(role => user.roles.includes(role));
  }

  async hasPermission(permission: Permission): Promise<boolean> {
    return this.checkPermission(permission.resource, permission.action);
  }

  /**
   * Verifica permissão via Platform Authorization API
   * Conforme PRD PARTE 5 - Platform Authorization
   */
  async checkPermission(resource: string, action: string): Promise<boolean> {
    const user = await authService.getCurrentUser();
    if (!user) return false;

    // Se usar API real e estiver configurado
    if (this.useRealApi) {
      try {
        const token = await authService.getAccessToken();
        if (!token) return false;

        const permissionString = `${resource}:${action}`;
        const response = await fetch(`${this.platformApiUrl}/check-permission`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            resource: permissionString,
            context: {
              company_id: user.tenant_id,
              user_id: user.id,
            },
          }),
        });

        if (response.ok) {
          const data = await response.json();
          return data.allowed === true;
        }

        // Se API retornar erro, fallback para mock
        console.warn('Platform Authorization API retornou erro, usando fallback mock');
      } catch (error) {
        console.warn('Erro ao verificar permissão via API, usando fallback mock:', error);
      }
    }

    // Fallback: Verificar se alguma role do usuário tem a permissão
    for (const role of user.roles) {
      const rolePerms = ROLE_PERMISSIONS[role] || [];
      const hasPerm = rolePerms.some(
        p => p.resource === resource && p.action === action
      );
      if (hasPerm) return true;
    }

    return false;
  }

  async getUserRoles(): Promise<AppRole[]> {
    const user = await authService.getCurrentUser();
    return user?.roles || [];
  }

  async isRHStaff(): Promise<boolean> {
    return this.hasAnyRole(['rh_admin', 'analista_rh']);
  }
}

// Exportar instância singleton
export const authorizationService: IAuthorizationService = new AuthorizationService();

/**
 * Para substituir por implementação real:
 * 
 * 1. Criar classe RealAuthorizationService implementando IAuthorizationService
 * 2. Fazer chamadas HTTP para Platform X Authorization API:
 *    POST /api/authorization/check-permission
 *    Headers: Authorization: Bearer {ACCESS_TOKEN}
 *    Body: { "resource": "quadro_vagas:quadro:update" }
 * 3. Substituir export acima por: export const authorizationService = new RealAuthorizationService();
 */

