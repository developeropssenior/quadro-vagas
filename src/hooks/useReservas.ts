/**
 * Hook para gerenciamento de Vagas Reservadas
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  reservasService,
  type CreateVagaReservadaInput,
  type UpdateVagaReservadaInput,
} from '@/services/supabase/reservas.service';
import { toast } from 'sonner';
import { useAuth } from './useAuth';

export function useReservas() {
  return useQuery({
    queryKey: ['reservas'],
    queryFn: () => reservasService.list(),
  });
}

export function useReserva(id: string) {
  return useQuery({
    queryKey: ['reservas', id],
    queryFn: () => reservasService.getById(id),
    enabled: !!id,
  });
}

export function useCreateReserva() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (input: CreateVagaReservadaInput) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return reservasService.create(input, user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservas'] });
      queryClient.invalidateQueries({ queryKey: ['postos'] });
      toast.success('Reserva criada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar reserva: ${error.message}`);
    },
  });
}

export function useUpdateReserva() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateVagaReservadaInput }) =>
      reservasService.update(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reservas'] });
      queryClient.invalidateQueries({ queryKey: ['reservas', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['postos'] });
      toast.success('Reserva atualizada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar reserva: ${error.message}`);
    },
  });
}

export function useDeleteReserva() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => reservasService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservas'] });
      queryClient.invalidateQueries({ queryKey: ['postos'] });
      toast.success('Reserva removida com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao remover reserva: ${error.message}`);
    },
  });
}

