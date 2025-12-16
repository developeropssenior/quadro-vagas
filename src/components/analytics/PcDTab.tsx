/**
 * Tab de Pessoas com Deficiência (PcD)
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PcDChart } from './PcDChart';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/supabase/analytics.service';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Info } from 'lucide-react';

export function PcDTab() {
  const [filters, setFilters] = useState({
    periodo_inicial: '',
    periodo_final: '',
    centro_custo_id: '',
  });

  const { data: pcdData, isLoading } = useQuery({
    queryKey: ['pcd-compliance', filters],
    queryFn: () =>
      analyticsService.getPcDCompliancePorPeriodo(
        'empresa-id', // TODO: pegar do contexto
        filters.periodo_inicial || new Date().toISOString().split('T')[0],
        filters.periodo_final || new Date().toISOString().split('T')[0],
        filters.centro_custo_id || undefined
      ),
    enabled: !!filters.periodo_inicial && !!filters.periodo_final,
  });

  return (
    <div className="space-y-6">
      {/* Seletor de Período */}
      <Card>
        <CardHeader>
          <CardTitle>Conformidade Lei 8.213</CardTitle>
          <CardDescription>
            Análise de conformidade com a Lei 8.213/91 sobre contratação de PcD
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="periodo_inicial">Período Inicial</Label>
              <Input
                id="periodo_inicial"
                type="date"
                value={filters.periodo_inicial}
                onChange={(e) => setFilters((f) => ({ ...f, periodo_inicial: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="periodo_final">Período Final</Label>
              <Input
                id="periodo_final"
                type="date"
                value={filters.periodo_final}
                onChange={(e) => setFilters((f) => ({ ...f, periodo_final: e.target.value }))}
              />
            </div>
          </div>

          <div className="mt-4 p-4 bg-info/10 rounded-md border border-info/20">
            <div className="flex items-start gap-2">
              <Info className="h-5 w-5 text-info mt-0.5" />
              <div className="text-sm text-foreground">
                <p className="font-semibold mb-2">Conforme Lei 8.213/91:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>50-200 colaboradores: 2% de PcD obrigatório</li>
                  <li>201-500 colaboradores: 3% de PcD obrigatório</li>
                  <li>501-1000 colaboradores: 4% de PcD obrigatório</li>
                  <li>&gt; 1000 colaboradores: 5% de PcD obrigatório</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Indicadores */}
      {pcdData && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Indicadores</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total de Colaboradores</p>
                  <p className="text-2xl font-bold">{pcdData.total_colaboradores}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">% Obrigatório PcD</p>
                  <p className="text-2xl font-bold">
                    {pcdData.quota_legal}% ({pcdData.quantidade_obrigatoria || Math.ceil((pcdData.quota_legal / 100) * pcdData.total_colaboradores)} colaboradores)
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">PcD Atuais</p>
                  <p className="text-2xl font-bold">{pcdData.colaboradores_pcd}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Cumprimento</p>
                  <p className="text-2xl font-bold">
                    <Badge variant={pcdData.em_conformidade ? 'default' : 'destructive'}>
                      {pcdData.quota_atual.toFixed(1)}%
                    </Badge>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Gráfico */}
          <Card>
            <CardHeader>
              <CardTitle>Gráfico de Conformidade</CardTitle>
            </CardHeader>
            <CardContent>
              <PcDChart data={pcdData} />
            </CardContent>
          </Card>

          {/* Distribuição por Centro */}
          {pcdData.distribuicao_por_centro && pcdData.distribuicao_por_centro.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Centro</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Centro</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>% Meta</TableHead>
                      <TableHead>PcD</TableHead>
                      <TableHead>% Atual</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pcdData.distribuicao_por_centro.map((centro) => (
                      <TableRow key={centro.centro_custo_id}>
                        <TableCell>{centro.centro_custo_nome}</TableCell>
                        <TableCell>{centro.total_colaboradores}</TableCell>
                        <TableCell>
                          {centro.quota_legal}% ({Math.ceil((centro.quota_legal / 100) * centro.total_colaboradores)})
                        </TableCell>
                        <TableCell>{centro.colaboradores_pcd}</TableCell>
                        <TableCell>{centro.quota_atual.toFixed(1)}%</TableCell>
                        <TableCell>
                          <Badge variant={centro.em_conformidade ? 'default' : 'destructive'}>
                            {centro.em_conformidade ? '✅ Ok' : '⚠️ Abaixo'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Recomendações Automáticas */}
          {!pcdData.em_conformidade && (
            <Card className="border-warning bg-warning/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5 text-warning" />
                  Recomendações Automáticas
                </CardTitle>
                <CardDescription>
                  Sugestões baseadas na análise de conformidade atual
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-warning font-bold">•</span>
                    <span>
                      <strong>Priorizar PcD nas próximas contratações:</strong> Faltam {pcdData.deficit || 0} vaga(s) PcD para atingir a conformidade legal ({pcdData.quantidade_obrigatoria || 0} obrigatórios).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-warning font-bold">•</span>
                    <span>
                      <strong>Marcar flag PcD ao criar novas propostas:</strong> Ao criar uma nova proposta de contratação, considere marcar a opção "Priorizar PcD" para acelerar o cumprimento da meta.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-warning font-bold">•</span>
                    <span>
                      <strong>Revisar acessibilidade dos postos:</strong> Certifique-se de que os postos de trabalho estão adaptados para receber colaboradores PcD.
                    </span>
                  </li>
                  {pcdData.distribuicao_por_centro && pcdData.distribuicao_por_centro.some(c => !c.em_conformidade) && (
                    <li className="flex items-start gap-2">
                      <span className="text-warning font-bold">•</span>
                      <span>
                        <strong>Centros com déficit:</strong> Foque especialmente nos centros de custo que estão abaixo da meta para distribuição equilibrada.
                      </span>
                    </li>
                  )}
                </ul>
                <div className="mt-4 pt-4 border-t">
                  <p className="text-xs text-muted-foreground">
                    Taxa de Conformidade Atual: {pcdData.quota_atual.toFixed(1)}% | Meta: {pcdData.quota_legal}% | 
                    Status: <strong className={pcdData.em_conformidade ? 'text-success' : 'text-danger'}>
                      {pcdData.em_conformidade ? 'EM CONFORMIDADE' : 'ABAIXO DA META'}
                    </strong>
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

