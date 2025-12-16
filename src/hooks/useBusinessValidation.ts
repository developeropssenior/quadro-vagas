/**
 * Hook para executar validações de negócio
 */

import { useState, useCallback } from 'react';
import type { BusinessValidationResult } from '@/lib/businessRules';
import {
  validateDuplicateCargo,
  validateNegativeVacancies,
  validateCargoExists,
  validateCentroCustoAtivo,
  validateNormalizationPeriod,
} from '@/lib/businessRules';

export function useBusinessValidation() {
  const [isValidating, setIsValidating] = useState(false);
  const [validationResults, setValidationResults] = useState<BusinessValidationResult[]>([]);

  const validatePosto = useCallback(
    async (
      cargoId: string,
      postoId: string | null,
      empresaId: string,
      centroCustoId: string,
      novaQuantidade?: number,
      modoRestritivo: boolean = true
    ): Promise<{ valid: boolean; results: BusinessValidationResult[] }> => {
      setIsValidating(true);
      try {
        const results: BusinessValidationResult[] = [];

        // V1: Duplicação de cargo
        const v1 = await validateDuplicateCargo(cargoId, postoId || '', empresaId);
        results.push(v1);
        if (!v1.valid) {
          setValidationResults(results);
          setIsValidating(false);
          return { valid: false, results };
        }

        // V3: Cargo existe
        const v3 = await validateCargoExists(cargoId, modoRestritivo);
        results.push(v3);
        if (!v3.valid && modoRestritivo) {
          setValidationResults(results);
          setIsValidating(false);
          return { valid: false, results };
        }

        // V4: Centro de custo ativo
        const v4 = await validateCentroCustoAtivo(centroCustoId);
        results.push(v4);
        if (!v4.valid) {
          setValidationResults(results);
          setIsValidating(false);
          return { valid: false, results };
        }

        // V2: Quadro negativo (apenas se editando e nova quantidade informada)
        if (postoId && novaQuantidade !== undefined) {
          const v2 = await validateNegativeVacancies(postoId, novaQuantidade);
          results.push(v2);
          if (!v2.valid) {
            setValidationResults(results);
            setIsValidating(false);
            return { valid: false, results };
          }
        }

        setValidationResults(results);
        setIsValidating(false);
        return { valid: true, results };
      } catch (error) {
        setIsValidating(false);
        const errorResult: BusinessValidationResult = {
          valid: false,
          error: `Erro ao validar: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        };
        setValidationResults([errorResult]);
        return { valid: false, results: [errorResult] };
      }
    },
    []
  );

  const validateNormalization = useCallback(
    async (dataInicio: string, dataFim?: string): Promise<BusinessValidationResult> => {
      setIsValidating(true);
      try {
        const result = validateNormalizationPeriod(dataInicio, dataFim);
        setIsValidating(false);
        return result;
      } catch (error) {
        setIsValidating(false);
        return {
          valid: false,
          error: `Erro ao validar período: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        };
      }
    },
    []
  );

  const clearResults = useCallback(() => {
    setValidationResults([]);
  }, []);

  return {
    isValidating,
    validationResults,
    validatePosto,
    validateNormalization,
    clearResults,
  };
}

