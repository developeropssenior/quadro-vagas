import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Building2, 
  Briefcase, 
  Clock, 
  Users, 
  Accessibility,
  Calendar,
  FileText,
  MapPin
} from 'lucide-react';

interface PostoDetalhesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  posto: {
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
    vagas_efetivas: number;
    vagas_reservadas: number;
    ativo: boolean;
  } | null;
}

export function PostoDetalhesDialog({ open, onOpenChange, posto }: PostoDetalhesDialogProps) {
  if (!posto) return null;

  const vagasAbertas = posto.vagas_previstas - posto.vagas_efetivas - posto.vagas_reservadas;
  const ocupacao = posto.vagas_previstas > 0 
    ? Math.round((posto.vagas_efetivas / posto.vagas_previstas) * 100) 
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Briefcase className="h-6 w-6 text-primary" />
            </div>
            <div>
              <DialogTitle>{posto.nome}</DialogTitle>
              <p className="text-sm text-muted-foreground font-mono">{posto.codigo}</p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status e Badges */}
          <div className="flex flex-wrap gap-2">
            <Badge variant={posto.ativo ? "default" : "secondary"}>
              {posto.ativo ? 'Ativo' : 'Inativo'}
            </Badge>
            <Badge variant="outline">{posto.tipo_colaborador}</Badge>
            {posto.pcd_exclusivo && (
              <Badge className="bg-primary/10 text-primary">
                <Accessibility className="h-3 w-3 mr-1" />
                PcD Exclusivo
              </Badge>
            )}
          </div>

          <Separator />

          {/* Informações Organizacionais */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Building2 className="h-4 w-4" />
                <span className="text-xs uppercase tracking-wide">Filial</span>
              </div>
              <p className="font-medium">{posto.filial}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span className="text-xs uppercase tracking-wide">Centro de Custo</span>
              </div>
              <p className="font-medium">{posto.centro_custo}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Briefcase className="h-4 w-4" />
                <span className="text-xs uppercase tracking-wide">Cargo</span>
              </div>
              <p className="font-medium">{posto.cargo}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="text-xs uppercase tracking-wide">Turno</span>
              </div>
              <p className="font-medium">{posto.turno}</p>
            </div>
          </div>

          <Separator />

          {/* Vagas */}
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Controle de Vagas
            </h4>
            <div className="grid grid-cols-4 gap-3">
              <div className="text-center p-3 rounded-lg bg-primary/10">
                <p className="text-2xl font-bold text-primary">{posto.vagas_previstas}</p>
                <p className="text-xs text-muted-foreground">Previstas</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-success/10">
                <p className="text-2xl font-bold text-success">{posto.vagas_efetivas}</p>
                <p className="text-xs text-muted-foreground">Ocupadas</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-warning/10">
                <p className="text-2xl font-bold text-warning">{posto.vagas_reservadas}</p>
                <p className="text-xs text-muted-foreground">Reservadas</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-danger/10">
                <p className="text-2xl font-bold text-danger">{vagasAbertas}</p>
                <p className="text-xs text-muted-foreground">Abertas</p>
              </div>
            </div>

            {/* Barra de progresso */}
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Taxa de Ocupação</span>
                <span className="font-medium">{ocupacao}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${Math.min(ocupacao, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
