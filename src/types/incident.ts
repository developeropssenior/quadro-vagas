/**
 * Tipos para Gestão de Incidentes LGPD
 */

export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type IncidentStatus = 'DETECTED' | 'CONTAINED' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED';

export interface Incident {
  id: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  description: string;
  affected_data?: string[];
  titulares_afetados?: number;
  data_deteccao: string;
  data_contencao?: string;
  data_resolucao?: string;
  notificacao_anpd?: boolean;
  data_notificacao_anpd?: string;
  notificacao_titulares?: boolean;
  data_notificacao_titulares?: string;
  medidas_tomadas?: string;
  medidas_preventivas?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CreateIncidentInput {
  severity: IncidentSeverity;
  description: string;
  affected_data?: string[];
  titulares_afetados?: number;
  medidas_tomadas?: string;
}

