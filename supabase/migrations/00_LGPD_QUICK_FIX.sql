-- ============================================================================
-- QUICK FIX: Criar tabela user_terms_acceptance e garantir que funcione
-- ============================================================================
-- Execute este script no Supabase SQL Editor para resolver o erro imediatamente
-- ============================================================================

-- 1. Dropar tabela se existir (para recriar limpa)
DROP TABLE IF EXISTS public.user_terms_acceptance CASCADE;

-- 2. Criar tabela novamente
CREATE TABLE public.user_terms_acceptance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  terms_version TEXT NOT NULL DEFAULT '1.0',
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- 3. Habilitar RLS
ALTER TABLE public.user_terms_acceptance ENABLE ROW LEVEL SECURITY;

-- 4. Criar políticas RLS (dropar primeiro se existirem)
DROP POLICY IF EXISTS "Usuários podem ver seus próprios aceites" ON public.user_terms_acceptance;
CREATE POLICY "Usuários podem ver seus próprios aceites"
  ON public.user_terms_acceptance FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários podem criar seus próprios aceites" ON public.user_terms_acceptance;
CREATE POLICY "Usuários podem criar seus próprios aceites"
  ON public.user_terms_acceptance FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 5. Criar índice
CREATE INDEX IF NOT EXISTS idx_user_terms_acceptance_user_id ON public.user_terms_acceptance(user_id);

-- 6. Garantir permissões
GRANT SELECT, INSERT ON public.user_terms_acceptance TO authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;

-- 7. Verificar se foi criada corretamente
DO $$
DECLARE
  table_exists BOOLEAN;
  policies_count INTEGER;
BEGIN
  -- Verificar se tabela existe
  SELECT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'user_terms_acceptance'
  ) INTO table_exists;
  
  -- Contar políticas
  SELECT COUNT(*) INTO policies_count
  FROM pg_policies 
  WHERE schemaname = 'public' 
  AND tablename = 'user_terms_acceptance';
  
  IF table_exists AND policies_count >= 2 THEN
    RAISE NOTICE '✓ Tabela user_terms_acceptance criada com sucesso!';
    RAISE NOTICE '✓ % políticas RLS configuradas', policies_count;
    RAISE NOTICE '✓ Aguarde 10-30 segundos e recarregue a aplicação';
  ELSE
    RAISE WARNING '✗ Erro ao criar tabela ou políticas';
    RAISE WARNING 'Tabela existe: %, Políticas: %', table_exists, policies_count;
  END IF;
END $$;

-- 8. Teste de inserção (comentado - descomente para testar)
-- INSERT INTO public.user_terms_acceptance (user_id, terms_version)
-- VALUES ('00000000-0000-0000-0000-000000000000', '1.0')
-- ON CONFLICT (user_id) DO NOTHING;

-- ============================================================================
-- FIM DO QUICK FIX
-- ============================================================================
-- Após executar:
-- 1. Aguarde 10-30 segundos
-- 2. Recarregue a página do aplicativo (F5)
-- 3. Tente aceitar os termos novamente
-- ============================================================================

