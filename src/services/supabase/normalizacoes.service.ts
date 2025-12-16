/**
 * Serviço para gerenciamento de Normalizações
 */

import { supabase } from '@/integrations/supabase/client';
import type {
  Normalizacao,
  NormalizacaoWithDetails,
  CreateNormalizacaoInput,
  NormalizacaoFilters,
  NormalizacaoDetalhe,
} from '@/types';
import { notifyNormalizacaoCompletada } from '../platform/notificationTemplates';
// EventoNormalizacao interface está em normalizacaoAutomatica.service.ts

export const normalizacoesService = {
  /**
   * Lista normalizações com filtros opcionais
   */
  async list(filters?: NormalizacaoFilters): Promise<Normalizacao[]> {
    let query = supabase.from('normalizacoes').select('*');

    if (filters) {
      if (filters.empresa_id) {
        query = query.eq('empresa_id', filters.empresa_id);
      }
      if (filters.plano_id) {
        query = query.eq('plano_id', filters.plano_id);
      }
      if (filters.tipo) {
        query = query.eq('tipo', filters.tipo);
      }
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.data_referencia_inicio) {
        query = query.gte('data_referencia', filters.data_referencia_inicio);
      }
      if (filters.data_referencia_fim) {
        query = query.lte('data_referencia', filters.data_referencia_fim);
      }
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Erro ao listar normalizações: ${error.message}`);
    }

    return data || [];
  },

  /**
   * Busca uma normalização por ID
   */
  async getById(id: string): Promise<NormalizacaoWithDetails | null> {
    const { data, error } = await supabase
      .from('normalizacoes')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; // Não encontrado
      }
      throw new Error(`Erro ao buscar normalização: ${error.message}`);
    }

    const detalhes = await this.getDetalhes(id);

    return {
      ...data,
      detalhes,
    } as NormalizacaoWithDetails;
  },

  /**
   * Cria uma nova normalização
   */
  async create(input: CreateNormalizacaoInput, userId: string): Promise<Normalizacao> {
    const { data, error } = await supabase
      .from('normalizacoes')
      .insert({
        ...input,
        status: 'pendente',
        total_postos: 0,
        total_alteracoes: 0,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao criar normalização: ${error.message}`);
    }

    return data;
  },

  /**
   * Deleta uma normalização
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('normalizacoes').delete().eq('id', id);

    if (error) {
      throw new Error(`Erro ao deletar normalização: ${error.message}`);
    }
  },

  /**
   * Busca detalhes de uma normalização
   */
  async getDetalhes(normalizacaoId: string): Promise<NormalizacaoDetalhe[]> {
    const { data, error } = await supabase
      .from('normalizacoes_detalhes')
      .select('*')
      .eq('normalizacao_id', normalizacaoId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Erro ao buscar detalhes: ${error.message}`);
    }

    return data || [];
  },

  /**
   * Executa uma normalização (processa dados)
   */
  async executar(id: string): Promise<NormalizacaoWithDetails> {
    const normalizacao = await this.getById(id);
    if (!normalizacao) {
      throw new Error('Normalização não encontrada');
    }

    if (normalizacao.status !== 'pendente') {
      throw new Error('Apenas normalizações pendentes podem ser executadas');
    }

    // Atualizar status para processando
    await supabase
      .from('normalizacoes')
      .update({ status: 'processando' })
      .eq('id', id);

    try {
      // Buscar todos os postos do plano
      const { data: postos } = await supabase
        .from('postos_trabalho')
        .select('id')
        .eq('empresa_id', normalizacao.empresa_id)
        .eq('ativo', true);

      if (!postos) {
        throw new Error('Nenhum posto encontrado');
      }

      let totalAlteracoes = 0;

      // Para cada posto, sincronizar vagas efetivas com previstas
      for (const posto of postos) {
        // Buscar vagas efetivas
        const { data: efetivas } = await supabase
          .from('vagas_efetivas')
          .select('id')
          .eq('posto_trabalho_id', posto.id)
          .eq('status', 'ocupada')
          .is('data_desligamento', null);

        const quantidadeEfetiva = efetivas?.length || 0;

        // Buscar vagas previstas no plano
        const { data: prevista } = await supabase
          .from('vagas_previstas')
          .select('quantidade')
          .eq('plano_id', normalizacao.plano_id)
          .eq('posto_trabalho_id', posto.id)
          .single();

        const quantidadePrevista = prevista?.quantidade || 0;

        // Se houver diferença, criar detalhe
        if (quantidadeEfetiva !== quantidadePrevista) {
          await supabase.from('normalizacoes_detalhes').insert({
            normalizacao_id: id,
            posto_trabalho_id: posto.id,
            tipo_operacao: quantidadeEfetiva > quantidadePrevista ? 'ajuste' : 'sincronizacao',
            vagas_antes: quantidadePrevista,
            vagas_depois: quantidadeEfetiva,
            motivo: 'Normalização automática',
          });

          totalAlteracoes++;
        }
      }

      // Atualizar normalização como concluída
      const { data: updated } = await supabase
        .from('normalizacoes')
        .update({
          status: 'concluida',
          total_postos: postos.length,
          total_alteracoes: totalAlteracoes,
          data_fim: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (!updated) {
        throw new Error('Erro ao atualizar normalização');
      }

      const detalhes = await this.getDetalhes(id);

      // E5: Notificar RH e Supervisores sobre normalização completada
      try {
        // Buscar usuários RH e supervisores
        const { data: rhUsers } = await supabase
          .from('profiles')
          .select('user_id')
          .or('roles.cs.{rh_admin,gerente,diretor}');

        const destinatariosIds = (rhUsers || []).map((u) => u.user_id);

        if (destinatariosIds.length > 0) {
          const periodo = `${normalizacao.data_referencia}${normalizacao.data_competencia ? ` - ${normalizacao.data_competencia}` : ''}`;
          
          await notifyNormalizacaoCompletada(
            periodo,
            postos.length,
            totalAlteracoes,
            'sucesso',
            destinatariosIds,
            id
          );
        }
      } catch (error) {
        console.error('Erro ao enviar notificação E5:', error);
        // Não falhar a operação se notificação falhar
      }

      return {
        ...updated,
        detalhes,
      } as NormalizacaoWithDetails;
    } catch (error) {
      // Em caso de erro, atualizar status
      await supabase
        .from('normalizacoes')
        .update({
          status: 'erro',
          observacoes: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        })
        .eq('id', id);
      throw error;
    }
  },

  /**
   * Executa normalização Efetivo para Previsto
   * Replica quadro efetivo de uma data histórica para o quadro previsto
   */
  async executeEfetivoParaPrevisto(
    dataHistoricos: string,
    dataGeracao: string,
    tipoControle: 'diario' | 'competencia',
    planoId: string,
    userId: string
  ): Promise<NormalizacaoWithDetails> {
    // Buscar plano para obter empresa_id
    const { data: plano } = await supabase
      .from('planos_vagas')
      .select('empresa_id')
      .eq('id', planoId)
      .single();

    if (!plano) {
      throw new Error('Plano não encontrado');
    }

    // Criar registro de normalização
    const codigo = `EFETIVO_PREVISTO_${new Date().toISOString().split('T')[0]}`;
    const normalizacao = await this.create(
      {
        codigo,
        tipo: tipoControle === 'diario' ? 'diaria' : 'competencia',
        empresa_id: plano.empresa_id,
        plano_id: planoId,
        data_referencia: dataGeracao,
        observacoes: `Normalização Efetivo→Previsto. Data Históricos: ${dataHistoricos}`,
      },
      userId
    );

    // Buscar todos os postos do plano
    const { data: postos } = await supabase
      .from('postos_trabalho')
      .select('id')
      .eq('empresa_id', plano.empresa_id)
      .eq('ativo', true);

    if (!postos || postos.length === 0) {
      throw new Error('Nenhum posto encontrado');
    }

    let totalAlteracoes = 0;

    try {
      // Para cada posto, contar colaboradores alocados na data históricos
      for (const posto of postos) {
        // Buscar vagas efetivas na data históricos
        const { data: efetivas } = await supabase
          .from('vagas_efetivas')
          .select('id')
          .eq('posto_trabalho_id', posto.id)
          .eq('status', 'ocupada')
          .lte('data_admissao', dataHistoricos)
          .or(`data_desligamento.is.null,data_desligamento.gt.${dataHistoricos}`);

        const quantidadeEfetiva = efetivas?.length || 0;

        // Verificar se já existe vaga prevista para este posto no plano
        const { data: previstaExistente } = await supabase
          .from('vagas_previstas')
          .select('id, quantidade')
          .eq('plano_id', planoId)
          .eq('posto_trabalho_id', posto.id)
          .single();

        if (previstaExistente) {
          // Atualizar quantidade
          await supabase
            .from('vagas_previstas')
            .update({ quantidade: quantidadeEfetiva })
            .eq('id', previstaExistente.id);
        } else {
          // Criar nova vaga prevista
          await supabase.from('vagas_previstas').insert({
            plano_id: planoId,
            posto_trabalho_id: posto.id,
            quantidade: quantidadeEfetiva,
            created_by: userId,
          });
        }

        // Criar detalhe de normalização
        await supabase.from('normalizacoes_detalhes').insert({
          normalizacao_id: normalizacao.id,
          posto_trabalho_id: posto.id,
          tipo_operacao: 'normalizacao_efetivo_previsto',
          vagas_antes: previstaExistente?.quantidade || 0,
          vagas_depois: quantidadeEfetiva,
          motivo: `Normalização Efetivo→Previsto. Data Históricos: ${dataHistoricos}`,
        });

        totalAlteracoes++;
      }

      // Atualizar normalização como concluída
      const { data: updated } = await supabase
        .from('normalizacoes')
        .update({
          status: 'concluida',
          total_postos: postos.length,
          total_alteracoes: totalAlteracoes,
          data_fim: new Date().toISOString(),
        })
        .eq('id', normalizacao.id)
        .select()
        .single();

      if (!updated) {
        throw new Error('Erro ao atualizar normalização');
      }

      const detalhes = await this.getDetalhes(normalizacao.id);

      return {
        ...updated,
        detalhes,
      } as NormalizacaoWithDetails;
    } catch (error) {
      await supabase
        .from('normalizacoes')
        .update({
          status: 'erro',
          observacoes: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        })
        .eq('id', normalizacao.id);
      throw error;
    }
  },

  /**
   * Executa normalização Previsto para Previsto
   * Replica quadro previsto de uma competência para um período de competências
   */
  async executePrevistoParaPrevisto(
    dataQuadro: string,
    periodoInicial: string, // MM/YYYY
    periodoFinal: string, // MM/YYYY
    considerarObservacao: boolean,
    planoId: string,
    userId: string
  ): Promise<NormalizacaoWithDetails> {
    // Buscar plano
    const { data: plano } = await supabase
      .from('planos_vagas')
      .select('empresa_id')
      .eq('id', planoId)
      .single();

    if (!plano) {
      throw new Error('Plano não encontrado');
    }

    // Criar registro de normalização
    const codigo = `PREVISTO_PREVISTO_${new Date().toISOString().split('T')[0]}`;
    const normalizacao = await this.create(
      {
        codigo,
        tipo: 'competencia',
        empresa_id: plano.empresa_id,
        plano_id: planoId,
        data_referencia: dataQuadro,
        observacoes: `Replicação Previsto→Previsto. Período: ${periodoInicial} a ${periodoFinal}`,
      },
      userId
    );

    // Buscar vagas previstas da data quadro
    const { data: vagasOrigem } = await supabase
      .from('vagas_previstas')
      .select('*')
      .eq('plano_id', planoId);

    if (!vagasOrigem || vagasOrigem.length === 0) {
      throw new Error('Nenhuma vaga prevista encontrada na data informada');
    }

    // Gerar lista de competências do período
    const competencias: string[] = [];
    const [mesInicial, anoInicial] = periodoInicial.split('/').map(Number);
    const [mesFinal, anoFinal] = periodoFinal.split('/').map(Number);

    let mesAtual = mesInicial;
    let anoAtual = anoInicial;

    while (anoAtual < anoFinal || (anoAtual === anoFinal && mesAtual <= mesFinal)) {
      competencias.push(`${String(mesAtual).padStart(2, '0')}/${anoAtual}`);
      mesAtual++;
      if (mesAtual > 12) {
        mesAtual = 1;
        anoAtual++;
      }
    }

    let totalAlteracoes = 0;

    try {
      // Para cada competência, replicar as vagas
      for (const competencia of competencias) {
        // Converter competência para data (primeiro dia do mês)
        const [mes, ano] = competencia.split('/').map(Number);
        const dataReferencia = new Date(ano, mes - 1, 1).toISOString().split('T')[0];

        for (const vagaOrigem of vagasOrigem) {
          // Verificar se já existe
          const { data: existente } = await supabase
            .from('vagas_previstas')
            .select('id')
            .eq('plano_id', planoId)
            .eq('posto_trabalho_id', vagaOrigem.posto_trabalho_id)
            .eq('data_referencia', dataReferencia)
            .single();

          if (!existente) {
            // Criar nova vaga prevista
            await supabase.from('vagas_previstas').insert({
              plano_id: planoId,
              posto_trabalho_id: vagaOrigem.posto_trabalho_id,
              quantidade: vagaOrigem.quantidade,
              created_by: userId,
            });

            totalAlteracoes++;
          }
        }
      }

      // Atualizar normalização como concluída
      const { data: updated } = await supabase
        .from('normalizacoes')
        .update({
          status: 'concluida',
          total_postos: vagasOrigem.length,
          total_alteracoes: totalAlteracoes,
          data_fim: new Date().toISOString(),
        })
        .eq('id', normalizacao.id)
        .select()
        .single();

      if (!updated) {
        throw new Error('Erro ao atualizar normalização');
      }

      const detalhes = await this.getDetalhes(normalizacao.id);

      return {
        ...updated,
        detalhes,
      } as NormalizacaoWithDetails;
    } catch (error) {
      await supabase
        .from('normalizacoes')
        .update({
          status: 'erro',
          observacoes: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        })
        .eq('id', normalizacao.id);
      throw error;
    }
  },

  /**
   * Executa normalização Efetivo
   * Processa movimentações de pessoal e gera quadro efetivo
   */
  async executeEfetivo(
    planoId: string,
    periodoInicial: string,
    periodoFinal: string | undefined,
    userId: string
  ): Promise<NormalizacaoWithDetails> {
    // Buscar plano
    const { data: plano } = await supabase
      .from('planos_vagas')
      .select('empresa_id')
      .eq('id', planoId)
      .single();

    if (!plano) {
      throw new Error('Plano não encontrado');
    }

    // Deletar registros efetivos do período antes de processar (RN-008)
    let deleteQuery = supabase
      .from('vagas_efetivas')
      .delete()
      .gte('data_referencia', periodoInicial);

    if (periodoFinal) {
      deleteQuery = deleteQuery.lte('data_referencia', periodoFinal);
    }

    await deleteQuery;

    // Criar registro de normalização
    const codigo = `EFETIVO_${new Date().toISOString().split('T')[0]}`;
    const normalizacao = await this.create(
      {
        codigo,
        tipo: 'diaria',
        empresa_id: plano.empresa_id,
        plano_id: planoId,
        data_referencia: periodoInicial,
        observacoes: `Normalização Efetivo. Período: ${periodoInicial}${periodoFinal ? ` a ${periodoFinal}` : ' em diante'}`,
      },
      userId
    );

    // Buscar TODOS os postos do plano (sem filtrar por data início controle) - RN-008
    const { data: postos } = await supabase
      .from('postos_trabalho')
      .select('id, centro_custo_id, cargo_id, filial_id, turno, local')
      .eq('empresa_id', plano.empresa_id)
      .eq('ativo', true);

    if (!postos || postos.length === 0) {
      throw new Error('Nenhum posto encontrado no plano');
    }

    let totalAlteracoes = 0;
    const periodoFim = periodoFinal || new Date().toISOString().split('T')[0];

    try {
      // Para cada posto, processar movimentações no período
      for (const posto of postos) {
        // Implementar lógica completa de contagem baseada em movimentações
        // A contagem deve considerar:
        // 1. Vagas efetivas ativas no início do período (admitidas antes e não desligadas até o início)
        // 2. Admissões no período (data_admissao entre periodoInicial e periodoFim)
        // 3. Desligamentos no período (data_desligamento entre periodoInicial e periodoFim)
        // 4. Transferências (movimentações entre postos)

        // Contar vagas efetivas ativas no início do período
        // São as vagas admitidas antes do período inicial e que não foram desligadas até o início
        const { data: efetivasAntes } = await supabase
          .from('vagas_efetivas')
          .select('id, data_admissao, data_desligamento')
          .eq('posto_trabalho_id', posto.id)
          .eq('status', 'ocupada')
          .lt('data_admissao', periodoInicial)
          .or(`data_desligamento.is.null,data_desligamento.gte.${periodoInicial}`);

        const quantidadeAntes = efetivasAntes?.length || 0;

        // Contar admissões no período
        const { data: admissoes } = await supabase
          .from('vagas_efetivas')
          .select('id')
          .eq('posto_trabalho_id', posto.id)
          .eq('status', 'ocupada')
          .gte('data_admissao', periodoInicial)
          .lte('data_admissao', periodoFim);

        const quantidadeAdmissoes = admissoes?.length || 0;

        // Contar desligamentos no período (de vagas que estavam ativas no início)
        const { data: desligamentos } = await supabase
          .from('vagas_efetivas')
          .select('id')
          .eq('posto_trabalho_id', posto.id)
          .not('data_desligamento', 'is', null)
          .gte('data_desligamento', periodoInicial)
          .lte('data_desligamento', periodoFim)
          .lt('data_admissao', periodoInicial); // Apenas desligamentos de vagas que existiam antes

        const quantidadeDesligamentos = desligamentos?.length || 0;

        // Contar vagas efetivas ativas no final do período
        // São as vagas admitidas até o final do período e que não foram desligadas até o final
        const { data: efetivasDepois } = await supabase
          .from('vagas_efetivas')
          .select('id, data_admissao, data_desligamento')
          .eq('posto_trabalho_id', posto.id)
          .eq('status', 'ocupada')
          .lte('data_admissao', periodoFim)
          .or(`data_desligamento.is.null,data_desligamento.gt.${periodoFim}`);

        const quantidadeEfetiva = efetivasDepois?.length || 0;

        // Validar cálculo: quantidadeEfetiva = quantidadeAntes + quantidadeAdmissoes - quantidadeDesligamentos
        // (pode haver pequenas diferenças devido a transferências, mas deve ser próximo)

        // Criar detalhe de normalização com informações de movimentações
        await supabase.from('normalizacoes_detalhes').insert({
          normalizacao_id: normalizacao.id,
          posto_trabalho_id: posto.id,
          tipo_operacao: 'normalizacao_efetivo',
          vagas_antes: quantidadeAntes,
          vagas_depois: quantidadeEfetiva,
          motivo: `Normalização Efetivo. Período: ${periodoInicial}${periodoFinal ? ` a ${periodoFinal}` : ''}. Admissões: ${quantidadeAdmissoes}, Desligamentos: ${quantidadeDesligamentos}`,
        });

        // Registrar auditoria (RN-004)
        try {
          const { auditoriaService } = await import('./auditoria.service');
          await auditoriaService.registrarAcao({
            tipo_acao: 'normalizacao_periodica',
            posto_trabalho_id: posto.id,
            valor_antes: quantidadeAntes,
            valor_depois: quantidadeEfetiva,
            motivo: `Normalização periódica. Período: ${periodoInicial}${periodoFinal ? ` a ${periodoFinal}` : ''}`,
            usuario_id: userId,
            normalizacao_id: normalizacao.id,
            metadata: {
              centro_custo_id: posto.centro_custo_id,
              cargo_id: posto.cargo_id,
              turno: posto.turno,
            },
          });
        } catch (error) {
          // Em produção, usar sistema de logging ao invés de console.error
          if (import.meta.env.DEV) {
            console.error('Erro ao registrar auditoria:', error);
          }
          // Não falhar se auditoria falhar
        }

        totalAlteracoes++;
      }

      // Atualizar normalização como concluída
      const { data: updated } = await supabase
        .from('normalizacoes')
        .update({
          status: 'concluida',
          total_postos: postos.length,
          total_alteracoes: totalAlteracoes,
          data_fim: new Date().toISOString(),
        })
        .eq('id', normalizacao.id)
        .select()
        .single();

      if (!updated) {
        throw new Error('Erro ao atualizar normalização');
      }

      const detalhes = await this.getDetalhes(normalizacao.id);

      // E5: Notificar RH e Supervisores sobre normalização completada
      try {
        // Buscar usuários RH e supervisores
        const { data: rhUsers } = await supabase
          .from('profiles')
          .select('user_id')
          .or('roles.cs.{rh_admin,gerente,diretor}');

        const destinatariosIds = (rhUsers || []).map((u) => u.user_id);

        if (destinatariosIds.length > 0) {
          const periodo = `${periodoInicial}${periodoFinal ? ` - ${periodoFinal}` : ' em diante'}`;
          
          await notifyNormalizacaoCompletada(
            periodo,
            postos.length,
            totalAlteracoes,
            'sucesso',
            destinatariosIds,
            normalizacao.id
          );
        }
      } catch (error) {
        console.error('Erro ao enviar notificação E5:', error);
        // Não falhar a operação se notificação falhar
      }

      return {
        ...updated,
        detalhes,
      } as NormalizacaoWithDetails;
    } catch (error) {
      await supabase
        .from('normalizacoes')
        .update({
          status: 'erro',
          observacoes: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        })
        .eq('id', normalizacao.id);
      throw error;
    }
  },
};

// Função normalizarAutomatica movida para normalizacaoAutomatica.service.ts
// Importar de lá: import { normalizarAutomatica } from './normalizacaoAutomatica.service';
