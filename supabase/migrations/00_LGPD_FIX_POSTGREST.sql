-- ============================================================================
-- FIX: Atualizar PostgREST Schema Cache
-- ============================================================================
-- Execute este script APÓS executar o 00_LGPD_COMPLETE_SETUP.sql
-- Isso força o PostgREST a reconhecer as novas tabelas
-- ============================================================================

-- Verificar se a tabela user_terms_acceptance existe
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'user_terms_acceptance'
  ) THEN
    -- Criar tabela se não existir
    CREATE TABLE public.user_terms_acceptance (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
      terms_version TEXT NOT NULL DEFAULT '1.0',
      accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE(user_id)
    );

    ALTER TABLE public.user_terms_acceptance ENABLE ROW LEVEL SECURITY;

    -- Política RLS para aceite de termos
    CREATE POLICY "Usuários podem ver seus próprios aceites"
      ON public.user_terms_acceptance FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);

    CREATE POLICY "Usuários podem criar seus próprios aceites"
      ON public.user_terms_acceptance FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);

    -- Índice
    CREATE INDEX idx_user_terms_acceptance_user_id ON public.user_terms_acceptance(user_id);
    
    RAISE NOTICE 'Tabela user_terms_acceptance criada com sucesso!';
  ELSE
    RAISE NOTICE 'Tabela user_terms_acceptance já existe.';
  END IF;
END $$;

-- Verificar outras tabelas LGPD
DO $$
DECLARE
  missing_tables TEXT[] := ARRAY[]::TEXT[];
  table_name TEXT;
BEGIN
  FOR table_name IN 
    SELECT unnest(ARRAY[
      'lgpd_incidents',
      'ropa_config',
      'lgpd_compliance_checklist',
      'lgpd_training',
      'user_terms_acceptance'
    ])
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = table_name
    ) THEN
      missing_tables := array_append(missing_tables, table_name);
    END IF;
  END LOOP;
  
  IF array_length(missing_tables, 1) > 0 THEN
    RAISE WARNING 'Tabelas faltando: %', array_to_string(missing_tables, ', ');
  ELSE
    RAISE NOTICE 'Todas as tabelas LGPD estão criadas!';
  END IF;
END $$;

-- Garantir que a tabela está publicada no PostgREST
-- Nota: O PostgREST deve reconhecer automaticamente, mas pode levar alguns segundos
-- Se ainda não funcionar após 30 segundos, tente:
-- 1. Recarregar a página do aplicativo
-- 2. Verificar se há erros no console do Supabase Dashboard > Logs
-- 3. Verificar se as políticas RLS estão corretas

-- Verificar permissões da tabela
GRANT SELECT, INSERT ON public.user_terms_acceptance TO authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;

-- Verificar se tudo está OK
SELECT 
  'user_terms_acceptance' as tabela,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_terms_acceptance') 
    THEN '✓ Criada'
    ELSE '✗ Não encontrada'
  END as status,
  (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'user_terms_acceptance') as num_policies;

