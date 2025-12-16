-- ============================================================================
-- VERIFICAÇÃO: Confirmar que a tabela user_terms_acceptance está funcionando
-- ============================================================================
-- Execute este script para verificar se tudo está OK
-- ============================================================================

-- 1. Verificar se a tabela existe
SELECT 
  'user_terms_acceptance' as tabela,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'user_terms_acceptance'
    ) THEN '✓ EXISTE'
    ELSE '✗ NÃO ENCONTRADA'
  END as status_tabela;

-- 2. Verificar políticas RLS
SELECT 
  policyname as politica,
  cmd as operacao,
  CASE 
    WHEN cmd = 'SELECT' THEN '✓ SELECT configurado'
    WHEN cmd = 'INSERT' THEN '✓ INSERT configurado'
    ELSE cmd
  END as status
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename = 'user_terms_acceptance'
ORDER BY cmd;

-- 3. Verificar estrutura da tabela
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'user_terms_acceptance'
ORDER BY ordinal_position;

-- 4. Verificar índice
SELECT 
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
AND tablename = 'user_terms_acceptance';

-- 5. Contar registros (se houver)
SELECT 
  COUNT(*) as total_aceites
FROM public.user_terms_acceptance;

-- ============================================================================
-- RESULTADO ESPERADO:
-- - status_tabela: ✓ EXISTE
-- - 2 políticas (SELECT e INSERT)
-- - 4 colunas (id, user_id, terms_version, accepted_at, created_at)
-- - 1 índice (idx_user_terms_acceptance_user_id)
-- ============================================================================

