-- =============================================
-- ETAPA 02: COMPLETAR SCHEMA DO SISTEMA
-- Tabelas: Propostas, Workflow, Normalizações, Funções, Notificações
-- =============================================

-- 1. ENUM TYPES ADICIONAIS
-- =============================================
CREATE TYPE public.tipo_proposta AS ENUM ('inclusao', 'alteracao', 'exclusao', 'transferencia');
CREATE TYPE public.status_proposta AS ENUM ('rascunho', 'nivel_1', 'nivel_2', 'nivel_3', 'rh', 'aprovada', 'rejeitada', 'efetivada');
CREATE TYPE public.nivel_aprovacao AS ENUM ('nivel_1', 'nivel_2', 'nivel_3', 'rh');
CREATE TYPE public.acao_workflow AS ENUM ('aprovado', 'rejeitado', 'solicita_ajuste', 'aguardando');
CREATE TYPE public.tipo_normalizacao AS ENUM ('diaria', 'competencia');
CREATE TYPE public.status_normalizacao AS ENUM ('pendente', 'processando', 'concluida', 'erro');
CREATE TYPE public.tipo_notificacao AS ENUM ('email', 'sms', 'in_app', 'push');
CREATE TYPE public.status_notificacao AS ENUM ('pendente', 'enviada', 'lida', 'erro');

-- 2. TABELA PROPOSTAS
-- =============================================
CREATE TABLE public.propostas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero INTEGER NOT NULL, -- Número sequencial da proposta (ex: #145)
  tipo tipo_proposta NOT NULL,
  descricao TEXT NOT NULL,
  detalhamento TEXT NOT NULL,
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE NOT NULL,
  plano_id UUID REFERENCES public.planos_vagas(id) ON DELETE CASCADE NOT NULL,
  posto_trabalho_id UUID REFERENCES public.postos_trabalho(id) ON DELETE CASCADE NOT NULL,
  posto_destino_id UUID REFERENCES public.postos_trabalho(id) ON DELETE SET NULL, -- Para transferências
  vagas_atuais INTEGER NOT NULL DEFAULT 0 CHECK (vagas_atuais >= 0),
  vagas_solicitadas INTEGER NOT NULL DEFAULT 0 CHECK (vagas_solicitadas >= 0),
  quantidade_transferencia INTEGER CHECK (quantidade_transferencia > 0), -- Para transferências
  impacto_orcamentario TEXT,
  analise_impacto TEXT,
  anexos JSONB, -- Array de URLs de arquivos
  status status_proposta NOT NULL DEFAULT 'rascunho',
  solicitante_id UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  motivo_rejeicao TEXT,
  data_envio TIMESTAMPTZ,
  data_aprovacao TIMESTAMPTZ,
  data_efetivacao TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.propostas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver propostas"
  ON public.propostas FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuários podem criar propostas"
  ON public.propostas FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = solicitante_id);

CREATE POLICY "Solicitante ou RH pode atualizar propostas"
  ON public.propostas FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = solicitante_id 
    OR public.is_rh_staff(auth.uid())
    OR status = 'rascunho'
  );

CREATE POLICY "Solicitante ou RH pode deletar propostas rascunho"
  ON public.propostas FOR DELETE
  TO authenticated
  USING (
    (auth.uid() = solicitante_id AND status = 'rascunho')
    OR public.is_rh_staff(auth.uid())
  );

-- Função para gerar número sequencial de proposta
CREATE OR REPLACE FUNCTION public.generate_proposta_numero()
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
  next_num INTEGER;
BEGIN
  SELECT COALESCE(MAX(numero), 0) + 1 INTO next_num
  FROM public.propostas;
  RETURN next_num;
END;
$$;

-- Trigger para gerar número automático
CREATE OR REPLACE FUNCTION public.set_proposta_numero()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.numero IS NULL THEN
    NEW.numero := public.generate_proposta_numero();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_set_proposta_numero
  BEFORE INSERT ON public.propostas
  FOR EACH ROW
  EXECUTE FUNCTION public.set_proposta_numero();

-- 3. TABELA PROPOSTAS_WORKFLOW (Histórico de Aprovações)
-- =============================================
CREATE TABLE public.propostas_workflow (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposta_id UUID REFERENCES public.propostas(id) ON DELETE CASCADE NOT NULL,
  nivel nivel_aprovacao NOT NULL,
  acao acao_workflow NOT NULL,
  comentario TEXT,
  aprovador_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  data_acao TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.propostas_workflow ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver workflow"
  ON public.propostas_workflow FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Sistema pode inserir workflow"
  ON public.propostas_workflow FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- 4. TABELA NORMALIZACOES
-- =============================================
CREATE TABLE public.normalizacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT NOT NULL UNIQUE,
  tipo tipo_normalizacao NOT NULL,
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE NOT NULL,
  plano_id UUID REFERENCES public.planos_vagas(id) ON DELETE CASCADE NOT NULL,
  data_referencia DATE NOT NULL,
  data_competencia DATE, -- Para normalização por competência
  status status_normalizacao NOT NULL DEFAULT 'pendente',
  total_postos INTEGER DEFAULT 0,
  total_alteracoes INTEGER DEFAULT 0,
  observacoes TEXT,
  executado_por UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  data_inicio TIMESTAMPTZ,
  data_fim TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.normalizacoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver normalizações"
  ON public.normalizacoes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar normalizações"
  ON public.normalizacoes FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 5. TABELA NORMALIZACOES_DETALHES
-- =============================================
CREATE TABLE public.normalizacoes_detalhes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  normalizacao_id UUID REFERENCES public.normalizacoes(id) ON DELETE CASCADE NOT NULL,
  posto_trabalho_id UUID REFERENCES public.postos_trabalho(id) ON DELETE CASCADE NOT NULL,
  tipo_operacao TEXT NOT NULL, -- 'admissao', 'transferencia', 'desligamento', 'ajuste'
  vagas_antes INTEGER NOT NULL DEFAULT 0,
  vagas_depois INTEGER NOT NULL DEFAULT 0,
  colaborador_matricula TEXT,
  colaborador_nome TEXT,
  motivo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.normalizacoes_detalhes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver detalhes de normalização"
  ON public.normalizacoes_detalhes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode inserir detalhes"
  ON public.normalizacoes_detalhes FOR INSERT
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 6. TABELA FUNCOES_PERMISSOES
-- =============================================
CREATE TABLE public.funcoes_permissoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE,
  centro_custo_id UUID REFERENCES public.centros_custo(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  descricao TEXT,
  permissoes JSONB NOT NULL DEFAULT '{}', -- Objeto com permissões granulares
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.funcoes_permissoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver funções"
  ON public.funcoes_permissoes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar funções"
  ON public.funcoes_permissoes FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 7. TABELA DEFINICOES_USUARIO (Exceções de Permissão)
-- =============================================
CREATE TABLE public.definicoes_usuario (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE,
  centro_custo_id UUID REFERENCES public.centros_custo(id) ON DELETE CASCADE,
  posto_trabalho_id UUID REFERENCES public.postos_trabalho(id) ON DELETE CASCADE,
  tipo_excecao TEXT NOT NULL, -- 'permitir', 'bloquear', 'apenas_leitura'
  permissoes_especificas JSONB,
  motivo TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  criado_por UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.definicoes_usuario ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver suas próprias definições"
  ON public.definicoes_usuario FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_rh_staff(auth.uid()));

CREATE POLICY "Apenas RH pode gerenciar definições"
  ON public.definicoes_usuario FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 8. TABELA NOTIFICACOES
-- =============================================
CREATE TABLE public.notificacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tipo tipo_notificacao NOT NULL DEFAULT 'in_app',
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  link TEXT,
  metadata JSONB, -- Dados adicionais (ex: proposta_id, normalizacao_id)
  status status_notificacao NOT NULL DEFAULT 'pendente',
  lida BOOLEAN NOT NULL DEFAULT false,
  data_leitura TIMESTAMPTZ,
  data_envio TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.notificacoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver suas próprias notificações"
  ON public.notificacoes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas próprias notificações"
  ON public.notificacoes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Sistema pode inserir notificações"
  ON public.notificacoes FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- 9. TABELA INSIGHTS_IA (Opcional - Previsões e Análises)
-- =============================================
CREATE TABLE public.insights_ia (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE,
  tipo_insight TEXT NOT NULL, -- 'previsao_demanda', 'analise_competitividade', 'recomendacao'
  cargo_id UUID REFERENCES public.cargos(id) ON DELETE CASCADE,
  periodo_inicio DATE NOT NULL,
  periodo_fim DATE NOT NULL,
  dados JSONB NOT NULL, -- Dados do insight (vagas previstas, confiança, etc.)
  confianca DECIMAL(5,2) CHECK (confianca >= 0 AND confianca <= 100), -- % de confiança
  gerado_por TEXT DEFAULT 'sistema',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.insights_ia ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver insights"
  ON public.insights_ia FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Sistema pode gerenciar insights"
  ON public.insights_ia FOR ALL
  TO authenticated
  WITH CHECK (true);

-- 10. TABELA CONFIGURACOES_WORKFLOW (Configuração de Workflow por Empresa/Área)
-- =============================================
CREATE TABLE public.configuracoes_workflow (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE,
  centro_custo_id UUID REFERENCES public.centros_custo(id) ON DELETE CASCADE,
  numero_niveis INTEGER NOT NULL DEFAULT 3 CHECK (numero_niveis >= 1 AND numero_niveis <= 4),
  nivel_1_role app_role,
  nivel_2_role app_role,
  nivel_3_role app_role,
  rejeicao_retorna_rascunho BOOLEAN NOT NULL DEFAULT true,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(empresa_id, centro_custo_id)
);

ALTER TABLE public.configuracoes_workflow ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver configurações"
  ON public.configuracoes_workflow FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar configurações"
  ON public.configuracoes_workflow FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 11. TRIGGERS DE UPDATED_AT
-- =============================================
CREATE TRIGGER update_propostas_updated_at
  BEFORE UPDATE ON public.propostas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_normalizacoes_updated_at
  BEFORE UPDATE ON public.normalizacoes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_funcoes_permissoes_updated_at
  BEFORE UPDATE ON public.funcoes_permissoes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_definicoes_usuario_updated_at
  BEFORE UPDATE ON public.definicoes_usuario
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_insights_ia_updated_at
  BEFORE UPDATE ON public.insights_ia
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_configuracoes_workflow_updated_at
  BEFORE UPDATE ON public.configuracoes_workflow
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 12. TRIGGERS DE AUDITORIA
-- =============================================
CREATE TRIGGER audit_propostas
  AFTER INSERT OR UPDATE OR DELETE ON public.propostas
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_propostas_workflow
  AFTER INSERT OR UPDATE OR DELETE ON public.propostas_workflow
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_normalizacoes
  AFTER INSERT OR UPDATE OR DELETE ON public.normalizacoes
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_normalizacoes_detalhes
  AFTER INSERT OR UPDATE OR DELETE ON public.normalizacoes_detalhes
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_funcoes_permissoes
  AFTER INSERT OR UPDATE OR DELETE ON public.funcoes_permissoes
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_definicoes_usuario
  AFTER INSERT OR UPDATE OR DELETE ON public.definicoes_usuario
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_configuracoes_workflow
  AFTER INSERT OR UPDATE OR DELETE ON public.configuracoes_workflow
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

-- 13. ÍNDICES PARA PERFORMANCE
-- =============================================
CREATE INDEX idx_propostas_empresa_id ON public.propostas(empresa_id);
CREATE INDEX idx_propostas_plano_id ON public.propostas(plano_id);
CREATE INDEX idx_propostas_posto_trabalho_id ON public.propostas(posto_trabalho_id);
CREATE INDEX idx_propostas_solicitante_id ON public.propostas(solicitante_id);
CREATE INDEX idx_propostas_status ON public.propostas(status);
CREATE INDEX idx_propostas_numero ON public.propostas(numero);
CREATE INDEX idx_propostas_created_at ON public.propostas(created_at DESC);

CREATE INDEX idx_propostas_workflow_proposta_id ON public.propostas_workflow(proposta_id);
CREATE INDEX idx_propostas_workflow_aprovador_id ON public.propostas_workflow(aprovador_id);
CREATE INDEX idx_propostas_workflow_nivel ON public.propostas_workflow(nivel);
CREATE INDEX idx_propostas_workflow_data_acao ON public.propostas_workflow(data_acao DESC);

CREATE INDEX idx_normalizacoes_empresa_id ON public.normalizacoes(empresa_id);
CREATE INDEX idx_normalizacoes_plano_id ON public.normalizacoes(plano_id);
CREATE INDEX idx_normalizacoes_status ON public.normalizacoes(status);
CREATE INDEX idx_normalizacoes_data_referencia ON public.normalizacoes(data_referencia DESC);

CREATE INDEX idx_normalizacoes_detalhes_normalizacao_id ON public.normalizacoes_detalhes(normalizacao_id);
CREATE INDEX idx_normalizacoes_detalhes_posto_trabalho_id ON public.normalizacoes_detalhes(posto_trabalho_id);

CREATE INDEX idx_funcoes_permissoes_empresa_id ON public.funcoes_permissoes(empresa_id);
CREATE INDEX idx_funcoes_permissoes_centro_custo_id ON public.funcoes_permissoes(centro_custo_id);

CREATE INDEX idx_definicoes_usuario_user_id ON public.definicoes_usuario(user_id);
CREATE INDEX idx_definicoes_usuario_empresa_id ON public.definicoes_usuario(empresa_id);
CREATE INDEX idx_definicoes_usuario_centro_custo_id ON public.definicoes_usuario(centro_custo_id);

CREATE INDEX idx_notificacoes_user_id ON public.notificacoes(user_id);
CREATE INDEX idx_notificacoes_status ON public.notificacoes(status);
CREATE INDEX idx_notificacoes_lida ON public.notificacoes(lida);
CREATE INDEX idx_notificacoes_created_at ON public.notificacoes(created_at DESC);

CREATE INDEX idx_insights_ia_empresa_id ON public.insights_ia(empresa_id);
CREATE INDEX idx_insights_ia_cargo_id ON public.insights_ia(cargo_id);
CREATE INDEX idx_insights_ia_tipo_insight ON public.insights_ia(tipo_insight);
CREATE INDEX idx_insights_ia_periodo ON public.insights_ia(periodo_inicio, periodo_fim);

CREATE INDEX idx_configuracoes_workflow_empresa_id ON public.configuracoes_workflow(empresa_id);
CREATE INDEX idx_configuracoes_workflow_centro_custo_id ON public.configuracoes_workflow(centro_custo_id);

-- 14. FUNÇÕES ÚTEIS
-- =============================================

-- Função para calcular quota PcD conforme Lei 8.213
CREATE OR REPLACE FUNCTION public.calcular_quota_pcd(total_colaboradores INTEGER)
RETURNS DECIMAL(5,2)
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  CASE
    WHEN total_colaboradores >= 50 AND total_colaboradores <= 200 THEN
      RETURN 2.0;
    WHEN total_colaboradores >= 201 AND total_colaboradores <= 500 THEN
      RETURN 3.0;
    WHEN total_colaboradores >= 501 AND total_colaboradores <= 1000 THEN
      RETURN 4.0;
    WHEN total_colaboradores > 1000 THEN
      RETURN 5.0;
    ELSE
      RETURN 0.0;
  END CASE;
END;
$$;

-- Função para obter próximo nível de aprovação
CREATE OR REPLACE FUNCTION public.get_next_approval_level(current_status status_proposta)
RETURNS nivel_aprovacao
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  CASE current_status
    WHEN 'nivel_1' THEN RETURN 'nivel_2';
    WHEN 'nivel_2' THEN RETURN 'nivel_3';
    WHEN 'nivel_3' THEN RETURN 'rh';
    ELSE RETURN NULL;
  END CASE;
END;
$$;

-- Função para verificar se proposta pode ser editada
CREATE OR REPLACE FUNCTION public.can_edit_proposta(proposta_status status_proposta, user_id UUID, solicitante_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Pode editar se for rascunho e for o solicitante, ou se for RH staff
  RETURN (
    (proposta_status = 'rascunho' AND user_id = solicitante_id)
    OR public.is_rh_staff(user_id)
  );
END;
$$;

