/**
 * Serviço de conformidade LGPD
 * Implementa funcionalidades do Portal do Titular e gestão de dados pessoais
 * Conforme PRD PARTE 8 - Art. 18 LGPD
 */

import { supabase } from '@/integrations/supabase/client';
import { auditoriaService } from './auditoria.service';
import {
  pseudonymizeCPF,
  pseudonymizeUserIdSync,
  anonymizeIP,
  createLGPDAuditLogSync,
  getDataCategory,
  maskSensitiveData,
  type LGPDDataCategory,
} from '@/lib/lgpd';

export interface TitularData {
  identificacao: {
    nome?: string;
    cpf?: string;
    email?: string;
    matricula?: string;
  };
  profissional: {
    cargo?: string;
    unidade?: string;
    data_admissao?: string;
    data_desligamento?: string;
  };
  pcd?: {
    indicador_pcd?: boolean;
    tipo_deficiencia?: string;
    cid?: string;
    data_validade_laudo?: string;
  };
  logs_acesso?: Array<{
    data: string;
    acao: string;
    recurso: string;
  }>;
}

export interface DataConfirmation {
  hasData: boolean;
  categories: string[];
  purposes: string[];
  legalBasis: string[];
}

export interface CorrectionRequest {
  fieldName: string;
  currentValue: string;
  requestedValue: string;
  justification?: string;
}

export interface DeletionRequestResult {
  status: 'PARTIAL_DELETION' | 'FULL_DELETION' | 'DENIED';
  deletedFields: string[];
  retainedFields: Array<{
    field: string;
    reason: string;
    deletionDate: string;
  }>;
}

export interface SharingInfo {
  entities: Array<{
    name: string;
    type: 'public' | 'operator' | 'partner';
    purpose: string;
    legalBasis: string;
  }>;
}

export const lgpdService = {
  /**
   * Confirmação de Tratamento (Art. 18, I LGPD)
   * Verifica se o sistema processa dados do titular
   */
  async confirmTreatment(userId: string): Promise<DataConfirmation> {
    // Buscar dados do usuário
    const { data: userData } = await supabase
      .from('vagas_efetivas')
      .select('colaborador_pcd')
      .eq('user_id', userId)
      .limit(1)
      .single();

    const categories: string[] = ['identificacao', 'profissional'];
    if (userData?.colaborador_pcd) {
      categories.push('pcd');
    }

    return {
      hasData: true,
      categories,
      purposes: ['gestao_rh', 'conformidade_legal'],
      legalBasis: [
        'Execução de Contrato (Art. 7º, V)',
        'Cumprimento de Obrigação Legal (Art. 7º, II)',
        ...(userData?.colaborador_pcd
          ? ['Cumprimento Lei 8.213/91 (Art. 11, II, a)']
          : []),
      ],
    };
  },

  /**
   * Acesso aos Dados (Art. 18, II LGPD)
   * Retorna todos os dados pessoais do titular
   */
  async getTitularData(
    userId: string,
    ipAddress?: string
  ): Promise<TitularData> {
    // Registrar acesso em auditoria LGPD
    try {
      const auditLog = createLGPDAuditLogSync({
        userId,
        action: 'VIEW',
        resource: 'TitularData',
        dataCategory: 'regular',
        ipAddress,
      });

      await auditoriaService.registrarAcao({
        tipo_acao: 'LGPD_ACCESS',
        usuario_id: userId,
        valor_antes: {},
        valor_depois: auditLog,
        motivo: 'Acesso aos dados pessoais - Art. 18, II LGPD',
        metadata: { lgpd_audit: auditLog },
      });
    } catch (error) {
      console.error('Erro ao registrar auditoria LGPD:', error);
      // Não falhar a operação principal
    }

    // Buscar dados do colaborador (mock - em produção viria de integração com RH)
    // Por enquanto, retornamos estrutura vazia pois não temos tabela de colaboradores completa
    const data: TitularData = {
      identificacao: {
        nome: undefined,
        cpf: undefined,
        email: undefined,
        matricula: undefined,
      },
      profissional: {
        cargo: undefined,
        unidade: undefined,
        data_admissao: undefined,
        data_desligamento: undefined,
      },
    };

    // Buscar logs de acesso dos últimos 90 dias
    const { data: logs } = await supabase
      .from('auditoria')
      .select('created_at, acao, tabela')
      .eq('user_id', userId)
      .gte('created_at', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false })
      .limit(100);

    if (logs) {
      data.logs_acesso = logs.map((log) => ({
        data: log.created_at,
        acao: log.acao,
        recurso: log.tabela,
      }));
    }

    return data;
  },

  /**
   * Solicitação de Correção (Art. 18, III LGPD)
   */
  async requestCorrection(
    userId: string,
    request: CorrectionRequest
  ): Promise<{ ticketId: string; message: string }> {
    // Validar que o campo existe e é editável
    const editableFields = [
      'nome',
      'email',
      'telefone',
      'endereco',
      // Campos não editáveis: CPF, matrícula, dados PcD (requer aprovação RH)
    ];

    if (!editableFields.includes(request.fieldName.toLowerCase())) {
      throw new Error(
        `Campo "${request.fieldName}" não pode ser editado diretamente. Entre em contato com RH.`
      );
    }

    // Criar ticket de correção (em produção, integraria com sistema de tickets)
    const ticketId = `LGPD-CORR-${Date.now()}`;

    // Registrar em auditoria
    await auditoriaService.registrarAcao({
      tipo_acao: 'LGPD_CORRECTION_REQUEST',
      usuario_id: userId,
      valor_antes: { [request.fieldName]: request.currentValue },
      valor_depois: { [request.fieldName]: request.requestedValue },
      motivo: `Solicitação de correção - ${request.justification || 'Sem justificativa'}`,
      metadata: { ticket_id: ticketId, field: request.fieldName },
    });

    // Em produção, enviaria notificação para RH via Platform Notifications
    // await notificationsService.send({
    //   userId: 'rh_admin',
    //   title: 'Solicitação de Correção LGPD',
    //   message: `Usuário ${userId} solicitou correção do campo ${request.fieldName}`,
    // });

    return {
      ticketId,
      message: 'Solicitação de correção registrada. Você será notificado em até 15 dias úteis.',
    };
  },

  /**
   * Solicitação de Eliminação (Art. 18, IV LGPD)
   */
  async requestDeletion(userId: string): Promise<DeletionRequestResult> {
    // Verificar obrigações legais de retenção
    const legalRetentionFields = [
      { field: 'cpf', reason: 'Obrigação legal CLT - 5 anos', deletionDate: '5 anos' },
      { field: 'dados_trabalhistas', reason: 'Obrigação legal CLT - 5 anos', deletionDate: '5 anos' },
      { field: 'dados_fiscais', reason: 'Obrigação legal Receita Federal - 5 anos', deletionDate: '5 anos' },
    ];

    // Campos que podem ser anonimizados imediatamente
    const deletableFields = ['email_pessoal', 'telefone_pessoal', 'endereco_pessoal'];

    // Anonimizar campos não obrigatórios
    // Em produção, isso seria feito no banco de dados
    const deletedFields: string[] = [];
    const retainedFields = legalRetentionFields.map((f) => ({
      field: f.field,
      reason: f.reason,
      deletionDate: f.deletionDate,
    }));

    // Registrar em auditoria
    await auditoriaService.registrarAcao({
      tipo_acao: 'LGPD_DELETION_REQUEST',
      usuario_id: userId,
      valor_antes: {},
      valor_depois: { deletedFields, retainedFields },
      motivo: 'Solicitação de eliminação de dados - Art. 18, IV LGPD',
      metadata: { status: 'PARTIAL_DELETION' },
    });

    return {
      status: 'PARTIAL_DELETION',
      deletedFields,
      retainedFields,
    };
  },

  /**
   * Exportação de Dados (Art. 18, V LGPD - Portabilidade)
   */
  async exportTitularData(
    userId: string,
    format: 'json' | 'csv' = 'json',
    ipAddress?: string
  ): Promise<string> {
    // Registrar exportação em auditoria LGPD
    const auditLog = createLGPDAuditLogSync({
      userId,
      action: 'EXPORT',
      resource: 'TitularData',
      dataCategory: 'regular',
      justification: 'Portabilidade de dados - Art. 18, V LGPD',
      ipAddress,
    });

    await auditoriaService.registrarAcao({
      tipo_acao: 'LGPD_EXPORT',
      usuario_id: userId,
      valor_antes: {},
      valor_depois: auditLog,
      motivo: 'Exportação de dados pessoais para portabilidade',
      metadata: { format, lgpd_audit: auditLog },
    });

    // Buscar dados do titular
    const data = await this.getTitularData(userId);

    // Converter para formato solicitado
    if (format === 'json') {
      return JSON.stringify(data, null, 2);
    }

    // CSV (simplificado)
    const csvLines: string[] = ['Campo,Valor'];
    const addToCsv = (obj: Record<string, unknown>, prefix = '') => {
      for (const [key, value] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          addToCsv(value as Record<string, unknown>, fullKey);
        } else {
          csvLines.push(`${fullKey},"${value || ''}"`);
        }
      }
    };

    addToCsv(data as unknown as Record<string, unknown>);
    return csvLines.join('\n');
  },

  /**
   * Informação sobre Compartilhamento (Art. 18, VII LGPD)
   */
  async getSharingInfo(): Promise<SharingInfo> {
    return {
      entities: [
        {
          name: 'Ministério do Trabalho e Emprego (MTE)',
          type: 'public',
          purpose: 'Fiscalização de cota PcD conforme Lei 8.213/91',
          legalBasis: 'Cumprimento de obrigação legal (Art. 7º, II LGPD)',
        },
        {
          name: 'Supabase (Cloud Provider)',
          type: 'operator',
          purpose: 'Armazenamento e processamento de dados',
          legalBasis: 'Execução de contrato (Art. 7º, V LGPD)',
        },
      ],
    };
  },

  /**
   * Valida acesso a dados sensíveis conforme LGPD
   */
  async validateSensitiveDataAccess(
    userId: string,
    resource: string,
    justification: string,
    ipAddress?: string
  ): Promise<{ allowed: boolean; reason?: string }> {
    // Verificar se justificativa foi fornecida
    if (!justification || justification.trim().length < 10) {
      return {
        allowed: false,
        reason: 'Justificativa obrigatória para acesso a dados sensíveis (mínimo 10 caracteres)',
      };
    }

    // Registrar tentativa de acesso em auditoria
    try {
      const auditLog = createLGPDAuditLogSync({
        userId,
        action: 'VIEW',
        resource,
        dataCategory: 'sensitive',
        justification,
        ipAddress,
      });

      await auditoriaService.registrarAcao({
        tipo_acao: 'LGPD_SENSITIVE_ACCESS',
        usuario_id: userId,
        valor_antes: {},
        valor_depois: auditLog,
        motivo: justification,
        metadata: { lgpd_audit: auditLog },
      });
    } catch (error) {
      console.error('Erro ao registrar auditoria LGPD:', error);
      return {
        allowed: false,
        reason: 'Erro ao registrar acesso. Tente novamente.',
      };
    }

    return { allowed: true };
  },
};

