/**
 * Handlers de eventos para normalização automática
 * Conforme RN-001 do PRD PARTE 4
 */

import { normalizarAutomatica, type EventoNormalizacao } from '@/services/supabase/normalizacaoAutomatica.service';

/**
 * Handler para evento de admissão
 */
export async function handleAdmissao(evento: {
  colaborador_id: string;
  colaborador_nome: string;
  posto_trabalho_id: string;
  centro_custo_id: string;
  cargo_id: string;
  turno?: string;
  data_admissao: string;
}): Promise<void> {
  const eventoNormalizacao: EventoNormalizacao = {
    tipo: 'admissao',
    colaborador_id: evento.colaborador_id,
    colaborador_nome: evento.colaborador_nome,
    posto_trabalho_id: evento.posto_trabalho_id,
    centro_custo_id: evento.centro_custo_id,
    cargo_id: evento.cargo_id,
    turno: evento.turno,
    data_evento: evento.data_admissao,
    motivo: 'Admissão de colaborador',
  };

  await normalizarAutomatica(eventoNormalizacao);
}

/**
 * Handler para evento de desligamento
 */
export async function handleDesligamento(evento: {
  colaborador_id: string;
  colaborador_nome: string;
  posto_trabalho_id: string;
  centro_custo_id: string;
  cargo_id: string;
  turno?: string;
  data_desligamento: string;
  motivo?: string;
}): Promise<void> {
  const eventoNormalizacao: EventoNormalizacao = {
    tipo: 'desligamento',
    colaborador_id: evento.colaborador_id,
    colaborador_nome: evento.colaborador_nome,
    posto_trabalho_id: evento.posto_trabalho_id,
    centro_custo_id: evento.centro_custo_id,
    cargo_id: evento.cargo_id,
    turno: evento.turno,
    data_evento: evento.data_desligamento,
    motivo: evento.motivo || 'Desligamento de colaborador',
  };

  await normalizarAutomatica(eventoNormalizacao);
}

/**
 * Handler para evento de transferência
 */
export async function handleTransferencia(evento: {
  colaborador_id: string;
  colaborador_nome: string;
  posto_origem_id: string;
  posto_destino_id: string;
  centro_custo_id: string;
  cargo_id: string;
  turno?: string;
  data_transferencia: string;
  motivo?: string;
}): Promise<void> {
  // Normalizar posto origem (remove colaborador)
  const eventoOrigem: EventoNormalizacao = {
    tipo: 'transferencia',
    colaborador_id: evento.colaborador_id,
    colaborador_nome: evento.colaborador_nome,
    posto_trabalho_id: evento.posto_origem_id,
    centro_custo_id: evento.centro_custo_id,
    cargo_id: evento.cargo_id,
    turno: evento.turno,
    data_evento: evento.data_transferencia,
    motivo: evento.motivo || 'Transferência de colaborador',
  };

  await normalizarAutomatica(eventoOrigem);

  // Normalizar posto destino (adiciona colaborador)
  // Nota: Assumindo que o posto destino tem os mesmos centro/cargo
  // Em produção, buscar dados do posto destino
  const eventoDestino: EventoNormalizacao = {
    tipo: 'admissao', // Tratar como admissão no novo posto
    colaborador_id: evento.colaborador_id,
    colaborador_nome: evento.colaborador_nome,
    posto_trabalho_id: evento.posto_destino_id,
    centro_custo_id: evento.centro_custo_id,
    cargo_id: evento.cargo_id,
    turno: evento.turno,
    data_evento: evento.data_transferencia,
    motivo: evento.motivo || 'Transferência de colaborador',
  };

  await normalizarAutomatica(eventoDestino);
}

