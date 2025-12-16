/**
 * Página de Configurações
 * Conforme PRD Parte 9 - MÓDULO 7
 */

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WorkflowTab } from '@/components/configuracoes/WorkflowTab';
import { NotificacoesTab } from '@/components/configuracoes/NotificacoesTab';
import { IntegracoesTab } from '@/components/configuracoes/IntegracoesTab';
import { AuditoriaTab } from '@/components/configuracoes/AuditoriaTab';

export default function Configuracoes() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-foreground">Configurações</h1>
        <p className="text-muted-foreground mt-1">
          Configurações gerais do sistema e preferências
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="workflow" className="space-y-6">
        <TabsList>
          <TabsTrigger value="workflow">Workflow de Aprovação</TabsTrigger>
          <TabsTrigger value="notificacoes">Notificações</TabsTrigger>
          <TabsTrigger value="integracoes">Integrações</TabsTrigger>
          <TabsTrigger value="auditoria">Auditoria</TabsTrigger>
        </TabsList>

        <TabsContent value="workflow" className="space-y-6">
          <WorkflowTab />
        </TabsContent>

        <TabsContent value="notificacoes" className="space-y-6">
          <NotificacoesTab />
        </TabsContent>

        <TabsContent value="integracoes" className="space-y-6">
          <IntegracoesTab />
        </TabsContent>

        <TabsContent value="auditoria" className="space-y-6">
          <AuditoriaTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

