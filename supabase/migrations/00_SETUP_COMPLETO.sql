-- ============================================================================
-- SETUP COMPLETO DO BANCO DE DADOS
-- ============================================================================
-- Execute este script no Supabase SQL Editor para criar TODAS as tabelas
-- necessárias para o sistema funcionar completamente
-- ============================================================================
-- ORDEM DE EXECUÇÃO:
-- 1. Este script cria todas as estruturas base
-- 2. Execute em ordem sequencial ou execute este arquivo completo
-- ============================================================================

-- ============================================================================
-- PARTE 1: FUNÇÕES AUXILIARES
-- ============================================================================

-- Função para updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para verificar se usuário é RH Staff
CREATE OR REPLACE FUNCTION public.is_rh_staff(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user_roles') THEN
    RETURN false;
  END IF;
  
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id
    AND role::text IN ('rh_admin', 'gerente', 'coordenador', 'analista_rh')
  );
END;
$$;

-- ============================================================================
-- PARTE 2: ENUM TYPES
-- ============================================================================

-- Tipos de roles
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE public.app_role AS ENUM ('rh_admin', 'gerente', 'coordenador', 'analista_rh', 'diretor');
  END IF;
END $$;

-- Tipos de incidentes LGPD
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'incident_severity') THEN
    CREATE TYPE public.incident_severity AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'incident_status') THEN
    CREATE TYPE public.incident_status AS ENUM ('DETECTED', 'CONTAINED', 'INVESTIGATING', 'RESOLVED', 'CLOSED');
  END IF;
END $$;

-- Tipos de propostas
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_proposta') THEN
    CREATE TYPE public.tipo_proposta AS ENUM ('inclusao', 'alteracao', 'exclusao', 'transferencia');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_proposta') THEN
    CREATE TYPE public.status_proposta AS ENUM ('rascunho', 'nivel_1', 'nivel_2', 'nivel_3', 'rh', 'aprovada', 'rejeitada', 'efetivada');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nivel_aprovacao') THEN
    CREATE TYPE public.nivel_aprovacao AS ENUM ('nivel_1', 'nivel_2', 'nivel_3', 'rh');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'acao_workflow') THEN
    CREATE TYPE public.acao_workflow AS ENUM ('aprovado', 'rejeitado', 'solicita_ajuste', 'aguardando');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_normalizacao') THEN
    CREATE TYPE public.tipo_normalizacao AS ENUM ('diaria', 'competencia');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_normalizacao') THEN
    CREATE TYPE public.status_normalizacao AS ENUM ('pendente', 'processando', 'concluida', 'erro');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_notificacao') THEN
    CREATE TYPE public.tipo_notificacao AS ENUM ('email', 'sms', 'in_app', 'push');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_notificacao') THEN
    CREATE TYPE public.status_notificacao AS ENUM ('pendente', 'enviada', 'lida', 'erro');
  END IF;
END $$;

-- ============================================================================
-- PARTE 3: TABELAS PRINCIPAIS DO SISTEMA
-- ============================================================================
-- Nota: Estas tabelas devem ser criadas pelas migrations anteriores
-- Se não existirem, você precisa executar as migrations na ordem correta
-- ============================================================================

-- Verificar se tabelas principais existem
DO $$
DECLARE
  missing_tables TEXT[] := ARRAY[]::TEXT[];
  tbl_name TEXT;
  required_tables TEXT[] := ARRAY[
    'empresas',
    'centros_custo',
    'cargos',
    'planos_vagas',
    'postos_trabalho',
    'vagas_efetivas',
    'profiles',
    'user_roles'
  ];
BEGIN
  FOR tbl_name IN SELECT unnest(required_tables)
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND information_schema.tables.table_name = tbl_name
    ) THEN
      missing_tables := array_append(missing_tables, tbl_name);
    END IF;
  END LOOP;
  
  IF array_length(missing_tables, 1) > 0 THEN
    RAISE WARNING 'Tabelas principais faltando: %. Execute as migrations anteriores primeiro!', array_to_string(missing_tables, ', ');
  ELSE
    RAISE NOTICE '✓ Todas as tabelas principais existem';
  END IF;
END $$;

-- ============================================================================
-- PARTE 4: TABELAS LGPD
-- ============================================================================

-- 4.1 Tabela de Incidentes LGPD
CREATE TABLE IF NOT EXISTS public.lgpd_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  severity incident_severity NOT NULL,
  status incident_status NOT NULL DEFAULT 'DETECTED',
  description TEXT NOT NULL,
  affected_data JSONB,
  titulares_afetados INTEGER DEFAULT 0,
  data_deteccao TIMESTAMPTZ NOT NULL DEFAULT now(),
  data_contencao TIMESTAMPTZ,
  data_resolucao TIMESTAMPTZ,
  notificacao_anpd BOOLEAN DEFAULT false,
  data_notificacao_anpd TIMESTAMPTZ,
  notificacao_titulares BOOLEAN DEFAULT false,
  data_notificacao_titulares TIMESTAMPTZ,
  medidas_tomadas TEXT,
  medidas_preventivas TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.lgpd_incidents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_incidents" ON public.lgpd_incidents;
CREATE POLICY "select_incidents" ON public.lgpd_incidents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role::text IN ('rh_admin', 'gerente')
    )
  );

DROP POLICY IF EXISTS "insert_incidents" ON public.lgpd_incidents;
CREATE POLICY "insert_incidents" ON public.lgpd_incidents FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role::text IN ('rh_admin', 'gerente')
    )
  );

DROP POLICY IF EXISTS "update_incidents" ON public.lgpd_incidents;
CREATE POLICY "update_incidents" ON public.lgpd_incidents FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role::text IN ('rh_admin', 'gerente')
    )
  );

DROP TRIGGER IF EXISTS update_lgpd_incidents_updated_at ON public.lgpd_incidents;
CREATE TRIGGER update_lgpd_incidents_updated_at
  BEFORE UPDATE ON public.lgpd_incidents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_lgpd_incidents_severity ON public.lgpd_incidents(severity);
CREATE INDEX IF NOT EXISTS idx_lgpd_incidents_status ON public.lgpd_incidents(status);
CREATE INDEX IF NOT EXISTS idx_lgpd_incidents_created_at ON public.lgpd_incidents(created_at DESC);

-- 4.2 Tabela ROPA Config
CREATE TABLE IF NOT EXISTS public.ropa_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  controlador TEXT NOT NULL,
  dpo_nome TEXT,
  dpo_email TEXT,
  dpo_telefone TEXT,
  operadores JSONB DEFAULT '[]'::jsonb,
  categorias_titulares JSONB DEFAULT '[]'::jsonb,
  dados_tratados JSONB DEFAULT '[]'::jsonb,
  finalidades JSONB DEFAULT '[]'::jsonb,
  bases_legais JSONB DEFAULT '[]'::jsonb,
  compartilhamento JSONB DEFAULT '[]'::jsonb,
  transferencia_internacional JSONB DEFAULT '[]'::jsonb,
  periodo_retencao INTEGER DEFAULT 1825,
  medidas_seguranca JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.ropa_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "manage_ropa" ON public.ropa_config;
CREATE POLICY "manage_ropa" ON public.ropa_config FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role::text IN ('rh_admin', 'gerente')
    )
  );

DROP TRIGGER IF EXISTS update_ropa_config_updated_at ON public.ropa_config;
CREATE TRIGGER update_ropa_config_updated_at
  BEFORE UPDATE ON public.ropa_config
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Inserir configuração padrão ROPA (se não existir)
INSERT INTO public.ropa_config (
  controlador, dpo_nome, dpo_email, dpo_telefone,
  operadores, categorias_titulares, dados_tratados,
  finalidades, bases_legais, compartilhamento,
  transferencia_internacional, medidas_seguranca
) 
SELECT 
  '[Nome da Empresa] - Departamento de RH',
  '[Nome do DPO]',
  'dpo@empresa.com',
  '+55 11 XXXX-XXXX',
  '["AWS (hospedagem)", "SendGrid (e-mails)", "Datadog (logs)"]'::jsonb,
  '["Colaboradores ativos", "Ex-colaboradores (até 5 anos)"]'::jsonb,
  '["Nome", "CPF", "Cargo", "Salário", "E-mail", "Telefone", "PcD (sensível)"]'::jsonb,
  '["Gestão de RH", "Conformidade Lei 8.213", "Auditoria MTE"]'::jsonb,
  '["Execução contrato (Art. 7º V)", "Obrigação legal (Art. 7º II, Art. 11 II a)"]'::jsonb,
  '["MTE (fiscalização PcD)", "Auditores externos (compliance)"]'::jsonb,
  '["AWS us-east-1 (EUA) - SCC"]'::jsonb,
  '["TLS 1.3", "AES-256", "RBAC", "Logs auditados", "DLP ativo"]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.ropa_config LIMIT 1);

-- 4.3 Tabela Checklist de Conformidade
CREATE TABLE IF NOT EXISTS public.lgpd_compliance_checklist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria TEXT NOT NULL,
  item TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  comentarios TEXT,
  evidencias JSONB,
  responsavel_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  data_conclusao DATE,
  trimestre INTEGER NOT NULL,
  ano INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(categoria, item, trimestre, ano)
);

ALTER TABLE public.lgpd_compliance_checklist ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "manage_checklist" ON public.lgpd_compliance_checklist;
CREATE POLICY "manage_checklist" ON public.lgpd_compliance_checklist FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role::text IN ('rh_admin', 'gerente')
    )
  );

DROP TRIGGER IF EXISTS update_compliance_checklist_updated_at ON public.lgpd_compliance_checklist;
CREATE TRIGGER update_compliance_checklist_updated_at
  BEFORE UPDATE ON public.lgpd_compliance_checklist
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_compliance_checklist_trimestre ON public.lgpd_compliance_checklist(trimestre, ano);
CREATE INDEX IF NOT EXISTS idx_compliance_checklist_status ON public.lgpd_compliance_checklist(status);

-- 4.4 Tabela Treinamento LGPD
CREATE TABLE IF NOT EXISTS public.lgpd_training (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  certificate_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.lgpd_training ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_training" ON public.lgpd_training;
CREATE POLICY "select_own_training" ON public.lgpd_training FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id 
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role::text IN ('rh_admin', 'gerente')
    )
  );

DROP POLICY IF EXISTS "manage_training" ON public.lgpd_training;
CREATE POLICY "manage_training" ON public.lgpd_training FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role::text IN ('rh_admin', 'gerente')
    )
  );

DROP TRIGGER IF EXISTS update_lgpd_training_updated_at ON public.lgpd_training;
CREATE TRIGGER update_lgpd_training_updated_at
  BEFORE UPDATE ON public.lgpd_training
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_lgpd_training_user_id ON public.lgpd_training(user_id);
CREATE INDEX IF NOT EXISTS idx_lgpd_training_expires_at ON public.lgpd_training(expires_at);

-- Função para verificar se treinamento é obrigatório
CREATE OR REPLACE FUNCTION public.check_training_required(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_has_sensitive_access BOOLEAN;
  v_training_exists BOOLEAN;
  v_training_valid BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id
    AND role::text IN ('rh_admin', 'gerente', 'coordenador', 'analista_rh')
  ) INTO v_has_sensitive_access;

  IF NOT v_has_sensitive_access THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.lgpd_training
    WHERE user_id = p_user_id
  ) INTO v_training_exists;

  IF NOT v_training_exists THEN
    RETURN true;
  END IF;

  SELECT expires_at > NOW() INTO v_training_valid
  FROM public.lgpd_training
  WHERE user_id = p_user_id;

  RETURN NOT v_training_valid;
END;
$$;

-- 4.5 Tabela Aceite de Termos de Uso (DESATIVADA TEMPORARIAMENTE)
-- CREATE TABLE IF NOT EXISTS public.user_terms_acceptance (
--   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--   user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
--   terms_version TEXT NOT NULL DEFAULT '1.0',
--   accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   UNIQUE(user_id)
-- );

-- ============================================================================
-- PARTE 5: TABELA NOTIFICAÇÕES
-- ============================================================================

-- Tabela de Notificações
CREATE TABLE IF NOT EXISTS public.notificacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tipo public.tipo_notificacao NOT NULL DEFAULT 'in_app',
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  link TEXT,
  metadata JSONB,
  status public.status_notificacao NOT NULL DEFAULT 'pendente',
  lida BOOLEAN NOT NULL DEFAULT false,
  data_leitura TIMESTAMPTZ,
  data_envio TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.notificacoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuários podem ver suas próprias notificações" ON public.notificacoes;
CREATE POLICY "Usuários podem ver suas próprias notificações"
  ON public.notificacoes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários podem atualizar suas próprias notificações" ON public.notificacoes;
CREATE POLICY "Usuários podem atualizar suas próprias notificações"
  ON public.notificacoes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Sistema pode inserir notificações" ON public.notificacoes;
CREATE POLICY "Sistema pode inserir notificações"
  ON public.notificacoes FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_notificacoes_user_id ON public.notificacoes(user_id);
CREATE INDEX IF NOT EXISTS idx_notificacoes_status ON public.notificacoes(status);
CREATE INDEX IF NOT EXISTS idx_notificacoes_lida ON public.notificacoes(lida);
CREATE INDEX IF NOT EXISTS idx_notificacoes_created_at ON public.notificacoes(created_at DESC);

-- Garantir permissões GRANT explícitas
GRANT ALL ON public.notificacoes TO authenticated;
GRANT ALL ON public.notificacoes TO service_role;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- ============================================================================
-- VERIFICAÇÃO FINAL
-- ============================================================================

DO $$
DECLARE
  lgpd_tables TEXT[] := ARRAY[
    'lgpd_incidents',
    'ropa_config',
    'lgpd_compliance_checklist',
    'lgpd_training',
    'notificacoes'
  ];
  tbl_name TEXT;
  missing_count INTEGER := 0;
BEGIN
  FOR tbl_name IN SELECT unnest(lgpd_tables)
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND information_schema.tables.table_name = tbl_name
    ) THEN
      missing_count := missing_count + 1;
      RAISE WARNING 'Tabela faltando: %', tbl_name;
    END IF;
  END LOOP;
  
  IF missing_count = 0 THEN
    RAISE NOTICE '✓ Todas as tabelas foram criadas com sucesso!';
  ELSE
    RAISE WARNING '✗ % tabela(s) não foram criadas', missing_count;
  END IF;
END $$;

-- ============================================================================
-- FIM DO SETUP COMPLETO
-- ============================================================================
-- Execute este script no Supabase SQL Editor
-- Aguarde 1-2 minutos após executar para o PostgREST atualizar o cache
-- ============================================================================

