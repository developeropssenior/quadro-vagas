/**
 * Componente de Previsão de Demanda (IA)
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useDemandForecast } from '@/hooks/useDemandForecast';
import { TrendingUp, TrendingDown, Minus, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const trendIcons = {
  alta: TrendingUp,
  crescente: TrendingUp,
  estavel: Minus,
  queda: TrendingDown,
};

const trendColors = {
  alta: 'text-success',
  crescente: 'text-info',
  estavel: 'text-muted-foreground',
  queda: 'text-danger',
};

export function DemandForecast() {
  const { data: previsoes, isLoading } = useDemandForecast();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Previsão de Demanda (IA)
            <span className="text-sm font-normal text-muted-foreground">
              Próximos 3 Meses
            </span>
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

  if (!previsoes || previsoes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Previsão de Demanda (IA)
            <span className="text-sm font-normal text-muted-foreground">
              Próximos 3 Meses
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Nenhuma previsão disponível no momento
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Previsão de Demanda (IA)
          <span className="text-sm font-normal text-muted-foreground">
            Próximos 3 Meses
          </span>
        </CardTitle>
        <CardDescription>
          Previsões baseadas em análise de IA dos últimos 12 meses
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="w-full">
          <div className="flex gap-4 pb-4">
            {previsoes.map((previsao) => {
              const TrendIcon = trendIcons[previsao.tendencia] || Minus;
              return (
                <div
                  key={previsao.cargo_id}
                  className="min-w-[200px] bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <h4 className="font-semibold text-sm">{previsao.cargo_nome}</h4>
                      <TrendIcon
                        className={cn('h-4 w-4', trendColors[previsao.tendencia])}
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            previsao.tendencia === 'alta'
                              ? 'default'
                              : previsao.tendencia === 'crescente'
                              ? 'secondary'
                              : 'outline'
                          }
                          className="text-xs"
                        >
                          {previsao.tendencia === 'alta' && 'Alta'}
                          {previsao.tendencia === 'crescente' && 'Crescente'}
                          {previsao.tendencia === 'estavel' && 'Estável'}
                          {previsao.tendencia === 'queda' && 'Queda'}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        +{previsao.vagas_previstas} vagas
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Próx. {previsao.periodo_fim.split('-')[1]} meses
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {previsao.confianca}% confiança
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

