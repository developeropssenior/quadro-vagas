/**
 * Página de Analytics
 */

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { DashboardAnalyticsTab } from '@/components/analytics/DashboardAnalyticsTab';
import { ConsultaVagasPrevistasTab } from '@/components/analytics/ConsultaVagasPrevistasTab';
import { ParametrosComparacaoTab } from '@/components/analytics/ParametrosComparacaoTab';
import { OcupacaoVagasTab } from '@/components/analytics/OcupacaoVagasTab';
import { PcDTab } from '@/components/analytics/PcDTab';

export default function Analytics() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Analytics</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">
            Análises profundas e consultas de dados com ênfase em KPIs e competitividade.
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="consulta">Consulta Vagas</TabsTrigger>
          <TabsTrigger value="comparacao">Comparação</TabsTrigger>
          <TabsTrigger value="ocupacao">Ocupação</TabsTrigger>
          <TabsTrigger value="pcd">PcD</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard">
          <DashboardAnalyticsTab />
        </TabsContent>
        <TabsContent value="consulta">
          <ConsultaVagasPrevistasTab />
        </TabsContent>
        <TabsContent value="comparacao">
          <ParametrosComparacaoTab />
        </TabsContent>
        <TabsContent value="ocupacao">
          <OcupacaoVagasTab />
        </TabsContent>
        <TabsContent value="pcd">
          <PcDTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

