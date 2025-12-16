/**
 * Tab de Aprovação de Propostas
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { usePendentesAprovacao } from '@/hooks/usePendentesAprovacao';
import { PropostaDetalhesDialog } from './PropostaDetalhesDialog';
import { AprovacaoDialog } from './AprovacaoDialog';
import { Eye, CheckCircle2, Search } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import type { TipoProposta, NivelAprovacao } from '@/types';

const tipoLabels: Record<TipoProposta, string> = {
  inclusao: 'Inclusão',
  alteracao: 'Alteração',
  exclusao: 'Exclusão',
  transferencia: 'Transferência',
};

export function AprovacaoTab() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [tipoFilter, setTipoFilter] = useState<string>('all');
  const [selectedPropostaId, setSelectedPropostaId] = useState<string | null>(null);
  const [isDetalhesOpen, setIsDetalhesOpen] = useState(false);
  const [isAprovacaoOpen, setIsAprovacaoOpen] = useState(false);
  const [aprovacaoPropostaId, setAprovacaoPropostaId] = useState<string | null>(null);
  const [aprovacaoNivel, setAprovacaoNivel] = useState<NivelAprovacao>('nivel_1');

  const { data: pendentes, isLoading } = usePendentesAprovacao();

  // Filtrar propostas
  const filteredPendentes = pendentes?.filter((proposta) => {
    if (searchTerm && !proposta.descricao.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    if (tipoFilter !== 'all' && proposta.tipo !== tipoFilter) {
      return false;
    }
    return true;
  });

  const handleView = (id: string) => {
    setSelectedPropostaId(id);
    setIsDetalhesOpen(true);
  };

  const handleAprovar = (id: string, nivel: NivelAprovacao) => {
    setAprovacaoPropostaId(id);
    setAprovacaoNivel(nivel);
    setIsAprovacaoOpen(true);
  };

  // Determinar nível atual da proposta
  const getNivelAtual = (status: string): NivelAprovacao => {
    if (status === 'nivel_1') return 'nivel_1';
    if (status === 'nivel_2') return 'nivel_2';
    if (status === 'nivel_3') return 'nivel_3';
    return 'nivel_1';
  };

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-1 gap-2 flex-wrap">
          <Select value={tipoFilter} onValueChange={setTipoFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Tipos</SelectItem>
              {Object.entries(tipoLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar propostas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Proposta</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Solicitante</TableHead>
              <TableHead>Data Requisição</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : !filteredPendentes || filteredPendentes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  Nenhuma proposta pendente de aprovação
                </TableCell>
              </TableRow>
            ) : (
              filteredPendentes.map((proposta) => {
                const nivelAtual = getNivelAtual(proposta.status);

                return (
                  <TableRow key={proposta.id}>
                    <TableCell className="font-medium">#{proposta.numero}</TableCell>
                    <TableCell>{tipoLabels[proposta.tipo]}</TableCell>
                    <TableCell className="max-w-xs truncate">{proposta.descricao}</TableCell>
                    <TableCell>
                      {proposta.solicitante?.email || 'N/A'}
                    </TableCell>
                    <TableCell>
                      {proposta.data_envio
                        ? format(new Date(proposta.data_envio), 'dd/MM/yyyy', { locale: ptBR })
                        : format(new Date(proposta.created_at), 'dd/MM/yyyy', { locale: ptBR })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleView(proposta.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleAprovar(proposta.id, nivelAtual)}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Aprovar
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Dialogs */}
      <PropostaDetalhesDialog
        open={isDetalhesOpen}
        onOpenChange={setIsDetalhesOpen}
        propostaId={selectedPropostaId}
      />

      <AprovacaoDialog
        open={isAprovacaoOpen}
        onOpenChange={setIsAprovacaoOpen}
        propostaId={aprovacaoPropostaId}
        nivel={aprovacaoNivel}
        onSuccess={() => {
          setIsAprovacaoOpen(false);
          setAprovacaoPropostaId(null);
        }}
      />
    </div>
  );
}

