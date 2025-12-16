/**
 * ConsentTab - Art. 18, IX LGPD
 * Revogação de Consentimento
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';

export function ConsentTab() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gerenciar Consentimentos</CardTitle>
          <CardDescription>
            Art. 18, IX LGPD - Revogar consentimento a qualquer momento
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2">
                <p className="font-semibold">Sobre Consentimento</p>
                <p className="text-sm">
                  Para este sistema, a maioria dos dados pessoais são tratados com base em{' '}
                  <strong>obrigação legal</strong> (Art. 7º, II) ou <strong>execução de contrato</strong>{' '}
                  (Art. 7º, V), não sendo necessário consentimento.
                </p>
                <p className="text-sm">
                  Dados de PcD são tratados com base em <strong>cumprimento de obrigação legal</strong>{' '}
                  (Art. 11, II, a) conforme Lei 8.213/91, também não requerendo consentimento.
                </p>
                <p className="text-sm mt-2">
                  Se houver algum tratamento baseado em consentimento, ele aparecerá abaixo e poderá
                  ser revogado a qualquer momento.
                </p>
              </div>
            </AlertDescription>
          </Alert>

          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">
              Não há consentimentos ativos no momento.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Todos os tratamentos de dados são baseados em obrigação legal ou execução de contrato,
              conforme especificado na Política de Privacidade.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

