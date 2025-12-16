/**
 * Helper para configuração de Real-time Subscriptions do Supabase
 * 
 * Este arquivo contém funções auxiliares para configurar subscriptions
 * em tempo real para notificações e outras entidades que precisam de updates em tempo real.
 */

import { supabase } from './client';
import type { RealtimeChannel } from '@supabase/supabase-js';

/**
 * Configura subscription para notificações em tempo real
 */
export function subscribeToNotifications(
  userId: string,
  callback: (payload: any) => void
): RealtimeChannel {
  const channel = supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'notificacoes',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();

  return channel;
}

/**
 * Configura subscription para propostas em tempo real
 */
export function subscribeToPropostas(
  filters?: { empresa_id?: string; solicitante_id?: string },
  callback?: (payload: any) => void
): RealtimeChannel {
  let filter = '';
  if (filters?.empresa_id) {
    filter = `empresa_id=eq.${filters.empresa_id}`;
  } else if (filters?.solicitante_id) {
    filter = `solicitante_id=eq.${filters.solicitante_id}`;
  }

  const channel = supabase
    .channel('propostas')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'propostas',
        ...(filter && { filter }),
      },
      callback || (() => {})
    )
    .subscribe();

  return channel;
}

/**
 * Configura subscription para normalizações em tempo real
 */
export function subscribeToNormalizacoes(
  empresaId?: string,
  callback?: (payload: any) => void
): RealtimeChannel {
  const channel = supabase
    .channel('normalizacoes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'normalizacoes',
        ...(empresaId && { filter: `empresa_id=eq.${empresaId}` }),
      },
      callback || (() => {})
    )
    .subscribe();

  return channel;
}

/**
 * Remove subscription de um channel
 */
export function unsubscribe(channel: RealtimeChannel): void {
  supabase.removeChannel(channel);
}

