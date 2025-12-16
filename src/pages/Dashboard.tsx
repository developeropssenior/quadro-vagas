import { useState } from "react";
import {
  Users,
  Briefcase,
  TrendingUp,
  AlertTriangle,
  Target,
  Clock,
  DollarSign,
  Building2,
  Award,
  Heart,
  Globe,
} from "lucide-react";
import { KPICard } from "@/components/dashboard/KPICard";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { PendingApprovals } from "@/components/dashboard/PendingApprovals";
import { ComplianceCard } from "@/components/dashboard/ComplianceCard";
import { DashboardFilters } from "@/components/dashboard/DashboardFilters";
import { DemandForecast } from "@/components/dashboard/DemandForecast";
import { CompetitivenessAnalysis } from "@/components/dashboard/CompetitivenessAnalysis";
import { InsightsIA } from "@/components/dashboard/InsightsIA";
import { useDashboardKPIs } from "@/hooks/useDashboardKPIs";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<{
    empresaId?: string;
    periodo?: string;
    centroCustoId?: string;
    postoId?: string;
  }>({});

  const { data: kpis, isLoading: kpisLoading } = useDashboardKPIs({
    empresa_id: filters.empresaId,
    plano_id: filters.periodo,
  });

  const handleTaxaOcupacaoClick = () => {
    // Navega para Manutenção do Quadro mantendo filtros
    navigate('/quadro?tab=manutencao');
  };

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
        
        <DashboardFilters
          empresaId={filters.empresaId}
          periodo={filters.periodo}
          centroCustoId={filters.centroCustoId}
          postoId={filters.postoId}
          onFiltersChange={setFilters}
        />
      </div>

      {kpisLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {/* KPI Cards Grid - Grupo 1: Ocupação & Meta - SDS Responsive */}
          {/* Mobile: 1 coluna, Tablet: 2 colunas, Desktop: 3 colunas, Large: 4 colunas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <KPICard
              title="Taxa de Ocupação"
              value={`${kpis?.taxa_ocupacao.toFixed(1) || 0}%`}
              subtitle={`Meta: 95%`}
              status={kpis && kpis.taxa_ocupacao >= 95 ? "success" : kpis && kpis.taxa_ocupacao >= 85 ? "warning" : "danger"}
              statusLabel={kpis && kpis.taxa_ocupacao >= 95 ? "✅ Acima da Meta" : kpis && kpis.taxa_ocupacao >= 85 ? "⚠️ Dentro" : "❌ Abaixo"}
              icon={Target}
              trend={{ value: "2.3%", direction: "up" }}
              onClick={handleTaxaOcupacaoClick}
              clickable={true}
            />
            <KPICard
              title="Custo Contratação"
              value={`R$ ${(kpis?.custo_medio_contratacao || 0).toFixed(1)}k`}
              subtitle={`Budget: R$ 4.5k`}
              status="success"
              statusLabel="29% abaixo"
              icon={DollarSign}
            />
            <KPICard
              title="Qualidade"
              value={`${kpis?.qualidade || 8.4}/10`}
              subtitle={`Meta: 8.0`}
              status="success"
              statusLabel="Em Alta"
              icon={Award}
            />
            <KPICard
              title="Salário vs Mercado"
              value={`+${kpis?.salario_vs_mercado || 12.5}%`}
              subtitle="Acima Setor"
              status="success"
              statusLabel="Positivo"
              icon={TrendingUp}
            />
          </div>

          {/* KPI Cards Grid - Grupo 2: Benefícios, Retenção, Vagas, Remoto - SDS Responsive */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <KPICard
              title="Benefícios"
              value={`${kpis?.beneficios || 8.2}/10`}
              subtitle={`${Math.round((kpis?.beneficios || 0) * 10)}% Competitivo`}
              status="success"
              statusLabel="Bom"
              icon={Heart}
            />
            <KPICard
              title="Retenção"
              value={kpis?.retencao?.status === 'critico' ? "Crítico" : "OK"}
              subtitle={`${kpis?.retencao?.cargos_criticos || 0} Cargos`}
              status={kpis?.retencao?.status === 'critico' ? "danger" : "success"}
              statusLabel={kpis?.retencao?.risco_alto ? "Risco Alto" : "Estável"}
              icon={AlertTriangle}
            />
            <KPICard
              title="Vagas Abertas"
              value={`${kpis?.vagas_abertas || 0} dias`}
              subtitle={`R$ 450/dia`}
              status="warning"
              statusLabel="Atenção"
              icon={Clock}
            />
            <KPICard
              title="Trabalho Remoto"
              value={`+${kpis?.trabalho_remoto?.percentual || 340}%`}
              subtitle="vs Presencial"
              status="success"
              statusLabel="Tendência"
              icon={Globe}
            />
          </div>

          {/* Previsão de Demanda */}
          <DemandForecast />

          {/* Análise de Competitividade */}
          <CompetitivenessAnalysis />

          {/* Insights IA */}
          <InsightsIA />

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
        </>
      )}
    </div>
  );
}
