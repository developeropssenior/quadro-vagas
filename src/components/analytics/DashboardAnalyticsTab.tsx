/**
 * Tab de Dashboard Analytics
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { KPICard } from '@/components/dashboard/KPICard';
import { useDashboardKPIs } from '@/hooks/useDashboardKPIs';
import { EvolucaoChart } from './EvolucaoChart';
import { AlertTriangle, TrendingUp, Target, DollarSign } from 'lucide-react';
import { Loader2 } from 'lucide-react';

export function DashboardAnalyticsTab() {
  const { data: kpis, isLoading } = useDashboardKPIs();

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Taxa de Ocupação"
          value={isLoading ? '...' : `${kpis?.taxa_ocupacao.toFixed(1) || 0}%`}
          subtitle={`${kpis?.vagas_efetivas || 0} de ${kpis?.vagas_previstas || 0} vagas`}
          status={kpis && kpis.taxa_ocupacao >= 95 ? 'success' : kpis && kpis.taxa_ocupacao >= 85 ? 'warning' : 'danger'}
          statusLabel={kpis && kpis.taxa_ocupacao >= 95 ? 'Acima da Meta' : kpis && kpis.taxa_ocupacao >= 85 ? 'Próximo da Meta' : 'Abaixo da Meta'}
          icon={Target}
        />
        <KPICard
          title="Custo Médio Contratação"
          value="R$ 3.2k"
          subtitle="Tendência ↓ (Melhorando)"
          status="success"
          statusLabel="29% Economia"
          icon={DollarSign}
          trend={{ value: '-29%', direction: 'down' }}
        />
        <KPICard
          title="Qualidade de Contratação"
          value="8.4 / 10.0"
          subtitle="Meta: 8.0"
          status="success"
          statusLabel="Acima da Meta"
          icon={TrendingUp}
          trend={{ value: '+0.2', direction: 'up' }}
        />
        <KPICard
          title="Pacote Competitivo"
          value="8.2 / 10.0"
          subtitle="82% (Bom)"
          status="success"
          icon={Target}
        />
      </div>

      {/* Gráfico de Evolução */}
      <Card>
        <CardHeader>
          <CardTitle>Evolução Mensal</CardTitle>
          <CardDescription>Ocupação por mês (últimos 12 meses)</CardDescription>
        </CardHeader>
        <CardContent>
          <EvolucaoChart />
        </CardContent>
      </Card>

      {/* Alertas Críticos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warning" />
            Alertas Críticos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="text-sm text-foreground">
              • Retenção de Talentos: 5 cargos com risco de turnover elevado
            </li>
            <li className="text-sm text-foreground">
              • Vagas abertas há mais de 30 dias: 3 posições
            </li>
            {kpis && kpis.vagas_abertas > 0 && (
              <li className="text-sm text-foreground">
                • Desbalanceamento PcD: Verificar conformidade Lei 8.213
              </li>
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

