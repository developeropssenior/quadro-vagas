/**
 * Componente visual para exibir timeline do workflow de aprovação
 */

import { CheckCircle2, Clock, XCircle, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PropostaWorkflow, NivelAprovacao } from '@/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface WorkflowVisualProps {
  workflow: PropostaWorkflow[];
  statusAtual: string;
  className?: string;
}

const nivelLabels: Record<NivelAprovacao | 'rh' | 'solicitante', string> = {
  solicitante: 'Solicitante',
  nivel_1: 'Nível 1 - Coordenação',
  nivel_2: 'Nível 2 - Gerente',
  nivel_3: 'Nível 3 - Diretor',
  rh: 'RH - Efetivação',
};

export function WorkflowVisual({ workflow, statusAtual, className }: WorkflowVisualProps) {
  // Definir ordem dos níveis
  const niveis: Array<NivelAprovacao | 'rh' | 'solicitante'> = [
    'solicitante',
    'nivel_1',
    'nivel_2',
    'nivel_3',
    'rh',
  ];

  // Mapear workflow por nível
  const workflowPorNivel = workflow.reduce((acc, wf) => {
    acc[wf.nivel] = wf;
    return acc;
  }, {} as Record<string, PropostaWorkflow>);

  // Determinar status de cada nível
  const getStatusNivel = (nivel: string) => {
    const wf = workflowPorNivel[nivel];
    if (!wf) {
      // Verificar se já passou deste nível
      const nivelIndex = niveis.indexOf(nivel as any);
      const statusIndex = niveis.indexOf(statusAtual as any);
      if (statusIndex > nivelIndex) {
        return 'completed';
      }
      if (statusAtual === nivel) {
        return 'current';
      }
      return 'pending';
    }

    if (wf.acao === 'aprovado') {
      return 'completed';
    }
    if (wf.acao === 'rejeitado') {
      return 'rejected';
    }
    if (wf.acao === 'aguardando') {
      return 'current';
    }
    return 'pending';
  };

  return (
    <div className={cn('space-y-4', className)}>
      {niveis.map((nivel, index) => {
        const status = getStatusNivel(nivel);
        const wf = workflowPorNivel[nivel];
        const isLast = index === niveis.length - 1;

        return (
          <div key={nivel} className="flex items-start gap-4">
            {/* Ícone de status */}
            <div className="flex flex-col items-center">
              {status === 'completed' && (
                <div className="rounded-full bg-success p-1.5">
                  <CheckCircle2 className="h-5 w-5 text-success-foreground" />
                </div>
              )}
              {status === 'rejected' && (
                <div className="rounded-full bg-danger p-1.5">
                  <XCircle className="h-5 w-5 text-danger-foreground" />
                </div>
              )}
              {status === 'current' && (
                <div className="rounded-full bg-primary p-1.5">
                  <Clock className="h-5 w-5 text-primary-foreground animate-pulse" />
                </div>
              )}
              {status === 'pending' && (
                <div className="rounded-full bg-muted p-1.5">
                  <Circle className="h-5 w-5 text-muted-foreground" />
                </div>
              )}

              {!isLast && (
                <div
                  className={cn(
                    'w-0.5 h-12 mt-2',
                    status === 'completed' ? 'bg-success' : 'bg-muted'
                  )}
                />
              )}
            </div>

            {/* Conteúdo */}
            <div className="flex-1 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{nivelLabels[nivel]}</p>
                  {wf && (
                    <p className="text-sm text-muted-foreground">
                      {wf.aprovador_id || 'Sistema'}
                      {wf.data_acao && (
                        <> - {format(new Date(wf.data_acao), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}</>
                      )}
                    </p>
                  )}
                  {status === 'current' && !wf && (
                    <p className="text-sm text-primary">Aguardando sua aprovação</p>
                  )}
                  {status === 'pending' && (
                    <p className="text-sm text-muted-foreground">Pendente</p>
                  )}
                </div>
              </div>

              {wf?.comentario && (
                <div className="mt-2 p-2 bg-muted rounded-md">
                  <p className="text-sm text-foreground">{wf.comentario}</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

