-- Migration: Configuração de Criptografia para Dados Sensíveis
-- Conforme PRD PARTE 8 - Segurança e Proteção de Dados
-- 
-- NOTA: Esta migration prepara a estrutura para criptografia, mas requer
-- configuração adicional do Supabase Vault ou extensão pgcrypto.
-- Por enquanto, mantém campos originais e adiciona campos preparados para criptografia futura.

-- Verificar se extensão pgcrypto está disponível
-- CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Adicionar campos para dados criptografados (opcional - para implementação futura)
-- Por enquanto, mantemos os campos originais e adicionamos comentários sobre criptografia

COMMENT ON COLUMN public.vagas_efetivas.colaborador_pcd IS 
  'Dado sensível conforme LGPD Art. 11. Em produção, deve ser criptografado com AES-256 em repouso.';

-- Criar função para verificar se dados sensíveis estão sendo acessados corretamente
CREATE OR REPLACE FUNCTION public.audit_sensitive_data_access()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Registrar acesso a dados sensíveis em auditoria
  INSERT INTO public.auditoria (
    tabela,
    registro_id,
    acao,
    dados_anteriores,
    dados_novos,
    motivo,
    user_id
  ) VALUES (
    TG_TABLE_NAME,
    NEW.id::text,
    'SENSITIVE_DATA_ACCESS',
    jsonb_build_object('colaborador_pcd', OLD.colaborador_pcd),
    jsonb_build_object('colaborador_pcd', NEW.colaborador_pcd),
    'Acesso a dados sensíveis PcD - LGPD Art. 11',
    auth.uid()
  );
  
  RETURN NEW;
END;
$$;

-- Trigger para auditar acesso a dados PcD (se necessário)
-- CREATE TRIGGER audit_pcd_data_access
--   AFTER UPDATE OF colaborador_pcd ON public.vagas_efetivas
--   FOR EACH ROW
--   WHEN (OLD.colaborador_pcd IS DISTINCT FROM NEW.colaborador_pcd)
--   EXECUTE FUNCTION public.audit_sensitive_data_access();

-- Comentários sobre criptografia
COMMENT ON FUNCTION public.audit_sensitive_data_access() IS 
  'Função de auditoria para acesso a dados sensíveis. Criptografia AES-256 deve ser configurada via Supabase Vault.';

