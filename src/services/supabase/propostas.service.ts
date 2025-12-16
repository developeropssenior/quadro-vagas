/**
 * Serviço para gerenciamento de Propostas e Workflow
 */

import { supabase } from '@/integrations/supabase/client';
import type {
  Proposta,
  PropostaWithDetails,
  CreatePropostaInput,
  UpdatePropostaInput,
  PropostaFilters,
  PropostaWorkflow,
  NivelAprovacao,
  AcaoWorkflow,
} from '@/types';
import { notificationsService } from '../platform/notifications.service';
import {
  notifyPropostaCriada,
  notifyPropostaAprovada,
  notifyPropostaRejeitada,
  notifyPropostaEfetivada,
} from '../platform/notificationTemplates';
import { workflowService } from './workflow.service';

export const propostasService = {
  /**
   * Lista propostas com filtros opcionais
   */
  async list(filters?: PropostaFilters): Promise<PropostaWithDetails[]> {
    let query = supabase
      .from('propostas')
      .select(`
        *,
        posto_trabalho:posto_trabalho_id(*),
        posto_destino:posto_destino_id(*),
        solicitante:solicitante_id(id, email)
      `);

    if (filters) {
      if (filters.status && filters.status.length > 0) {
        query = query.in('status', filters.status);
      }
      if (filters.tipo && filters.tipo.length > 0) {
        query = query.in('tipo', filters.tipo);
      }
      if (filters.empresa_id) {
        query = query.eq('empresa_id', filters.empresa_id);
      }
      if (filters.plano_id) {
        query = query.eq('plano_id', filters.plano_id);
      }
      if (filters.posto_trabalho_id) {
        query = query.eq('posto_trabalho_id', filters.posto_trabalho_id);
      }
      if (filters.solicitante_id) {
        query = query.eq('solicitante_id', filters.solicitante_id);
      }
      if (filters.search) {
        query = query.or(
          `descricao.ilike.%${filters.search}%,numero.eq.${parseInt(filters.search) || 0}`
        );
      }
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Erro ao listar propostas: ${error.message}`);
    }

    // Buscar workflow para cada proposta
    const propostasWithWorkflow = await Promise.all(
      (data || []).map(async (proposta) => {
        const workflow = await this.getWorkflow(proposta.id);
        return {
          ...proposta,
          workflow,
        } as PropostaWithDetails;
      })
    );

    return propostasWithWorkflow;
  },

  /**
   * Busca uma proposta por ID com detalhes completos
   */
  async getById(id: string): Promise<PropostaWithDetails | null> {
    const { data, error } = await supabase
      .from('propostas')
      .select(`
        *,
        posto_trabalho:posto_trabalho_id(*),
        posto_destino:posto_destino_id(*),
        solicitante:solicitante_id(id, email)
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Erro ao buscar proposta: ${error.message}`);
    }

    const workflow = await this.getWorkflow(id);

    return {
      ...data,
      workflow,
    } as PropostaWithDetails;
  },

  /**
   * Cria uma nova proposta
   */
  async create(input: CreatePropostaInput, userId: string): Promise<Proposta> {
    // Buscar vagas atuais do posto
    const { data: postoData } = await supabase
      .from('postos_trabalho')
      .select('empresa_id')
      .eq('id', input.posto_trabalho_id)
      .single();

    if (!postoData) {
      throw new Error('Posto de trabalho não encontrado');
    }

    // Buscar plano para obter empresa_id
    const { data: planoData } = await supabase
      .from('planos_vagas')
      .select('empresa_id')
      .eq('id', input.plano_id)
      .single();

    if (!planoData) {
      throw new Error('Plano não encontrado');
    }

    // Buscar vagas previstas atuais
    const { data: vagasPrevistas } = await supabase
      .from('vagas_previstas')
      .select('quantidade')
      .eq('posto_trabalho_id', input.posto_trabalho_id)
      .eq('plano_id', input.plano_id)
      .single();

    const vagas_atuais = vagasPrevistas?.quantidade || 0;

    const { data, error } = await supabase
      .from('propostas')
      .insert({
        ...input,
        empresa_id: planoData.empresa_id,
        vagas_atuais,
        status: 'rascunho',
        solicitante_id: userId,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao criar proposta: ${error.message}`);
    }

    return data;
  },

  /**
   * Atualiza uma proposta
   */
  async update(id: string, updates: UpdatePropostaInput): Promise<Proposta> {
    const { data, error } = await supabase
      .from('propostas')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar proposta: ${error.message}`);
    }

    return data;
  },

  /**
   * Deleta uma proposta (apenas rascunho)
   */
  async delete(id: string): Promise<void> {
    const proposta = await this.getById(id);
    if (!proposta) {
      throw new Error('Proposta não encontrada');
    }

    if (proposta.status !== 'rascunho') {
      throw new Error('Apenas propostas em rascunho podem ser deletadas');
    }

    const { error } = await supabase.from('propostas').delete().eq('id', id);

    if (error) {
      throw new Error(`Erro ao deletar proposta: ${error.message}`);
    }
  },

  /**
   * Envia proposta para aprovação (muda status para nivel_1)
   */
  async enviarParaAprovacao(id: string): Promise<Proposta> {
    const proposta = await this.getById(id);
    if (!proposta) {
      throw new Error('Proposta não encontrada');
    }

    if (proposta.status !== 'rascunho') {
      throw new Error('Apenas propostas em rascunho podem ser enviadas para aprovação');
    }

    const updated = await this.update(id, {
      status: 'nivel_1',
      data_envio: new Date().toISOString(),
    });

    // Criar registro de workflow
    await this.addWorkflowStep(id, 'nivel_1', 'aguardando', undefined, undefined);

    // E1: Notificar aprovadores do nível 1
    try {
      const aprovadoresNivel1 = await workflowService.getAprovadoresPorNivel(
        'nivel_1',
        proposta.empresa_id,
        proposta.posto_trabalho?.centro_custo_id
      );

      const solicitanteNome = proposta.solicitante?.email || 'Usuário';
      const cargoNome = proposta.posto_trabalho?.cargo?.nome || proposta.descricao;
      const centroNome = proposta.posto_trabalho?.centro_custo?.nome || 'N/A';

      // Notificar primeiro aprovador (ou todos se necessário)
      if (aprovadoresNivel1.length > 0) {
        await notifyPropostaCriada(
          proposta.numero,
          proposta.tipo,
          cargoNome,
          solicitanteNome,
          centroNome,
          aprovadoresNivel1[0], // Notificar primeiro aprovador
          id
        );
      }
    } catch (error) {
      console.error('Erro ao enviar notificação E1:', error);
      // Não falhar a operação se notificação falhar
    }

    return updated;
  },

  /**
   * Aprova proposta em um nível específico
   */
  async aprovar(
    id: string,
    nivel: NivelAprovacao,
    aprovadorId: string,
    comentario?: string
  ): Promise<Proposta> {
    const proposta = await this.getById(id);
    if (!proposta) {
      throw new Error('Proposta não encontrada');
    }

    // Verificar se o nível está correto
    const nivelAtual = this.getNivelAtual(proposta.status);
    if (nivelAtual !== nivel) {
      throw new Error(`Proposta não está no nível ${nivel}`);
    }

    // Adicionar registro de workflow
    await this.addWorkflowStep(id, nivel, 'aprovado', aprovadorId, comentario);

    // Determinar próximo status
    const proximoStatus = this.getProximoStatus(proposta.status);

    const updated = await this.update(id, {
      status: proximoStatus,
      ...(proximoStatus === 'aprovada' && { data_aprovacao: new Date().toISOString() }),
    });

    // E2: Notificar próximo aprovador ou RH
    try {
      let proximoAprovadorId: string | null = null;
      let proximoNivel: string | null = null;

      if (proximoStatus === 'rh') {
        // Buscar usuários RH
        const { data: rhUsers } = await supabase
          .from('profiles')
          .select('user_id')
          .contains('roles', ['rh_admin']);
        proximoAprovadorId = rhUsers?.[0]?.user_id || null;
        proximoNivel = 'rh';
      } else if (proximoStatus.startsWith('nivel_')) {
        proximoNivel = proximoStatus;
        const aprovadores = await workflowService.getAprovadoresPorNivel(
          proximoStatus as 'nivel_1' | 'nivel_2' | 'nivel_3',
          proposta.empresa_id,
          proposta.posto_trabalho?.centro_custo_id
        );
        proximoAprovadorId = aprovadores[0] || null;
      }

      if (proximoAprovadorId) {
        // Buscar nome do aprovador atual
        const { data: aprovadorAtual } = await supabase
          .from('profiles')
          .select('email, nome_completo')
          .eq('user_id', aprovadorId)
          .single();

        const aprovadorNome = aprovadorAtual?.nome_completo || aprovadorAtual?.email || 'Aprovador';

        await notifyPropostaAprovada(
          proposta.numero,
          nivel,
          proximoNivel,
          aprovadorNome,
          proximoAprovadorId,
          id
        );
      }
    } catch (error) {
      console.error('Erro ao enviar notificação E2:', error);
      // Não falhar a operação se notificação falhar
    }

    return updated;
  },

  /**
   * Rejeita proposta
   */
  async rejeitar(
    id: string,
    nivel: NivelAprovacao,
    aprovadorId: string,
    motivo: string
  ): Promise<Proposta> {
    const proposta = await this.getById(id);
    if (!proposta) {
      throw new Error('Proposta não encontrada');
    }

    // Adicionar registro de workflow
    await this.addWorkflowStep(id, nivel, 'rejeitado', aprovadorId, motivo);

    // Atualizar proposta
    const updated = await this.update(id, {
      status: 'rejeitada',
      motivo_rejeicao: motivo,
    });

    // E3: Notificar solicitante sobre rejeição
    try {
      // Buscar nome do rejeitador
      const { data: rejeitador } = await supabase
        .from('profiles')
        .select('email, nome_completo')
        .eq('user_id', aprovadorId)
        .single();

      const rejeitadorNome = rejeitador?.nome_completo || rejeitador?.email || 'Aprovador';
      const dataRejeicao = new Date().toLocaleString('pt-BR');

      await notifyPropostaRejeitada(
        proposta.numero,
        nivel,
        motivo,
        rejeitadorNome,
        dataRejeicao,
        proposta.solicitante_id,
        id
      );
    } catch (error) {
      console.error('Erro ao enviar notificação E3:', error);
      // Não falhar a operação se notificação falhar
    }

    return updated;
  },

  /**
   * Efetiva proposta (aplica mudanças no quadro)
   */
  async efetivar(id: string, userId: string): Promise<Proposta> {
    const proposta = await this.getById(id);
    if (!proposta) {
      throw new Error('Proposta não encontrada');
    }

    if (proposta.status !== 'aprovada') {
      throw new Error('Apenas propostas aprovadas podem ser efetivadas');
    }

    // Aplicar mudanças no quadro baseado no tipo de proposta
    await this.aplicarMudancasNoQuadro(proposta);

    // Adicionar registro de workflow
    await this.addWorkflowStep(id, 'rh', 'aprovado', userId, 'Proposta efetivada');

    // Atualizar proposta
    const updated = await this.update(id, {
      status: 'efetivada',
      data_efetivacao: new Date().toISOString(),
    });

    // E4: Notificar todos os envolvidos sobre efetivação
    try {
      // Buscar todos os envolvidos (solicitante + aprovadores do workflow)
      const workflow = await this.getWorkflow(id);
      const envolvidosIds = new Set<string>([proposta.solicitante_id]);

      // Adicionar aprovadores do workflow
      workflow.forEach((wf) => {
        if (wf.aprovador_id) {
          envolvidosIds.add(wf.aprovador_id);
        }
      });

      // Adicionar usuário que efetivou
      envolvidosIds.add(userId);

      // Buscar nome do responsável
      const { data: responsavel } = await supabase
        .from('profiles')
        .select('email, nome_completo')
        .eq('user_id', userId)
        .single();

      const responsavelNome = responsavel?.nome_completo || responsavel?.email || 'RH';
      const alteracao = `${proposta.tipo === 'inclusao' ? '+' : proposta.tipo === 'exclusao' ? '-' : ''}${proposta.vagas_solicitadas} ${proposta.posto_trabalho?.cargo?.nome || 'vagas'}`;
      const dataEfetivacao = new Date().toLocaleString('pt-BR');

      await notifyPropostaEfetivada(
        proposta.numero,
        alteracao,
        dataEfetivacao,
        responsavelNome,
        Array.from(envolvidosIds),
        id
      );
    } catch (error) {
      console.error('Erro ao enviar notificação E4:', error);
      // Não falhar a operação se notificação falhar
    }

    return updated;
  },

  /**
   * Busca histórico de workflow de uma proposta
   */
  async getWorkflow(propostaId: string): Promise<PropostaWorkflow[]> {
    const { data, error } = await supabase
      .from('propostas_workflow')
      .select('*')
      .eq('proposta_id', propostaId)
      .order('data_acao', { ascending: true });

    if (error) {
      throw new Error(`Erro ao buscar workflow: ${error.message}`);
    }

    return data || [];
  },

  /**
   * Adiciona um passo ao workflow
   */
  async addWorkflowStep(
    propostaId: string,
    nivel: NivelAprovacao,
    acao: AcaoWorkflow,
    aprovadorId?: string,
    comentario?: string
  ): Promise<PropostaWorkflow> {
    const { data, error } = await supabase
      .from('propostas_workflow')
      .insert({
        proposta_id: propostaId,
        nivel,
        acao,
        aprovador_id: aprovadorId,
        comentario,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao adicionar passo ao workflow: ${error.message}`);
    }

    return data;
  },

  /**
   * Aplica mudanças da proposta no quadro
   */
  async aplicarMudancasNoQuadro(proposta: PropostaWithDetails): Promise<void> {
    switch (proposta.tipo) {
      case 'inclusao':
      case 'alteracao': {
        // Atualizar ou criar vaga prevista
        const { error } = await supabase
          .from('vagas_previstas')
          .upsert({
            plano_id: proposta.plano_id,
            posto_trabalho_id: proposta.posto_trabalho_id,
            quantidade: proposta.vagas_solicitadas,
            created_by: proposta.solicitante_id,
          }, {
            onConflict: 'plano_id,posto_trabalho_id',
          });

        if (error) {
          throw new Error(`Erro ao aplicar mudanças: ${error.message}`);
        }
        break;
      }
      case 'exclusao': {
        // Remover vaga prevista
        const { error } = await supabase
          .from('vagas_previstas')
          .delete()
          .eq('plano_id', proposta.plano_id)
          .eq('posto_trabalho_id', proposta.posto_trabalho_id);

        if (error) {
          throw new Error(`Erro ao aplicar mudanças: ${error.message}`);
        }
        break;
      }
      case 'transferencia': {
        if (!proposta.posto_destino_id || !proposta.quantidade_transferencia) {
          throw new Error('Dados de transferência incompletos');
        }

        // Reduzir vagas do posto origem
        const { data: origem } = await supabase
          .from('vagas_previstas')
          .select('quantidade')
          .eq('plano_id', proposta.plano_id)
          .eq('posto_trabalho_id', proposta.posto_trabalho_id)
          .single();

        if (origem) {
          await supabase
            .from('vagas_previstas')
            .update({
              quantidade: origem.quantidade - proposta.quantidade_transferencia,
            })
            .eq('plano_id', proposta.plano_id)
            .eq('posto_trabalho_id', proposta.posto_trabalho_id);
        }

        // Aumentar vagas do posto destino
        const { data: destino } = await supabase
          .from('vagas_previstas')
          .select('quantidade')
          .eq('plano_id', proposta.plano_id)
          .eq('posto_trabalho_id', proposta.posto_destino_id)
          .single();

        if (destino) {
          await supabase
            .from('vagas_previstas')
            .update({
              quantidade: destino.quantidade + proposta.quantidade_transferencia,
            })
            .eq('plano_id', proposta.plano_id)
            .eq('posto_trabalho_id', proposta.posto_destino_id);
        } else {
          await supabase
            .from('vagas_previstas')
            .insert({
              plano_id: proposta.plano_id,
              posto_trabalho_id: proposta.posto_destino_id,
              quantidade: proposta.quantidade_transferencia,
              created_by: proposta.solicitante_id,
            });
        }
        break;
      }
    }
  },

  /**
   * Helper: Obtém nível atual baseado no status
   */
  getNivelAtual(status: string): NivelAprovacao | null {
    const map: Record<string, NivelAprovacao> = {
      nivel_1: 'nivel_1',
      nivel_2: 'nivel_2',
      nivel_3: 'nivel_3',
      rh: 'rh',
    };
    return map[status] || null;
  },

  /**
   * Helper: Obtém próximo status após aprovação
   */
  getProximoStatus(status: string): string {
    const map: Record<string, string> = {
      nivel_1: 'nivel_2',
      nivel_2: 'nivel_3',
      nivel_3: 'rh',
      rh: 'aprovada',
    };
    return map[status] || status;
  },
};

