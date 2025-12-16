/**
 * ExportDialog - Dialog de exportação com validação DLP
 * Valida exportações conforme regras DLP antes de permitir
 */

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { dlpService } from '@/services/supabase/dlp.service';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: Record<string, unknown>[];
  format: 'excel' | 'pdf' | 'csv' | 'json';
  onExport: () => Promise<void>;
  filename?: string;
}

export function ExportDialog({
  open,
  onOpenChange,
  data,
  format,
  onExport,
  filename,
}: ExportDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [justification, setJustification] = useState('');
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<{
    allowed: boolean;
    reason?: string;
    warnings?: string[];
    requiresJustification: boolean;
    sensitiveDataDetected: boolean;
  } | null>(null);

  const handleValidate = async () => {
    if (!user?.id) {
      toast({
        title: 'Erro',
        description: 'Usuário não autenticado',
        variant: 'destructive',
      });
      return;
    }

    setValidating(true);
    try {
      const result = await dlpService.validateExport({
        data,
        userId: user.id,
        justification: justification.trim() || undefined,
        format,
      });

      setValidationResult(result);

      if (result.allowed) {
        // Registrar exportação
        await dlpService.recordExport({
          data,
          userId: user.id,
          justification: justification.trim() || undefined,
          format,
          metadata: { filename },
        });

        // Executar exportação
        await onExport();

        toast({
          title: 'Exportação concluída',
          description: 'Os dados foram exportados com sucesso',
        });

        // Reset e fechar
        setJustification('');
        setValidationResult(null);
        onOpenChange(false);
      } else {
        toast({
          title: 'Exportação bloqueada',
          description: result.reason,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Erro na validação',
        description: error instanceof Error ? error.message : 'Erro desconhecido',
        variant: 'destructive',
      });
    } finally {
      setValidating(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // Reset ao fechar
      setJustification('');
      setValidationResult(null);
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Exportar Dados</DialogTitle>
          <DialogDescription>
            Validação DLP - Verificando permissões e requisitos de segurança
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-muted rounded-md">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Registros:</span>
                <p className="font-semibold">{data.length}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Formato:</span>
                <p className="font-semibold uppercase">{format}</p>
              </div>
            </div>
          </div>

          {validationResult && !validationResult.allowed && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{validationResult.reason}</AlertDescription>
            </Alert>
          )}

          {validationResult && validationResult.allowed && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                Exportação aprovada. Prosseguindo com a exportação...
              </AlertDescription>
            </Alert>
          )}

          {validationResult?.warnings && validationResult.warnings.length > 0 && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-1">
                  {validationResult.warnings.map((warning, index) => (
                    <p key={index} className="text-sm">{warning}</p>
                  ))}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {validationResult?.requiresJustification && (
            <div className="space-y-2">
              <Label htmlFor="justification">
                Justificativa para Exportação de Dados Sensíveis *
              </Label>
              <Textarea
                id="justification"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder="Descreva o motivo da exportação de dados sensíveis (mínimo 10 caracteres)..."
                rows={4}
                required
                minLength={10}
              />
              <p className="text-xs text-muted-foreground">
                Justificativa obrigatória conforme LGPD. Esta exportação será notificada ao DPO.
              </p>
            </div>
          )}

          {!validationResult && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                Ao exportar dados, você concorda em:
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Usar os dados apenas para fins autorizados</li>
                  <li>Manter a confidencialidade dos dados</li>
                  <li>Não compartilhar dados sensíveis sem autorização</li>
                  <li>Ser responsável pelo uso dos dados exportados</li>
                </ul>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={validating}>
            Cancelar
          </Button>
          <Button onClick={handleValidate} disabled={validating || (validationResult?.requiresJustification && justification.trim().length < 10)}>
            {validating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Validando...
              </>
            ) : (
              'Exportar'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

