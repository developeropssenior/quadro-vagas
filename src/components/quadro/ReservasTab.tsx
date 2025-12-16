import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
import { Plus, Clock, CheckCircle2, XCircle, Edit, Eye, Trash2, Loader2, Search, BarChart3 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useReservas, useDeleteReserva } from '@/hooks/useReservas';
import { ReservaFormDialog } from './ReservaFormDialog';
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
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function ReservasTab() {
  const { isRHStaff } = useAuth();
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedReserva, setSelectedReserva] = useState<string | null>(null);
  const [reservaToDelete, setReservaToDelete] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [postoFilter, setPostoFilter] = useState<string>('all');
  const [cargoFilter, setCargoFilter] = useState<string>('all');
  const [dateStart, setDateStart] = useState<string>('');
  const [dateEnd, setDateEnd] = useState<string>('');
  const [isUpdatingFilters, setIsUpdatingFilters] = useState(false);

  const { data: reservas, isLoading } = useReservas();
  const deleteMutation = useDeleteReserva();

  // Atualização automática dos filtros
  useEffect(() => {
    setIsUpdatingFilters(true);
    const timer = setTimeout(() => {
      setIsUpdatingFilters(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [statusFilter, postoFilter, cargoFilter, dateStart, dateEnd]);

  // Buscar postos para filtro
  const { data: postos } = useQuery({
    queryKey: ['postos-for-filter'],
    queryFn: async () => {
      const { data } = await supabase
        .from('postos_trabalho')
        .select('id, codigo, nome, cargo_id, cargos:cargo_id(nome)')
        .eq('ativo', true);
      return data || [];
    },
  });

  // Buscar cargos para filtro
  const { data: cargos } = useQuery({
    queryKey: ['cargos-for-filter'],
    queryFn: async () => {
      const { data } = await supabase
        .from('cargos')
        .select('id, nome')
        .eq('ativo', true);
      return data || [];
    },
  });

  // Filtrar reservas
  const filteredReservas = reservas?.filter((reserva) => {
    if (statusFilter !== 'all' && reserva.status !== statusFilter) return false;
    if (postoFilter !== 'all' && reserva.posto_trabalho_id !== postoFilter) return false;
    if (cargoFilter !== 'all' && reserva.posto_trabalho?.cargo_id !== cargoFilter) return false;
    if (dateStart && new Date(reserva.data_reserva) < new Date(dateStart)) return false;
    if (dateEnd && new Date(reserva.data_reserva) > new Date(dateEnd)) return false;
    return true;
  }) || [];

  const handleDelete = () => {
    if (reservaToDelete) {
      deleteMutation.mutate(reservaToDelete, {
        onSuccess: () => {
          setReservaToDelete(null);
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    // Mapear status conforme PRD: Aberto, Em Triagem, Entrevista, Oferta, Fechado
    switch (status) {
      case 'aberto':
      case 'reservada':
        return <Badge className="bg-green-500 text-white gap-1">🟢 Aberto</Badge>;
      case 'em_triagem':
        return <Badge className="bg-yellow-500 text-white gap-1">🟡 Em Triagem</Badge>;
      case 'entrevista':
        return <Badge className="bg-blue-500 text-white gap-1">🔵 Entrevista</Badge>;
      case 'oferta':
        return <Badge className="bg-orange-500 text-white gap-1">🟠 Oferta</Badge>;
      case 'fechado':
      case 'ocupada':
        return <Badge className="bg-gray-500 text-white gap-1">⚫ Fechado</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Reservas (Vagas em Seletivo)</CardTitle>
          {/* Removido botão [+ Novo Seletivo] - criação apenas via webhook conforme PRD */}
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filtros Automáticos */}
          <div className="flex flex-wrap gap-3 items-center">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status Seletivo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="aberto">Aberto</SelectItem>
                <SelectItem value="em_triagem">Em Triagem</SelectItem>
                <SelectItem value="entrevista">Entrevista</SelectItem>
                <SelectItem value="oferta">Oferta</SelectItem>
                <SelectItem value="fechado">Fechado</SelectItem>
              </SelectContent>
            </Select>

            <Select value={postoFilter} onValueChange={setPostoFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Posto de Trabalho" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {postos?.map((posto) => (
                  <SelectItem key={posto.id} value={posto.id}>
                    {posto.codigo} - {posto.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={cargoFilter} onValueChange={setCargoFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Cargo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {cargos?.map((cargo) => (
                  <SelectItem key={cargo.id} value={cargo.id}>
                    {cargo.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Input
                type="date"
                placeholder="Data Início"
                value={dateStart}
                onChange={(e) => setDateStart(e.target.value)}
                className="w-[150px]"
              />
              <Input
                type="date"
                placeholder="Data Fim"
                value={dateEnd}
                onChange={(e) => setDateEnd(e.target.value)}
                className="w-[150px]"
              />
            </div>

            {isUpdatingFilters && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>

          {/* Tabela */}
          {!filteredReservas || filteredReservas.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <span className="text-2xl block mb-2">📭</span>
              <p>Nenhum processo seletivo encontrado para os filtros selecionados</p>
              <p className="text-xs mt-2">
                Processos seletivos são criados automaticamente via integração com o sistema RH legado
              </p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Posto de Trabalho</TableHead>
                    <TableHead className="text-center">Status Seletivo</TableHead>
                    <TableHead className="text-center">Data Abertura</TableHead>
                    <TableHead className="text-center">Data Previsão</TableHead>
                    <TableHead className="text-center">Candidatos</TableHead>
                    {isRHStaff() && <TableHead className="text-right">Ações</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReservas.map((reserva) => (
                  <TableRow key={reserva.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {reserva.posto_trabalho?.codigo || '001'} - {reserva.posto_trabalho?.nome || 'Posto não encontrado'}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">{getStatusBadge(reserva.status)}</TableCell>
                    <TableCell className="text-center">
                      {new Date(reserva.data_reserva).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell className="text-center">
                      {reserva.data_expiracao
                        ? new Date(reserva.data_expiracao).toLocaleDateString('pt-BR')
                        : '-'}
                    </TableCell>
                    <TableCell className="text-center font-bold">
                      {/* TODO: Buscar quantidade real de candidatos quando houver integração */}
                      {reserva.quantidade || 0}
                    </TableCell>
                    {isRHStaff() && (
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedReserva(reserva.id);
                              setShowFormDialog(true);
                            }}
                            title="Editar Status do Seletivo"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedReserva(reserva.id);
                              setShowDetailsDialog(true);
                            }}
                            title="Ver Detalhes do Seletivo"
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <ReservaFormDialog
        open={showFormDialog}
        onOpenChange={setShowFormDialog}
        reserva={selectedReserva ? reservas?.find((r) => r.id === selectedReserva) || null : null}
      />

      <AlertDialog
        open={!!reservaToDelete}
        onOpenChange={(open) => !open && setReservaToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover esta reserva? Esta ação não pode ser desfeita.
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
