/**
 * Dialog para aprovar/rejeitar proposta
 */

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useProposta, useAprovarProposta, useRejeitarProposta } from '@/hooks/usePropostas';
import { WorkflowVisual } from './WorkflowVisual';
import { Loader2, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type { NivelAprovacao } from '@/types';

interface AprovacaoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propostaId: string | null;
  nivel: NivelAprovacao;
  onSuccess?: () => void;
}

export function AprovacaoDialog({
  open,
  onOpenChange,
  propostaId,
  nivel,
  onSuccess,
}: AprovacaoDialogProps) {
  const { data: proposta, isLoading } = useProposta(propostaId);
  const aprovarMutation = useAprovarProposta();
  const rejeitarMutation = useRejeitarProposta();

  const [comentario, setComentario] = useState('');
  const [motivoRejeicao, setMotivoRejeicao] = useState('');
  const [acao, setAcao] = useState<'aprovar' | 'rejeitar' | 'aguardar' | null>(null);

  const handleAprovar = async () => {
    if (!propostaId) return;

    try {
      await aprovarMutation.mutateAsync({
        id: propostaId,
        nivel,
        comentario: comentario || undefined,
      });
      setComentario('');
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      // Error já tratado no hook
    }
  };

  const handleRejeitar = async () => {
    if (!propostaId || !motivoRejeicao.trim()) {
      toast.error('Motivo da rejeição é obrigatório');
      return;
    }

    try {
      await rejeitarMutation.mutateAsync({
        id: propostaId,
        nivel,
        motivo: motivoRejeicao,
      });
      setMotivoRejeicao('');
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      // Error já tratado no hook
    }
  };

  const nivelLabels: Record<NivelAprovacao | 'rh', string> = {
    nivel_1: 'Nível 1 - Coordenação',
    nivel_2: 'Nível 2 - Gerente',
    nivel_3: 'Nível 3 - Diretor',
    rh: 'RH - Efetivação',
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Aprovar Proposta #{proposta?.numero}</DialogTitle>
          <DialogDescription>
            Você está aprovando no {nivelLabels[nivel] || nivel}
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
            {/* Resumo da Proposta */}
            <div className="space-y-2">
              <h4 className="font-semibold">Resumo da Proposta</h4>
              <div className="p-4 bg-muted rounded-md space-y-2">
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Tipo: </span>
                  <span className="text-foreground">
                    {proposta.tipo === 'inclusao'
                      ? 'Inclusão de Vaga'
                      : proposta.tipo === 'alteracao'
                        ? 'Alteração de Vagas'
                        : proposta.tipo === 'exclusao'
                          ? 'Exclusão de Posto'
                          : 'Transferência'}
                  </span>
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Descrição: </span>
                  <span className="text-foreground">{proposta.descricao}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Justificativa: </span>
                  <p className="text-foreground text-sm mt-1">{proposta.detalhamento}</p>
                </div>
                {proposta.impacto_orcamentario && (
                  <div>
                    <span className="text-sm font-medium text-muted-foreground">
                      Impacto Orçamentário:{' '}
                    </span>
                    <span className="text-foreground">{proposta.impacto_orcamentario}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Fluxo Atual */}
            <div className="space-y-2">
              <h4 className="font-semibold">Fluxo Atual</h4>
              {proposta.workflow && proposta.workflow.length > 0 ? (
                <WorkflowVisual workflow={proposta.workflow} statusAtual={proposta.status} />
              ) : (
                <p className="text-sm text-muted-foreground">Nenhum histórico disponível</p>
              )}
            </div>

            {/* Comentário */}
            {acao !== 'rejeitar' && (
              <div className="space-y-2">
                <Label htmlFor="comentario">Seu Comentário (Opcional)</Label>
                <Textarea
                  id="comentario"
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  rows={4}
                  placeholder="Escreva seu parecer aqui..."
                  disabled={aprovarMutation.isPending || rejeitarMutation.isPending}
                />
              </div>
            )}

            {/* Motivo da Rejeição */}
            {acao === 'rejeitar' && (
              <div className="space-y-2">
                <Label htmlFor="motivo">Motivo da Rejeição *</Label>
                <Textarea
                  id="motivo"
                  value={motivoRejeicao}
                  onChange={(e) => setMotivoRejeicao(e.target.value)}
                  rows={4}
                  placeholder="Explique o motivo da rejeição..."
                  disabled={rejeitarMutation.isPending}
                  className="border-danger"
                />
                <p className="text-sm text-muted-foreground">
                  Este motivo será enviado ao solicitante
                </p>
              </div>
            )}

            <DialogFooter className="flex gap-2 sm:gap-0">
              {acao === null && (
                <>
                  <Button
                    variant="destructive"
                    onClick={() => setAcao('rejeitar')}
                    disabled={aprovarMutation.isPending || rejeitarMutation.isPending}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Rejeitar
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      // Aguardar - apenas fecha o dialog sem ação
                      onOpenChange(false);
                    }}
                    disabled={aprovarMutation.isPending || rejeitarMutation.isPending}
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Aguardar
                  </Button>
                  <Button
                    onClick={() => setAcao('aprovar')}
                    disabled={aprovarMutation.isPending || rejeitarMutation.isPending}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Aprovar
                  </Button>
                </>
              )}

              {acao === 'aprovar' && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setAcao(null)}
                    disabled={aprovarMutation.isPending}
                  >
                    Voltar
                  </Button>
                  <Button
                    onClick={handleAprovar}
                    disabled={aprovarMutation.isPending}
                  >
                    {aprovarMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Confirmar Aprovação
                  </Button>
                </>
              )}

              {acao === 'rejeitar' && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setAcao(null);
                      setMotivoRejeicao('');
                    }}
                    disabled={rejeitarMutation.isPending}
                  >
                    Voltar
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleRejeitar}
                    disabled={rejeitarMutation.isPending || !motivoRejeicao.trim()}
                  >
                    {rejeitarMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Confirmar Rejeição
                  </Button>
                </>
              )}
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

