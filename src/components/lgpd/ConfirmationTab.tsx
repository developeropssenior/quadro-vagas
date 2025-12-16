/**
 * ConfirmationTab - Art. 18, I LGPD
 * Confirmação de Tratamento de Dados
 */

import { useEffect, useState } from 'react';
import { useLGPD } from '@/hooks/useLGPD';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function ConfirmationTab() {
  const { confirmTreatment, loading, error } = useLGPD();
  const [confirmation, setConfirmation] = useState<{
    hasData: boolean;
    categories: string[];
    purposes: string[];
    legalBasis: string[];
  } | null>(null);

  useEffect(() => {
    const loadConfirmation = async () => {
      const result = await confirmTreatment();
      if (result) {
        setConfirmation(result);
      }
    };
    loadConfirmation();
  }, [confirmTreatment]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!confirmation) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <CardTitle>Confirmação de Tratamento</CardTitle>
          </div>
          <CardDescription>
            Art. 18, I LGPD - Confirmação da existência de tratamento de dados pessoais
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Status:</span>
            {confirmation.hasData ? (
              <Badge variant="default" className="bg-green-600">
                Sim, seus dados são processados
              </Badge>
            ) : (
              <Badge variant="secondary">Não há dados processados</Badge>
            )}
          </div>

          {confirmation.hasData && (
            <>
              <div>
                <h3 className="text-sm font-semibold mb-3">Categorias de Dados Coletados</h3>
                <div className="flex flex-wrap gap-2">
                  {confirmation.categories.map((category) => (
                    <Badge key={category} variant="outline">
                      {category === 'identificacao' && 'Identificação'}
                      {category === 'profissional' && 'Profissional'}
                      {category === 'pcd' && 'PcD (Sensível)'}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-3">Finalidades do Tratamento</h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  {confirmation.purposes.map((purpose) => (
                    <li key={purpose}>
                      {purpose === 'gestao_rh' && 'Gestão de recursos humanos'}
                      {purpose === 'conformidade_legal' && 'Conformidade legal (Lei 8.213/91)'}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-3">Bases Legais</h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  {confirmation.legalBasis.map((basis, index) => (
                    <li key={index}>{basis}</li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

