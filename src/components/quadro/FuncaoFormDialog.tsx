/**
 * Dialog para criar/editar Função
 */

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { funcaoPermissaoSchema } from '@/lib/validations';
import { useCreateFuncao, useUpdateFuncao } from '@/hooks/useFuncoes';
import { Loader2 } from 'lucide-react';
import type { FuncaoPermissao } from '@/types';
import type { CreateFuncaoPermissaoInput, UpdateFuncaoPermissaoInput } from '@/services/supabase/funcoes.service';

interface FuncaoFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  funcao?: FuncaoPermissao | null;
}

const PERMISSOES_DISPONIVEIS = [
  { id: 'incluir_cargo', label: 'Perm. Incluir Cargo' },
  { id: 'alterar_cargo', label: 'Perm. Alterar Cargo' },
  { id: 'deletar_cargo', label: 'Perm. Deletar Cargo' },
  { id: 'criticar_inclusao', label: 'Perm. Criticar Inclusão' },
  { id: 'criticar_transferencia', label: 'Perm. Criticar Transferência' },
  { id: 'gerar_normalizacao', label: 'Perm. Gerar Normalização' },
  { id: 'aprovar_propostas', label: 'Perm. Aprovar Propostas' },
];

export function FuncaoFormDialog({ open, onOpenChange, funcao }: FuncaoFormDialogProps) {
  const isEditing = !!funcao;
  const createMutation = useCreateFuncao();
  const updateMutation = useUpdateFuncao();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<CreateFuncaoPermissaoInput>({
    resolver: zodResolver(funcaoPermissaoSchema),
    defaultValues: funcao
      ? {
          nome: funcao.nome,
          descricao: funcao.descricao || '',
          permissoes: funcao.permissoes || {},
          ativo: funcao.ativo,
        }
      : {
          nome: '',
          descricao: '',
          permissoes: {},
          ativo: true,
        },
  });

  const permissoes = watch('permissoes');

  const onSubmit = (data: CreateFuncaoPermissaoInput) => {
    if (isEditing && funcao) {
      const updateData: UpdateFuncaoPermissaoInput = {
        nome: data.nome,
        descricao: data.descricao,
        permissoes: data.permissoes,
        ativo: data.ativo,
      };
      updateMutation.mutate(
        { id: funcao.id, input: updateData },
        {
          onSuccess: () => {
            reset();
            onOpenChange(false);
          },
        }
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          reset();
          onOpenChange(false);
        },
      });
    }
  };

  const handlePermissaoChange = (permId: string, checked: boolean) => {
    setValue('permissoes', {
      ...permissoes,
      [permId]: checked,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Função' : 'Nova Função'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Edite as informações e permissões da função'
              : 'Crie uma nova função com permissões específicas'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Função *</Label>
            <Input
              id="nome"
              {...register('nome')}
              className={errors.nome ? 'border-danger' : ''}
              placeholder="Ex: RH Manager, Gerente, Coordenador"
            />
            {errors.nome && <p className="text-xs text-danger">{errors.nome.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição</Label>
            <Textarea
              id="descricao"
              {...register('descricao')}
              className={errors.descricao ? 'border-danger' : ''}
              placeholder="Descrição do papel desta função"
              rows={3}
            />
            {errors.descricao && <p className="text-xs text-danger">{errors.descricao.message}</p>}
          </div>

          <div className="space-y-3">
            <Label>Permissões</Label>
            <div className="grid grid-cols-2 gap-3 border rounded-lg p-4">
              {PERMISSOES_DISPONIVEIS.map((perm) => (
                <div key={perm.id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={perm.id}
                    checked={permissoes[perm.id] || false}
                    onChange={(e) => handlePermissaoChange(perm.id, e.target.checked)}
                    className="h-4 w-4 rounded border-primary"
                  />
                  <Label htmlFor={perm.id} className="text-sm font-normal cursor-pointer">
                    {perm.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="ativo"
              {...register('ativo')}
              className="h-4 w-4 rounded border-primary"
            />
            <Label htmlFor="ativo" className="text-sm font-normal cursor-pointer">
              Ativo
            </Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              {isEditing ? 'Salvar Alterações' : 'Criar Função'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

