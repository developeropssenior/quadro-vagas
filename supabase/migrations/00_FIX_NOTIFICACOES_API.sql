-- ============================================================================
-- FIX: Habilitar API REST para notificacoes
-- ============================================================================
-- Execute este script no Supabase SQL Editor para corrigir o erro 404
-- ============================================================================

-- Função auxiliar para aplicar GRANTs (será removida ao final)
CREATE OR REPLACE FUNCTION _temp_fix_notificacoes_grants()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  GRANT USAGE ON SCHEMA public TO authenticated;
  GRANT USAGE ON SCHEMA public TO anon;
  GRANT SELECT, INSERT, UPDATE, DELETE ON public.notificacoes TO authenticated;
  GRANT SELECT ON public.notificacoes TO anon;
END;
$$;

-- Verificar se a tabela existe e aplicar correções
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'notificacoes'
  ) THEN
    -- Aplicar permissões GRANT usando função auxiliar
    PERFORM _temp_fix_notificacoes_grants();

    -- Verificar e recriar políticas RLS se necessário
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

    -- Garantir que os índices existam
    CREATE INDEX IF NOT EXISTS idx_notificacoes_user_id ON public.notificacoes(user_id);
    CREATE INDEX IF NOT EXISTS idx_notificacoes_status ON public.notificacoes(status);
    CREATE INDEX IF NOT EXISTS idx_notificacoes_lida ON public.notificacoes(lida);
    CREATE INDEX IF NOT EXISTS idx_notificacoes_created_at ON public.notificacoes(created_at DESC);

    RAISE NOTICE '✓ Permissões para notificacoes configuradas com sucesso!';
  ELSE
    RAISE NOTICE '⚠ Tabela notificacoes ainda não existe. Execute a migration 00_FIX_NOTIFICACOES.sql primeiro. Esta migration será aplicada automaticamente quando a tabela for criada.';
  END IF;
END $$;

-- Remover função auxiliar
DROP FUNCTION IF EXISTS _temp_fix_notificacoes_grants();

-- ============================================================================
-- IMPORTANTE: Após executar este script
-- ============================================================================
-- 1. Aguarde 1-2 MINUTOS para o PostgREST atualizar o cache
-- 2. Recarregue a página do aplicativo
-- 3. Se ainda não funcionar, tente reiniciar o projeto no Supabase Dashboard
-- ============================================================================

