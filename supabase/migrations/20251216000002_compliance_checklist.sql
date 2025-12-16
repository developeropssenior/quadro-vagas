-- Migration: Checklist de Conformidade LGPD Trimestral
-- Conforme PRD PARTE 8 - Auditoria e Conformidade

CREATE TABLE public.lgpd_compliance_checklist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria TEXT NOT NULL, -- 'data_mapping', 'legal_basis', 'security', 'titular_rights', 'incidents', 'training', 'documentation'
  item TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'completed'
  comentarios TEXT,
  evidencias JSONB, -- Array de URLs ou referências a evidências
  responsavel_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  data_conclusao DATE,
  trimestre INTEGER NOT NULL, -- 1, 2, 3, 4
  ano INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(categoria, item, trimestre, ano)
);

ALTER TABLE public.lgpd_compliance_checklist ENABLE ROW LEVEL SECURITY;

-- Política: Apenas RH Admin pode gerenciar checklist
CREATE POLICY "RH Admin pode gerenciar checklist"
  ON public.lgpd_compliance_checklist FOR ALL
  TO authenticated
  USING (public.is_rh_staff(auth.uid()));

-- Trigger para updated_at
CREATE TRIGGER update_compliance_checklist_updated_at
  BEFORE UPDATE ON public.lgpd_compliance_checklist
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Índices
CREATE INDEX idx_compliance_checklist_trimestre ON public.lgpd_compliance_checklist(trimestre, ano);
CREATE INDEX idx_compliance_checklist_status ON public.lgpd_compliance_checklist(status);

