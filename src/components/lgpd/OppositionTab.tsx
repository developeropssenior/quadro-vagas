/**
 * OppositionTab - Art. 18, §2º LGPD
 * Oposição ao Tratamento
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, AlertTriangle, FileText } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

export function OppositionTab() {
  const { toast } = useToast();
  const [motivo, setMotivo] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!motivo || motivo.trim().length < 10) {
      toast({
        title: 'Motivo obrigatório',
        description: 'Por favor, descreva o motivo da oposição (mínimo 10 caracteres)',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    // Simular envio - em produção, integraria com serviço
    setTimeout(() => {
      setLoading(false);
      setMotivo('');
      toast({
        title: 'Solicitação enviada',
        description:
          'Sua solicitação de oposição foi registrada e será analisada pelo DPO em até 15 dias úteis.',
      });
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <CardTitle>Contestar Tratamento</CardTitle>
          </div>
          <CardDescription>
            Art. 18, §2º LGPD - Opor-se ao tratamento de dados pessoais
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-xs">
              <strong>Importante:</strong> O direito de oposição pode ser exercido quando o
              tratamento for baseado em legítimo interesse ou para fins de publicidade. O DPO
              avaliará se a base legal permite a oposição e responderá de forma fundamentada em até
              15 dias úteis.
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="motivo">Motivo da Oposição *</Label>
              <Textarea
                id="motivo"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Descreva o motivo da sua oposição ao tratamento de dados..."
                rows={6}
                required
                minLength={10}
              />
              <p className="text-xs text-muted-foreground">
                Mínimo 10 caracteres. Seja específico sobre qual tratamento você deseja contestar.
              </p>
            </div>

            <Alert>
              <AlertDescription className="text-xs">
                <strong>Processo:</strong>
                <ol className="list-decimal list-inside mt-1 space-y-1">
                  <li>Sua solicitação será analisada pelo DPO</li>
                  <li>Será verificado se a base legal permite oposição</li>
                  <li>Você receberá uma resposta fundamentada em até 15 dias úteis</li>
                  <li>Se a oposição for aceita, o tratamento será cessado</li>
                </ol>
              </AlertDescription>
            </Alert>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Enviando...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4 mr-2" />
                  Enviar Solicitação
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

