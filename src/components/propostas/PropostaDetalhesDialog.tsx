/**
 * Dialog para visualizar detalhes completos de uma proposta
 */

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useProposta } from '@/hooks/usePropostas';
import { WorkflowVisual } from './WorkflowVisual';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface PropostaDetalhesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propostaId: string | null;
}

const tipoLabels: Record<string, string> = {
  inclusao: 'Inclusão de Posto',
  alteracao: 'Alteração de Vagas',
  exclusao: 'Exclusão de Posto',
  transferencia: 'Transferência',
};

const statusLabels: Record<string, string> = {
  rascunho: 'Rascunho',
  nivel_1: 'Nível 1 - Coordenação',
  nivel_2: 'Nível 2 - Gerente',
  nivel_3: 'Nível 3 - Diretor',
  rh: 'RH - Efetivação',
  aprovada: 'Aprovada',
  rejeitada: 'Rejeitada',
  efetivada: 'Efetivada',
};

const statusColors: Record<string, string> = {
  rascunho: 'bg-gray-500',
  nivel_1: 'bg-blue-500',
  nivel_2: 'bg-blue-600',
  nivel_3: 'bg-blue-700',
  rh: 'bg-purple-500',
  aprovada: 'bg-success',
  rejeitada: 'bg-danger',
  efetivada: 'bg-success',
};

export function PropostaDetalhesDialog({
  open,
  onOpenChange,
  propostaId,
}: PropostaDetalhesDialogProps) {
  const { data: proposta, isLoading } = useProposta(propostaId);

  if (!open) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalhes da Proposta #{proposta?.numero}</DialogTitle>
          <DialogDescription>
            Visualização completa da proposta e histórico de aprovações
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !proposta ? (
          <div className="text-center py-8 text-muted-foreground">
            Proposta não encontrada
          </div>
        ) : (
          <div className="space-y-6">
            {/* Cabeçalho */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">{proposta.descricao}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Criada em {format(new Date(proposta.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                </p>
              </div>
              <Badge className={cn(statusColors[proposta.status], 'text-white')}>
                {statusLabels[proposta.status] || proposta.status}
              </Badge>
            </div>

            <Separator />

            {/* Informações Básicas */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Tipo</p>
                <p className="text-foreground">{tipoLabels[proposta.tipo] || proposta.tipo}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Solicitante</p>
                <p className="text-foreground">
                  {proposta.solicitante?.email || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Posto de Trabalho</p>
                <p className="text-foreground">
                  {proposta.posto_trabalho
                    ? `${proposta.posto_trabalho.codigo} - ${proposta.posto_trabalho.nome}`
                    : 'N/A'}
                </p>
              </div>
              {proposta.tipo === 'transferencia' && proposta.posto_destino && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Posto Destino</p>
                  <p className="text-foreground">
                    {proposta.posto_destino.codigo} - {proposta.posto_destino.nome}
                  </p>
                </div>
              )}
              {proposta.tipo !== 'exclusao' && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Vagas Atuais</p>
                  <p className="text-foreground">{proposta.vagas_atuais}</p>
                </div>
              )}
              {proposta.tipo !== 'exclusao' && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Vagas Solicitadas</p>
                  <p className="text-foreground">{proposta.vagas_solicitadas}</p>
                </div>
              )}
              {proposta.tipo === 'transferencia' && proposta.quantidade_transferencia && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Quantidade Transferência
                  </p>
                  <p className="text-foreground">{proposta.quantidade_transferencia}</p>
                </div>
              )}
            </div>

            <Separator />

            {/* Detalhamento */}
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">Detalhamento</p>
              <p className="text-foreground whitespace-pre-wrap">{proposta.detalhamento}</p>
            </div>

            {proposta.impacto_orcamentario && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Impacto Orçamentário
                </p>
                <p className="text-foreground">{proposta.impacto_orcamentario}</p>
              </div>
            )}

            {proposta.analise_impacto && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Análise de Impacto</p>
                <p className="text-foreground whitespace-pre-wrap">{proposta.analise_impacto}</p>
              </div>
            )}

            {proposta.motivo_rejeicao && (
              <div className="p-4 bg-danger/10 rounded-md border border-danger/20">
                <p className="text-sm font-medium text-danger mb-2">Motivo da Rejeição</p>
                <p className="text-foreground">{proposta.motivo_rejeicao}</p>
              </div>
            )}

            <Separator />

            {/* Workflow */}
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-4">Histórico de Aprovações</p>
              {proposta.workflow && proposta.workflow.length > 0 ? (
                <WorkflowVisual workflow={proposta.workflow} statusAtual={proposta.status} />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Nenhum histórico de aprovação disponível
                </p>
              )}
            </div>

            {/* Datas */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t">
              {proposta.data_envio && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Data de Envio</p>
                  <p className="text-sm text-foreground">
                    {format(new Date(proposta.data_envio), 'dd/MM/yyyy', { locale: ptBR })}
                  </p>
                </div>
              )}
              {proposta.data_aprovacao && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Data de Aprovação</p>
                  <p className="text-sm text-foreground">
                    {format(new Date(proposta.data_aprovacao), 'dd/MM/yyyy', { locale: ptBR })}
                  </p>
                </div>
              )}
              {proposta.data_efetivacao && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Data de Efetivação</p>
                  <p className="text-sm text-foreground">
                    {format(new Date(proposta.data_efetivacao), 'dd/MM/yyyy', { locale: ptBR })}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

