/**
 * Hook para verificação de permissões granulares
 * Conforme PRD PARTE 5 - Platform Authorization
 */

import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authorizationService, PERMISSIONS } from '@/services/platform/authorization.service';
import type { AppRole, Permission } from '@/services/platform/types';
import { useAuth } from './useAuth';

export function usePermissions() {
  return useQuery({
    queryKey: ['permissions'],
    queryFn: async () => {
      const roles = await authorizationService.getUserRoles();
      return { roles };
    },
    staleTime: 5 * 60 * 1000, // Cache por 5 minutos
  });
}

export function useHasRole(role: AppRole): boolean {
  const { data } = usePermissions();
  return data?.roles.includes(role) ?? false;
}

export function useHasAnyRole(roles: AppRole[]): boolean {
  const { data } = usePermissions();
  if (!data?.roles) return false;
  return roles.some(role => data.roles.includes(role));
}

export function useHasPermission(permission: Permission): boolean {
  return useHasPermissionByResource(permission.resource, permission.action);
}

export function useHasPermissionByResource(resource: string, action: string): boolean {
  const { data: permissions } = useQuery({
    queryKey: ['permission', resource, action],
    queryFn: () => authorizationService.checkPermission(resource, action),
    staleTime: 5 * 60 * 1000,
  });

  return permissions ?? false;
}

export function useIsRHStaff(): boolean {
  return useHasAnyRole(['rh_admin', 'analista_rh']);
}

/**
 * Hook para verificar permissão específica e redirecionar se não autorizado
 * Conforme PRD PARTE 5 - Platform Authorization
 */
export function useRequirePermission(permission: string): boolean {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const checkPermission = async () => {
      if (loading || !user) {
        return;
      }

      try {
        const [resource, ...actionParts] = permission.split(':');
        const action = actionParts.join(':');

        const allowed = await authorizationService.checkPermission(resource, action);
        setHasPermission(allowed);

        if (!allowed) {
          navigate('/acesso-negado', {
            state: { requiredPermission: permission },
          });
        }
      } catch (error) {
        console.error('Erro ao verificar permissão:', error);
        setHasPermission(false);
      }
    };

    checkPermission();
  }, [permission, user, loading, navigate]);

  return hasPermission === true;
}

// Exportar constantes de permissões para uso direto
export { PERMISSIONS };

