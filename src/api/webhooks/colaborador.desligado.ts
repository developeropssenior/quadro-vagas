/**
 * Handler para webhook de desligamento de colaborador
 * Conforme PRD PARTE 5 - Senior RH Legado API
 */

import { handleDesligamento } from '@/lib/eventHandlers';
import { validateWebhookSignature, validateWebhookPayload, sanitizeWebhookData, getWebhookSecret } from '@/lib/webhookSecurity';
import { checkRateLimit, getRateLimitIdentifier } from '@/lib/security';

export interface WebhookDesligamentoPayload {
  event_id: string;
  event_type: 'colaborador.desligado';
  timestamp: string;
  data: {
    colaborador_id: string;
    nome: string;
    cargo_id: string;
    cargo_nome: string;
    centro_custo_id: string;
    centro_custo_nome: string;
    motivo?: string;
    data_desligamento: string;
  };
}

export interface WebhookResponse {
  acknowledged: boolean;
  message: string;
  actions: string[];
  error?: string;
}

/**
 * Processa webhook de desligamento de colaborador
 */
export async function handleWebhookDesligamento(
  payload: WebhookDesligamentoPayload,
  signature: string,
  requestInfo?: { ip?: string }
): Promise<WebhookResponse> {
  try {
    // 0. Rate limiting
    const identifier = getRateLimitIdentifier({
      ip: requestInfo?.ip,
      event_id: payload.event_id,
    });
    const rateLimitCheck = checkRateLimit(identifier);
    if (!rateLimitCheck.allowed) {
      return {
        acknowledged: false,
        message: 'Rate limit excedido',
        actions: [],
        error: `Muitas requisições. Tente novamente em ${rateLimitCheck.retryAfter} segundos.`,
      };
    }

    // 1. Validar payload básico
    if (!validateWebhookPayload(payload)) {
      return {
        acknowledged: false,
        message: 'Payload inválido',
        actions: [],
        error: 'Payload não contém campos obrigatórios',
      };
    }

    // 2. Validar assinatura
    const secret = getWebhookSecret();
    const isValidSignature = validateWebhookSignature(payload, signature, secret);
    
    if (!isValidSignature) {
      return {
        acknowledged: false,
        message: 'Assinatura inválida',
        actions: [],
        error: 'Webhook signature não confere',
      };
    }

    // 3. Sanitizar dados
    const sanitizedData = sanitizeWebhookData(payload.data) as WebhookDesligamentoPayload['data'];

    // 4. Buscar posto de trabalho
    const { supabase } = await import('@/integrations/supabase/client');
    
    const { data: posto } = await supabase
      .from('postos_trabalho')
      .select('id')
      .eq('cargo_id', sanitizedData.cargo_id)
      .eq('centro_custo_id', sanitizedData.centro_custo_id)
      .eq('ativo', true)
      .maybeSingle();

    if (!posto) {
      return {
        acknowledged: false,
        message: 'Posto de trabalho não encontrado',
        actions: [],
        error: `Não foi encontrado posto para cargo ${sanitizedData.cargo_nome} no centro ${sanitizedData.centro_custo_nome}`,
      };
    }

    // 5. Chamar handler de desligamento
    await handleDesligamento({
      colaborador_id: sanitizedData.colaborador_id,
      colaborador_nome: sanitizedData.nome,
      posto_trabalho_id: posto.id,
      centro_custo_id: sanitizedData.centro_custo_id,
      cargo_id: sanitizedData.cargo_id,
      data_desligamento: sanitizedData.data_desligamento,
      motivo: sanitizedData.motivo,
    });

    // 6. Retornar resposta de sucesso
    return {
      acknowledged: true,
      message: 'Webhook processado com sucesso',
      actions: [
        'quadro_efetivo_updated',
        'audit_created',
        'notification_sent',
      ],
    };
  } catch (error) {
    console.error('Erro ao processar webhook de desligamento:', error);
    return {
      acknowledged: false,
      message: 'Erro ao processar webhook',
      actions: [],
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

