/**
 * Templates de notificações para eventos do sistema
 * Conforme PRD PARTE 4 - Eventos E1-E6
 */

import { notificationsService } from './notifications.service';
import type { NotificationPayload } from './types';

/**
 * E1: Proposta Criada
 * Destinatário: Aprovador Nível 1
 */
export async function notifyPropostaCriada(
  propostaNumero: string,
  tipo: string,
  cargo: string,
  solicitanteNome: string,
  centro: string,
  aprovadorNivel1Id: string,
  propostaId: string
): Promise<void> {
  const payload: NotificationPayload = {
    user_id: aprovadorNivel1Id,
    tipo: 'in_app',
    titulo: 'Nova proposta aguardando sua aprovação',
    mensagem: `Nova proposta #${propostaNumero} aguardando sua aprovação.\nTipo: ${tipo} | Vaga: ${cargo}\nSolicitante: ${solicitanteNome} | Centro: ${centro}`,
    link: `/propostas/${propostaId}`,
    metadata: {
      proposta_id: propostaId,
      evento: 'proposta_criada',
      nivel: 'nivel_1',
    },
  };

  // Enviar email + in-app
  await Promise.all([
    notificationsService.sendEmail({
      ...payload,
      tipo: 'email',
      titulo: `Nova proposta #${propostaNumero} aguardando aprovação`,
    }),
    notificationsService.sendInApp(payload),
  ]);
}

/**
 * E2: Proposta Aprovada
 * Destinatário: Próximo aprovador (ou RH se último nível)
 */
export async function notifyPropostaAprovada(
  propostaNumero: string,
  nivel: string,
  proximoNivel: string | null,
  aprovadorNome: string,
  proximoAprovadorId: string | null,
  propostaId: string
): Promise<void> {
  if (!proximoAprovadorId) return;

  const proximoDestino = proximoNivel === 'rh' ? 'Efetivação RH' : `Nível ${proximoNivel}`;

  const payload: NotificationPayload = {
    user_id: proximoAprovadorId,
    tipo: 'in_app',
    titulo: 'Proposta aprovada - Próxima etapa',
    mensagem: `Proposta #${propostaNumero} aprovada no ${nivel}.\nPróximo: ${proximoDestino}\nAprovador: ${aprovadorNome}`,
    link: `/propostas/${propostaId}`,
    metadata: {
      proposta_id: propostaId,
      evento: 'proposta_aprovada',
      nivel_aprovado: nivel,
      proximo_nivel: proximoNivel,
    },
  };

  await Promise.all([
    notificationsService.sendEmail({
      ...payload,
      tipo: 'email',
      titulo: `Proposta #${propostaNumero} aprovada - ${proximoDestino}`,
    }),
    notificationsService.sendInApp(payload),
  ]);
}

/**
 * E3: Proposta Rejeitada
 * Destinatário: Solicitante original
 */
export async function notifyPropostaRejeitada(
  propostaNumero: string,
  nivel: string,
  motivo: string,
  rejeitadorNome: string,
  dataRejeicao: string,
  solicitanteId: string,
  propostaId: string
): Promise<void> {
  const payload: NotificationPayload = {
    user_id: solicitanteId,
    tipo: 'in_app',
    titulo: 'Proposta rejeitada',
    mensagem: `Sua proposta #${propostaNumero} foi rejeitada no ${nivel}.\nMotivo: '${motivo}'\nRejeitador: ${rejeitadorNome} | Data: ${dataRejeicao}`,
    link: `/propostas/${propostaId}`,
    metadata: {
      proposta_id: propostaId,
      evento: 'proposta_rejeitada',
      nivel: nivel,
      motivo: motivo,
    },
  };

  await Promise.all([
    notificationsService.sendEmail({
      ...payload,
      tipo: 'email',
      titulo: `🔴 Proposta #${propostaNumero} rejeitada`,
    }),
    notificationsService.sendInApp(payload),
  ]);
}

/**
 * E4: Proposta Efetivada
 * Destinatário: Todos (solicitante, aprovadores, RH)
 */
export async function notifyPropostaEfetivada(
  propostaNumero: string,
  alteracao: string,
  dataEfetivacao: string,
  responsavelNome: string,
  destinatariosIds: string[],
  propostaId: string
): Promise<void> {
  const payload: NotificationPayload = {
    user_id: '', // Será substituído para cada destinatário
    tipo: 'in_app',
    titulo: 'Proposta efetivada com sucesso!',
    mensagem: `Proposta #${propostaNumero} efetivada com sucesso!\nQuadro de Lotação atualizado.\nAlteração: ${alteracao}\nData: ${dataEfetivacao} | Responsável: ${responsavelNome}`,
    link: `/propostas/${propostaId}`,
    metadata: {
      proposta_id: propostaId,
      evento: 'proposta_efetivada',
    },
  };

  // Enviar para todos os destinatários
  await Promise.all(
    destinatariosIds.map((userId) =>
      Promise.all([
        notificationsService.sendEmail({
          ...payload,
          user_id: userId,
          tipo: 'email',
          titulo: `✅ Proposta #${propostaNumero} efetivada`,
        }),
        notificationsService.sendInApp({
          ...payload,
          user_id: userId,
        }),
      ])
    )
  );
}

/**
 * E5: Normalização Completada
 * Destinatário: RH, Supervisores
 */
export async function notifyNormalizacaoCompletada(
  periodo: string,
  totalPostos: number,
  totalAlteracoes: number,
  status: 'sucesso' | 'erro',
  destinatariosIds: string[],
  normalizacaoId: string
): Promise<void> {
  const payload: NotificationPayload = {
    user_id: '', // Será substituído
    tipo: 'in_app',
    titulo: 'Normalização de Quadro Efetivo concluída',
    mensagem: `Normalização de Quadro Efetivo concluída.\nPeríodo: ${periodo}\nPostos Processados: ${totalPostos}\nAlterações: ${totalAlteracoes}\nStatus: ${status === 'sucesso' ? '✅ Sucesso' : '❌ Erro'}`,
    link: `/normalizacao/${normalizacaoId}`,
    metadata: {
      normalizacao_id: normalizacaoId,
      evento: 'normalizacao_completada',
      periodo: periodo,
    },
  };

  await Promise.all(
    destinatariosIds.map((userId) =>
      Promise.all([
        notificationsService.sendEmail({
          ...payload,
          user_id: userId,
          tipo: 'email',
          titulo: `Normalização concluída - ${periodo}`,
        }),
        notificationsService.sendInApp({
          ...payload,
          user_id: userId,
        }),
      ])
    )
  );
}

/**
 * E6: Alert PcD
 * Destinatário: RH, Diretor
 */
export async function notifyAlertPcD(
  empresaNome: string,
  atual: number,
  obrigatorio: number,
  percentual: number,
  deficit: number,
  totalColaboradores: number,
  quotaLegal: number,
  destinatariosIds: string[]
): Promise<void> {
  const payload: NotificationPayload = {
    user_id: '', // Será substituído
    tipo: 'in_app',
    titulo: '⚠️ Alerta de Conformidade PcD',
    mensagem: `⚠️ Alerta de Conformidade PcD\nEmpresa: ${empresaNome}\nStatus: ABAIXO DA META\nAtual: ${atual}/${obrigatorio} (${percentual}%)\nFaltam: ${deficit} vagas PcD\nLei 8.213/91: ${quotaLegal}% para ${totalColaboradores} colaboradores`,
    link: '/analytics?tab=pcd',
    metadata: {
      evento: 'alert_pcd',
      empresa: empresaNome,
      deficit: deficit,
    },
  };

  await Promise.all(
    destinatariosIds.map((userId) =>
      Promise.all([
        notificationsService.sendEmail({
          ...payload,
          user_id: userId,
          tipo: 'email',
          titulo: `⚠️ Alerta PcD - ${empresaNome}`,
        }),
        notificationsService.sendInApp({
          ...payload,
          user_id: userId,
        }),
      ])
    )
  );
}

