-- ============================================================================
-- FIX: Criar Tabela de Notificações
-- ============================================================================
-- Execute este script no Supabase SQL Editor para criar a tabela notificacoes
-- ============================================================================

-- Verificar se os ENUM types existem
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_notificacao') THEN
    CREATE TYPE public.tipo_notificacao AS ENUM ('email', 'sms', 'in_app', 'push');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_notificacao') THEN
    CREATE TYPE public.status_notificacao AS ENUM ('pendente', 'enviada', 'lida', 'erro');
  END IF;
END $$;

-- Criar tabela notificacoes
CREATE TABLE IF NOT EXISTS public.notificacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tipo public.tipo_notificacao NOT NULL DEFAULT 'in_app',
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  link TEXT,
  metadata JSONB,
  status public.status_notificacao NOT NULL DEFAULT 'pendente',
  lida BOOLEAN NOT NULL DEFAULT false,
  data_leitura TIMESTAMPTZ,
  data_envio TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.notificacoes ENABLE ROW LEVEL SECURITY;

-- Remover políticas antigas se existirem
DROP POLICY IF EXISTS "Usuários podem ver suas próprias notificações" ON public.notificacoes;
DROP POLICY IF EXISTS "Usuários podem atualizar suas próprias notificações" ON public.notificacoes;
DROP POLICY IF EXISTS "Sistema pode inserir notificações" ON public.notificacoes;

-- Criar políticas RLS
CREATE POLICY "Usuários podem ver suas próprias notificações"
  ON public.notificacoes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas próprias notificações"
  ON public.notificacoes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Sistema pode inserir notificações"
  ON public.notificacoes FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Criar índices
CREATE INDEX IF NOT EXISTS idx_notificacoes_user_id ON public.notificacoes(user_id);
CREATE INDEX IF NOT EXISTS idx_notificacoes_status ON public.notificacoes(status);
CREATE INDEX IF NOT EXISTS idx_notificacoes_lida ON public.notificacoes(lida);
CREATE INDEX IF NOT EXISTS idx_notificacoes_created_at ON public.notificacoes(created_at DESC);

-- Garantir permissões GRANT explícitas
GRANT ALL ON public.notificacoes TO authenticated;
GRANT ALL ON public.notificacoes TO service_role;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- Verificação
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND information_schema.tables.table_name = 'notificacoes'
  ) THEN
    RAISE NOTICE '✓ Tabela notificacoes criada com sucesso!';
  ELSE
    RAISE WARNING '✗ Erro ao criar tabela notificacoes';
  END IF;
END $$;

-- ============================================================================
-- IMPORTANTE: Após executar este script
-- ============================================================================
-- 1. Aguarde 1-2 MINUTOS para o PostgREST atualizar o cache
-- 2. Recarregue a página do aplicativo
-- 3. Se ainda não funcionar, tente reiniciar o projeto no Supabase Dashboard
-- ============================================================================

