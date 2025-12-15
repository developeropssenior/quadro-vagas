import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Shield, Users, Edit, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const MOCK_FUNCOES = [
  {
    id: '1',
    nome: 'Gestão Completa',
    descricao: 'Criar, editar, excluir postos e gerenciar vagas',
    permissoes: ['criar_posto', 'editar_posto', 'excluir_posto', 'gerenciar_vagas'],
    usuarios: 3,
  },
  {
    id: '2',
    nome: 'Visualização',
    descricao: 'Apenas visualizar quadro de lotação',
    permissoes: ['visualizar_posto'],
    usuarios: 12,
  },
  {
    id: '3',
    nome: 'Gestão de Reservas',
    descricao: 'Criar e gerenciar reservas de vagas',
    permissoes: ['visualizar_posto', 'criar_reserva', 'editar_reserva'],
    usuarios: 5,
  },
  {
    id: '4',
    nome: 'Aprovador',
    descricao: 'Aprovar alterações no quadro de lotação',
    permissoes: ['visualizar_posto', 'aprovar_alteracao'],
    usuarios: 4,
  },
];

const PERMISSOES_LABELS: Record<string, string> = {
  criar_posto: 'Criar Posto',
  editar_posto: 'Editar Posto',
  excluir_posto: 'Excluir Posto',
  gerenciar_vagas: 'Gerenciar Vagas',
  visualizar_posto: 'Visualizar',
  criar_reserva: 'Criar Reserva',
  editar_reserva: 'Editar Reserva',
  aprovar_alteracao: 'Aprovar Alterações',
};

export function FuncoesTab() {
  const { isRHStaff } = useAuth();

  return (
    <div className="space-y-6">
      {/* Info Card */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm">Controle de Acesso por Funções</h4>
              <p className="text-sm text-muted-foreground mt-1">
                As funções definem quais operações cada grupo de usuários pode realizar no módulo Quadro de Lotação.
                Usuários podem ter múltiplas funções atribuídas.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Funções Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Funções Disponíveis</CardTitle>
            <CardDescription>Gerencie as permissões de acesso ao quadro</CardDescription>
          </div>
          {isRHStaff() && (
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Nova Função
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Função</TableHead>
                <TableHead className="hidden md:table-cell">Permissões</TableHead>
                <TableHead className="text-center">Usuários</TableHead>
                <TableHead className="text-center">Ativo</TableHead>
                {isRHStaff() && <TableHead className="w-12"></TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_FUNCOES.map((funcao) => (
                <TableRow key={funcao.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{funcao.nome}</p>
                      <p className="text-sm text-muted-foreground">{funcao.descricao}</p>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {funcao.permissoes.map((perm) => (
                        <Badge key={perm} variant="secondary" className="text-xs">
                          {PERMISSOES_LABELS[perm] || perm}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{funcao.usuarios}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch defaultChecked disabled={!isRHStaff()} />
                  </TableCell>
                  {isRHStaff() && (
                    <TableCell>
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
