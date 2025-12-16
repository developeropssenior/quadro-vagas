/**
 * Página de Propostas
 */

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { GestaoPropostasTab } from '@/components/propostas/GestaoPropostasTab';
import { AprovacaoTab } from '@/components/propostas/AprovacaoTab';

export default function Propostas() {
  const [activeTab, setActiveTab] = useState('gestao');

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Propostas</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Propostas</h1>
          <p className="text-muted-foreground">
            Gerencie propostas de alteração no quadro de vagas e fluxo de aprovação.
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="gestao">Gestão de Propostas</TabsTrigger>
          <TabsTrigger value="aprovacao">Efetivar / Aprovar</TabsTrigger>
        </TabsList>
        <TabsContent value="gestao">
          <GestaoPropostasTab />
        </TabsContent>
        <TabsContent value="aprovacao">
          <AprovacaoTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

