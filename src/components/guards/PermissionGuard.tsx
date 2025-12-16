/**
 * Componente Guard baseado em permissões granulares
 * Conforme PRD PARTE 5 - Platform Authorization
 */

import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authorizationService } from '@/services/platform/authorization.service';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';

interface PermissionGuardProps {
  children: React.ReactNode;
  permission: string; // Formato: "resource:action" (ex: "quadro_vagas:propostas:approve_rh")
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export function PermissionGuard({
  children,
  permission,
  fallback,
  redirectTo = '/acesso-negado',
}: PermissionGuardProps) {
  const { user, loading: authLoading } = useAuth();
  const location = useLocation();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkPermission = async () => {
      if (authLoading || !user) {
        setChecking(true);
        return;
      }

      try {
        // Parsear permissão no formato "resource:action"
        const [resource, ...actionParts] = permission.split(':');
        const action = actionParts.join(':'); // Suporta ações com múltiplos ":"

        const allowed = await authorizationService.checkPermission(resource, action);
        setHasPermission(allowed);
      } catch (error) {
        console.error('Erro ao verificar permissão:', error);
        setHasPermission(false);
      } finally {
        setChecking(false);
      }
    };

    checkPermission();
  }, [permission, user, authLoading]);

  // Aguardar autenticação
  if (authLoading || checking) {
    return (
      fallback || (
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )
    );
  }

  // Usuário não autenticado
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Sem permissão
  if (hasPermission === false) {
    return <Navigate to={redirectTo} state={{ from: location, requiredPermission: permission }} replace />;
  }

  // Com permissão, renderizar children
  return <>{children}</>;
}

