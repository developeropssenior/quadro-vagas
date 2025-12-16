/**
 * Formulário de Normalização Efetivo para Previsto
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { normalizacaoEfetivoParaPrevistoSchema } from '@/lib/validations';
import { useMutation } from '@tanstack/react-query';
import { normalizacoesService } from '@/services/supabase/normalizacoes.service';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { NormalizacaoEfetivoParaPrevistoInput } from '@/types';

export function EfetivoParaPrevistoForm({ planoId }: { planoId: string }) {
  const { user } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<NormalizacaoEfetivoParaPrevistoInput>({
    resolver: zodResolver(normalizacaoEfetivoParaPrevistoSchema),
    defaultValues: {
      plano_id: planoId,
      tipo_controle: 'diario',
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: NormalizacaoEfetivoParaPrevistoInput) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return normalizacoesService.executeEfetivoParaPrevisto(
        data.data_historicos,
        data.data_geracao,
        data.tipo_controle,
        data.plano_id,
        user.id
      );
    },
    onSuccess: (result) => {
      toast.success(`Normalização concluída! ${result.total_alteracoes} alterações processadas.`);
      reset();
    },
    onError: (error: Error) => {
      toast.error(`Erro ao processar normalização: ${error.message}`);
    },
  });

  const onSubmit = (data: NormalizacaoEfetivoParaPrevistoInput) => {
    mutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>[1] EFETIVO PARA PREVISTO</CardTitle>
        <CardDescription>
          Apurar a quantidade de colaboradores alocados em cada posto e gravá-lo como quadro previsto
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="data_historicos">Data Históricos (dd/mm/aaaa)</Label>
            <Input
              id="data_historicos"
              type="date"
              {...register('data_historicos')}
              className={errors.data_historicos ? 'border-danger' : ''}
            />
            <p className="text-xs text-muted-foreground">
              Data para buscar os colaboradores alocados em cada posto
            </p>
            {errors.data_historicos && (
              <p className="text-xs text-danger">{errors.data_historicos.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="data_geracao">Data Geração (dd/mm/aaaa)</Label>
            <Input
              id="data_geracao"
              type="date"
              {...register('data_geracao')}
              className={errors.data_geracao ? 'border-danger' : ''}
            />
            <p className="text-xs text-muted-foreground">
              Data que será gravada no quadro previsto
            </p>
            {errors.data_geracao && (
              <p className="text-xs text-danger">{errors.data_geracao.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="tipo_controle">Tipo de Controle</Label>
            <select
              id="tipo_controle"
              {...register('tipo_controle')}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            >
              <option value="diario">Diário</option>
              <option value="competencia">Por Competência</option>
            </select>
            {errors.tipo_controle && (
              <p className="text-xs text-danger">{errors.tipo_controle.message}</p>
            )}
          </div>

          <Button type="submit" disabled={mutation.isPending} className="w-full">
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              'Processar Efetivo→Previsto'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

