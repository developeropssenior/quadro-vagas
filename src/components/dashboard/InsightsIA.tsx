/**
 * Componente de Insights e Recomendações de IA
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Brain, DollarSign, Clock, Globe, Bookmark, Eye } from 'lucide-react';
import { useInsightsIA } from '@/hooks/useInsightsIA';
import { Loader2 } from 'lucide-react';

const insightIcons: Record<string, typeof Brain> = {
  previsao_demanda: Brain,
  analise_competitividade: DollarSign,
  recomendacao: Clock,
  default: Brain,
};

export function InsightsIA() {
  const { data: insights, isLoading } = useInsightsIA({ limit: 4 });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Insights & Recomendações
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

  if (!insights || insights.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Insights & Recomendações
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Nenhum insight disponível no momento
          </p>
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
              <Brain className="h-5 w-5" />
              Insights & Recomendações
            </CardTitle>
            <CardDescription>
              Análises inteligentes e recomendações acionáveis
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4 mr-2" />
              Ver Todas
            </Button>
            <Button variant="ghost" size="sm">
              <Bookmark className="h-4 w-4 mr-2" />
              Favoritos
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map((insight) => {
            const Icon = insightIcons[insight.tipo_insight] || insightIcons.default;
            const dados = insight.dados as Record<string, unknown>;

            return (
              <Accordion key={insight.id} type="single" collapsible className="w-full">
                <AccordionItem value={insight.id} className="border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-start gap-3 w-full">
                      <div className="p-2 bg-primary/10 rounded-lg mt-1">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">
                            {dados.titulo as string || 'Insight'}
                          </span>
                          {insight.confianca && (
                            <Badge variant="outline" className="text-xs">
                              {insight.confianca}% confiança
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {dados.descricao as string || 'Sem descrição'}
                        </p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pt-2 space-y-2">
                      <p className="text-sm text-muted-foreground">
                        {dados.detalhes as string || 'Sem detalhes disponíveis'}
                      </p>
                      <Button variant="outline" size="sm" className="w-full">
                        Ver Detalhes
                      </Button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

