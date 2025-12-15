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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface PostoFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  posto?: {
    id: string;
    codigo: string;
    nome: string;
    filial: string;
    centro_custo: string;
    cargo: string;
    tipo_colaborador: string;
    turno: string;
    pcd_exclusivo: boolean;
    vagas_previstas: number;
  } | null;
}

const FILIAIS = ['Matriz São Paulo', 'Filial Rio de Janeiro', 'Filial Campinas'];
const CENTROS_CUSTO = ['Tecnologia da Informação', 'Recursos Humanos', 'Administrativo', 'PMO', 'Produção', 'Marketing', 'Financeiro', 'Comercial'];
const CARGOS = ['Desenvolvedor Backend', 'Desenvolvedor Frontend', 'Analista de RH', 'Auxiliar Administrativo', 'Gerente de Projetos', 'Operador de Produção', 'Estagiário', 'Coordenador', 'Diretor'];
const TIPOS_COLABORADOR = ['CLT', 'PJ', 'Estágio', 'Temporário', 'Terceirizado'];
const TURNOS = ['Diurno', 'Noturno', 'Misto', 'Flexível'];

export function PostoFormDialog({ open, onOpenChange, posto }: PostoFormDialogProps) {
  const isEditing = !!posto;
  
  const [formData, setFormData] = useState({
    codigo: '',
    nome: '',
    filial: '',
    centro_custo: '',
    cargo: '',
    tipo_colaborador: 'CLT',
    turno: 'Diurno',
    pcd_exclusivo: false,
    vagas_previstas: 1,
  });

  useEffect(() => {
    if (posto) {
      setFormData({
        codigo: posto.codigo,
        nome: posto.nome,
        filial: posto.filial,
        centro_custo: posto.centro_custo,
        cargo: posto.cargo,
        tipo_colaborador: posto.tipo_colaborador,
        turno: posto.turno,
        pcd_exclusivo: posto.pcd_exclusivo,
        vagas_previstas: posto.vagas_previstas,
      });
    } else {
      setFormData({
        codigo: '',
        nome: '',
        filial: '',
        centro_custo: '',
        cargo: '',
        tipo_colaborador: 'CLT',
        turno: 'Diurno',
        pcd_exclusivo: false,
        vagas_previstas: 1,
      });
    }
  }, [posto, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nome || !formData.filial || !formData.centro_custo || !formData.cargo) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }
    
    toast.success(isEditing ? 'Posto atualizado com sucesso!' : 'Posto criado com sucesso!');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Posto de Trabalho' : 'Novo Posto de Trabalho'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Atualize as informações do posto de trabalho.' : 'Preencha os dados para criar um novo posto de trabalho.'}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="codigo">Código</Label>
              <Input
                id="codigo"
                placeholder="PT-XXX"
                value={formData.codigo}
                onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="nome">Nome do Posto *</Label>
              <Input
                id="nome"
                placeholder="Ex: Desenvolvedor Backend Pleno"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Filial *</Label>
              <Select value={formData.filial} onValueChange={(v) => setFormData({ ...formData, filial: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a filial" />
                </SelectTrigger>
                <SelectContent>
                  {FILIAIS.map(f => (
                    <SelectItem key={f} value={f}>{f}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Centro de Custo *</Label>
              <Select value={formData.centro_custo} onValueChange={(v) => setFormData({ ...formData, centro_custo: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o centro de custo" />
                </SelectTrigger>
                <SelectContent>
                  {CENTROS_CUSTO.map(cc => (
                    <SelectItem key={cc} value={cc}>{cc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Cargo *</Label>
              <Select value={formData.cargo} onValueChange={(v) => setFormData({ ...formData, cargo: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o cargo" />
                </SelectTrigger>
                <SelectContent>
                  {CARGOS.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tipo de Colaborador</Label>
              <Select value={formData.tipo_colaborador} onValueChange={(v) => setFormData({ ...formData, tipo_colaborador: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS_COLABORADOR.map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Turno</Label>
              <Select value={formData.turno} onValueChange={(v) => setFormData({ ...formData, turno: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TURNOS.map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vagas">Vagas Previstas</Label>
              <Input
                id="vagas"
                type="number"
                min="0"
                value={formData.vagas_previstas}
                onChange={(e) => setFormData({ ...formData, vagas_previstas: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
            <div className="space-y-0.5">
              <Label htmlFor="pcd">Vaga exclusiva para PcD</Label>
              <p className="text-sm text-muted-foreground">
                Marque se este posto é exclusivo para Pessoas com Deficiência
              </p>
            </div>
            <Switch
              id="pcd"
              checked={formData.pcd_exclusivo}
              onCheckedChange={(v) => setFormData({ ...formData, pcd_exclusivo: v })}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {isEditing ? 'Salvar Alterações' : 'Criar Posto'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
