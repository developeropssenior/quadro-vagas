/**
 * Componente de alerta PcD para Dashboard
 * Exibe alerta quando abaixo da meta conforme Lei 8.213
 */

import { AlertTriangle, Users } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/supabase/analytics.service';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';

export function PcDAlert() {
  const { user } = useAuth();
  
  // Buscar conformidade PcD (assumindo empresa do usuário)
  const { data: compliance, isLoading } = useQuery({
    queryKey: ['pcd-compliance', user?.empresa_id],
    queryFn: () => {
      if (!user?.empresa_id) return null;
      return analyticsService.getPcDCompliance(user.empresa_id);
    },
    enabled: !!user?.empresa_id,
  });

  if (isLoading || !compliance) {
    return null;
  }

  // Só mostrar se não estiver em conformidade
  if (compliance.em_conformidade) {
    return null;
  }

  const deficit = compliance.deficit || 0;
  const percentual = compliance.quantidade_obrigatoria
    ? Math.round((compliance.colaboradores_pcd / compliance.quantidade_obrigatoria) * 100)
    : 0;

  return (
    <Alert className="border-warning bg-warning/10">
      <AlertTriangle className="h-4 w-4 text-warning" />
      <AlertTitle className="text-warning">Alerta de Conformidade PcD</AlertTitle>
      <AlertDescription className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <Users className="h-4 w-4" />
          <span>
            Status: <strong>ABAIXO DA META</strong>
          </span>
        </div>
        <div className="text-sm">
          <p>
            Atual: <strong>{compliance.colaboradores_pcd}</strong>/{compliance.quantidade_obrigatoria} ({percentual}%)
          </p>
          <p>
            Faltam: <strong>{deficit}</strong> vaga(s) PcD para conformidade
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Lei 8.213/91: {compliance.quota_legal}% para {compliance.total_colaboradores} colaboradores
          </p>
        </div>
        <div className="flex gap-2 mt-3">
          <Button asChild size="sm" variant="outline" className="border-warning text-warning hover:bg-warning/10">
            <Link to="/analytics?tab=pcd">Ver Detalhes</Link>
          </Button>
          <Button asChild size="sm" className="bg-warning text-warning-foreground hover:bg-warning/90">
            <Link to="/propostas">Planejar Contratação</Link>
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}

