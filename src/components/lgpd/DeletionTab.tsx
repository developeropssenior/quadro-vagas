/**
 * DeletionTab - Art. 18, IV LGPD
 * Solicitação de Eliminação/Anonimização de Dados
 */

import { useState } from 'react';
import { useLGPD } from '@/hooks/useLGPD';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export function DeletionTab() {
  const { requestDeletion, loading } = useLGPD();
  const { toast } = useToast();
  const [result, setResult] = useState<any>(null);
  const [open, setOpen] = useState(false);

  const handleRequest = async () => {
    const deletionResult = await requestDeletion();
    if (deletionResult) {
      setResult(deletionResult);
      setOpen(false);
      toast({
        title: 'Solicitação processada',
        description: `Status: ${deletionResult.status}`,
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-destructive" />
            <CardTitle>Solicitar Eliminação de Dados</CardTitle>
          </div>
          <CardDescription>
            Art. 18, IV LGPD - Solicitar eliminação de dados pessoais tratados com base no
            consentimento
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Atenção:</strong> Alguns dados podem ser mantidos por obrigação legal (ex: 5
              anos após desligamento conforme CLT e legislação fiscal).
            </AlertDescription>
          </Alert>

          {result ? (
            <div className="space-y-4">
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-2">
                    <p className="font-semibold">
                      Status: {result.status === 'PARTIAL_DELETION' && 'Eliminação Parcial'}
                      {result.status === 'FULL_DELETION' && 'Eliminação Completa'}
                      {result.status === 'DENIED' && 'Solicitação Negada'}
                    </p>

                    {result.deletedFields && result.deletedFields.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-1">Campos Eliminados:</p>
                        <ul className="list-disc list-inside text-sm text-muted-foreground">
                          {result.deletedFields.map((field: string) => (
                            <li key={field}>{field}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.retainedFields && result.retainedFields.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-1">Campos Mantidos (Obrigação Legal):</p>
                        <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                          {result.retainedFields.map((field: any, index: number) => (
                            <li key={index}>
                              <strong>{field.field}:</strong> {field.reason} (Eliminação em:{' '}
                              {field.deletionDate})
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </AlertDescription>
              </Alert>

              <Button onClick={() => setResult(null)} variant="outline" className="w-full">
                Nova Solicitação
              </Button>
            </div>
          ) : (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Solicitar Eliminação
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirmar Solicitação de Eliminação</DialogTitle>
                  <DialogDescription>
                    Ao solicitar a eliminação dos seus dados pessoais:
                    <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                      <li>Dados não obrigatórios serão anonimizados imediatamente</li>
                      <li>Dados obrigatórios (CLT, fiscal) serão mantidos pelo prazo legal</li>
                      <li>Você receberá um cronograma de eliminação completa</li>
                    </ul>
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    Cancelar
                  </Button>
                  <Button variant="destructive" onClick={handleRequest} disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Processando...
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Confirmar
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

