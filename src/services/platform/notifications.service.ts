/**
 * Serviço de Notificações - Senior X Platform
 * 
 * Interface para envio de notificações multicanal (email, SMS, in-app, push).
 * Pode ser facilmente substituída por implementação real.
 */

import type { NotificationPayload } from './types';
import { supabase } from '@/integrations/supabase/client';

export interface NotificationChannelPreferences {
  enabled: boolean;
  frequency: 'immediate' | 'daily' | 'weekly';
}

export interface NotificationTypePreferences {
  [key: string]: boolean; // ex: "proposta.created": true
}

export interface NotificationPreferences {
  channels: {
    email: NotificationChannelPreferences;
    sms: NotificationChannelPreferences;
    inapp: NotificationChannelPreferences;
  };
  notification_types: NotificationTypePreferences;
}

export interface INotificationsService {
  sendEmail(payload: NotificationPayload): Promise<{ success: boolean; error?: Error }>;
  sendSMS(payload: NotificationPayload): Promise<{ success: boolean; error?: Error }>;
  sendInApp(payload: NotificationPayload): Promise<{ success: boolean; error?: Error }>;
  sendPush(payload: NotificationPayload): Promise<{ success: boolean; error?: Error }>;
  markAsRead(notificationId: string): Promise<{ success: boolean; error?: Error }>;
  markAllAsRead(userId: string): Promise<{ success: boolean; error?: Error }>;
  getNotificationPreferences(userId: string): Promise<NotificationPreferences>;
  updateNotificationPreferences(userId: string, preferences: NotificationPreferences): Promise<{ success: boolean; error?: Error }>;
}

/**
 * Implementação Mockada com persistência no Supabase
 * Substituir por chamada real à Platform X Notifications API
 */
class MockNotificationsService implements INotificationsService {
  async sendEmail(payload: NotificationPayload): Promise<{ success: boolean; error?: Error }> {
    try {
      // Em produção, chamaria Platform X Notifications API
      // Por enquanto, apenas cria notificação in-app também
      await this.sendInApp(payload);
      
      // Simular envio de email (mock)
      // Em produção, remover console.log e usar sistema de logging
      if (import.meta.env.DEV) {
        console.log('[Mock] Email enviado:', payload);
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error as Error };
    }
  }

  async sendSMS(payload: NotificationPayload): Promise<{ success: boolean; error?: Error }> {
    try {
      // Em produção, chamaria Platform X Notifications API
      // Em produção, remover console.log e usar sistema de logging
      if (import.meta.env.DEV) {
        console.log('[Mock] SMS enviado:', payload);
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error as Error };
    }
  }

  async sendInApp(payload: NotificationPayload): Promise<{ success: boolean; error?: Error }> {
    try {
      // Salvar notificação no banco de dados
      const { error } = await supabase.from('notificacoes').insert({
        user_id: payload.user_id,
        tipo: payload.tipo === 'in_app' ? 'in_app' : payload.tipo,
        titulo: payload.titulo,
        mensagem: payload.mensagem,
        link: payload.link,
        metadata: payload.metadata || {},
        status: 'pendente',
        lida: false,
        data_envio: new Date().toISOString(),
      });

      if (error) {
        throw error;
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error as Error };
    }
  }

  async sendPush(payload: NotificationPayload): Promise<{ success: boolean; error?: Error }> {
    try {
      // Em produção, chamaria Platform X Notifications API para push
      // Por enquanto, apenas cria notificação in-app
      await this.sendInApp(payload);
      
      // Em produção, remover console.log e usar sistema de logging
      if (import.meta.env.DEV) {
        console.log('[Mock] Push notification enviado:', payload);
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error as Error };
    }
  }

  async markAsRead(notificationId: string): Promise<{ success: boolean; error?: Error }> {
    try {
      const { error } = await supabase
        .from('notificacoes')
        .update({
          lida: true,
          data_leitura: new Date().toISOString(),
        })
        .eq('id', notificationId);

      if (error) {
        throw error;
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error as Error };
    }
  }

  async markAllAsRead(userId: string): Promise<{ success: boolean; error?: Error }> {
    try {
      const { error } = await supabase
        .from('notificacoes')
        .update({
          lida: true,
          data_leitura: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .eq('lida', false);

      if (error) {
        throw error;
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error as Error };
    }
  }

  /**
   * Busca preferências de notificação do usuário
   * Conforme PRD PARTE 5 - Platform Notifications
   */
  async getNotificationPreferences(userId: string): Promise<NotificationPreferences> {
    try {
      // Buscar preferências do Supabase (tabela user_preferences ou similar)
      // Por enquanto, usar preferências padrão
      const { data, error } = await supabase
        .from('user_preferences')
        .select('notification_preferences')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        // Erro diferente de "não encontrado"
        throw error;
      }

      if (data?.notification_preferences) {
        return data.notification_preferences as NotificationPreferences;
      }

      // Retornar preferências padrão
      return {
        channels: {
          email: { enabled: true, frequency: 'immediate' },
          sms: { enabled: false, frequency: 'immediate' },
          inapp: { enabled: true, frequency: 'immediate' },
        },
        notification_types: {
          'proposta.created': true,
          'proposta.approved': true,
          'proposta.rejected': true,
          'proposta.efetivada': true,
          'normalizacao.completed': true,
          'alert.pcd': true,
        },
      };
    } catch (error) {
      console.error('Erro ao buscar preferências:', error);
      // Retornar preferências padrão em caso de erro
      return {
        channels: {
          email: { enabled: true, frequency: 'immediate' },
          sms: { enabled: false, frequency: 'immediate' },
          inapp: { enabled: true, frequency: 'immediate' },
        },
        notification_types: {
          'proposta.created': true,
          'proposta.approved': true,
          'proposta.rejected': true,
          'proposta.efetivada': true,
          'normalizacao.completed': true,
          'alert.pcd': true,
        },
      };
    }
  }

  /**
   * Atualiza preferências de notificação do usuário
   * Conforme PRD PARTE 5 - Platform Notifications
   */
  async updateNotificationPreferences(
    userId: string,
    preferences: NotificationPreferences
  ): Promise<{ success: boolean; error?: Error }> {
    try {
      // Se API real estiver configurada, usar ela
      const useRealApi = import.meta.env.VITE_USE_PLATFORM_NOTIF_API === 'true';
      const platformApiUrl = import.meta.env.VITE_PLATFORM_API_URL || 'https://dev.senior.com.br/api_publica/platform_notifications';

      if (useRealApi) {
        const token = await import('@/services/platform/auth.service').then((m) => m.authService.getAccessToken());
        if (!token) {
          throw new Error('Token não disponível');
        }

        const response = await fetch(`${platformApiUrl}/user/notification-preferences`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(preferences),
        });

        if (!response.ok) {
          throw new Error(`API retornou erro: ${response.status}`);
        }

        return { success: true };
      }

      // Fallback: Salvar no Supabase
      const { error } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: userId,
          notification_preferences: preferences,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        throw error;
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error as Error };
    }
  }
}

// Exportar instância singleton
export const notificationsService: INotificationsService = new MockNotificationsService();

/**
 * Para substituir por implementação real:
 * 
 * 1. Criar classe RealNotificationsService implementando INotificationsService
 * 2. Fazer chamadas HTTP para Platform X Notifications API:
 *    POST /api/notifications/send
 *    Headers: Authorization: Bearer {ACCESS_TOKEN}
 *    Body: {
 *      "user_id": "...",
 *      "tipo": "email|sms|in_app|push",
 *      "titulo": "...",
 *      "mensagem": "...",
 *      ...
 *    }
 * 3. Substituir export acima por: export const notificationsService = new RealNotificationsService();
 */

