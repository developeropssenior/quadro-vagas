/**
 * Componente de Análise de Competitividade
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, TrendingUp, AlertTriangle, Download, RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/supabase/analytics.service';
import { Loader2 } from 'lucide-react';

export function CompetitivenessAnalysis() {
  const { data: compliance, isLoading } = useQuery({
    queryKey: ['competitiveness'],
    queryFn: async () => {
      // TODO: Implementar análise de competitividade real
      return {
        salario_medio_vs_mercado: 12.5,
        beneficios_competitivos: 8.2,
        retencao_talentos: {
          status: 'atencao' as const,
          cargos_criticos: 5,
          risco_alto: true,
        },
      };
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Análise de Competitividade - Mercado
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Análise de Competitividade - Mercado
            </CardTitle>
            <CardDescription>
              Comparação com mercado e análise de retenção
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Atualizar
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
          <span className="text-sm font-medium">Salário Médio vs Mercado:</span>
          <Badge variant="default" className="bg-success">
            <TrendingUp className="h-3 w-3 mr-1" />
            +{compliance?.salario_medio_vs_mercado || 0}%
          </Badge>
        </div>

        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
          <span className="text-sm font-medium">Benefícios Oferecidos:</span>
          <Badge variant="secondary">
            {compliance?.beneficios_competitivos || 0}/10 ({Math.round((compliance?.beneficios_competitivos || 0) * 10)}% competitivo)
          </Badge>
        </div>

        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
          <span className="text-sm font-medium">Retenção de Talentos:</span>
          <Badge
            variant={
              compliance?.retencao_talentos.status === 'critico'
                ? 'destructive'
                : compliance?.retencao_talentos.status === 'atencao'
                ? 'default'
                : 'secondary'
            }
          >
            {compliance?.retencao_talentos.status === 'critico' && (
              <AlertTriangle className="h-3 w-3 mr-1" />
            )}
            {compliance?.retencao_talentos.cargos_criticos || 0} cargos críticos com risco alto
          </Badge>
        </div>

        <Button variant="outline" className="w-full">
          Ver Detalhes
        </Button>
      </CardContent>
    </Card>
  );
}

