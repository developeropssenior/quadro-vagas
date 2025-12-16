-- Migration: Aceite de Termos de Uso
-- Conforme PRD PARTE 8 - Termo de Uso

CREATE TABLE public.user_terms_acceptance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  terms_version TEXT NOT NULL DEFAULT '1.0',
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.user_terms_acceptance ENABLE ROW LEVEL SECURITY;

-- Política: Usuários podem ver seus próprios aceites
CREATE POLICY "Usuários podem ver seus próprios aceites"
  ON public.user_terms_acceptance FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_rh_staff(auth.uid()));

-- Política: Usuários podem criar seus próprios aceites
CREATE POLICY "Usuários podem criar seus próprios aceites"
  ON public.user_terms_acceptance FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Índice
CREATE INDEX idx_user_terms_acceptance_user_id ON public.user_terms_acceptance(user_id);

