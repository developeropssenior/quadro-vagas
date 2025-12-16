/**
 * Dialog para criar/editar proposta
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createPropostaSchema } from '@/lib/validations';
import {
  useCreateProposta,
  useUpdateProposta,
  useEnviarPropostaParaAprovacao,
  useProposta,
} from '@/hooks/usePropostas';
import { usePostos } from '@/hooks/usePostos';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import type { TipoProposta } from '@/types';

interface PropostaFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propostaId?: string | null;
  onSuccess?: () => void;
}

export function PropostaFormDialog({
  open,
  onOpenChange,
  propostaId,
  onSuccess,
}: PropostaFormDialogProps) {
  const isEditing = !!propostaId;
  const { data: proposta, isLoading: isLoadingProposta } = useProposta(propostaId);
  const { data: postos, isLoading: isLoadingPostos } = usePostos();
  const createPropostaMutation = useCreateProposta();
  const updatePropostaMutation = useUpdateProposta();
  const enviarMutation = useEnviarPropostaParaAprovacao();

  const [tipoProposta, setTipoProposta] = useState<TipoProposta>('inclusao');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<typeof createPropostaSchema._type>({
    resolver: zodResolver(createPropostaSchema),
    defaultValues: {
      tipo: 'inclusao',
      descricao: '',
      detalhamento: '',
      plano_id: '',
      posto_trabalho_id: '',
      vagas_solicitadas: 0,
      quantidade_transferencia: undefined,
      impacto_orcamentario: '',
      analise_impacto: '',
    },
  });

  const watchedTipo = watch('tipo');
  const watchedPostoId = watch('posto_trabalho_id');
  const watchedPlanoId = watch('plano_id');

  // Buscar vagas atuais quando posto é selecionado
  useEffect(() => {
    if (watchedPostoId && watchedPlanoId && postos) {
      const posto = postos.find(p => p.id === watchedPostoId);
      if (posto) {
        // Buscar vagas previstas do posto usando o serviço
        const loadVagasPrevistas = async () => {
          try {
            const { postosService } = await import('@/services/supabase/postos.service');
            const vagasPrevistas = await postosService.getVagasPrevistas(watchedPostoId);
            setValue('vagas_solicitadas', vagasPrevistas || 0);
          } catch (error) {
            // Se falhar, usar valor do posto se disponível
            setValue('vagas_solicitadas', posto.vagas_previstas || 0);
            // Em produção, usar sistema de logging ao invés de console.error
            if (import.meta.env.DEV) {
              console.error('Erro ao buscar vagas previstas:', error);
            }
          }
        };
        
        loadVagasPrevistas();
      }
    }
  }, [watchedPostoId, watchedPlanoId, postos, setValue]);

  useEffect(() => {
    setTipoProposta(watchedTipo);
  }, [watchedTipo]);

  useEffect(() => {
    if (open) {
      if (isEditing && proposta) {
        reset({
          tipo: proposta.tipo,
          descricao: proposta.descricao,
          detalhamento: proposta.detalhamento,
          plano_id: proposta.plano_id,
          posto_trabalho_id: proposta.posto_trabalho_id,
          posto_destino_id: proposta.posto_destino_id,
          vagas_solicitadas: proposta.vagas_solicitadas,
          quantidade_transferencia: proposta.quantidade_transferencia,
          impacto_orcamentario: proposta.impacto_orcamentario || '',
          analise_impacto: proposta.analise_impacto || '',
        });
        setTipoProposta(proposta.tipo);
      } else {
        reset({
          tipo: 'inclusao',
          descricao: '',
          detalhamento: '',
          plano_id: '',
          posto_trabalho_id: '',
          vagas_solicitadas: 0,
          quantidade_transferencia: undefined,
          impacto_orcamentario: '',
          analise_impacto: '',
        });
        setTipoProposta('inclusao');
      }
    }
  }, [open, isEditing, proposta, reset]);

  const onSubmit = async (data: typeof createPropostaSchema._type) => {
    try {
      if (isEditing && propostaId) {
        await updatePropostaMutation.mutateAsync({
          id: propostaId,
          updates: data,
        });
        toast.success('Proposta atualizada com sucesso!');
      } else {
        await createPropostaMutation.mutateAsync(data);
        toast.success('Proposta criada com sucesso!');
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error(`Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  };

  const handleEnviarAprovacao = async () => {
    if (!propostaId) {
      toast.error('Salve a proposta antes de enviar para aprovação');
      return;
    }

    try {
      await enviarMutation.mutateAsync(propostaId);
      toast.success('Proposta enviada para aprovação!');
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error(`Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  };

  const isRascunho = proposta?.status === 'rascunho';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Proposta' : 'Nova Proposta'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Edite os detalhes da proposta. Apenas propostas em rascunho podem ser editadas.'
              : 'Crie uma nova proposta de alteração no quadro de vagas.'}
          </DialogDescription>
        </DialogHeader>

        {(isLoadingProposta && isEditing) || isLoadingPostos ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="tipo" className="text-right">
                Tipo de Proposta
              </Label>
              <Select
                onValueChange={(value: TipoProposta) => {
                  setValue('tipo', value, { shouldValidate: true });
                  setTipoProposta(value);
                }}
                value={watchedTipo}
                disabled={isSubmitting || (isEditing && !isRascunho)}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inclusao">Inclusão de Posto</SelectItem>
                  <SelectItem value="alteracao">Alteração de Vagas</SelectItem>
                  <SelectItem value="exclusao">Exclusão de Posto</SelectItem>
                  <SelectItem value="transferencia">Transferência</SelectItem>
                </SelectContent>
              </Select>
              {errors.tipo && (
                <p className="col-span-4 text-right text-sm text-danger">{errors.tipo.message}</p>
              )}
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="descricao" className="text-right">
                Descrição
              </Label>
              <Input
                id="descricao"
                {...register('descricao')}
                className="col-span-3"
                disabled={isSubmitting || (isEditing && !isRascunho)}
                placeholder="Ex: Adicionar 2 vagas para Dev Pleno"
              />
              {errors.descricao && (
                <p className="col-span-4 text-right text-sm text-danger">{errors.descricao.message}</p>
              )}
            </div>

            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="detalhamento" className="text-right pt-2">
                Detalhamento
              </Label>
              <Textarea
                id="detalhamento"
                {...register('detalhamento')}
                className="col-span-3"
                rows={4}
                disabled={isSubmitting || (isEditing && !isRascunho)}
                placeholder="Justificativa detalhada da alteração..."
              />
              {errors.detalhamento && (
                <p className="col-span-4 text-right text-sm text-danger">{errors.detalhamento.message}</p>
              )}
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="plano_id" className="text-right">
                Plano
              </Label>
              <Input
                id="plano_id"
                {...register('plano_id')}
                className="col-span-3"
                disabled={isSubmitting || (isEditing && !isRascunho)}
                placeholder="ID do plano"
              />
              {errors.plano_id && (
                <p className="col-span-4 text-right text-sm text-danger">{errors.plano_id.message}</p>
              )}
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="posto_trabalho_id" className="text-right">
                Posto de Trabalho
              </Label>
              <Select
                onValueChange={(value) => setValue('posto_trabalho_id', value, { shouldValidate: true })}
                value={watchedPostoId}
                disabled={isSubmitting || (isEditing && !isRascunho)}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Selecione o posto" />
                </SelectTrigger>
                <SelectContent>
                  {postos?.map((posto) => (
                    <SelectItem key={posto.id} value={posto.id}>
                      {posto.codigo} - {posto.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.posto_trabalho_id && (
                <p className="col-span-4 text-right text-sm text-danger">{errors.posto_trabalho_id.message}</p>
              )}
            </div>

            {tipoProposta !== 'exclusao' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="vagas_solicitadas" className="text-right">
                  Vagas Solicitadas
                </Label>
                <Input
                  id="vagas_solicitadas"
                  type="number"
                  {...register('vagas_solicitadas', { valueAsNumber: true })}
                  className="col-span-3"
                  disabled={isSubmitting || (isEditing && !isRascunho)}
                />
                {errors.vagas_solicitadas && (
                  <p className="col-span-4 text-right text-sm text-danger">
                    {errors.vagas_solicitadas.message}
                  </p>
                )}
              </div>
            )}

            {tipoProposta === 'transferencia' && (
              <>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="posto_destino_id" className="text-right">
                    Posto Destino
                  </Label>
                  <Select
                    onValueChange={(value) =>
                      setValue('posto_destino_id', value, { shouldValidate: true })
                    }
                    value={watch('posto_destino_id')}
                    disabled={isSubmitting || (isEditing && !isRascunho)}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione o posto destino" />
                    </SelectTrigger>
                    <SelectContent>
                      {postos
                        ?.filter((p) => p.id !== watchedPostoId)
                        .map((posto) => (
                          <SelectItem key={posto.id} value={posto.id}>
                            {posto.codigo} - {posto.nome}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {errors.posto_destino_id && (
                    <p className="col-span-4 text-right text-sm text-danger">
                      {errors.posto_destino_id.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="quantidade_transferencia" className="text-right">
                    Quantidade Transferência
                  </Label>
                  <Input
                    id="quantidade_transferencia"
                    type="number"
                    {...register('quantidade_transferencia', { valueAsNumber: true })}
                    className="col-span-3"
                    disabled={isSubmitting || (isEditing && !isRascunho)}
                  />
                  {errors.quantidade_transferencia && (
                    <p className="col-span-4 text-right text-sm text-danger">
                      {errors.quantidade_transferencia.message}
                    </p>
                  )}
                </div>
              </>
            )}

            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="impacto_orcamentario" className="text-right pt-2">
                Impacto Orçamentário
              </Label>
              <Input
                id="impacto_orcamentario"
                {...register('impacto_orcamentario')}
                className="col-span-3"
                disabled={isSubmitting || (isEditing && !isRascunho)}
                placeholder="Ex: R$ 15.000/mês"
              />
              {errors.impacto_orcamentario && (
                <p className="col-span-4 text-right text-sm text-danger">
                  {errors.impacto_orcamentario.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="analise_impacto" className="text-right pt-2">
                Análise de Impacto
              </Label>
              <Textarea
                id="analise_impacto"
                {...register('analise_impacto')}
                className="col-span-3"
                rows={3}
                disabled={isSubmitting || (isEditing && !isRascunho)}
                placeholder="Como esta alteração afeta outras áreas..."
              />
              {errors.analise_impacto && (
                <p className="col-span-4 text-right text-sm text-danger">
                  {errors.analise_impacto.message}
                </p>
              )}
            </div>

            <DialogFooter className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                Cancelar
              </Button>
              {isEditing && isRascunho && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleEnviarAprovacao}
                  disabled={isSubmitting || enviarMutation.isPending}
                >
                  {enviarMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Enviar para Aprovação
                </Button>
              )}
              <Button type="submit" disabled={isSubmitting || (isEditing && !isRascunho)}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? 'Salvar Alterações' : 'Criar Proposta'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

