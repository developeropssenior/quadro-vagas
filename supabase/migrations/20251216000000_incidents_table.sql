-- Migration: Tabela de Incidentes LGPD
-- Conforme PRD PARTE 8 - Gestão de Incidentes

CREATE TYPE public.incident_severity AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE public.incident_status AS ENUM ('DETECTED', 'CONTAINED', 'INVESTIGATING', 'RESOLVED', 'CLOSED');

CREATE TABLE public.lgpd_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  severity incident_severity NOT NULL,
  status incident_status NOT NULL DEFAULT 'DETECTED',
  description TEXT NOT NULL,
  affected_data JSONB, -- Array de campos/dados afetados
  titulares_afetados INTEGER DEFAULT 0,
  data_deteccao TIMESTAMPTZ NOT NULL DEFAULT now(),
  data_contencao TIMESTAMPTZ,
  data_resolucao TIMESTAMPTZ,
  notificacao_anpd BOOLEAN DEFAULT false,
  data_notificacao_anpd TIMESTAMPTZ,
  notificacao_titulares BOOLEAN DEFAULT false,
  data_notificacao_titulares TIMESTAMPTZ,
  medidas_tomadas TEXT,
  medidas_preventivas TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.lgpd_incidents ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "DPO e RH Admin podem ver todos os incidentes"
  ON public.lgpd_incidents FOR SELECT
  TO authenticated
  USING (
    public.is_rh_staff(auth.uid())
    -- Adicionar verificação de role DPO quando implementado
  );

CREATE POLICY "DPO e RH Admin podem criar incidentes"
  ON public.lgpd_incidents FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_rh_staff(auth.uid())
  );

CREATE POLICY "DPO e RH Admin podem atualizar incidentes"
  ON public.lgpd_incidents FOR UPDATE
  TO authenticated
  USING (
    public.is_rh_staff(auth.uid())
  );

-- Trigger para updated_at
CREATE TRIGGER update_lgpd_incidents_updated_at
  BEFORE UPDATE ON public.lgpd_incidents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Índices para performance
CREATE INDEX idx_lgpd_incidents_severity ON public.lgpd_incidents(severity);
CREATE INDEX idx_lgpd_incidents_status ON public.lgpd_incidents(status);
CREATE INDEX idx_lgpd_incidents_created_at ON public.lgpd_incidents(created_at DESC);

