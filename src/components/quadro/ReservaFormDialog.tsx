/**
 * Dialog para criar/editar Reserva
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createVagaReservadaSchema } from '@/lib/validations';
import { useCreateReserva, useUpdateReserva } from '@/hooks/useReservas';
import { Loader2 } from 'lucide-react';
import type { VagaReservada } from '@/services/supabase/reservas.service';
import type { CreateVagaReservadaInput, UpdateVagaReservadaInput } from '@/services/supabase/reservas.service';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { usePostos } from '@/hooks/usePostos';

interface ReservaFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reserva?: VagaReservada | null;
}

export function ReservaFormDialog({ open, onOpenChange, reserva }: ReservaFormDialogProps) {
  const isEditing = !!reserva;
  const createMutation = useCreateReserva();
  const updateMutation = useUpdateReserva();

  const { data: postos } = usePostos({ ativo: true });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<CreateVagaReservadaInput>({
    resolver: zodResolver(createVagaReservadaSchema),
    defaultValues: reserva
      ? {
          posto_trabalho_id: reserva.posto_trabalho_id,
          quantidade: reserva.quantidade,
          motivo: reserva.motivo,
          data_reserva: reserva.data_reserva,
          data_expiracao: reserva.data_expiracao,
          status: reserva.status,
        }
      : {
          quantidade: 1,
          motivo: '',
          status: 'reservada',
        },
  });

  const postoId = watch('posto_trabalho_id');

  const onSubmit = (data: CreateVagaReservadaInput) => {
    if (isEditing && reserva) {
      const updateData: UpdateVagaReservadaInput = {
        quantidade: data.quantidade,
        motivo: data.motivo,
        data_expiracao: data.data_expiracao,
        status: data.status,
      };
      updateMutation.mutate(
        { id: reserva.id, input: updateData },
        {
          onSuccess: () => {
            reset();
            onOpenChange(false);
          },
        }
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          reset();
          onOpenChange(false);
        },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Reserva' : 'Nova Reserva'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Edite as informações da reserva'
              : 'Reserve vagas para um processo seletivo ou outra finalidade'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="posto_trabalho_id">Posto de Trabalho *</Label>
            <select
              id="posto_trabalho_id"
              {...register('posto_trabalho_id')}
              disabled={isEditing}
              className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background ${
                errors.posto_trabalho_id ? 'border-danger' : ''
              }`}
            >
              <option value="">Selecione um posto</option>
              {postos?.map((posto) => (
                <option key={posto.id} value={posto.id}>
                  {posto.codigo} - {posto.nome}
                </option>
              ))}
            </select>
            {errors.posto_trabalho_id && (
              <p className="text-xs text-danger">{errors.posto_trabalho_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantidade">Quantidade *</Label>
            <Input
              id="quantidade"
              type="number"
              min="1"
              {...register('quantidade', { valueAsNumber: true })}
              className={errors.quantidade ? 'border-danger' : ''}
            />
            {errors.quantidade && (
              <p className="text-xs text-danger">{errors.quantidade.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="motivo">Motivo *</Label>
            <Textarea
              id="motivo"
              {...register('motivo')}
              className={errors.motivo ? 'border-danger' : ''}
              placeholder="Ex: Processo seletivo em andamento"
              rows={3}
            />
            {errors.motivo && <p className="text-xs text-danger">{errors.motivo.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="data_reserva">Data Reserva</Label>
            <Input
              id="data_reserva"
              type="date"
              {...register('data_reserva')}
              className={errors.data_reserva ? 'border-danger' : ''}
            />
            {errors.data_reserva && (
              <p className="text-xs text-danger">{errors.data_reserva.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="data_expiracao">Data Expiração (Opcional)</Label>
            <Input
              id="data_expiracao"
              type="date"
              {...register('data_expiracao')}
              className={errors.data_expiracao ? 'border-danger' : ''}
            />
            {errors.data_expiracao && (
              <p className="text-xs text-danger">{errors.data_expiracao.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              {...register('status')}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            >
              <option value="reservada">Reservada</option>
              <option value="aberta">Aberta</option>
              <option value="ocupada">Ocupada</option>
              <option value="bloqueada">Bloqueada</option>
            </select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              {isEditing ? 'Salvar Alterações' : 'Criar Reserva'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

