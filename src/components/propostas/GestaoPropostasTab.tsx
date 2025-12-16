/**
 * Tab de Gestão de Propostas
 */

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { Badge } from '@/components/ui/badge';
import { usePropostas, useDeleteProposta } from '@/hooks/usePropostas';
import { usePagination } from '@/hooks/usePagination';
import { PropostaFormDialog } from './PropostaFormDialog';
import { PropostaDetalhesDialog } from './PropostaDetalhesDialog';
import { Plus, Edit, Eye, Trash2, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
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
import type { TipoProposta, StatusProposta } from '@/types';

const tipoLabels: Record<TipoProposta, string> = {
  inclusao: 'Inclusão',
  alteracao: 'Alteração',
  exclusao: 'Exclusão',
  transferencia: 'Transferência',
};

const statusLabels: Record<StatusProposta, string> = {
  rascunho: 'Rascunho',
  nivel_1: 'Nível 1',
  nivel_2: 'Nível 2',
  nivel_3: 'Nível 3',
  rh: 'RH',
  aprovada: 'Aprovada',
  rejeitada: 'Rejeitada',
  efetivada: 'Efetivada',
};

const statusColors: Record<StatusProposta, string> = {
  rascunho: 'bg-gray-500',
  nivel_1: 'bg-blue-500',
  nivel_2: 'bg-blue-600',
  nivel_3: 'bg-blue-700',
  rh: 'bg-purple-500',
  aprovada: 'bg-success',
  rejeitada: 'bg-danger',
  efetivada: 'bg-success',
};

export function GestaoPropostasTab() {
  const [filters, setFilters] = useState<{
    status?: StatusProposta[];
    tipo?: TipoProposta[];
    search?: string;
  }>({});
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetalhesOpen, setIsDetalhesOpen] = useState(false);
  const [editingPropostaId, setEditingPropostaId] = useState<string | null>(null);
  const [selectedPropostaId, setSelectedPropostaId] = useState<string | null>(null);
  const [deletingPropostaId, setDeletingPropostaId] = useState<string | null>(null);

  const { data: propostas, isLoading } = usePropostas(filters);
  const deletePropostaMutation = useDeleteProposta();

  // Pagination
  const {
    currentPage,
    pageSize,
    totalPages,
    paginatedData,
    setPage,
    setPageSize,
    nextPage,
    previousPage,
    canGoNext,
    canGoPrevious,
  } = usePagination(propostas || [], {
    initialPage: 1,
    initialPageSize: 10,
  });

  const handleNewProposta = () => {
    setEditingPropostaId(null);
    setIsFormOpen(true);
  };

  const handleEdit = (id: string) => {
    setEditingPropostaId(id);
    setIsFormOpen(true);
  };

  const handleView = (id: string) => {
    setSelectedPropostaId(id);
    setIsDetalhesOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingPropostaId) return;

    try {
      await deletePropostaMutation.mutateAsync(deletingPropostaId);
      setDeletingPropostaId(null);
    } catch (error) {
      // Error já tratado no hook
    }
  };

  return (
    <div className="space-y-4">
      {/* Filtros e Ações */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-1 gap-2 flex-wrap">
          <Select
            value={filters.status?.join(',') || 'all'}
            onValueChange={(value) => {
              if (value === 'all') {
                setFilters((f) => ({ ...f, status: undefined }));
              } else {
                setFilters((f) => ({ ...f, status: [value as StatusProposta] }));
              }
            }}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Status</SelectItem>
              {Object.entries(statusLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.tipo?.join(',') || 'all'}
            onValueChange={(value) => {
              if (value === 'all') {
                setFilters((f) => ({ ...f, tipo: undefined }));
              } else {
                setFilters((f) => ({ ...f, tipo: [value as TipoProposta] }));
              }
            }}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Tipos</SelectItem>
              {Object.entries(tipoLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar propostas..."
              value={filters.search || ''}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value || undefined }))}
              className="pl-8"
            />
          </div>
        </div>

        <Button onClick={handleNewProposta}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Proposta
        </Button>
      </div>

      {/* Tabela */}
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Solicitante</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Criação</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : !paginatedData || paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  Nenhuma proposta encontrada
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((proposta) => {
                const isRascunho = proposta.status === 'rascunho';

                return (
                  <TableRow key={proposta.id}>
                    <TableCell className="font-medium">#{proposta.numero}</TableCell>
                    <TableCell>{tipoLabels[proposta.tipo]}</TableCell>
                    <TableCell className="max-w-xs truncate">{proposta.descricao}</TableCell>
                    <TableCell>
                      {proposta.solicitante?.email || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={cn(statusColors[proposta.status], 'text-white')}
                      >
                        {statusLabels[proposta.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {format(new Date(proposta.created_at), 'dd/MM/yyyy', { locale: ptBR })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleView(proposta.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {isRascunho && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(proposta.id)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeletingPropostaId(proposta.id)}
                            >
                              <Trash2 className="h-4 w-4 text-danger" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {propostas && propostas.length > 0 && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>
              Página {currentPage} de {totalPages} ({propostas.length} total)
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

      {/* Dialogs */}
      <PropostaFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        propostaId={editingPropostaId}
        onSuccess={() => {
          setIsFormOpen(false);
          setEditingPropostaId(null);
        }}
      />

      <PropostaDetalhesDialog
        open={isDetalhesOpen}
        onOpenChange={setIsDetalhesOpen}
        propostaId={selectedPropostaId}
      />

      <AlertDialog open={!!deletingPropostaId} onOpenChange={(open) => !open && setDeletingPropostaId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta proposta? Esta ação é irreversível.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-danger text-danger-foreground"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

