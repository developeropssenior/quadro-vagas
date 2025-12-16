-- ============================================================================
-- SETUP COMPLETO LGPD - Execute este script no Supabase SQL Editor
-- ============================================================================
-- Este script cria todas as tabelas e funções necessárias para conformidade LGPD
-- Execute em ordem ou execute este arquivo completo
-- ============================================================================

-- Funções auxiliares (criar se não existirem)
-- ============================================================================

-- Função para updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Verificar se tabela user_roles existe, se não existir criar versão básica
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user_roles') THEN
    -- Criar tipo app_role se não existir
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
      CREATE TYPE public.app_role AS ENUM ('rh_admin', 'gerente', 'coordenador', 'analista_rh', 'diretor');
    END IF;
    
    -- Criar tabela user_roles básica (compatível com migration anterior)
    CREATE TABLE public.user_roles (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
      role app_role NOT NULL DEFAULT 'coordenador',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE(user_id, role)
    );
    
    ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
    
    -- Política básica (se não existir)
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' 
      AND tablename = 'user_roles' 
      AND policyname = 'Usuários podem ver suas próprias roles'
    ) THEN
      CREATE POLICY "Usuários podem ver suas próprias roles"
        ON public.user_roles FOR SELECT
        TO authenticated
        USING (auth.uid() = user_id);
    END IF;
  END IF;
END $$;

-- Função para verificar se usuário é RH Staff (criar ou substituir)
-- Esta função funciona tanto com ENUM quanto com TEXT
CREATE OR REPLACE FUNCTION public.is_rh_staff(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Se a tabela não existir, retornar false
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user_roles') THEN
    RETURN false;
  END IF;
  
  -- Verificar roles (funciona com ENUM ou TEXT)
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id
    AND role::text IN ('rh_admin', 'gerente', 'coordenador', 'analista_rh')
  );
END;
$$;

-- 1. Tabela de Incidentes LGPD
-- ============================================================================
-- Criar tipos ENUM apenas se não existirem
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'incident_severity') THEN
    CREATE TYPE public.incident_severity AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'incident_status') THEN
    CREATE TYPE public.incident_status AS ENUM ('DETECTED', 'CONTAINED', 'INVESTIGATING', 'RESOLVED', 'CLOSED');
  END IF;
END $$;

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

-- Políticas RLS para incidentes
DROP POLICY IF EXISTS "DPO e RH Admin podem ver todos os incidentes" ON public.lgpd_incidents;
CREATE POLICY "DPO e RH Admin podem ver todos os incidentes"
  ON public.lgpd_incidents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role IN ('rh_admin', 'gerente')
    )
  );

DROP POLICY IF EXISTS "DPO e RH Admin podem criar incidentes" ON public.lgpd_incidents;
CREATE POLICY "DPO e RH Admin podem criar incidentes"
  ON public.lgpd_incidents FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role IN ('rh_admin', 'gerente')
    )
  );

DROP POLICY IF EXISTS "DPO e RH Admin podem atualizar incidentes" ON public.lgpd_incidents;
CREATE POLICY "DPO e RH Admin podem atualizar incidentes"
  ON public.lgpd_incidents FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role IN ('rh_admin', 'gerente')
    )
  );

-- Trigger para updated_at em incidentes
DROP TRIGGER IF EXISTS update_lgpd_incidents_updated_at ON public.lgpd_incidents;
CREATE TRIGGER update_lgpd_incidents_updated_at
  BEFORE UPDATE ON public.lgpd_incidents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Índices para incidentes
CREATE INDEX IF NOT EXISTS idx_lgpd_incidents_severity ON public.lgpd_incidents(severity);
CREATE INDEX IF NOT EXISTS idx_lgpd_incidents_status ON public.lgpd_incidents(status);
CREATE INDEX IF NOT EXISTS idx_lgpd_incidents_created_at ON public.lgpd_incidents(created_at DESC);

-- 2. Tabela ROPA Config
-- ============================================================================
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

-- Política RLS para ROPA
DROP POLICY IF EXISTS "RH Admin pode gerenciar ROPA" ON public.ropa_config;
CREATE POLICY "RH Admin pode gerenciar ROPA"
  ON public.ropa_config FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role IN ('rh_admin', 'gerente')
    )
  );

-- Trigger para updated_at em ROPA
DROP TRIGGER IF EXISTS update_ropa_config_updated_at ON public.ropa_config;
CREATE TRIGGER update_ropa_config_updated_at
  BEFORE UPDATE ON public.ropa_config
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Inserir configuração padrão ROPA (se não existir)
INSERT INTO public.ropa_config (
  controlador,
  dpo_nome,
  dpo_email,
  dpo_telefone,
  operadores,
  categorias_titulares,
  dados_tratados,
  finalidades,
  bases_legais,
  compartilhamento,
  transferencia_internacional,
  medidas_seguranca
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

-- 3. Tabela Checklist de Conformidade
-- ============================================================================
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

-- Política RLS para checklist
DROP POLICY IF EXISTS "RH Admin pode gerenciar checklist" ON public.lgpd_compliance_checklist;
CREATE POLICY "RH Admin pode gerenciar checklist"
  ON public.lgpd_compliance_checklist FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role IN ('rh_admin', 'gerente')
    )
  );

-- Trigger para updated_at em checklist
DROP TRIGGER IF EXISTS update_compliance_checklist_updated_at ON public.lgpd_compliance_checklist;
CREATE TRIGGER update_compliance_checklist_updated_at
  BEFORE UPDATE ON public.lgpd_compliance_checklist
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Índices para checklist
CREATE INDEX IF NOT EXISTS idx_compliance_checklist_trimestre ON public.lgpd_compliance_checklist(trimestre, ano);
CREATE INDEX IF NOT EXISTS idx_compliance_checklist_status ON public.lgpd_compliance_checklist(status);

-- 4. Tabela Treinamento LGPD
-- ============================================================================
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

-- Política RLS para treinamento
DROP POLICY IF EXISTS "Usuários podem ver seus próprios treinamentos" ON public.lgpd_training;
CREATE POLICY "Usuários podem ver seus próprios treinamentos"
  ON public.lgpd_training FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id 
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role IN ('rh_admin', 'gerente')
    )
  );

DROP POLICY IF EXISTS "RH Admin pode gerenciar treinamentos" ON public.lgpd_training;
CREATE POLICY "RH Admin pode gerenciar treinamentos"
  ON public.lgpd_training FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role IN ('rh_admin', 'gerente')
    )
  );

-- Trigger para updated_at em treinamento
DROP TRIGGER IF EXISTS update_lgpd_training_updated_at ON public.lgpd_training;
CREATE TRIGGER update_lgpd_training_updated_at
  BEFORE UPDATE ON public.lgpd_training
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Índices para treinamento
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
  -- Verificar se usuário tem acesso a dados sensíveis
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id
    AND role IN ('rh_admin', 'gerente', 'coordenador', 'analista_rh')
  ) INTO v_has_sensitive_access;

  -- Se não tem acesso sensível, treinamento não é obrigatório
  IF NOT v_has_sensitive_access THEN
    RETURN false;
  END IF;

  -- Verificar se tem treinamento
  SELECT EXISTS (
    SELECT 1 FROM public.lgpd_training
    WHERE user_id = p_user_id
  ) INTO v_training_exists;

  IF NOT v_training_exists THEN
    RETURN true; -- Treinamento obrigatório mas não realizado
  END IF;

  -- Verificar se treinamento está válido (não expirado)
  SELECT expires_at > NOW() INTO v_training_valid
  FROM public.lgpd_training
  WHERE user_id = p_user_id;

  RETURN NOT v_training_valid; -- Retorna true se expirado (obrigatório renovar)
END;
$$;

-- 5. Tabela Aceite de Termos de Uso
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_terms_acceptance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  terms_version TEXT NOT NULL DEFAULT '1.0',
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.user_terms_acceptance ENABLE ROW LEVEL SECURITY;

-- Política RLS para aceite de termos
DROP POLICY IF EXISTS "Usuários podem ver seus próprios aceites" ON public.user_terms_acceptance;
CREATE POLICY "Usuários podem ver seus próprios aceites"
  ON public.user_terms_acceptance FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id 
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role IN ('rh_admin', 'gerente')
    )
  );

DROP POLICY IF EXISTS "Usuários podem criar seus próprios aceites" ON public.user_terms_acceptance;
CREATE POLICY "Usuários podem criar seus próprios aceites"
  ON public.user_terms_acceptance FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Índice para aceite de termos
CREATE INDEX IF NOT EXISTS idx_user_terms_acceptance_user_id ON public.user_terms_acceptance(user_id);

-- ============================================================================
-- FIM DO SETUP LGPD
-- ============================================================================
-- Verifique se todas as tabelas foram criadas:
-- SELECT table_name FROM information_schema.tables 
-- WHERE table_schema = 'public' 
-- AND table_name IN (
--   'lgpd_incidents',
--   'ropa_config',
--   'lgpd_compliance_checklist',
--   'lgpd_training',
--   'user_terms_acceptance'
-- );
-- ============================================================================

