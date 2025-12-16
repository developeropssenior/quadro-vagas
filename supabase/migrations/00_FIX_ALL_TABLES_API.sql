-- ============================================================================
-- FIX: Habilitar API REST para todas as tabelas principais
-- ============================================================================
-- Execute este script no Supabase SQL Editor para corrigir erros 404/406
-- ============================================================================

-- Função auxiliar para aplicar GRANTs em uma tabela (será removida ao final)
CREATE OR REPLACE FUNCTION _temp_fix_table_grants(table_name TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  EXECUTE format('GRANT USAGE ON SCHEMA public TO authenticated');
  EXECUTE format('GRANT USAGE ON SCHEMA public TO anon');
  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', table_name);
  EXECUTE format('GRANT SELECT ON public.%I TO anon', table_name);
END;
$$;

-- Função para verificar e corrigir tabela planos_vagas
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'planos_vagas'
  ) THEN
    PERFORM _temp_fix_table_grants('planos_vagas');
    
    DROP POLICY IF EXISTS "Usuários autenticados podem ver planos" ON public.planos_vagas;
    CREATE POLICY "Usuários autenticados podem ver planos"
      ON public.planos_vagas FOR SELECT
      TO authenticated
      USING (true);

    DROP POLICY IF EXISTS "Apenas RH pode gerenciar planos" ON public.planos_vagas;
    CREATE POLICY "Apenas RH pode gerenciar planos"
      ON public.planos_vagas FOR ALL
      TO authenticated
      USING (public.is_rh_staff(auth.uid()))
      WITH CHECK (public.is_rh_staff(auth.uid()));

    RAISE NOTICE '✓ Permissões para planos_vagas configuradas!';
  ELSE
    RAISE NOTICE '⚠ Tabela planos_vagas não existe ainda.';
  END IF;
END $$;

-- Função para verificar e corrigir tabela notificacoes
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'notificacoes'
  ) THEN
    PERFORM _temp_fix_table_grants('notificacoes');
    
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

    CREATE INDEX IF NOT EXISTS idx_notificacoes_user_id ON public.notificacoes(user_id);
    CREATE INDEX IF NOT EXISTS idx_notificacoes_status ON public.notificacoes(status);
    CREATE INDEX IF NOT EXISTS idx_notificacoes_lida ON public.notificacoes(lida);
    CREATE INDEX IF NOT EXISTS idx_notificacoes_created_at ON public.notificacoes(created_at DESC);

    RAISE NOTICE '✓ Permissões para notificacoes configuradas!';
  ELSE
    RAISE NOTICE '⚠ Tabela notificacoes não existe ainda.';
  END IF;
END $$;

-- Função para verificar e corrigir tabela insights_ia
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'insights_ia'
  ) THEN
    PERFORM _temp_fix_table_grants('insights_ia');
    
    DROP POLICY IF EXISTS "Usuários autenticados podem ver insights" ON public.insights_ia;
    CREATE POLICY "Usuários autenticados podem ver insights"
      ON public.insights_ia FOR SELECT
      TO authenticated
      USING (true);

    DROP POLICY IF EXISTS "Sistema pode gerenciar insights" ON public.insights_ia;
    CREATE POLICY "Sistema pode gerenciar insights"
      ON public.insights_ia FOR ALL
      TO authenticated
      WITH CHECK (true);

    CREATE INDEX IF NOT EXISTS idx_insights_ia_empresa_id ON public.insights_ia(empresa_id);
    CREATE INDEX IF NOT EXISTS idx_insights_ia_cargo_id ON public.insights_ia(cargo_id);
    CREATE INDEX IF NOT EXISTS idx_insights_ia_tipo_insight ON public.insights_ia(tipo_insight);
    CREATE INDEX IF NOT EXISTS idx_insights_ia_periodo ON public.insights_ia(periodo_inicio, periodo_fim);

    RAISE NOTICE '✓ Permissões para insights_ia configuradas!';
  ELSE
    RAISE NOTICE '⚠ Tabela insights_ia não existe ainda. Execute a migration 20251215141450_complete_schema.sql primeiro.';
  END IF;
END $$;

-- Remover função auxiliar
DROP FUNCTION IF EXISTS _temp_fix_table_grants(TEXT);

-- Resumo final
DO $$
DECLARE
  tables_fixed INTEGER := 0;
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'planos_vagas') THEN
    tables_fixed := tables_fixed + 1;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'notificacoes') THEN
    tables_fixed := tables_fixed + 1;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'insights_ia') THEN
    tables_fixed := tables_fixed + 1;
  END IF;
  
  RAISE NOTICE '✓ Migration concluída! % tabela(s) corrigida(s).', tables_fixed;
END $$;

-- ============================================================================
-- IMPORTANTE: Após executar este script
-- ============================================================================
-- 1. Aguarde 1-2 MINUTOS para o PostgREST atualizar o cache
-- 2. Recarregue a página do aplicativo
-- 3. Se ainda não funcionar, tente reiniciar o projeto no Supabase Dashboard
-- ============================================================================

