/**
 * Serviço de Treinamento LGPD Obrigatório
 * Conforme PRD PARTE 8 - Treinamento e Conscientização
 */

import { supabase } from '@/integrations/supabase/client';

export interface LGPDTraining {
  id: string;
  user_id: string;
  completed_at: string;
  expires_at: string;
  certificate_url?: string;
  created_at: string;
  updated_at: string;
}

export interface TrainingStatus {
  required: boolean;
  completed: boolean;
  valid: boolean;
  expiresAt?: string;
  daysUntilExpiry?: number;
}

export const trainingService = {
  /**
   * Obtém status do treinamento do usuário
   */
  async getTrainingStatus(userId: string): Promise<TrainingStatus> {
    // Verificar se treinamento é obrigatório
    // Por enquanto, verificar se usuário tem role que requer treinamento
    const { data: userRoles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);

    const sensitiveRoles = ['rh_admin', 'gerente'];
    const required = userRoles?.some((ur) => sensitiveRoles.includes(ur.role)) || false;

    if (!required) {
      return {
        required: false,
        completed: false,
        valid: true,
      };
    }

    // Buscar treinamento
    const { data, error } = await supabase
      .from('lgpd_training')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      return {
        required: true,
        completed: false,
        valid: false,
      };
    }

    const expiresAt = new Date(data.expires_at);
    const now = new Date();
    const valid = expiresAt > now;
    const daysUntilExpiry = valid
      ? Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    return {
      required: true,
      completed: true,
      valid,
      expiresAt: data.expires_at,
      daysUntilExpiry,
    };
  },

  /**
   * Valida acesso baseado em treinamento
   */
  async validateTrainingAccess(
    userId: string,
    permission: string
  ): Promise<{ allowed: boolean; reason?: string }> {
    // Verificar se permissão requer treinamento
    const sensitivePermissions = ['employee:view:pcd', 'employee:manage:pcd', 'reports:export'];

    if (!sensitivePermissions.includes(permission)) {
      return { allowed: true };
    }

    const status = await this.getTrainingStatus(userId);

    if (!status.required) {
      return { allowed: true };
    }

    if (!status.completed) {
      return {
        allowed: false,
        reason: 'Treinamento LGPD obrigatório. Acesse: /lgpd/training',
      };
    }

    if (!status.valid) {
      return {
        allowed: false,
        reason: `Treinamento LGPD expirado. Renovação obrigatória. Acesse: /lgpd/training`,
      };
    }

    return { allowed: true };
  },

  /**
   * Registra conclusão de treinamento
   */
  async completeTraining(userId: string, certificateUrl?: string): Promise<LGPDTraining> {
    const completedAt = new Date();
    const expiresAt = new Date(completedAt);
    expiresAt.setFullYear(expiresAt.getFullYear() + 1); // 1 ano de validade

    // Verificar se já existe treinamento
    const { data: existing } = await supabase
      .from('lgpd_training')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (existing) {
      // Atualizar
      const { data, error } = await supabase
        .from('lgpd_training')
        .update({
          completed_at: completedAt.toISOString(),
          expires_at: expiresAt.toISOString(),
          certificate_url: certificateUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        throw new Error(`Erro ao atualizar treinamento: ${error.message}`);
      }

      return data;
    } else {
      // Criar novo
      const { data, error } = await supabase
        .from('lgpd_training')
        .insert({
          user_id: userId,
          completed_at: completedAt.toISOString(),
          expires_at: expiresAt.toISOString(),
          certificate_url: certificateUrl,
        })
        .select()
        .single();

      if (error) {
        throw new Error(`Erro ao criar treinamento: ${error.message}`);
      }

      return data;
    }
  },

  /**
   * Busca usuários com treinamento expirando em 30 dias
   */
  async getExpiringTrainings(days = 30): Promise<LGPDTraining[]> {
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + days);

    const { data, error } = await supabase
      .from('lgpd_training')
      .select('*')
      .lte('expires_at', thresholdDate.toISOString())
      .gte('expires_at', new Date().toISOString()) // Ainda não expirado
      .order('expires_at', { ascending: true });

    if (error) {
      throw new Error(`Erro ao buscar treinamentos expirando: ${error.message}`);
    }

    return data || [];
  },
};

