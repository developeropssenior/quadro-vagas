-- =============================================
-- ETAPA 01: FUNDAÇÕES DO SISTEMA DE QUADRO DE LOTAÇÃO
-- =============================================

-- 1. ENUM TYPES
-- =============================================
CREATE TYPE public.app_role AS ENUM ('rh_admin', 'gerente', 'coordenador', 'analista_rh');
CREATE TYPE public.tipo_colaborador AS ENUM ('clt', 'pj', 'estagiario', 'temporario', 'terceirizado');
CREATE TYPE public.status_plano AS ENUM ('ativo', 'inativo', 'encerrado');
CREATE TYPE public.status_vaga AS ENUM ('aberta', 'ocupada', 'reservada', 'bloqueada');
CREATE TYPE public.turno_tipo AS ENUM ('diurno', 'noturno', 'misto', 'flexivel');

-- 2. TABELA PROFILES (Perfis de usuário)
-- =============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  nome_completo TEXT NOT NULL,
  email TEXT NOT NULL,
  avatar_url TEXT,
  telefone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seu próprio perfil"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seu próprio perfil"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir seu próprio perfil"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 3. TABELA USER_ROLES (Roles de usuário - separada para segurança)
-- =============================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'coordenador',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Função para verificar role (SECURITY DEFINER para evitar recursão)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Função para verificar se é admin ou analista RH
CREATE OR REPLACE FUNCTION public.is_rh_staff(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('rh_admin', 'analista_rh')
  )
$$;

CREATE POLICY "Usuários podem ver suas próprias roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id OR public.is_rh_staff(auth.uid()));

CREATE POLICY "Apenas RH pode gerenciar roles"
  ON public.user_roles FOR ALL
  USING (public.is_rh_staff(auth.uid()));

-- 4. TABELA EMPRESAS
-- =============================================
CREATE TABLE public.empresas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT NOT NULL UNIQUE,
  razao_social TEXT NOT NULL,
  nome_fantasia TEXT,
  cnpj TEXT NOT NULL UNIQUE,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.empresas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver empresas"
  ON public.empresas FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar empresas"
  ON public.empresas FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 5. TABELA FILIAIS
-- =============================================
CREATE TABLE public.filiais (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE NOT NULL,
  codigo TEXT NOT NULL,
  nome TEXT NOT NULL,
  endereco TEXT,
  cidade TEXT,
  estado TEXT,
  cep TEXT,
  matriz BOOLEAN NOT NULL DEFAULT false,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(empresa_id, codigo)
);

ALTER TABLE public.filiais ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver filiais"
  ON public.filiais FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar filiais"
  ON public.filiais FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 6. TABELA CENTROS DE CUSTO
-- =============================================
CREATE TABLE public.centros_custo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE NOT NULL,
  codigo TEXT NOT NULL,
  nome TEXT NOT NULL,
  descricao TEXT,
  responsavel_id UUID REFERENCES auth.users(id),
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(empresa_id, codigo)
);

ALTER TABLE public.centros_custo ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver centros de custo"
  ON public.centros_custo FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar centros de custo"
  ON public.centros_custo FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 7. TABELA CARGOS
-- =============================================
CREATE TABLE public.cargos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE NOT NULL,
  codigo TEXT NOT NULL,
  nome TEXT NOT NULL,
  descricao TEXT,
  nivel TEXT,
  cbo TEXT,
  salario_base DECIMAL(12,2),
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(empresa_id, codigo)
);

ALTER TABLE public.cargos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver cargos"
  ON public.cargos FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar cargos"
  ON public.cargos FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 8. TABELA PLANOS DE VAGAS
-- =============================================
CREATE TABLE public.planos_vagas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE NOT NULL,
  codigo TEXT NOT NULL,
  nome TEXT NOT NULL,
  descricao TEXT,
  data_inicio DATE NOT NULL,
  data_fim DATE NOT NULL,
  status status_plano NOT NULL DEFAULT 'ativo',
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(empresa_id, codigo)
);

ALTER TABLE public.planos_vagas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver planos"
  ON public.planos_vagas FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar planos"
  ON public.planos_vagas FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 9. TABELA POSTOS DE TRABALHO (Entidade principal)
-- =============================================
CREATE TABLE public.postos_trabalho (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE NOT NULL,
  filial_id UUID REFERENCES public.filiais(id) ON DELETE CASCADE NOT NULL,
  centro_custo_id UUID REFERENCES public.centros_custo(id) ON DELETE CASCADE NOT NULL,
  cargo_id UUID REFERENCES public.cargos(id) ON DELETE CASCADE NOT NULL,
  codigo TEXT NOT NULL,
  nome TEXT NOT NULL,
  tipo_colaborador tipo_colaborador NOT NULL DEFAULT 'clt',
  turno turno_tipo,
  escala TEXT,
  local TEXT,
  pcd_exclusivo BOOLEAN NOT NULL DEFAULT false,
  sindicato TEXT,
  projeto TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(empresa_id, codigo)
);

ALTER TABLE public.postos_trabalho ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver postos"
  ON public.postos_trabalho FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar postos"
  ON public.postos_trabalho FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 10. TABELA VAGAS PREVISTAS
-- =============================================
CREATE TABLE public.vagas_previstas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plano_id UUID REFERENCES public.planos_vagas(id) ON DELETE CASCADE NOT NULL,
  posto_trabalho_id UUID REFERENCES public.postos_trabalho(id) ON DELETE CASCADE NOT NULL,
  quantidade INTEGER NOT NULL DEFAULT 0 CHECK (quantidade >= 0),
  justificativa TEXT,
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(plano_id, posto_trabalho_id)
);

ALTER TABLE public.vagas_previstas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver vagas previstas"
  ON public.vagas_previstas FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar vagas previstas"
  ON public.vagas_previstas FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 11. TABELA VAGAS EFETIVAS (Colaboradores alocados)
-- =============================================
CREATE TABLE public.vagas_efetivas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  posto_trabalho_id UUID REFERENCES public.postos_trabalho(id) ON DELETE CASCADE NOT NULL,
  colaborador_matricula TEXT NOT NULL,
  colaborador_nome TEXT NOT NULL,
  colaborador_pcd BOOLEAN NOT NULL DEFAULT false,
  data_admissao DATE NOT NULL,
  data_desligamento DATE,
  status status_vaga NOT NULL DEFAULT 'ocupada',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.vagas_efetivas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver vagas efetivas"
  ON public.vagas_efetivas FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar vagas efetivas"
  ON public.vagas_efetivas FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 12. TABELA VAGAS RESERVADAS (Em processo seletivo)
-- =============================================
CREATE TABLE public.vagas_reservadas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  posto_trabalho_id UUID REFERENCES public.postos_trabalho(id) ON DELETE CASCADE NOT NULL,
  quantidade INTEGER NOT NULL DEFAULT 1 CHECK (quantidade > 0),
  motivo TEXT NOT NULL,
  data_reserva DATE NOT NULL DEFAULT CURRENT_DATE,
  data_expiracao DATE,
  status status_vaga NOT NULL DEFAULT 'reservada',
  reservado_por UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.vagas_reservadas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem ver vagas reservadas"
  ON public.vagas_reservadas FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Apenas RH pode gerenciar vagas reservadas"
  ON public.vagas_reservadas FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- 13. TABELA AUDITORIA
-- =============================================
CREATE TABLE public.auditoria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tabela TEXT NOT NULL,
  registro_id UUID NOT NULL,
  acao TEXT NOT NULL,
  dados_anteriores JSONB,
  dados_novos JSONB,
  motivo TEXT,
  user_id UUID REFERENCES auth.users(id),
  user_email TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.auditoria ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Apenas RH pode ver auditoria"
  ON public.auditoria FOR SELECT
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

CREATE POLICY "Sistema pode inserir auditoria"
  ON public.auditoria FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- 14. FUNÇÃO DE AUDITORIA AUTOMÁTICA
-- =============================================
CREATE OR REPLACE FUNCTION public.audit_trigger_function()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.auditoria (tabela, registro_id, acao, dados_novos, user_id)
    VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', to_jsonb(NEW), auth.uid());
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.auditoria (tabela, registro_id, acao, dados_anteriores, dados_novos, user_id)
    VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW), auth.uid());
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.auditoria (tabela, registro_id, acao, dados_anteriores, user_id)
    VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', to_jsonb(OLD), auth.uid());
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- 15. FUNÇÃO DE UPDATE TIMESTAMP
-- =============================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 16. TRIGGERS DE UPDATED_AT
-- =============================================
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_empresas_updated_at
  BEFORE UPDATE ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_filiais_updated_at
  BEFORE UPDATE ON public.filiais
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_centros_custo_updated_at
  BEFORE UPDATE ON public.centros_custo
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cargos_updated_at
  BEFORE UPDATE ON public.cargos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_planos_vagas_updated_at
  BEFORE UPDATE ON public.planos_vagas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_postos_trabalho_updated_at
  BEFORE UPDATE ON public.postos_trabalho
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_vagas_previstas_updated_at
  BEFORE UPDATE ON public.vagas_previstas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_vagas_efetivas_updated_at
  BEFORE UPDATE ON public.vagas_efetivas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_vagas_reservadas_updated_at
  BEFORE UPDATE ON public.vagas_reservadas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 17. TRIGGERS DE AUDITORIA
-- =============================================
CREATE TRIGGER audit_empresas
  AFTER INSERT OR UPDATE OR DELETE ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_filiais
  AFTER INSERT OR UPDATE OR DELETE ON public.filiais
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_centros_custo
  AFTER INSERT OR UPDATE OR DELETE ON public.centros_custo
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_cargos
  AFTER INSERT OR UPDATE OR DELETE ON public.cargos
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_planos_vagas
  AFTER INSERT OR UPDATE OR DELETE ON public.planos_vagas
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_postos_trabalho
  AFTER INSERT OR UPDATE OR DELETE ON public.postos_trabalho
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_vagas_previstas
  AFTER INSERT OR UPDATE OR DELETE ON public.vagas_previstas
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_vagas_efetivas
  AFTER INSERT OR UPDATE OR DELETE ON public.vagas_efetivas
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_vagas_reservadas
  AFTER INSERT OR UPDATE OR DELETE ON public.vagas_reservadas
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

-- 18. TRIGGER PARA CRIAR PROFILE E ROLE AUTOMATICAMENTE
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Criar profile
  INSERT INTO public.profiles (user_id, nome_completo, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'nome_completo', NEW.email),
    NEW.email
  );
  
  -- Criar role padrão (coordenador)
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'coordenador');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 19. ÍNDICES PARA PERFORMANCE
-- =============================================
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_filiais_empresa_id ON public.filiais(empresa_id);
CREATE INDEX idx_centros_custo_empresa_id ON public.centros_custo(empresa_id);
CREATE INDEX idx_cargos_empresa_id ON public.cargos(empresa_id);
CREATE INDEX idx_planos_vagas_empresa_id ON public.planos_vagas(empresa_id);
CREATE INDEX idx_postos_trabalho_empresa_id ON public.postos_trabalho(empresa_id);
CREATE INDEX idx_postos_trabalho_filial_id ON public.postos_trabalho(filial_id);
CREATE INDEX idx_postos_trabalho_centro_custo_id ON public.postos_trabalho(centro_custo_id);
CREATE INDEX idx_postos_trabalho_cargo_id ON public.postos_trabalho(cargo_id);
CREATE INDEX idx_vagas_previstas_plano_id ON public.vagas_previstas(plano_id);
CREATE INDEX idx_vagas_previstas_posto_id ON public.vagas_previstas(posto_trabalho_id);
CREATE INDEX idx_vagas_efetivas_posto_id ON public.vagas_efetivas(posto_trabalho_id);
CREATE INDEX idx_vagas_reservadas_posto_id ON public.vagas_reservadas(posto_trabalho_id);
CREATE INDEX idx_auditoria_tabela ON public.auditoria(tabela);
CREATE INDEX idx_auditoria_registro_id ON public.auditoria(registro_id);
CREATE INDEX idx_auditoria_created_at ON public.auditoria(created_at DESC);