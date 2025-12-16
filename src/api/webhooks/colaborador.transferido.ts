/**
 * Handler para webhook de transferência de colaborador
 * Conforme PRD PARTE 5 - Senior RH Legado API
 */

import { handleTransferencia } from '@/lib/eventHandlers';
import { validateWebhookSignature, validateWebhookPayload, sanitizeWebhookData, getWebhookSecret } from '@/lib/webhookSecurity';
import { checkRateLimit, getRateLimitIdentifier } from '@/lib/security';

export interface WebhookTransferenciaPayload {
  event_id: string;
  event_type: 'colaborador.transferido';
  timestamp: string;
  data: {
    colaborador_id: string;
    nome: string;
    cargo_anterior_id: string;
    cargo_novo_id: string;
    cargo_novo_nome: string;
    centro_anterior_id: string;
    centro_novo_id: string;
    centro_novo_nome: string;
    data_transferencia: string;
    turno?: string;
  };
}

export interface WebhookResponse {
  acknowledged: boolean;
  message: string;
  actions: string[];
  error?: string;
}

/**
 * Processa webhook de transferência de colaborador
 */
export async function handleWebhookTransferencia(
  payload: WebhookTransferenciaPayload,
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
    const sanitizedData = sanitizeWebhookData(payload.data) as WebhookTransferenciaPayload['data'];

    // 4. Buscar postos origem e destino
    const { supabase } = await import('@/integrations/supabase/client');
    
    // Buscar posto origem
    const { data: postoOrigem } = await supabase
      .from('postos_trabalho')
      .select('id, empresa_id')
      .eq('cargo_id', sanitizedData.cargo_anterior_id)
      .eq('centro_custo_id', sanitizedData.centro_anterior_id)
      .eq('ativo', true)
      .maybeSingle();

    // Buscar posto destino
    const { data: postoDestino } = await supabase
      .from('postos_trabalho')
      .select('id, empresa_id')
      .eq('cargo_id', sanitizedData.cargo_novo_id)
      .eq('centro_custo_id', sanitizedData.centro_novo_id)
      .eq('ativo', true)
      .maybeSingle();

    if (!postoOrigem || !postoDestino) {
      return {
        acknowledged: false,
        message: 'Posto de trabalho não encontrado',
        actions: [],
        error: `Não foi encontrado posto origem ou destino para a transferência`,
      };
    }

    // 5. Chamar handler de transferência
    await handleTransferencia({
      colaborador_id: sanitizedData.colaborador_id,
      colaborador_nome: sanitizedData.nome,
      posto_origem_id: postoOrigem.id,
      posto_destino_id: postoDestino.id,
      centro_custo_id: sanitizedData.centro_novo_id,
      cargo_id: sanitizedData.cargo_novo_id,
      turno: sanitizedData.turno,
      data_transferencia: sanitizedData.data_transferencia,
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
    console.error('Erro ao processar webhook de transferência:', error);
    return {
      acknowledged: false,
      message: 'Erro ao processar webhook',
      actions: [],
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

