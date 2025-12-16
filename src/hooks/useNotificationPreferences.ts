/**
 * Hook para gerenciar preferências de notificação
 * Conforme PRD PARTE 5 - Platform Notifications
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsService, type NotificationPreferences } from '@/services/platform/notifications.service';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export function useNotificationPreferences() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['notification-preferences', user?.id],
    queryFn: () => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return notificationsService.getNotificationPreferences(user.id);
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000, // Cache por 5 minutos
  });
}

export function useUpdateNotificationPreferences() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (preferences: NotificationPreferences) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return notificationsService.updateNotificationPreferences(user.id, preferences);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-preferences'] });
      toast.success('Preferências de notificação atualizadas');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar preferências: ${error.message}`);
    },
  });
}

