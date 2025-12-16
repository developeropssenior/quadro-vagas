/**
 * Serviço para gerenciamento de Vagas Reservadas
 */

import { supabase } from '@/integrations/supabase/client';

export interface VagaReservada {
  id: string;
  posto_trabalho_id: string;
  quantidade: number;
  motivo: string;
  data_reserva: string;
  data_expiracao?: string;
  status: 'reservada' | 'aberta' | 'ocupada' | 'bloqueada';
  reservado_por?: string;
  created_at: string;
  updated_at: string;
  posto_trabalho?: {
    id: string;
    codigo: string;
    nome: string;
  };
}

export interface CreateVagaReservadaInput {
  posto_trabalho_id: string;
  quantidade: number;
  motivo: string;
  data_reserva?: string;
  data_expiracao?: string;
  status?: 'reservada' | 'aberta' | 'ocupada' | 'bloqueada';
}

export interface UpdateVagaReservadaInput {
  quantidade?: number;
  motivo?: string;
  data_expiracao?: string;
  status?: 'reservada' | 'aberta' | 'ocupada' | 'bloqueada';
}

export const reservasService = {
  /**
   * Lista todas as vagas reservadas
   */
  async list(): Promise<VagaReservada[]> {
    const { data, error } = await supabase
      .from('vagas_reservadas')
      .select(`
        *,
        posto_trabalho:posto_trabalho_id(id, codigo, nome)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Erro ao listar reservas: ${error.message}`);
    }

    return (data || []) as VagaReservada[];
  },

  /**
   * Busca uma reserva por ID
   */
  async getById(id: string): Promise<VagaReservada | null> {
    const { data, error } = await supabase
      .from('vagas_reservadas')
      .select(`
        *,
        posto_trabalho:posto_trabalho_id(id, codigo, nome)
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Erro ao buscar reserva: ${error.message}`);
    }

    return data as VagaReservada;
  },

  /**
   * Cria uma nova reserva
   */
  async create(input: CreateVagaReservadaInput, userId: string): Promise<VagaReservada> {
    const { data, error } = await supabase
      .from('vagas_reservadas')
      .insert({
        ...input,
        status: input.status || 'reservada',
        data_reserva: input.data_reserva || new Date().toISOString().split('T')[0],
        reservado_por: userId,
      })
      .select(`
        *,
        posto_trabalho:posto_trabalho_id(id, codigo, nome)
      `)
      .single();

    if (error) {
      throw new Error(`Erro ao criar reserva: ${error.message}`);
    }

    return data as VagaReservada;
  },

  /**
   * Atualiza uma reserva
   */
  async update(id: string, input: UpdateVagaReservadaInput): Promise<VagaReservada> {
    const { data, error } = await supabase
      .from('vagas_reservadas')
      .update(input)
      .eq('id', id)
      .select(`
        *,
        posto_trabalho:posto_trabalho_id(id, codigo, nome)
      `)
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar reserva: ${error.message}`);
    }

    return data as VagaReservada;
  },

  /**
   * Deleta uma reserva
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('vagas_reservadas').delete().eq('id', id);

    if (error) {
      throw new Error(`Erro ao deletar reserva: ${error.message}`);
    }
  },
};

