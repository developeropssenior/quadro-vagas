/**
 * Serviço DLP (Data Loss Prevention)
 * Validação e controle de exportações conforme LGPD
 */

import { supabase } from '@/integrations/supabase/client';
import { validateExportDLP, generateWatermarkMetadata, type ExportValidationParams, type DLPValidationResult } from '@/lib/dlp';
import { auditoriaService } from './auditoria.service';
import { createLGPDAuditLogSync } from '@/lib/lgpd';

export interface ExportRecord {
  id: string;
  user_id: string;
  format: string;
  record_count: number;
  has_sensitive_data: boolean;
  justification?: string;
  created_at: string;
}

export const dlpService = {
  /**
   * Valida exportação conforme regras DLP
   */
  async validateExport(params: ExportValidationParams): Promise<DLPValidationResult> {
    const validation = validateExportDLP(params);

    // Se bloqueado, registrar tentativa
    if (!validation.allowed) {
      try {
        await auditoriaService.registrarAcao({
          tipo_acao: 'DLP_EXPORT_BLOCKED',
          usuario_id: params.userId,
          valor_antes: { recordCount: params.data.length },
          valor_depois: { reason: validation.reason },
          motivo: `Tentativa de exportação bloqueada: ${validation.reason}`,
          metadata: {
            format: params.format,
            recordCount: params.data.length,
            hasSensitiveData: validation.sensitiveDataDetected,
          },
        });
      } catch (error) {
        console.error('Erro ao registrar bloqueio DLP:', error);
      }
    }

    return validation;
  },

  /**
   * Registra exportação aprovada
   */
  async recordExport(params: ExportValidationParams & { metadata?: Record<string, unknown> }): Promise<void> {
    const sensitiveCheck = validateExportDLP(params);

    // Registrar em auditoria LGPD
    try {
      const auditLog = createLGPDAuditLogSync({
        userId: params.userId,
        action: 'EXPORT',
        resource: `Export_${params.format}_${params.data.length}_records`,
        dataCategory: sensitiveCheck.sensitiveDataDetected ? 'sensitive' : 'regular',
        justification: params.justification,
        metadata: {
          format: params.format,
          recordCount: params.data.length,
          hasSensitiveData: sensitiveCheck.sensitiveDataDetected,
          ...params.metadata,
        },
      });

      await auditoriaService.registrarAcao({
        tipo_acao: 'DLP_EXPORT_APPROVED',
        usuario_id: params.userId,
        valor_antes: {},
        valor_depois: auditLog,
        motivo: params.justification || 'Exportação aprovada',
        metadata: {
          lgpd_audit: auditLog,
          format: params.format,
          recordCount: params.data.length,
        },
      });
    } catch (error) {
      console.error('Erro ao registrar exportação DLP:', error);
    }

    // Notificar DPO se houver dados sensíveis
    if (sensitiveCheck.sensitiveDataDetected) {
      await this.notifyDPO({
        userId: params.userId,
        format: params.format,
        recordCount: params.data.length,
        justification: params.justification,
        sensitiveFields: sensitiveCheck.warnings || [],
      });
    }
  },

  /**
   * Notifica DPO sobre exportação de dados sensíveis
   * Em produção, integraria com Platform Notifications
   */
  async notifyDPO(params: {
    userId: string;
    format: string;
    recordCount: number;
    justification?: string;
    sensitiveFields: string[];
  }): Promise<void> {
    // Em produção, enviaria notificação via Platform Notifications
    // Por enquanto, apenas registra em auditoria
    try {
      await auditoriaService.registrarAcao({
        tipo_acao: 'DLP_DPO_NOTIFICATION',
        usuario_id: params.userId,
        valor_antes: {},
        valor_depois: {
          notification: 'DPO_NOTIFICATION_REQUIRED',
          exportDetails: params,
        },
        motivo: `Exportação de dados sensíveis detectada. DPO deve ser notificado.`,
        metadata: {
          notification_type: 'dpo_alert',
          export_details: params,
        },
      });

      // TODO: Integrar com Platform Notifications
      // await notificationsService.send({
      //   userId: 'dpo_user_id',
      //   title: 'Exportação de Dados Sensíveis',
      //   message: `Usuário ${params.userId} exportou ${params.recordCount} registros com dados sensíveis`,
      //   priority: 'high',
      // });
    } catch (error) {
      console.error('Erro ao notificar DPO:', error);
    }
  },

  /**
   * Adiciona watermark a conteúdo exportado
   */
  addWatermark(content: string, metadata: ReturnType<typeof generateWatermarkMetadata>): string {
    const watermarkText = `
---
WATERMARK - CONFIDENCIAL
Usuário: ${metadata.userName || metadata.user}
Data/Hora: ${new Date(metadata.timestamp).toLocaleString('pt-BR')}
${metadata.watermark}
---
`;

    return watermarkText + '\n' + content;
  },

  /**
   * Gera metadata para watermark
   */
  generateWatermarkMetadata(userId: string, userName?: string) {
    return generateWatermarkMetadata(userId, userName);
  },
};

