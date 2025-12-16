-- Migration: Treinamento LGPD Obrigatório
-- Conforme PRD PARTE 8 - Treinamento e Conscientização

CREATE TABLE public.lgpd_training (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL, -- completed_at + 365 dias
  certificate_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.lgpd_training ENABLE ROW LEVEL SECURITY;

-- Política: Usuários podem ver seus próprios treinamentos
CREATE POLICY "Usuários podem ver seus próprios treinamentos"
  ON public.lgpd_training FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_rh_staff(auth.uid()));

-- Política: RH Admin pode gerenciar treinamentos
CREATE POLICY "RH Admin pode gerenciar treinamentos"
  ON public.lgpd_training FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- Trigger para updated_at
CREATE TRIGGER update_lgpd_training_updated_at
  BEFORE UPDATE ON public.lgpd_training
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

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
  -- Por enquanto, assumimos que usuários com role rh_admin ou gerente têm acesso
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id
    AND role IN ('rh_admin', 'gerente')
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

-- Índices
CREATE INDEX idx_lgpd_training_user_id ON public.lgpd_training(user_id);
CREATE INDEX idx_lgpd_training_expires_at ON public.lgpd_training(expires_at);

