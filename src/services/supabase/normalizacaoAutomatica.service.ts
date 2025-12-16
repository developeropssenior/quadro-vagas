/**
 * Serviço para normalização automática em tempo real
 * Conforme RN-001 do PRD PARTE 4
 */

import { supabase } from '@/integrations/supabase/client';
import { notifyAlertPcD } from '../platform/notificationTemplates';
import { analyticsService } from './analytics.service';

export interface EventoNormalizacao {
  tipo: 'admissao' | 'desligamento' | 'transferencia';
  colaborador_id?: string;
  colaborador_nome?: string;
  posto_trabalho_id: string;
  centro_custo_id: string;
  cargo_id: string;
  turno?: string;
  data_evento: string;
  motivo?: string;
}

/**
 * Normaliza quadro efetivo automaticamente em tempo real (< 2 segundos)
 * RN-001: Normalização Automática
 */
export async function normalizarAutomatica(evento: EventoNormalizacao): Promise<void> {
  try {
    // 1. Buscar posto afetado
    const { data: posto } = await supabase
      .from('postos_trabalho')
      .select('id, centro_custo_id, cargo_id, turno, empresa_id')
      .eq('id', evento.posto_trabalho_id)
      .single();

    if (!posto) {
      throw new Error('Posto de trabalho não encontrado');
    }

    // 2. Buscar quantidade atual de vagas efetivas ANTES da mudança
    const { data: efetivasAntes } = await supabase
      .from('vagas_efetivas')
      .select('id')
      .eq('posto_trabalho_id', evento.posto_trabalho_id)
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    const quantidadeAntes = efetivasAntes?.length || 0;

    // 3. Aplicar mudança baseada no tipo de evento
    if (evento.tipo === 'admissao') {
      // Criar nova vaga efetiva
      await supabase.from('vagas_efetivas').insert({
        posto_trabalho_id: evento.posto_trabalho_id,
        colaborador_id: evento.colaborador_id,
        colaborador_nome: evento.colaborador_nome,
        status: 'ocupada',
        data_admissao: evento.data_evento,
        data_referencia: evento.data_evento,
      });
    } else if (evento.tipo === 'desligamento') {
      // Marcar vaga efetiva como desligada
      if (evento.colaborador_id) {
        await supabase
          .from('vagas_efetivas')
          .update({
            status: 'desligada',
            data_desligamento: evento.data_evento,
          })
          .eq('posto_trabalho_id', evento.posto_trabalho_id)
          .eq('colaborador_id', evento.colaborador_id)
          .is('data_desligamento', null);
      }
    } else if (evento.tipo === 'transferencia') {
      // Remover do posto origem e adicionar ao posto destino
      // (implementação simplificada - pode precisar de ajustes)
      if (evento.colaborador_id) {
        await supabase
          .from('vagas_efetivas')
          .update({
            posto_trabalho_id: evento.posto_trabalho_id, // Novo posto
            data_referencia: evento.data_evento,
          })
          .eq('colaborador_id', evento.colaborador_id)
          .is('data_desligamento', null);
      }
    }

    // 4. Buscar quantidade DEPOIS da mudança
    const { data: efetivasDepois } = await supabase
      .from('vagas_efetivas')
      .select('id')
      .eq('posto_trabalho_id', evento.posto_trabalho_id)
      .eq('status', 'ocupada')
      .is('data_desligamento', null);

    const quantidadeDepois = efetivasDepois?.length || 0;

    // 5. Criar entrada de auditoria (RN-004)
    try {
      const { auditoriaService } = await import('./auditoria.service');
      await auditoriaService.registrarAcao({
        tipo_acao: evento.tipo,
        posto_trabalho_id: evento.posto_trabalho_id,
        colaborador_id: evento.colaborador_id,
        colaborador_nome: evento.colaborador_nome,
        valor_antes: quantidadeAntes,
        valor_depois: quantidadeDepois,
        motivo: evento.motivo || `Normalização automática - ${evento.tipo}`,
        usuario_id: 'sistema',
        metadata: {
          centro_custo_id: evento.centro_custo_id,
          cargo_id: evento.cargo_id,
          turno: evento.turno,
        },
      });
    } catch (error) {
      console.error('Erro ao registrar auditoria:', error);
      // Não falhar se auditoria falhar
    }

    // 6. Verificar se precisa alertar PcD (E6)
    try {
      const compliance = await analyticsService.getPcDCompliance(posto.empresa_id);
      
      if (!compliance.em_conformidade && compliance.deficit) {
        // Buscar RH e Diretores para alertar
        const { data: rhUsers } = await supabase
          .from('profiles')
          .select('user_id')
          .or('roles.cs.{rh_admin,diretor}');

        const destinatariosIds = (rhUsers || []).map((u) => u.user_id);

        if (destinatariosIds.length > 0) {
          // Buscar nome da empresa
          const { data: empresa } = await supabase
            .from('empresas')
            .select('nome_fantasia, razao_social')
            .eq('id', posto.empresa_id)
            .single();

          const empresaNome = empresa?.nome_fantasia || empresa?.razao_social || 'Empresa';
          const percentual = compliance.quantidade_obrigatoria
            ? Math.round((compliance.colaboradores_pcd / compliance.quantidade_obrigatoria) * 100)
            : 0;

          await notifyAlertPcD(
            empresaNome,
            compliance.colaboradores_pcd,
            compliance.quantidade_obrigatoria || 0,
            percentual,
            compliance.deficit,
            compliance.total_colaboradores,
            compliance.quota_legal,
            destinatariosIds
          );
        }
      }
    } catch (error) {
      console.error('Erro ao verificar alerta PcD:', error);
      // Não falhar se alerta PcD falhar
    }

    // 7. Dashboard será atualizado automaticamente via Supabase Realtime
    // (subscription já configurada no frontend)
  } catch (error) {
    console.error('Erro na normalização automática:', error);
    throw error;
  }
}

