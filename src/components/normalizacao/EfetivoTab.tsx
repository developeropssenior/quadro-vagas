/**
 * Tab de Normalização Quadro Efetivo
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { normalizacaoEfetivoSchema } from '@/lib/validations';
import { useMutation } from '@tanstack/react-query';
import { normalizacoesService } from '@/services/supabase/normalizacoes.service';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { NormalizacaoEfetivoInput } from '@/types';
import { useBusinessValidation } from '@/hooks/useBusinessValidation';
import { BusinessValidationDialog } from '@/components/validations/BusinessValidationDialog';

export function EfetivoTab() {
  const { user } = useAuth();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showValidationDialog, setShowValidationDialog] = useState(false);
  const { validateNormalization, validationResults } = useBusinessValidation();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<NormalizacaoEfetivoInput>({
    resolver: zodResolver(normalizacaoEfetivoSchema),
  });

  const planoId = watch('plano_id');

  // Buscar planos ativos
  const { data: planos, isLoading: planosLoading } = useQuery({
    queryKey: ['planos-ativos'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('planos_vagas')
        .select('id, nome, codigo')
        .eq('status', 'ativo')
        .order('nome', { ascending: true });

      if (error) {
        throw new Error(`Erro ao buscar planos: ${error.message}`);
      }

      return data || [];
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: NormalizacaoEfetivoInput) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return normalizacoesService.executeEfetivo(
        data.plano_id,
        data.periodo_inicial,
        data.periodo_final,
        user.id
      );
    },
    onSuccess: (result) => {
      toast.success(`Normalização concluída! ${result.total_alteracoes} alterações processadas.`);
      reset();
      setShowConfirmDialog(false);
    },
    onError: (error: Error) => {
      toast.error(`Erro ao processar normalização: ${error.message}`);
      setShowConfirmDialog(false);
    },
  });

  const onSubmit = async (data: NormalizacaoEfetivoInput) => {
    // V5: Validar período de normalização
    const validation = await validateNormalization(data.periodo_inicial, data.periodo_final);
    
    if (!validation.valid) {
      setShowValidationDialog(true);
      return;
    }
    
    setShowConfirmDialog(true);
  };

  const handleConfirm = () => {
    const formData = watch();
    mutation.mutate(formData);
  };

  if (planosLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Normalizar - Quadro Efetivo</CardTitle>
          <CardDescription>
            Gerar quadro efetivo com base no período informado
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Atenção</AlertTitle>
            <AlertDescription>
              Ao processar a normalização, o sistema irá primeiramente EXCLUIR os registros do
              Efetivo do período e, após, irá efetuar a Normalização em todo o período, com base
              nas datas em que houveram movimentações de colaboradores.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Este processo irá contar quantos colaboradores estão alocados em cada Posto de
              Trabalho, considerando as movimentações de pessoal (admissões, transferências,
              desligamentos) no período informado. As alterações nos históricos de local/centro
              de custo, cargo e turno dos colaboradores serão consideradas no período informado.
            </p>

            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Melhoria: A normalização agora processa TODOS os postos de trabalho dentro do
                período informado, independente da data de início do controle do posto.
              </AlertDescription>
            </Alert>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="plano_id">Plano de Vagas</Label>
              <select
                id="plano_id"
                {...register('plano_id')}
                className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background ${errors.plano_id ? 'border-danger' : ''}`}
              >
                <option value="">Selecione um plano</option>
                {planos?.map((plano) => (
                  <option key={plano.id} value={plano.id}>
                    {plano.nome} ({plano.codigo})
                  </option>
                ))}
              </select>
              {errors.plano_id && (
                <p className="text-xs text-danger">{errors.plano_id.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="periodo_inicial">Período Inicial (dd/mm/aaaa)</Label>
              <Input
                id="periodo_inicial"
                type="date"
                {...register('periodo_inicial')}
                className={errors.periodo_inicial ? 'border-danger' : ''}
              />
              <p className="text-xs text-muted-foreground">
                Data inicial para verificar as movimentações de pessoal e gerar o quadro efetivo.
              </p>
              {errors.periodo_inicial && (
                <p className="text-xs text-danger">{errors.periodo_inicial.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="periodo_final">Período Final (Opcional) (dd/mm/aaaa)</Label>
              <Input
                id="periodo_final"
                type="date"
                {...register('periodo_final')}
                className={errors.periodo_final ? 'border-danger' : ''}
              />
              <p className="text-xs text-muted-foreground">
                Data final para verificar as movimentações de pessoal. Quando não informado, o
                sistema verificará todas as movimentações após o período inicial.
              </p>
              {errors.periodo_final && (
                <p className="text-xs text-danger">{errors.periodo_final.message}</p>
              )}
            </div>

            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => reset()}>
                Limpar
              </Button>
              <Button type="submit" disabled={mutation.isPending} className="flex-1">
                {mutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  'Processar Normalização'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Dialog de Confirmação */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Normalização</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja processar a normalização? Isto apagará os dados do período
              {watch('periodo_inicial')} {watch('periodo_final') ? `até ${watch('periodo_final')}` : 'em diante'} antes de processar.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleConfirm} disabled={mutation.isPending}>
              {mutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processando...
                </>
              ) : (
                'Confirmar'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de Validação */}
      <BusinessValidationDialog
        open={showValidationDialog}
        onOpenChange={setShowValidationDialog}
        results={validationResults}
      />
    </>
  );
}

