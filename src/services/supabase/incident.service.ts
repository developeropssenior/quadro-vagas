/**
 * Serviço de Gestão de Incidentes LGPD
 * Conforme PRD PARTE 8 - Gestão de Incidentes de Segurança
 */

import { supabase } from '@/integrations/supabase/client';
import { auditoriaService } from './auditoria.service';
import type { Incident, IncidentSeverity, CreateIncidentInput } from '@/types/incident';

export const incidentService = {
  /**
   * Cria novo incidente
   */
  async createIncident(input: CreateIncidentInput, userId: string): Promise<Incident> {
    // Classificar severidade automaticamente se não fornecida
    const severity = input.severity || this.classifySeverity(input);

    const { data, error } = await supabase
      .from('lgpd_incidents')
      .insert({
        severity,
        status: 'DETECTED',
        description: input.description,
        affected_data: input.affected_data || [],
        titulares_afetados: input.titulares_afetados || 0,
        medidas_tomadas: input.medidas_tomadas,
        created_by: userId,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao criar incidente: ${error.message}`);
    }

    // Notificar DPO imediatamente
    await this.notifyDPO(data);

    // Se HIGH ou CRITICAL, iniciar processo de notificação ANPD
    if (severity === 'HIGH' || severity === 'CRITICAL') {
      await this.scheduleANPDNotification(data);
    }

    // Registrar em auditoria
    await auditoriaService.registrarAcao({
      tipo_acao: 'LGPD_INCIDENT_CREATED',
      usuario_id: userId,
      valor_antes: {},
      valor_depois: data,
      motivo: `Incidente LGPD criado: ${severity} - ${input.description}`,
      metadata: { incident_id: data.id },
    });

    return data;
  },

  /**
   * Classifica severidade do incidente automaticamente
   */
  classifySeverity(input: CreateIncidentInput): IncidentSeverity {
    const { titulares_afetados = 0, affected_data = [] } = input;
    const description = input.description.toLowerCase();

    // CRITICAL: Vazamento massivo ou dados sensíveis publicados
    if (
      titulares_afetados > 1000 ||
      description.includes('publicado') ||
      description.includes('vazamento massivo')
    ) {
      return 'CRITICAL';
    }

    // HIGH: Vazamento > 100 registros OU qualquer dado sensível
    if (titulares_afetados > 100 || affected_data.some((d) => d.includes('pcd') || d.includes('cpf'))) {
      return 'HIGH';
    }

    // MEDIUM: Vazamento < 100 registros sem dados sensíveis
    if (titulares_afetados > 0) {
      return 'MEDIUM';
    }

    // LOW: Acesso não autorizado sem vazamento
    return 'LOW';
  },

  /**
   * Lista incidentes com filtros
   */
  async list(filters?: {
    severity?: IncidentSeverity;
    status?: string;
    limit?: number;
  }): Promise<Incident[]> {
    let query = supabase.from('lgpd_incidents').select('*').order('created_at', { ascending: false });

    if (filters?.severity) {
      query = query.eq('severity', filters.severity);
    }

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Erro ao listar incidentes: ${error.message}`);
    }

    return data || [];
  },

  /**
   * Busca incidente por ID
   */
  async getById(id: string): Promise<Incident | null> {
    const { data, error } = await supabase
      .from('lgpd_incidents')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      throw new Error(`Erro ao buscar incidente: ${error.message}`);
    }

    return data;
  },

  /**
   * Atualiza status do incidente
   */
  async updateStatus(
    id: string,
    status: string,
    userId: string,
    medidas?: string
  ): Promise<Incident> {
    const updateData: Record<string, unknown> = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === 'CONTAINED' && !updateData.data_contencao) {
      updateData.data_contencao = new Date().toISOString();
    }

    if (status === 'RESOLVED' && !updateData.data_resolucao) {
      updateData.data_resolucao = new Date().toISOString();
    }

    if (medidas) {
      updateData.medidas_tomadas = medidas;
    }

    const { data, error } = await supabase
      .from('lgpd_incidents')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar incidente: ${error.message}`);
    }

    // Se resolvido, verificar se precisa notificar titulares
    if (status === 'RESOLVED' && data.severity === 'HIGH' || data.severity === 'CRITICAL') {
      await this.scheduleTitularNotification(data);
    }

    return data;
  },

  /**
   * Notifica DPO sobre incidente
   */
  async notifyDPO(incident: Incident): Promise<void> {
    // Registrar em auditoria
    await auditoriaService.registrarAcao({
      tipo_acao: 'LGPD_DPO_NOTIFICATION',
      usuario_id: incident.created_by,
      valor_antes: {},
      valor_depois: {
        incident_id: incident.id,
        severity: incident.severity,
        notification: 'DPO_NOTIFIED',
      },
      motivo: `Notificação DPO: Incidente ${incident.severity} detectado`,
      metadata: { incident_id: incident.id },
    });

    // TODO: Integrar com Platform Notifications
    // await notificationsService.send({
    //   userId: 'dpo_user_id',
    //   title: `Incidente LGPD ${incident.severity}`,
    //   message: incident.description,
    //   priority: 'high',
    // });
  },

  /**
   * Agenda notificação ANPD (prazo: 2 dias úteis para HIGH/CRITICAL)
   */
  async scheduleANPDNotification(incident: Incident): Promise<void> {
    // Marcar que precisa notificar ANPD
    await supabase
      .from('lgpd_incidents')
      .update({
        notificacao_anpd: true,
        // data_notificacao_anpd será preenchida quando notificar
      })
      .eq('id', incident.id);

    // TODO: Implementar job/agendamento para notificar ANPD em 2 dias úteis
    // Por enquanto, apenas marca como pendente
  },

  /**
   * Agenda notificação aos titulares afetados (quando alto risco)
   */
  async scheduleTitularNotification(incident: Incident): Promise<void> {
    if (incident.severity === 'HIGH' || incident.severity === 'CRITICAL') {
      await supabase
        .from('lgpd_incidents')
        .update({
          notificacao_titulares: true,
          data_notificacao_titulares: new Date().toISOString(),
        })
        .eq('id', incident.id);

      // TODO: Implementar notificação aos titulares via Platform Notifications
    }
  },
};

