/**
 * Tab de Definições por Usuário (Exceções de Permissão)
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Loader2, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDefinicoes, useDeleteDefinicao } from '@/hooks/useDefinicoes';
import { DefinicaoFormDialog } from './DefinicaoFormDialog';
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

const TIPO_EXCECAO_LABELS: Record<string, string> = {
  permitir: 'Verificar e permitir',
  bloquear: 'Verificar e bloquear',
  apenas_leitura: 'Não verificar',
};

const TIPO_EXCECAO_ICONS: Record<string, typeof CheckCircle2> = {
  permitir: CheckCircle2,
  bloquear: XCircle,
  apenas_leitura: AlertTriangle,
};

export function DefinicoesTab() {
  const { isRHStaff } = useAuth();
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [selectedDefinicao, setSelectedDefinicao] = useState<string | null>(null);
  const [definicaoToDelete, setDefinicaoToDelete] = useState<string | null>(null);

  const { data: definicoes, isLoading } = useDefinicoes();
  const deleteMutation = useDeleteDefinicao();

  const handleDelete = () => {
    if (definicaoToDelete) {
      deleteMutation.mutate(definicaoToDelete, {
        onSuccess: () => {
          setDefinicaoToDelete(null);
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
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Definições por Usuário</CardTitle>
            <CardDescription>
              Exceções de permissionamento: usuários específicos que ignoram configurações globais
            </CardDescription>
          </div>
          {isRHStaff() && (
            <Button
              size="sm"
              onClick={() => {
                setSelectedDefinicao(null);
                setShowFormDialog(true);
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Usuário
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {!definicoes || definicoes.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhuma definição encontrada
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Ver Quadro Admissão</TableHead>
                  <TableHead>Ver Quadro Transferências</TableHead>
                  <TableHead>Observação</TableHead>
                  {isRHStaff() && <TableHead className="text-right">Ações</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {definicoes.map((definicao) => {
                  const AdmissaoIcon = TIPO_EXCECAO_ICONS[definicao.tipo_excecao] || AlertTriangle;
                  return (
                    <TableRow key={definicao.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {(definicao as any).user?.email || definicao.user_id}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            definicao.tipo_excecao === 'permitir'
                              ? 'default'
                              : definicao.tipo_excecao === 'bloquear'
                              ? 'destructive'
                              : 'secondary'
                          }
                          className="gap-1"
                        >
                          <AdmissaoIcon className="h-3 w-3" />
                          {TIPO_EXCECAO_LABELS[definicao.tipo_excecao] || definicao.tipo_excecao}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            definicao.tipo_excecao === 'permitir'
                              ? 'default'
                              : definicao.tipo_excecao === 'bloquear'
                              ? 'destructive'
                              : 'secondary'
                          }
                          className="gap-1"
                        >
                          <AdmissaoIcon className="h-3 w-3" />
                          {TIPO_EXCECAO_LABELS[definicao.tipo_excecao] || definicao.tipo_excecao}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {definicao.motivo || '-'}
                      </TableCell>
                      {isRHStaff() && (
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedDefinicao(definicao.id);
                                setShowFormDialog(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDefinicaoToDelete(definicao.id)}
                            >
                              <Trash2 className="h-4 w-4 text-danger" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <DefinicaoFormDialog
        open={showFormDialog}
        onOpenChange={setShowFormDialog}
        definicao={selectedDefinicao ? definicoes?.find((d) => d.id === selectedDefinicao) || null : null}
      />

      <AlertDialog
        open={!!definicaoToDelete}
        onOpenChange={(open) => !open && setDefinicaoToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover esta definição? O usuário voltará a seguir as
              configurações globais.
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

