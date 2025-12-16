-- ============================================================================
-- FIX: Habilitar API REST para planos_vagas
-- ============================================================================
-- Execute este script no Supabase SQL Editor para corrigir o erro 406
-- ============================================================================

-- Função auxiliar para aplicar GRANTs (será removida ao final)
CREATE OR REPLACE FUNCTION _temp_fix_planos_vagas_grants()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  GRANT USAGE ON SCHEMA public TO authenticated;
  GRANT USAGE ON SCHEMA public TO anon;
  GRANT SELECT, INSERT, UPDATE, DELETE ON public.planos_vagas TO authenticated;
  GRANT SELECT ON public.planos_vagas TO anon;
END;
$$;

-- Verificar se a tabela existe e aplicar correções
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'planos_vagas'
  ) THEN
    -- Aplicar permissões GRANT usando função auxiliar
    PERFORM _temp_fix_planos_vagas_grants();

    -- Verificar e recriar políticas RLS se necessário
    DROP POLICY IF EXISTS "Usuários autenticados podem ver planos" ON public.planos_vagas;
    CREATE POLICY "Usuários autenticados podem ver planos"
      ON public.planos_vagas FOR SELECT
      TO authenticated
      USING (true);

    DROP POLICY IF EXISTS "Apenas RH pode gerenciar planos" ON public.planos_vagas;
    CREATE POLICY "Apenas RH pode gerenciar planos"
      ON public.planos_vagas FOR ALL
      TO authenticated
      USING (
        public.is_rh_staff(auth.uid())
      )
      WITH CHECK (
        public.is_rh_staff(auth.uid())
      );

    RAISE NOTICE '✓ Permissões para planos_vagas configuradas com sucesso!';
  ELSE
    RAISE NOTICE '⚠ Tabela planos_vagas ainda não existe. Execute a migration 20251215153104 primeiro. Esta migration será aplicada automaticamente quando a tabela for criada.';
  END IF;
END $$;

-- Remover função auxiliar
DROP FUNCTION IF EXISTS _temp_fix_planos_vagas_grants();

-- ============================================================================
-- IMPORTANTE: Após executar este script
-- ============================================================================
-- 1. Aguarde 1-2 MINUTOS para o PostgREST atualizar o cache
-- 2. Recarregue a página do aplicativo
-- 3. Se ainda não funcionar, tente reiniciar o projeto no Supabase Dashboard
-- ============================================================================

