/**
 * Componente de Timeline para rastreabilidade
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useQuery } from '@tanstack/react-query';
import { auditoriaService, type AuditoriaFilters } from '@/services/supabase/auditoria.service';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { RefreshCw, Download } from 'lucide-react';
import { useExport } from '@/hooks/useExport';
import { Loader2 } from 'lucide-react';

interface TimelineComponentProps {
  tabela?: string;
  registroId?: string;
  filters?: AuditoriaFilters;
  title?: string;
}

export function TimelineComponent({
  tabela,
  registroId,
  filters,
  title = 'Histórico de Alterações',
}: TimelineComponentProps) {
  const finalFilters: AuditoriaFilters = {
    ...filters,
    ...(tabela && { tabela }),
    ...(registroId && { registro_id: registroId }),
  };

  const { data: auditoria, isLoading } = useQuery({
    queryKey: ['auditoria', finalFilters],
    queryFn: () => auditoriaService.list(finalFilters, 100),
  });

  const exportMutation = useExport();

  const handleExport = async () => {
    if (!auditoria || auditoria.length === 0) return;

    const data = auditoria.map((a) => ({
      Data: format(new Date(a.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR }),
      Usuário: a.user_email || 'Sistema',
      Ação: a.acao,
      Tabela: a.tabela,
      Motivo: a.motivo || '',
    }));

    await exportMutation.mutateAsync({
      data,
      format: 'csv',
      columns: ['Data', 'Usuário', 'Ação', 'Tabela', 'Motivo'],
      options: {
        filename: `timeline_${new Date().toISOString().split('T')[0]}`,
      },
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Exportar Timeline
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Atualizar
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !auditoria || auditoria.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Nenhum histórico encontrado
          </div>
        ) : (
          <div className="space-y-4">
            {auditoria.map((item, index) => (
              <div key={item.id}>
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1" />
                    {index < auditoria.length - 1 && (
                      <div className="w-0.5 h-full bg-muted mt-2" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-medium text-foreground">
                          {format(new Date(item.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {item.user_email || 'Sistema'} - {item.acao}
                        </p>
                      </div>
                      <Badge variant="outline">{item.tabela}</Badge>
                    </div>
                    {item.motivo && (
                      <div className="mt-2 p-2 bg-muted rounded-md">
                        <p className="text-sm text-foreground">{item.motivo}</p>
                      </div>
                    )}
                    {item.dados_anteriores && item.dados_novos && (
                      <div className="mt-2 text-sm text-muted-foreground">
                        <p>
                          <span className="font-medium">Antes:</span>{' '}
                          {JSON.stringify(item.dados_anteriores)}
                        </p>
                        <p>
                          <span className="font-medium">Depois:</span>{' '}
                          {JSON.stringify(item.dados_novos)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                {index < auditoria.length - 1 && <Separator className="my-4" />}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

