/**
 * Tab de Histórico de Normalização
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNormalizacoes } from '@/hooks/useNormalizacoes';
import { usePagination } from '@/hooks/usePagination';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useNormalizacao } from '@/hooks/useNormalizacoes';
import { format } from 'date-fns';

export function HistoricoTab() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: normalizacoes, isLoading } = useNormalizacoes();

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
  } = usePagination(normalizacoes || [], {
    initialPage: 1,
    initialPageSize: 10,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'concluida':
        return <Badge className="bg-success text-success-foreground">Sucesso</Badge>;
      case 'processando':
        return <Badge className="bg-warning text-warning-foreground">Processando</Badge>;
      case 'erro':
        return <Badge variant="destructive">Erro</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getTipoLabel = (tipo: string) => {
    switch (tipo) {
      case 'diaria':
        return 'Diária';
      case 'competencia':
        return 'Por Competência';
      default:
        return tipo;
    }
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
        <CardHeader>
          <CardTitle>Histórico de Normalização</CardTitle>
          <CardDescription>
            Auditoria completa de todas as normalizações executadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!paginatedData || paginatedData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhuma normalização encontrada
            </p>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data Execução</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Período</TableHead>
                    <TableHead className="text-center">Postos</TableHead>
                    <TableHead className="text-center">Alterações</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Usuário</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.map((normalizacao) => (
                  <TableRow key={normalizacao.id}>
                    <TableCell>
                      {new Date(normalizacao.created_at).toLocaleString('pt-BR')}
                    </TableCell>
                    <TableCell>{getTipoLabel(normalizacao.tipo)}</TableCell>
                    <TableCell>
                      {normalizacao.data_referencia
                        ? new Date(normalizacao.data_referencia).toLocaleDateString('pt-BR')
                        : '-'}
                    </TableCell>
                    <TableCell className="text-center">{normalizacao.total_postos || 0}</TableCell>
                    <TableCell className="text-center">
                      {normalizacao.total_alteracoes || 0}
                    </TableCell>
                    <TableCell>{getStatusBadge(normalizacao.status)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {normalizacao.executado_por || '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedId(normalizacao.id)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Detalhes
                      </Button>
                    </TableCell>
                  </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {normalizacoes && normalizacoes.length > 0 && totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground mt-4">
                  <div className="flex items-center gap-2">
                    <span>
                      Página {currentPage} de {totalPages} ({normalizacoes.length} total)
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
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialog de Detalhes */}
      {selectedId && (
        <NormalizacaoDetalhesDialog
          id={selectedId}
          open={!!selectedId}
          onOpenChange={(open) => !open && setSelectedId(null)}
        />
      )}
    </>
  );
}

function NormalizacaoDetalhesDialog({
  id,
  open,
  onOpenChange,
}: {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: normalizacao, isLoading } = useNormalizacao(id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalhes da Normalização</DialogTitle>
          <DialogDescription>
            Parâmetros executados e resultados da normalização
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : normalizacao ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium">Código:</p>
                <p className="text-sm text-muted-foreground">{normalizacao.codigo}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Tipo:</p>
                <p className="text-sm text-muted-foreground">
                  {normalizacao.tipo === 'diaria' ? 'Diária' : 'Por Competência'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Status:</p>
                <p className="text-sm text-muted-foreground">{normalizacao.status}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Data Referência:</p>
                <p className="text-sm text-muted-foreground">
                  {normalizacao.data_referencia
                    ? new Date(normalizacao.data_referencia).toLocaleDateString('pt-BR')
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Postos Processados:</p>
                <p className="text-sm text-muted-foreground">{normalizacao.total_postos || 0}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Alterações:</p>
                <p className="text-sm text-muted-foreground">
                  {normalizacao.total_alteracoes || 0}
                </p>
              </div>
            </div>

            {normalizacao.observacoes && (
              <div>
                <p className="text-sm font-medium">Observações:</p>
                <p className="text-sm text-muted-foreground">{normalizacao.observacoes}</p>
              </div>
            )}

            {normalizacao.detalhes && normalizacao.detalhes.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Detalhes por Posto:</p>
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Posto</TableHead>
                        <TableHead>Tipo Operação</TableHead>
                        <TableHead className="text-center">Vagas Antes</TableHead>
                        <TableHead className="text-center">Vagas Depois</TableHead>
                        <TableHead>Motivo</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {normalizacao.detalhes.map((detalhe) => (
                        <TableRow key={detalhe.id}>
                          <TableCell>{detalhe.posto_trabalho_id}</TableCell>
                          <TableCell>{detalhe.tipo_operacao}</TableCell>
                          <TableCell className="text-center">{detalhe.vagas_antes}</TableCell>
                          <TableCell className="text-center">{detalhe.vagas_depois}</TableCell>
                          <TableCell>{detalhe.motivo || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Normalização não encontrada</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

