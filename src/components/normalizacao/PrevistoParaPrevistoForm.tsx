/**
 * Formulário de Normalização Previsto para Previsto
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { normalizacaoPrevistoParaPrevistoSchema } from '@/lib/validations';
import { useMutation } from '@tanstack/react-query';
import { normalizacoesService } from '@/services/supabase/normalizacoes.service';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { NormalizacaoPrevistoParaPrevistoInput } from '@/types';

export function PrevistoParaPrevistoForm({ planoId }: { planoId: string }) {
  const { user } = useAuth();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<NormalizacaoPrevistoParaPrevistoInput>({
    resolver: zodResolver(normalizacaoPrevistoParaPrevistoSchema),
    defaultValues: {
      plano_id: planoId,
      considerar_observacao: false,
    },
  });

  const considerarObservacao = watch('considerar_observacao');

  const mutation = useMutation({
    mutationFn: async (data: NormalizacaoPrevistoParaPrevistoInput) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return normalizacoesService.executePrevistoParaPrevisto(
        data.data_quadro,
        data.periodo_inicial,
        data.periodo_final,
        data.considerar_observacao,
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

  const onSubmit = (data: NormalizacaoPrevistoParaPrevistoInput) => {
    mutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>[2] PREVISTO PARA PREVISTO</CardTitle>
        <CardDescription>
          Replicar o quadro previsto de uma competência para um período de competências
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="data_quadro">Data Quadro (dd/mm/aaaa)</Label>
            <Input
              id="data_quadro"
              type="date"
              {...register('data_quadro')}
              className={errors.data_quadro ? 'border-danger' : ''}
            />
            <p className="text-xs text-muted-foreground">
              Data de onde será captado o quadro previsto que será replicado
            </p>
            {errors.data_quadro && (
              <p className="text-xs text-danger">{errors.data_quadro.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="periodo_inicial">Período Inicial (MM/AAAA)</Label>
            <Input
              id="periodo_inicial"
              placeholder="12/2025"
              {...register('periodo_inicial')}
              className={errors.periodo_inicial ? 'border-danger' : ''}
            />
            <p className="text-xs text-muted-foreground">
              Competência inicial para geração
            </p>
            {errors.periodo_inicial && (
              <p className="text-xs text-danger">{errors.periodo_inicial.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="periodo_final">Período Final (MM/AAAA)</Label>
            <Input
              id="periodo_final"
              placeholder="03/2026"
              {...register('periodo_final')}
              className={errors.periodo_final ? 'border-danger' : ''}
            />
            <p className="text-xs text-muted-foreground">
              Competência final para geração
            </p>
            {errors.periodo_final && (
              <p className="text-xs text-danger">{errors.periodo_final.message}</p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="considerar_observacao"
              {...register('considerar_observacao')}
              className="h-4 w-4 rounded border-primary"
            />
            <Label htmlFor="considerar_observacao" className="text-sm font-normal cursor-pointer">
              Considerar Observação
            </Label>
          </div>
          <p className="text-xs text-muted-foreground ml-6">
            Quando habilitada, as observações da Data do Quadro serão replicadas no período informado
          </p>

          <Button type="submit" disabled={mutation.isPending} className="w-full">
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              'Processar Previsto→Previsto'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

