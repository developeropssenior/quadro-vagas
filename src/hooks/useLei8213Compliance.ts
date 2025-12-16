/**
 * Hook para conformidade Lei 8.213
 * Validação de cálculos PcD e rastreabilidade
 */

import { useState, useCallback } from 'react';
import {
  lei8213ComplianceService,
  type PcDComplianceValidation,
  type PcDQuotaValidationResult,
  type PcDTraceabilityRecord,
} from '@/services/supabase/lei8213-compliance.service';
import { useAuth } from './useAuth';

export function useLei8213Compliance() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validatePcDCompliance = useCallback(async (
    empresaId: string
  ): Promise<PcDComplianceValidation | null> => {
    setLoading(true);
    setError(null);

    try {
      const result = await lei8213ComplianceService.validatePcDCompliance(empresaId);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao validar conformidade PcD';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const validatePcDQuotaCalculation = useCallback(async (
    totalColaboradores: number,
    colaboradoresPcD: number
  ): Promise<PcDQuotaValidationResult | null> => {
    setLoading(true);
    setError(null);

    try {
      const result = await lei8213ComplianceService.validatePcDQuotaCalculation(
        totalColaboradores,
        colaboradoresPcD
      );
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao validar cálculo de quota';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const registerPcDTraceability = useCallback(async (
    record: Omit<PcDTraceabilityRecord, 'id' | 'dataOperacao' | 'complianceAntes' | 'complianceDepois'>
  ): Promise<void> => {
    if (!user?.id) {
      setError('Usuário não autenticado');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await lei8213ComplianceService.registerPcDTraceability({
        ...record,
        usuarioId: record.usuarioId || user.id,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao registrar rastreabilidade';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const getPcDTraceabilityHistory = useCallback(async (
    empresaId: string,
    colaboradorId?: string,
    limit = 100
  ): Promise<PcDTraceabilityRecord[]> => {
    setLoading(true);
    setError(null);

    try {
      const result = await lei8213ComplianceService.getPcDTraceabilityHistory(
        empresaId,
        colaboradorId,
        limit
      );
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao buscar histórico de rastreabilidade';
      setError(message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const generateComplianceReport = useCallback(async (
    empresaId: string
  ): Promise<{
    compliance: PcDComplianceValidation;
    traceability: PcDTraceabilityRecord[];
    validation: PcDQuotaValidationResult;
  } | null> => {
    setLoading(true);
    setError(null);

    try {
      const result = await lei8213ComplianceService.generateComplianceReport(empresaId);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao gerar relatório de conformidade';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    validatePcDCompliance,
    validatePcDQuotaCalculation,
    registerPcDTraceability,
    getPcDTraceabilityHistory,
    generateComplianceReport,
  };
}

