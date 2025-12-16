/**
 * Dialog para exibir validações de negócio e solicitar confirmações
 */

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AlertTriangle, XCircle, CheckCircle2 } from 'lucide-react';
import type { BusinessValidationResult } from '@/lib/businessRules';

interface BusinessValidationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  results: BusinessValidationResult[];
  onConfirm?: () => void;
  onCancel?: () => void;
}

export function BusinessValidationDialog({
  open,
  onOpenChange,
  results,
  onConfirm,
  onCancel,
}: BusinessValidationDialogProps) {
  const hasErrors = results.some((r) => !r.valid);
  const hasWarnings = results.some((r) => r.warning);
  const requiresConfirmation = results.some((r) => r.requiresConfirmation);

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onOpenChange(false);
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    onOpenChange(false);
  };

  if (hasErrors) {
    // Mostrar erros - não permite continuar
    return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-danger">
              <XCircle className="h-5 w-5" />
              Erro de Validação
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              {results
                .filter((r) => !r.valid)
                .map((result, idx) => (
                  <div key={idx} className="text-sm">
                    {result.error}
                  </div>
                ))}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleCancel}>Entendi</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  if (hasWarnings || requiresConfirmation) {
    // Mostrar avisos - permite continuar com confirmação
    return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="h-5 w-5" />
              Atenção
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              {results
                .filter((r) => r.warning || r.requiresConfirmation)
                .map((result, idx) => (
                  <div key={idx} className="text-sm">
                    {result.warning || result.error}
                  </div>
                ))}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancel}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm} className="bg-warning text-warning-foreground">
              Prosseguir Mesmo Assim
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  // Sucesso - não precisa mostrar dialog
  return null;
}

