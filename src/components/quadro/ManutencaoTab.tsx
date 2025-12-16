/**
 * Tab de Manutenção do Quadro
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Edit, Eye, Trash2, Search, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePostos } from '@/hooks/usePostos';
import { usePagination } from '@/hooks/usePagination';
import { PostoFormDialog } from './PostoFormDialog';
import { PostoDetalhesDialog } from './PostoDetalhesDialog';
import { useDeletePosto } from '@/hooks/usePostos';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { PostoTrabalhoFilters } from '@/types';
import { EditableCell } from './EditableCell';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { postosService } from '@/services/supabase/postos.service';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function ManutencaoTab() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [empresaFilter, setEmpresaFilter] = useState<string>('');
  const [centroCustoFilter, setCentroCustoFilter] = useState<string>('');
  const [cargoFilter, setCargoFilter] = useState<string>('');
  const [selectedPosto, setSelectedPosto] = useState<string | null>(null);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [postoToDelete, setPostoToDelete] = useState<string | null>(null);
  const [isUpdatingFilters, setIsUpdatingFilters] = useState(false);

  // Buscar plano ativo para atualização de vagas previstas
  const { data: planoAtivo } = useQuery({
    queryKey: ['plano-ativo'],
    queryFn: async () => {
      const { data } = await supabase
        .from('planos_vagas')
        .select('id')
        .eq('status', 'ativo')
        .limit(1)
        .single();
      return data;
    },
  });

  const filters: PostoTrabalhoFilters = {
    ...(empresaFilter && empresaFilter !== 'all' && { empresa_id: empresaFilter }),
    ...(centroCustoFilter && centroCustoFilter !== 'all' && { centro_custo_id: centroCustoFilter }),
    ...(cargoFilter && cargoFilter !== 'all' && { cargo_id: cargoFilter }),
    ...(searchTerm && { search: searchTerm }),
    ativo: true,
  };

  const { data: postos, isLoading } = usePostos(filters);

  // Atualização automática dos filtros
  useEffect(() => {
    setIsUpdatingFilters(true);
    const timer = setTimeout(() => {
      setIsUpdatingFilters(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [empresaFilter, centroCustoFilter, cargoFilter, searchTerm]);
  const deleteMutation = useDeletePosto();

  // Pagination
  const {
    currentPage,
    pageSize,
    totalPages,
    paginatedData,
    setPageSize,
    nextPage,
    previousPage,
    canGoNext,
    canGoPrevious,
  } = usePagination(postos || [], {
    initialPage: 1,
    initialPageSize: 10,
  });

  // Buscar empresas para filtro
  const { data: empresas } = useQuery({
    queryKey: ['empresas'],
    queryFn: async () => {
      const { data } = await supabase.from('empresas').select('id, nome_fantasia, razao_social').eq('ativo', true);
      return data || [];
    },
  });

  // Buscar centros de custo para filtro
  const { data: centrosCusto } = useQuery({
    queryKey: ['centros-custo', empresaFilter],
    queryFn: async () => {
      let query = supabase.from('centros_custo').select('id, nome, codigo').eq('ativo', true);
      if (empresaFilter) {
        query = query.eq('empresa_id', empresaFilter);
      }
      const { data } = await query;
      return data || [];
    },
    enabled: !!empresaFilter,
  });

  // Buscar cargos para filtro
  const { data: cargos } = useQuery({
    queryKey: ['cargos', empresaFilter],
    queryFn: async () => {
      let query = supabase.from('cargos').select('id, nome, codigo').eq('ativo', true);
      if (empresaFilter) {
        query = query.eq('empresa_id', empresaFilter);
      }
      const { data } = await query;
      return data || [];
    },
    enabled: !!empresaFilter,
  });

  const handleDelete = () => {
    if (postoToDelete) {
      deleteMutation.mutate(postoToDelete, {
        onSuccess: () => {
          setPostoToDelete(null);
        },
      });
    }
  };

  const handleUpdateVagasPrevistas = async (postoId: string, newValue: number) => {
    if (!planoAtivo?.id || !user?.id) {
      throw new Error('Plano ativo ou usuário não encontrado');
    }

    const posto = postos?.find((p) => p.id === postoId);
    if (!posto) {
      throw new Error('Posto não encontrado');
    }

    // Verificar se reduzir vagas abaixo das efetivas
    if (newValue < (posto.vagas_efetivas || 0)) {
      toast({
        title: 'Atenção',
        description: 'Vagas Previstas menor que Vagas Efetivas. Considere criar proposta de ajuste.',
        variant: 'default',
      });
    }

    await postosService.updateVagasPrevistas(postoId, newValue, planoAtivo.id, user.id);

    // Invalidar cache para atualizar a lista
    queryClient.invalidateQueries({ queryKey: ['postos'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
  };

  const handleAddPosto = () => {
    // Redireciona para propostas com tipo "Inclusão" pré-selecionado
    navigate('/propostas?tab=gestao&tipo=inclusao');
  };

  const canEditPosto = (posto: typeof postos[0]) => {
    // TODO: Implementar verificação de permissões conforme PRD
    // Por enquanto, permite edição para todos com acesso à tela
    return true;
  };

  const canDeletePosto = (posto: typeof postos[0]) => {
    // Não pode deletar se tiver Vagas Efetivas > 0
    if ((posto.vagas_efetivas || 0) > 0) {
      return false;
    }
    // TODO: Verificar se tem propostas ativas
    return true;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Manutenção do Quadro</CardTitle>
            <CardDescription>
              Gerenciar vagas por posto de trabalho
            </CardDescription>
          </div>
          <Button onClick={handleAddPosto}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Posto ao Quadro
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filtros Automáticos (sem botão Filtrar) */}
          <div className="flex flex-wrap gap-3 items-center">
            <Select value={empresaFilter || 'all'} onValueChange={(value) => setEmpresaFilter(value === 'all' ? '' : value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Empresa" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {empresas?.map((empresa) => (
                  empresa.id ? (
                    <SelectItem key={empresa.id} value={empresa.id}>
                      {empresa.nome_fantasia || empresa.razao_social}
                    </SelectItem>
                  ) : null
                ))}
              </SelectContent>
            </Select>

            <Select value={centroCustoFilter || 'all'} onValueChange={(value) => setCentroCustoFilter(value === 'all' ? '' : value)} disabled={!empresaFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Centro de Custo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {centrosCusto?.map((cc) => (
                  cc.id ? (
                    <SelectItem key={cc.id} value={cc.id}>
                      {cc.nome}
                    </SelectItem>
                  ) : null
                ))}
              </SelectContent>
            </Select>

            <Select value={cargoFilter || 'all'} onValueChange={(value) => setCargoFilter(value === 'all' ? '' : value)} disabled={!empresaFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Cargo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {cargos?.map((cargo) => (
                  cargo.id ? (
                    <SelectItem key={cargo.id} value={cargo.id}>
                      {cargo.nome}
                    </SelectItem>
                  ) : null
                ))}
              </SelectContent>
            </Select>

            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar posto..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            {isUpdatingFilters && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>

          {/* Tabela */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Posto de Trabalho</TableHead>
                  <TableHead className="text-center">Prev</TableHead>
                  <TableHead className="text-center">Efet</TableHead>
                  <TableHead className="text-center">Res</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!paginatedData || paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-2xl">📭</span>
                        <p>Nenhum posto encontrado para os filtros selecionados</p>
                        <Button variant="outline" size="sm" onClick={handleAddPosto} className="mt-2">
                          <Plus className="h-4 w-4 mr-2" />
                          Adicionar Primeiro Posto
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((posto) => (
                    <TableRow key={posto.id}>
                      <TableCell className="font-mono">{posto.codigo}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{posto.nome}</p>
                          <p className="text-xs text-muted-foreground">
                            {posto.centro_custo?.nome} • {posto.cargo?.nome}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <EditableCell
                          value={posto.vagas_previstas || 0}
                          onSave={(newValue) => handleUpdateVagasPrevistas(posto.id, newValue)}
                          disabled={!canEditPosto(posto)}
                        />
                      </TableCell>
                      <TableCell className="text-center font-medium">
                        {posto.vagas_efetivas || 0}
                      </TableCell>
                      <TableCell className="text-center font-medium">
                        {posto.vagas_reservadas || 0}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedPosto(posto.id);
                              setShowDetailsDialog(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedPosto(posto.id);
                              setShowFormDialog(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setPostoToDelete(posto.id)}
                            disabled={!canDeletePosto(posto)}
                            title={
                              !canDeletePosto(posto)
                                ? 'Não é possível deletar: Posto com colaboradores alocados ou propostas ativas'
                                : 'Deletar Posto'
                            }
                          >
                            <Trash2 className={cn(
                              "h-4 w-4",
                              canDeletePosto(posto) ? "text-danger" : "text-muted-foreground opacity-50"
                            )} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {postos && postos.length > 0 && totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground mt-4">
              <div className="flex items-center gap-2">
                <span>
                  Página {currentPage} de {totalPages} ({postos.length} total)
                </span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="ml-2 px-2 py-1 border border-input rounded text-foreground bg-background"
                >
                  <option value={10}>10 por página</option>
                  <option value={25}>25 por página</option>
                  <option value={50}>50 por página</option>
                  <option value={100}>100 por página</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={previousPage}
                  disabled={!canGoPrevious}
                  className="h-8"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="px-2">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={nextPage}
                  disabled={!canGoNext}
                  className="h-8"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <PostoFormDialog
        open={showFormDialog}
        onOpenChange={setShowFormDialog}
        posto={selectedPosto ? postos?.find((p) => p.id === selectedPosto) || null : null}
      />

      {selectedPosto && (
        <PostoDetalhesDialog
          open={showDetailsDialog}
          onOpenChange={setShowDetailsDialog}
          posto={postos?.find((p) => p.id === selectedPosto) || null}
        />
      )}

      <AlertDialog open={!!postoToDelete} onOpenChange={(open) => !open && setPostoToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este posto do quadro? Isto afetará o histórico de
              normalização.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-danger text-danger-foreground">
              Deletar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

