/**
 * Hook para gerenciamento de Notificações
 * Com integração Real-time conforme PRD PARTE 4
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Notificacao } from '@/types';
import { notificationsService } from '@/services/platform/notifications.service';
import { useAuth } from './useAuth';
import { subscribeToNotifications, unsubscribe } from '@/integrations/supabase/realtime';
import { toast } from 'sonner';

export function useNotifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['notificacoes', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('notificacoes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        throw new Error(`Erro ao buscar notificações: ${error.message}`);
      }

      return (data || []) as Notificacao[];
    },
    enabled: !!user?.id,
  });

  // Configurar subscription real-time
  useEffect(() => {
    if (!user?.id) return;

    const channel = subscribeToNotifications(user.id, (payload) => {
      if (payload.eventType === 'INSERT') {
        // Invalidar queries para atualizar lista
        queryClient.invalidateQueries({ queryKey: ['notificacoes'] });
        
        // Mostrar toast para notificações importantes
        const notification = payload.new as Notificacao;
        if (notification.tipo === 'alerta_pcd' || notification.tipo === 'proposta_rejeitada') {
          toast.warning(notification.titulo, {
            description: notification.mensagem,
          });
        } else if (notification.tipo === 'proposta_efetivada' || notification.tipo === 'normalizacao_concluida') {
          toast.success(notification.titulo, {
            description: notification.mensagem,
          });
        } else {
          toast.info(notification.titulo, {
            description: notification.mensagem,
          });
        }
      } else if (payload.eventType === 'UPDATE') {
        // Atualizar quando notificação for marcada como lida
        queryClient.invalidateQueries({ queryKey: ['notificacoes'] });
      }
    });

    return () => {
      unsubscribe(channel);
    };
  }, [user?.id, queryClient]);

  return query;
}

export function useUnreadNotifications() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['notificacoes', 'unread', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('notificacoes')
        .select('*')
        .eq('user_id', user.id)
        .eq('lida', false)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Erro ao buscar notificações não lidas: ${error.message}`);
      }

      return (data || []) as Notificacao[];
    },
    enabled: !!user?.id,
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationsService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificacoes'] });
    },
    onError: (error: Error) => {
      console.error('Erro ao marcar notificação como lida:', error);
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async () => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }
      return notificationsService.markAllAsRead(user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificacoes'] });
    },
    onError: (error: Error) => {
      console.error('Erro ao marcar todas as notificações como lidas:', error);
    },
  });
}

