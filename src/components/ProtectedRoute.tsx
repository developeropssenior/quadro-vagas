import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
// import { useTermsAcceptance } from '@/hooks/useTermsAcceptance'; // DESATIVADO TEMPORARIAMENTE
// import { TermsAcceptance } from '@/components/auth/TermsAcceptance'; // DESATIVADO TEMPORARIAMENTE
import { Loader2 } from 'lucide-react';
import { authorizationService } from '@/services/platform/authorization.service';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: ('rh_admin' | 'gerente' | 'coordenador' | 'analista_rh' | 'diretor')[];
  requiredPermission?: string; // Formato: "resource:action" (ex: "quadro_vagas:propostas:approve_rh")
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  requiredRoles,
  requiredPermission,
  redirectTo = '/acesso-negado',
}: ProtectedRouteProps) {
  const { user, loading, hasRole } = useAuth();
  const location = useLocation();
  // const { accepted: termsAccepted, loading: termsLoading } = useTermsAcceptance(); // DESATIVADO TEMPORARIAMENTE
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [checkingPermission, setCheckingPermission] = useState(false);
  // const [termsAcceptedState, setTermsAcceptedState] = useState(false); // DESATIVADO TEMPORARIAMENTE

  // Verificar permissão granular se especificada
  useEffect(() => {
    const checkPermission = async () => {
      if (!requiredPermission || !user || loading) {
        setHasPermission(null);
        setCheckingPermission(false);
        return;
      }

      setCheckingPermission(true);
      try {
        // Parsear permissão no formato "resource:action"
        const [resource, ...actionParts] = requiredPermission.split(':');
        const action = actionParts.join(':');

        const allowed = await authorizationService.checkPermission(resource, action);
        setHasPermission(allowed);
      } catch (error) {
        console.error('Erro ao verificar permissão:', error);
        setHasPermission(false);
      } finally {
        setCheckingPermission(false);
      }
    };

    checkPermission();
  }, [requiredPermission, user, loading]);

  if (loading || checkingPermission) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">
            {loading ? 'Verificando autenticação...' : 'Verificando permissões...'}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Verificar aceite de termos (DESATIVADO TEMPORARIAMENTE)
  // TODO: Reativar após resolver problema do PostgREST com a tabela user_terms_acceptance
  /*
  if (termsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Verificando aceite de termos...</p>
        </div>
      </div>
    );
  }
  
  if (termsAccepted === false && location.pathname !== '/terms-of-use' && location.pathname !== '/privacy-policy') {
    return <TermsAcceptance onAccept={() => setTermsAcceptedState(true)} />;
  }
  */

  // Verificar roles se especificadas
  if (requiredRoles && requiredRoles.length > 0) {
    const hasRequiredRole = requiredRoles.some(role => hasRole(role));
    if (!hasRequiredRole) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-2">Acesso Negado</h1>
            <p className="text-muted-foreground">
              Você não tem permissão para acessar esta página.
            </p>
          </div>
        </div>
      );
    }
  }

  // Verificar permissão granular se especificada
  if (requiredPermission && hasPermission === false) {
    return <Navigate to={redirectTo} state={{ from: location, requiredPermission }} replace />;
  }

  return <>{children}</>;
}
