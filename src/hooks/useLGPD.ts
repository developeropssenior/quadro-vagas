/**
 * Hook para funcionalidades LGPD
 * Portal do Titular e gestão de dados pessoais
 */

import { useState, useCallback } from 'react';
import { lgpdService, type TitularData, type DataConfirmation, type CorrectionRequest, type DeletionRequestResult, type SharingInfo } from '@/services/supabase/lgpd.service';
import { useAuth } from './useAuth';

export function useLGPD() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirmTreatment = useCallback(async (): Promise<DataConfirmation | null> => {
    if (!user?.id) {
      setError('Usuário não autenticado');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await lgpdService.confirmTreatment(user.id);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao confirmar tratamento de dados';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const getTitularData = useCallback(async (): Promise<TitularData | null> => {
    if (!user?.id) {
      setError('Usuário não autenticado');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await lgpdService.getTitularData(user.id);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao buscar dados pessoais';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const requestCorrection = useCallback(async (request: CorrectionRequest): Promise<{ ticketId: string; message: string } | null> => {
    if (!user?.id) {
      setError('Usuário não autenticado');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await lgpdService.requestCorrection(user.id, request);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao solicitar correção';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const requestDeletion = useCallback(async (): Promise<DeletionRequestResult | null> => {
    if (!user?.id) {
      setError('Usuário não autenticado');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await lgpdService.requestDeletion(user.id);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao solicitar exclusão';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const exportTitularData = useCallback(async (format: 'json' | 'csv' = 'json'): Promise<string | null> => {
    if (!user?.id) {
      setError('Usuário não autenticado');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await lgpdService.exportTitularData(user.id, format);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao exportar dados';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const getSharingInfo = useCallback(async (): Promise<SharingInfo | null> => {
    setLoading(true);
    setError(null);

    try {
      const result = await lgpdService.getSharingInfo();
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao buscar informações de compartilhamento';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const validateSensitiveDataAccess = useCallback(async (
    resource: string,
    justification: string
  ): Promise<{ allowed: boolean; reason?: string }> => {
    if (!user?.id) {
      return { allowed: false, reason: 'Usuário não autenticado' };
    }

    setLoading(true);
    setError(null);

    try {
      const result = await lgpdService.validateSensitiveDataAccess(user.id, resource, justification);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao validar acesso';
      setError(message);
      return { allowed: false, reason: message };
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  return {
    loading,
    error,
    confirmTreatment,
    getTitularData,
    requestCorrection,
    requestDeletion,
    exportTitularData,
    getSharingInfo,
    validateSensitiveDataAccess,
  };
}

