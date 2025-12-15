import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const MOCK_RESERVAS = [
  {
    id: '1',
    posto: 'Desenvolvedor Backend Pleno',
    posto_codigo: 'PT-001',
    quantidade: 1,
    motivo: 'Processo seletivo em andamento',
    data_reserva: '2025-12-10',
    data_expiracao: '2025-12-31',
    status: 'ativa',
    reservado_por: 'Maria Silva',
  },
  {
    id: '2',
    posto: 'Auxiliar Administrativo - PcD',
    posto_codigo: 'PT-003',
    quantidade: 1,
    motivo: 'Vaga PcD - aguardando candidato',
    data_reserva: '2025-12-05',
    data_expiracao: '2026-01-15',
    status: 'ativa',
    reservado_por: 'Carlos Oliveira',
  },
  {
    id: '3',
    posto: 'Operador de Produção - Noturno',
    posto_codigo: 'PT-005',
    quantidade: 2,
    motivo: 'Expansão de turno noturno',
    data_reserva: '2025-12-01',
    data_expiracao: '2025-12-20',
    status: 'ativa',
    reservado_por: 'Ana Costa',
  },
];

export function ReservasTab() {
  const { isRHStaff } = useAuth();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ativa':
        return <Badge className="bg-warning text-warning-foreground gap-1"><Clock className="h-3 w-3" />Ativa</Badge>;
      case 'concluida':
        return <Badge className="bg-success text-success-foreground gap-1"><CheckCircle2 className="h-3 w-3" />Concluída</Badge>;
      case 'cancelada':
        return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Cancelada</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Vagas Reservadas</CardTitle>
        {isRHStaff() && (
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Nova Reserva
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Posto</TableHead>
              <TableHead className="text-center">Qtd.</TableHead>
              <TableHead className="hidden md:table-cell">Motivo</TableHead>
              <TableHead className="hidden lg:table-cell">Reservado por</TableHead>
              <TableHead>Expira em</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_RESERVAS.map((reserva) => (
              <TableRow key={reserva.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{reserva.posto}</p>
                    <p className="text-xs text-muted-foreground font-mono">{reserva.posto_codigo}</p>
                  </div>
                </TableCell>
                <TableCell className="text-center font-bold">{reserva.quantidade}</TableCell>
                <TableCell className="hidden md:table-cell text-muted-foreground max-w-[200px] truncate">
                  {reserva.motivo}
                </TableCell>
                <TableCell className="hidden lg:table-cell text-muted-foreground">
                  {reserva.reservado_por}
                </TableCell>
                <TableCell>
                  {new Date(reserva.data_expiracao).toLocaleDateString('pt-BR')}
                </TableCell>
                <TableCell>{getStatusBadge(reserva.status)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
