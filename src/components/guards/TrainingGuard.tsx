/**
 * TrainingGuard - Guard de treinamento LGPD obrigatório
 * Bloqueia acesso se treinamento expirado ou não realizado
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { trainingService } from '@/services/supabase/training.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertTriangle, Lock } from 'lucide-react';

interface TrainingGuardProps {
  children: React.ReactNode;
  permission?: string;
}

export function TrainingGuard({ children, permission }: TrainingGuardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [reason, setReason] = useState<string>();

  useEffect(() => {
    const checkTraining = async () => {
      if (!user?.id) {
        setChecking(false);
        return;
      }

      try {
        if (permission) {
          const result = await trainingService.validateTrainingAccess(user.id, permission);
          setAllowed(result.allowed);
          setReason(result.reason);
        } else {
          // Verificar status geral
          const status = await trainingService.getTrainingStatus(user.id);
          setAllowed(status.valid || !status.required);
          if (status.required && !status.valid) {
            setReason('Treinamento LGPD obrigatório. Renovação necessária.');
          }
        }
      } catch (error) {
        console.error('Erro ao verificar treinamento:', error);
        setAllowed(true); // Em caso de erro, permitir acesso
      } finally {
        setChecking(false);
      }
    };

    checkTraining();
  }, [user?.id, permission]);

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-destructive" />
              <CardTitle>Acesso Bloqueado</CardTitle>
            </div>
            <CardDescription>Treinamento LGPD obrigatório</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{reason}</AlertDescription>
            </Alert>

            <p className="text-sm text-muted-foreground">
              Conforme PRD PARTE 8, usuários com acesso a dados sensíveis devem realizar
              treinamento LGPD obrigatório anualmente.
            </p>

            <Button onClick={() => navigate('/lgpd/training')} className="w-full">
              Acessar Treinamento LGPD
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}

