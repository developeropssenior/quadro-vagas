-- Migration: Configuração ROPA (Registro de Operações de Tratamento)
-- Conforme PRD PARTE 8 - ROPA

CREATE TABLE public.ropa_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  controlador TEXT NOT NULL,
  dpo_nome TEXT,
  dpo_email TEXT,
  dpo_telefone TEXT,
  operadores JSONB DEFAULT '[]', -- Array de operadores
  categorias_titulares JSONB DEFAULT '[]', -- Array de categorias
  dados_tratados JSONB DEFAULT '[]', -- Array de dados tratados
  finalidades JSONB DEFAULT '[]', -- Array de finalidades
  bases_legais JSONB DEFAULT '[]', -- Array de bases legais
  compartilhamento JSONB DEFAULT '[]', -- Array de compartilhamentos
  transferencia_internacional JSONB DEFAULT '[]', -- Array de transferências
  periodo_retencao INTEGER DEFAULT 1825, -- 5 anos em dias
  medidas_seguranca JSONB DEFAULT '[]', -- Array de medidas
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.ropa_config ENABLE ROW LEVEL SECURITY;

-- Política: Apenas RH Admin pode gerenciar ROPA
CREATE POLICY "RH Admin pode gerenciar ROPA"
  ON public.ropa_config FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- Trigger para updated_at
CREATE TRIGGER update_ropa_config_updated_at
  BEFORE UPDATE ON public.ropa_config
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Inserir configuração padrão
INSERT INTO public.ropa_config (
  controlador,
  dpo_nome,
  dpo_email,
  dpo_telefone,
  operadores,
  categorias_titulares,
  dados_tratados,
  finalidades,
  bases_legais,
  compartilhamento,
  transferencia_internacional,
  medidas_seguranca
) VALUES (
  '[Nome da Empresa] - Departamento de RH',
  '[Nome do DPO]',
  'dpo@empresa.com',
  '+55 11 XXXX-XXXX',
  '["AWS (hospedagem)", "SendGrid (e-mails)", "Datadog (logs)"]'::jsonb,
  '["Colaboradores ativos", "Ex-colaboradores (até 5 anos)"]'::jsonb,
  '["Nome", "CPF", "Cargo", "Salário", "E-mail", "Telefone", "PcD (sensível)"]'::jsonb,
  '["Gestão de RH", "Conformidade Lei 8.213", "Auditoria MTE"]'::jsonb,
  '["Execução contrato (Art. 7º V)", "Obrigação legal (Art. 7º II, Art. 11 II a)"]'::jsonb,
  '["MTE (fiscalização PcD)", "Auditores externos (compliance)"]'::jsonb,
  '["AWS us-east-1 (EUA) - SCC"]'::jsonb,
  '["TLS 1.3", "AES-256", "RBAC", "Logs auditados", "DLP ativo"]'::jsonb
);

