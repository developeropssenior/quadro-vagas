import {
  Users,
  Briefcase,
  TrendingUp,
  AlertTriangle,
  Target,
  Clock,
  DollarSign,
  Building2,
} from "lucide-react";
import { KPICard } from "@/components/dashboard/KPICard";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { PendingApprovals } from "@/components/dashboard/PendingApprovals";
import { ComplianceCard } from "@/components/dashboard/ComplianceCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Visão geral do quadro de lotação
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Select defaultValue="all">
            <SelectTrigger className="w-[180px]">
              <Building2 className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Empresa" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as empresas</SelectItem>
              <SelectItem value="sp">Filial São Paulo</SelectItem>
              <SelectItem value="rj">Filial Rio de Janeiro</SelectItem>
              <SelectItem value="matriz">Matriz</SelectItem>
            </SelectContent>
          </Select>
          
          <Select defaultValue="2025">
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2025">2025</SelectItem>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2023">2023</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Taxa de Ocupação"
          value="96.5%"
          subtitle="Meta: 95%"
          status="success"
          statusLabel="Acima da meta"
          icon={Target}
          trend={{ value: "2.3%", direction: "up" }}
        />
        <KPICard
          title="Vagas Previstas"
          value="487"
          subtitle="12 centros de custo"
          status="info"
          icon={Briefcase}
        />
        <KPICard
          title="Vagas Efetivas"
          value="470"
          subtitle="17 vagas disponíveis"
          status="neutral"
          icon={Users}
        />
        <KPICard
          title="Propostas Pendentes"
          value="8"
          subtitle="3 aguardando seu parecer"
          status="warning"
          statusLabel="Ação requerida"
          icon={Clock}
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Custo Médio/Contratação"
          value="R$ 3.2k"
          subtitle="Budget: R$ 4.5k"
          status="success"
          statusLabel="29% abaixo"
          icon={DollarSign}
        />
        <KPICard
          title="Turnover Mensal"
          value="2.1%"
          subtitle="Média mercado: 3.5%"
          status="success"
          icon={TrendingUp}
          trend={{ value: "0.4%", direction: "down" }}
        />
        <KPICard
          title="Vagas Críticas"
          value="5"
          subtitle="Sem candidatos há >30 dias"
          status="danger"
          statusLabel="Atenção urgente"
          icon={AlertTriangle}
        />
        <KPICard
          title="Tempo Médio Contratação"
          value="18 dias"
          subtitle="Meta: 25 dias"
          status="success"
          statusLabel="Performando bem"
          icon={Clock}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Activity & Actions */}
        <div className="lg:col-span-2 space-y-6">
          <PendingApprovals />
          <ActivityTimeline />
        </div>
        
        {/* Right Column - Quick Actions & Compliance */}
        <div className="space-y-6">
          <QuickActions />
          <ComplianceCard />
        </div>
      </div>
    </div>
  );
}
