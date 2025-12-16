import { useState } from 'react';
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
import { Shield, Users, Edit, Plus, Trash2, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useFuncoes, useDeleteFuncao } from '@/hooks/useFuncoes';
import { FuncaoFormDialog } from './FuncaoFormDialog';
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

const PERMISSOES_LABELS: Record<string, string> = {
  incluir_cargo: 'Incluir Cargo',
  alterar_cargo: 'Alterar Cargo',
  deletar_cargo: 'Deletar Cargo',
  criticar_inclusao: 'Criticar Inclusão',
  criticar_transferencia: 'Criticar Transferência',
  gerar_normalizacao: 'Gerar Normalização',
  aprovar_propostas: 'Aprovar Propostas',
};

export function FuncoesTab() {
  const { isRHStaff } = useAuth();
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [selectedFuncao, setSelectedFuncao] = useState<string | null>(null);
  const [funcaoToDelete, setFuncaoToDelete] = useState<string | null>(null);

  const { data: funcoes, isLoading } = useFuncoes();
  const deleteMutation = useDeleteFuncao();

  const handleDelete = () => {
    if (funcaoToDelete) {
      deleteMutation.mutate(funcaoToDelete, {
        onSuccess: () => {
          setFuncaoToDelete(null);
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
            <Button size="sm" onClick={() => {
              setSelectedFuncao(null);
              setShowFormDialog(true);
            }}>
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
              {!funcoes || funcoes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    Nenhuma função encontrada
                  </TableCell>
                </TableRow>
              ) : (
                funcoes.map((funcao) => {
                  const permissoesAtivas = Object.entries(funcao.permissoes || {})
                    .filter(([_, value]) => value)
                    .map(([key]) => key);

                  return (
                    <TableRow key={funcao.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{funcao.nome}</p>
                          <p className="text-sm text-muted-foreground">{funcao.descricao || '-'}</p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {permissoesAtivas.length > 0 ? (
                            permissoesAtivas.map((perm) => (
                              <Badge key={perm} variant="secondary" className="text-xs">
                                {PERMISSOES_LABELS[perm] || perm}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">Nenhuma permissão</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">-</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch checked={funcao.ativo} disabled={!isRHStaff()} />
                      </TableCell>
                      {isRHStaff() && (
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedFuncao(funcao.id);
                                setShowFormDialog(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setFuncaoToDelete(funcao.id)}
                            >
                              <Trash2 className="h-4 w-4 text-danger" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <FuncaoFormDialog
        open={showFormDialog}
        onOpenChange={setShowFormDialog}
        funcao={selectedFuncao ? funcoes?.find((f) => f.id === selectedFuncao) || null : null}
      />

      <AlertDialog open={!!funcaoToDelete} onOpenChange={(open) => !open && setFuncaoToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover esta função? Esta ação não pode ser desfeita.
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
    </div>
  );
}
