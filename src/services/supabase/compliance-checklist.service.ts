/**
 * Serviço de Checklist de Conformidade LGPD Trimestral
 * Conforme PRD PARTE 8 - Checklist Trimestral
 */

import { supabase } from '@/integrations/supabase/client';

export interface ChecklistItem {
  id: string;
  categoria: string;
  item: string;
  status: 'pending' | 'completed';
  comentarios?: string;
  evidencias?: string[];
  responsavel_id?: string;
  data_conclusao?: string;
  trimestre: number;
  ano: number;
}

const DEFAULT_CHECKLIST_ITEMS = [
  // Data Mapping
  { categoria: 'data_mapping', item: 'Inventário de dados atualizado' },
  { categoria: 'data_mapping', item: 'ROPA revisado' },
  { categoria: 'data_mapping', item: 'Fluxos de dados mapeados' },
  // Legal Basis
  { categoria: 'legal_basis', item: 'Bases legais validadas para cada tratamento' },
  { categoria: 'legal_basis', item: 'Consentimentos (se houver) documentados' },
  { categoria: 'legal_basis', item: 'Contratos com operadores atualizados' },
  // Security
  { categoria: 'security', item: 'Testes de penetração realizados' },
  { categoria: 'security', item: 'Criptografia ativa e chaves rotacionadas' },
  { categoria: 'security', item: 'Logs de acesso revisados' },
  { categoria: 'security', item: 'DLP funcionando corretamente' },
  // Titular Rights
  { categoria: 'titular_rights', item: 'Solicitações respondidas no prazo (15 dias)' },
  { categoria: 'titular_rights', item: 'Portal do titular funcional' },
  { categoria: 'titular_rights', item: 'Exportação de dados testada' },
  // Incidents
  { categoria: 'incidents', item: 'Nenhum incidente não reportado' },
  { categoria: 'incidents', item: 'Procedimentos de resposta testados (drill)' },
  { categoria: 'incidents', item: 'Comunicação com ANPD atualizada' },
  // Training
  { categoria: 'training', item: '100% colaboradores com acesso sensível treinados' },
  { categoria: 'training', item: 'Certificados válidos (< 1 ano)' },
  { categoria: 'training', item: 'Material de treinamento atualizado' },
  // Documentation
  { categoria: 'documentation', item: 'RIPD atualizado' },
  { categoria: 'documentation', item: 'Política de Privacidade publicada' },
  { categoria: 'documentation', item: 'Termos de Uso revisados' },
];

export const complianceChecklistService = {
  /**
   * Obtém checklist do trimestre atual
   */
  async getChecklist(trimestre?: number, ano?: number): Promise<ChecklistItem[]> {
    const now = new Date();
    const currentTrimestre = trimestre || Math.floor((now.getMonth() + 3) / 3);
    const currentAno = ano || now.getFullYear();

    const { data, error } = await supabase
      .from('lgpd_compliance_checklist')
      .select('*')
      .eq('trimestre', currentTrimestre)
      .eq('ano', currentAno)
      .order('categoria', { ascending: true })
      .order('item', { ascending: true });

    if (error) {
      throw new Error(`Erro ao buscar checklist: ${error.message}`);
    }

    // Se não houver itens, criar checklist padrão
    if (!data || data.length === 0) {
      await this.initializeChecklist(currentTrimestre, currentAno);
      return this.getChecklist(currentTrimestre, currentAno);
    }

    return data;
  },

  /**
   * Inicializa checklist padrão para um trimestre
   */
  async initializeChecklist(trimestre: number, ano: number): Promise<void> {
    const items = DEFAULT_CHECKLIST_ITEMS.map((item) => ({
      ...item,
      trimestre,
      ano,
      status: 'pending' as const,
    }));

    const { error } = await supabase.from('lgpd_compliance_checklist').insert(items);

    if (error) {
      throw new Error(`Erro ao inicializar checklist: ${error.message}`);
    }
  },

  /**
   * Atualiza status de um item do checklist
   */
  async updateItem(
    id: string,
    updates: {
      status?: 'pending' | 'completed';
      comentarios?: string;
      evidencias?: string[];
      responsavel_id?: string;
      data_conclusao?: string;
    }
  ): Promise<ChecklistItem> {
    const updateData: Record<string, unknown> = {
      ...updates,
      updated_at: new Date().toISOString(),
    };

    if (updates.status === 'completed' && !updateData.data_conclusao) {
      updateData.data_conclusao = new Date().toISOString().split('T')[0];
    }

    const { data, error } = await supabase
      .from('lgpd_compliance_checklist')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar item: ${error.message}`);
    }

    return data;
  },

  /**
   * Gera relatório do checklist
   */
  async generateReport(trimestre?: number, ano?: number): Promise<{
    trimestre: number;
    ano: number;
    total: number;
    completed: number;
    pending: number;
    porcentagem: number;
    items: ChecklistItem[];
  }> {
    const items = await this.getChecklist(trimestre, ano);
    const now = new Date();
    const currentTrimestre = trimestre || Math.floor((now.getMonth() + 3) / 3);
    const currentAno = ano || now.getFullYear();

    const completed = items.filter((item) => item.status === 'completed').length;
    const pending = items.filter((item) => item.status === 'pending').length;
    const porcentagem = items.length > 0 ? (completed / items.length) * 100 : 0;

    return {
      trimestre: currentTrimestre,
      ano: currentAno,
      total: items.length,
      completed,
      pending,
      porcentagem: Math.round(porcentagem * 100) / 100,
      items,
    };
  },
};

