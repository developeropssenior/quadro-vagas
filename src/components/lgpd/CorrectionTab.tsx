/**
 * CorrectionTab - Art. 18, III LGPD
 * Solicitação de Correção de Dados
 */

import { useState } from 'react';
import { useLGPD } from '@/hooks/useLGPD';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, CheckCircle2, AlertCircle, Edit } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

const editableFields = [
  { value: 'nome', label: 'Nome Completo' },
  { value: 'email', label: 'E-mail' },
  { value: 'telefone', label: 'Telefone' },
  { value: 'endereco', label: 'Endereço' },
];

export function CorrectionTab() {
  const { requestCorrection, loading } = useLGPD();
  const { toast } = useToast();
  const [fieldName, setFieldName] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [requestedValue, setRequestedValue] = useState('');
  const [justification, setJustification] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fieldName || !currentValue || !requestedValue) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Preencha todos os campos obrigatórios',
        variant: 'destructive',
      });
      return;
    }

    const result = await requestCorrection({
      fieldName,
      currentValue,
      requestedValue,
      justification,
    });

    if (result) {
      setTicketId(result.ticketId);
      setSubmitted(true);
      toast({
        title: 'Solicitação enviada',
        description: result.message,
      });
      // Reset form
      setFieldName('');
      setCurrentValue('');
      setRequestedValue('');
      setJustification('');
    }
  };

  if (submitted && ticketId) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2">
                <p className="font-semibold">Solicitação de correção registrada com sucesso!</p>
                <p className="text-sm">
                  <strong>Ticket ID:</strong> {ticketId}
                </p>
                <p className="text-sm text-muted-foreground">
                  Você será notificado em até 15 dias úteis sobre o status da sua solicitação.
                </p>
                <Button
                  onClick={() => {
                    setSubmitted(false);
                    setTicketId(null);
                  }}
                  variant="outline"
                  size="sm"
                  className="mt-2"
                >
                  Nova Solicitação
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Edit className="h-5 w-5 text-primary" />
            <CardTitle>Solicitar Correção de Dados</CardTitle>
          </div>
          <CardDescription>
            Art. 18, III LGPD - Solicitar correção de dados incompletos, inexatos ou desatualizados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fieldName">Campo a Corrigir *</Label>
              <Select value={fieldName} onValueChange={setFieldName} required>
                <SelectTrigger id="fieldName">
                  <SelectValue placeholder="Selecione o campo" />
                </SelectTrigger>
                <SelectContent>
                  {editableFields.map((field) => (
                    <SelectItem key={field.value} value={field.value}>
                      {field.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Nota: Alguns campos (como CPF e matrícula) não podem ser editados diretamente.
                Entre em contato com RH para alterações.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currentValue">Valor Atual *</Label>
              <Input
                id="currentValue"
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                placeholder="Digite o valor atual do campo"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requestedValue">Valor Correto *</Label>
              <Input
                id="requestedValue"
                value={requestedValue}
                onChange={(e) => setRequestedValue(e.target.value)}
                placeholder="Digite o valor correto"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="justification">Justificativa (Opcional)</Label>
              <Textarea
                id="justification"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder="Explique o motivo da correção"
                rows={3}
              />
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                Sua solicitação será analisada pela equipe de RH. O prazo de resposta é de até 15
                dias úteis conforme Art. 18, §3º da LGPD.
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
                  <Edit className="h-4 w-4 mr-2" />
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

