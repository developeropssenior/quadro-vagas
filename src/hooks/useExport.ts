/**
 * Hook para funcionalidades de exportação
 */

import { useMutation } from '@tanstack/react-query';
import { exportService, type ExportFormat, type ExportOptions } from '@/services/export.service';
import { toast } from 'sonner';

export function useExport() {
  return useMutation({
    mutationFn: async ({
      data,
      format,
      columns,
      options,
    }: {
      data: Record<string, unknown>[];
      format: ExportFormat;
      columns: string[];
      options?: ExportOptions;
    }) => {
      await exportService.export(data, format, columns, options);
    },
    onSuccess: (_, variables) => {
      toast.success(`Dados exportados em formato ${variables.format.toUpperCase()}`);
    },
    onError: (error: Error) => {
      toast.error(`Erro ao exportar: ${error.message}`);
    },
  });
}

