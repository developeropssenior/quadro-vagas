-- ============================================================================
-- FORCE REFRESH: Forçar PostgREST a reconhecer a tabela
-- ============================================================================
-- Execute este script se a tabela existe mas ainda dá erro PGRST205
-- ============================================================================

-- 1. Verificar se tabela existe
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'user_terms_acceptance'
  ) THEN
    RAISE NOTICE '✓ Tabela existe no banco de dados';
  ELSE
    RAISE EXCEPTION 'Tabela não encontrada! Execute 00_LGPD_QUICK_FIX.sql primeiro';
  END IF;
END $$;

-- 2. Garantir que a tabela está no schema público e visível
ALTER TABLE public.user_terms_acceptance SET SCHEMA public;

-- 3. Garantir permissões explícitas
GRANT SELECT, INSERT, UPDATE ON public.user_terms_acceptance TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.user_terms_acceptance TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- 4. Verificar e recriar políticas RLS se necessário
DO $$
BEGIN
  -- Dropar todas as políticas existentes
  DROP POLICY IF EXISTS "Usuários podem ver seus próprios aceites" ON public.user_terms_acceptance;
  DROP POLICY IF EXISTS "Usuários podem criar seus próprios aceites" ON public.user_terms_acceptance;
  DROP POLICY IF EXISTS "Usuários podem atualizar seus próprios aceites" ON public.user_terms_acceptance;
  
  -- Recriar políticas
  CREATE POLICY "Usuários podem ver seus próprios aceites"
    ON public.user_terms_acceptance FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

  CREATE POLICY "Usuários podem criar seus próprios aceites"
    ON public.user_terms_acceptance FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);
    
  CREATE POLICY "Usuários podem atualizar seus próprios aceites"
    ON public.user_terms_acceptance FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
    
  RAISE NOTICE '✓ Políticas RLS recriadas';
END $$;

-- 5. Fazer uma operação na tabela para forçar refresh do PostgREST
DO $$
BEGIN
  -- Tentar fazer um SELECT simples para forçar o PostgREST a reconhecer
  PERFORM 1 FROM public.user_terms_acceptance LIMIT 1;
  RAISE NOTICE '✓ Tabela acessível via SQL';
END $$;

-- 6. Verificar estrutura final
SELECT 
  'VERIFICAÇÃO FINAL' as status,
  (SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'user_terms_acceptance') as tabela_existe,
  (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'user_terms_acceptance') as num_policies,
  (SELECT COUNT(*) FROM pg_indexes WHERE tablename = 'user_terms_acceptance') as num_indexes;

-- ============================================================================
-- INSTRUÇÕES APÓS EXECUTAR:
-- ============================================================================
-- 1. Aguarde 30-60 segundos
-- 2. Recarregue a página do aplicativo (F5)
-- 3. Se ainda não funcionar:
--    a. Faça logout e login novamente
--    b. Limpe o cache do navegador (Ctrl+Shift+Delete)
--    c. Tente em uma aba anônima/privada
-- ============================================================================

