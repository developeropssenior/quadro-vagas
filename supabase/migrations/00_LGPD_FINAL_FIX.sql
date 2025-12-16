-- ============================================================================
-- FIX FINAL: Garantir que PostgREST reconhece a tabela
-- ============================================================================
-- Este script resolve o problema de cache do PostgREST
-- ============================================================================

-- 1. Verificar schema atual da tabela
SELECT 
  table_schema,
  table_name,
  table_type
FROM information_schema.tables
WHERE table_name = 'user_terms_acceptance';

-- 2. Garantir que está no schema public
DO $$
BEGIN
  -- Se a tabela não estiver no schema public, mover
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema != 'public' 
    AND table_name = 'user_terms_acceptance'
  ) THEN
    -- Não podemos mover diretamente, então recriar
    RAISE NOTICE 'Tabela encontrada em schema diferente. Recriando no schema public...';
  END IF;
END $$;

-- 3. Dropar e recriar completamente (garantir limpeza)
DROP TABLE IF EXISTS public.user_terms_acceptance CASCADE;

CREATE TABLE public.user_terms_acceptance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  terms_version TEXT NOT NULL DEFAULT '1.0',
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- 4. Habilitar RLS
ALTER TABLE public.user_terms_acceptance ENABLE ROW LEVEL SECURITY;

-- 5. Criar políticas RLS
CREATE POLICY "select_own_terms" ON public.user_terms_acceptance
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "insert_own_terms" ON public.user_terms_acceptance
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "update_own_terms" ON public.user_terms_acceptance
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 6. Criar índice
CREATE INDEX idx_user_terms_acceptance_user_id ON public.user_terms_acceptance(user_id);

-- 7. Garantir permissões GRANT explícitas
GRANT ALL ON public.user_terms_acceptance TO authenticated;
GRANT ALL ON public.user_terms_acceptance TO service_role;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- 8. Publicar a tabela explicitamente (se possível)
-- Nota: No Supabase, tabelas no schema 'public' são automaticamente publicadas
-- Mas vamos garantir que está tudo certo

-- 9. Fazer uma operação de teste para forçar reconhecimento (usando usuário existente se houver)
DO $$
DECLARE
  test_user_id UUID;
BEGIN
  -- Tentar encontrar um usuário existente para teste
  SELECT id INTO test_user_id FROM auth.users LIMIT 1;
  
  IF test_user_id IS NOT NULL THEN
    -- Inserir e deletar para forçar reconhecimento do PostgREST
    INSERT INTO public.user_terms_acceptance (user_id, terms_version)
    VALUES (test_user_id, '1.0')
    ON CONFLICT (user_id) DO NOTHING;
    
    DELETE FROM public.user_terms_acceptance WHERE user_id = test_user_id;
    
    RAISE NOTICE 'Operação de teste executada com sucesso';
  ELSE
    RAISE NOTICE 'Nenhum usuário encontrado para teste. Tabela criada corretamente.';
  END IF;
END $$;

-- 10. Verificação final
SELECT 
  'Tabela criada' as status,
  (SELECT COUNT(*) FROM information_schema.tables 
   WHERE table_schema = 'public' AND table_name = 'user_terms_acceptance') as existe,
  (SELECT COUNT(*) FROM pg_policies 
   WHERE schemaname = 'public' AND tablename = 'user_terms_acceptance') as policies;

-- ============================================================================
-- IMPORTANTE: Após executar este script
-- ============================================================================
-- 1. Vá em Supabase Dashboard > Settings > API
-- 2. Verifique se "Expose tables via API" está habilitado
-- 3. Aguarde 1-2 MINUTOS (não segundos!)
-- 4. Recarregue a página do aplicativo
-- 5. Se ainda não funcionar, tente reiniciar o projeto no Supabase Dashboard
-- ============================================================================

