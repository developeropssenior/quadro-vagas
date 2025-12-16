/**
 * Tab de Auditoria
 * Conforme PRD Parte 9 - TELA 7.4
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Download, Eye, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function AuditoriaTab() {
  const [filters, setFilters] = useState({
    periodo_inicio: '',
    periodo_fim: '',
    usuario: 'all',
    modulo: 'all',
    acao: 'all',
    entidade: 'all',
    ip: '',
    status: 'all',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  // Buscar logs de auditoria
  const { data: logs, isLoading } = useQuery({
    queryKey: ['auditoria', filters, currentPage],
    queryFn: async () => {
      let query = supabase
        .from('auditoria')
        .select('*')
        .order('created_at', { ascending: false })
        .range((currentPage - 1) * pageSize, currentPage * pageSize - 1);

      if (filters.periodo_inicio) {
        query = query.gte('created_at', filters.periodo_inicio);
      }
      if (filters.periodo_fim) {
        query = query.lte('created_at', filters.periodo_fim);
      }
      if (filters.usuario !== 'all') {
        query = query.eq('user_id', filters.usuario);
      }
      if (filters.modulo !== 'all') {
        query = query.eq('recurso', filters.modulo);
      }
      if (filters.acao !== 'all') {
        query = query.eq('acao', filters.acao);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
  });

  const handleExport = () => {
    // TODO: Implementar exportação
    alert('Exportação será implementada');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Auditoria do Sistema</CardTitle>
          <CardDescription>
            Consulte logs de auditoria e atividades do sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Filtros */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Período Início</Label>
              <Input
                type="datetime-local"
                value={filters.periodo_inicio}
                onChange={(e) =>
                  setFilters({ ...filters, periodo_inicio: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Período Fim</Label>
              <Input
                type="datetime-local"
                value={filters.periodo_fim}
                onChange={(e) =>
                  setFilters({ ...filters, periodo_fim: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Usuário</Label>
              <Select
                value={filters.usuario}
                onValueChange={(value) =>
                  setFilters({ ...filters, usuario: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {/* TODO: Carregar usuários */}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Módulo</Label>
              <Select
                value={filters.modulo}
                onValueChange={(value) =>
                  setFilters({ ...filters, modulo: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Dashboard">Dashboard</SelectItem>
                  <SelectItem value="Quadro">Quadro</SelectItem>
                  <SelectItem value="Normalização">Normalização</SelectItem>
                  <SelectItem value="Propostas">Propostas</SelectItem>
                  <SelectItem value="Analytics">Analytics</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Ação</Label>
              <Select
                value={filters.acao}
                onValueChange={(value) =>
                  setFilters({ ...filters, acao: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="Criar">Criar</SelectItem>
                  <SelectItem value="Editar">Editar</SelectItem>
                  <SelectItem value="Deletar">Deletar</SelectItem>
                  <SelectItem value="Aprovar">Aprovar</SelectItem>
                  <SelectItem value="Rejeitar">Rejeitar</SelectItem>
                  <SelectItem value="Normalizar">Normalizar</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>IP</Label>
              <Input
                value={filters.ip}
                onChange={(e) => setFilters({ ...filters, ip: e.target.value })}
                placeholder="Ex: 192.168.1.1"
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={filters.status}
                onValueChange={(value) =>
                  setFilters({ ...filters, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Sucesso">Sucesso</SelectItem>
                  <SelectItem value="Falha">Falha</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Botão Exportar */}
          <div className="flex justify-end">
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Exportar Log
            </Button>
          </div>

          {/* Tabela */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Usuário</TableHead>
                  <TableHead>IP</TableHead>
                  <TableHead>Módulo</TableHead>
                  <TableHead>Ação</TableHead>
                  <TableHead>Entidade</TableHead>
                  <TableHead>ID Entidade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                    </TableCell>
                  </TableRow>
                ) : !logs || logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      Nenhum log encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        {format(new Date(log.created_at), 'dd/MM/yyyy HH:mm:ss', {
                          locale: ptBR,
                        })}
                      </TableCell>
                      <TableCell>{log.user_id || 'N/A'}</TableCell>
                      <TableCell>{log.ip_address || '-'}</TableCell>
                      <TableCell>{log.recurso}</TableCell>
                      <TableCell>{log.acao}</TableCell>
                      <TableCell>{log.recurso}</TableCell>
                      <TableCell className="font-mono text-xs">
                        {log.recurso_id?.substring(0, 8) || '-'}
                      </TableCell>
                      <TableCell>
                        <span className="text-success">Sucesso</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" title="Ver Detalhes">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Paginação */}
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">
              Página {currentPage}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={!logs || logs.length < pageSize}
              >
                Próxima
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

