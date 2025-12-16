/**
 * Dialog para criar/editar Definição de Usuário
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { definicaoUsuarioSchema } from '@/lib/validations';
import { useCreateDefinicao, useUpdateDefinicao } from '@/hooks/useDefinicoes';
import { Loader2 } from 'lucide-react';
import type { DefinicaoUsuario } from '@/types';
import type {
  CreateDefinicaoUsuarioInput,
  UpdateDefinicaoUsuarioInput,
} from '@/services/supabase/definicoes.service';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface DefinicaoFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  definicao?: DefinicaoUsuario | null;
}

export function DefinicaoFormDialog({
  open,
  onOpenChange,
  definicao,
}: DefinicaoFormDialogProps) {
  const isEditing = !!definicao;
  const createMutation = useCreateDefinicao();
  const updateMutation = useUpdateDefinicao();

  // Buscar usuários para o select
  const { data: usuarios } = useQuery({
    queryKey: ['usuarios'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('user_id, nome_completo, email')
        .order('nome_completo', { ascending: true });
      return data || [];
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<CreateDefinicaoUsuarioInput>({
    resolver: zodResolver(definicaoUsuarioSchema),
    defaultValues: definicao
      ? {
          user_id: definicao.user_id,
          empresa_id: definicao.empresa_id,
          centro_custo_id: definicao.centro_custo_id,
          posto_trabalho_id: definicao.posto_trabalho_id,
          tipo_excecao: definicao.tipo_excecao,
          motivo: definicao.motivo || '',
          ativo: definicao.ativo,
        }
      : {
          user_id: '',
          tipo_excecao: 'permitir',
          ativo: true,
        },
  });

  const tipoExcecao = watch('tipo_excecao');

  const onSubmit = (data: CreateDefinicaoUsuarioInput) => {
    if (isEditing && definicao) {
      const updateData: UpdateDefinicaoUsuarioInput = {
        tipo_excecao: data.tipo_excecao,
        motivo: data.motivo,
        ativo: data.ativo,
      };
      updateMutation.mutate(
        { id: definicao.id, input: updateData },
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Definição' : 'Nova Definição'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Edite as exceções de permissão do usuário'
              : 'Crie uma exceção de permissão para um usuário específico'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="user_id">Usuário *</Label>
            <select
              id="user_id"
              {...register('user_id')}
              disabled={isEditing}
              className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background ${
                errors.user_id ? 'border-danger' : ''
              }`}
            >
              <option value="">Selecione um usuário</option>
              {usuarios?.map((usuario) => (
                <option key={usuario.user_id} value={usuario.user_id}>
                  {usuario.nome_completo} ({usuario.email})
                </option>
              ))}
            </select>
            {errors.user_id && <p className="text-xs text-danger">{errors.user_id.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="tipo_excecao_admissao">Ver Quadro Admissão</Label>
            <Select
              value={tipoExcecao || 'permitir'}
              onValueChange={(value) => setValue('tipo_excecao', value as any)}
            >
              <SelectTrigger id="tipo_excecao_admissao">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="permitir">Verificar vagas disponíveis e permitir admissão</SelectItem>
                <SelectItem value="bloquear">Verificar vagas disponíveis e bloquear admissão</SelectItem>
                <SelectItem value="apenas_leitura">Não verificar vagas (permitir admissão sem vaga)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Define como o sistema deve verificar vagas ao processar admissões
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tipo_excecao_transferencia">Ver Quadro Transferências</Label>
            <Select
              value={tipoExcecao || 'permitir'}
              onValueChange={(value) => setValue('tipo_excecao', value as any)}
            >
              <SelectTrigger id="tipo_excecao_transferencia">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="permitir">Verificar vagas disponíveis e permitir transferência</SelectItem>
                <SelectItem value="bloquear">Verificar vagas disponíveis e bloquear transferência</SelectItem>
                <SelectItem value="apenas_leitura">Não verificar vagas (permitir transferência sem vaga)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Define como o sistema deve verificar vagas ao processar transferências
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="motivo">Observação</Label>
            <Textarea
              id="motivo"
              {...register('motivo')}
              className={errors.motivo ? 'border-danger' : ''}
              placeholder="Por que este usuário é exceção?"
              rows={3}
            />
            {errors.motivo && <p className="text-xs text-danger">{errors.motivo.message}</p>}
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
              {isEditing ? 'Salvar Alterações' : 'Criar Definição'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

