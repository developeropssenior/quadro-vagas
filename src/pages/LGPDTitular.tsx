/**
 * Portal do Titular LGPD
 * Página principal para exercício dos direitos do titular (Art. 18 LGPD)
 */

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Info } from 'lucide-react';
import { ConfirmationTab } from '@/components/lgpd/ConfirmationTab';
import { DataAccessTab } from '@/components/lgpd/DataAccessTab';
import { CorrectionTab } from '@/components/lgpd/CorrectionTab';
import { DeletionTab } from '@/components/lgpd/DeletionTab';
import { ExportTab } from '@/components/lgpd/ExportTab';
import { SharingTab } from '@/components/lgpd/SharingTab';
import { ConsentTab } from '@/components/lgpd/ConsentTab';
import { OppositionTab } from '@/components/lgpd/OppositionTab';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function LGPDTitular() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Portal do Titular</h1>
        </div>
        <p className="text-muted-foreground">
          Exercite seus direitos conforme a Lei Geral de Proteção de Dados (LGPD - Lei nº
          13.709/2018)
        </p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Seus Direitos:</strong> Conforme Art. 18 da LGPD, você tem direito de confirmar,
          acessar, corrigir, eliminar, exportar, conhecer compartilhamentos, revogar consentimento
          e se opor ao tratamento de seus dados pessoais. Use as abas abaixo para exercer cada
          direito.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Direitos do Titular</CardTitle>
          <CardDescription>
            Selecione uma das opções abaixo para exercer seus direitos conforme LGPD
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="confirmation" className="w-full">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 mb-6">
              <TabsTrigger value="confirmation">Confirmação</TabsTrigger>
              <TabsTrigger value="access">Acesso</TabsTrigger>
              <TabsTrigger value="correction">Correção</TabsTrigger>
              <TabsTrigger value="deletion">Eliminação</TabsTrigger>
              <TabsTrigger value="export">Exportação</TabsTrigger>
              <TabsTrigger value="sharing">Compartilhamento</TabsTrigger>
              <TabsTrigger value="consent">Consentimento</TabsTrigger>
              <TabsTrigger value="opposition">Oposição</TabsTrigger>
            </TabsList>

            <TabsContent value="confirmation">
              <ConfirmationTab />
            </TabsContent>

            <TabsContent value="access">
              <DataAccessTab />
            </TabsContent>

            <TabsContent value="correction">
              <CorrectionTab />
            </TabsContent>

            <TabsContent value="deletion">
              <DeletionTab />
            </TabsContent>

            <TabsContent value="export">
              <ExportTab />
            </TabsContent>

            <TabsContent value="sharing">
              <SharingTab />
            </TabsContent>

            <TabsContent value="consent">
              <ConsentTab />
            </TabsContent>

            <TabsContent value="opposition">
              <OppositionTab />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contato DPO</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p>
              <strong>Encarregado de Proteção de Dados (DPO):</strong>
            </p>
            <p className="text-muted-foreground">
              E-mail: dpo@empresa.com
              <br />
              Telefone: +55 11 XXXX-XXXX
            </p>
            <p className="text-xs text-muted-foreground mt-4">
              Para questões sobre tratamento de dados pessoais ou exercício de direitos, entre em
              contato com o DPO.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

