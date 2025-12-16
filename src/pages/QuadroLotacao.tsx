import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Search, 
  Plus, 
  Filter, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye,
  Building2,
  Users,
  Briefcase,
  Clock,
  Download,
  FileSpreadsheet,
  Accessibility,
  AlertTriangle,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { PostoFormDialog } from '@/components/quadro/PostoFormDialog';
import { PostoDetalhesDialog } from '@/components/quadro/PostoDetalhesDialog';
import { ReservasTab } from '@/components/quadro/ReservasTab';
import { FuncoesTab } from '@/components/quadro/FuncoesTab';
import { ManutencaoTab } from '@/components/quadro/ManutencaoTab';
import { DefinicoesTab } from '@/components/quadro/DefinicoesTab';

// Dados mockados para demonstração
const MOCK_POSTOS = [
  {
    id: '1',
    codigo: 'PT-001',
    nome: 'Desenvolvedor Backend Pleno',
    filial: 'Matriz São Paulo',
    centro_custo: 'Tecnologia da Informação',
    cargo: 'Desenvolvedor Backend',
    tipo_colaborador: 'CLT',
    turno: 'Diurno',
    pcd_exclusivo: false,
    vagas_previstas: 5,
    vagas_efetivas: 4,
    vagas_reservadas: 1,
    ativo: true,
  },
  {
    id: '2',
    codigo: 'PT-002',
    nome: 'Analista de RH Sênior',
    filial: 'Matriz São Paulo',
    centro_custo: 'Recursos Humanos',
    cargo: 'Analista de RH',
    tipo_colaborador: 'CLT',
    turno: 'Diurno',
    pcd_exclusivo: false,
    vagas_previstas: 3,
    vagas_efetivas: 3,
    vagas_reservadas: 0,
    ativo: true,
  },
  {
    id: '3',
    codigo: 'PT-003',
    nome: 'Auxiliar Administrativo - PcD',
    filial: 'Filial Rio de Janeiro',
    centro_custo: 'Administrativo',
    cargo: 'Auxiliar Administrativo',
    tipo_colaborador: 'CLT',
    turno: 'Diurno',
    pcd_exclusivo: true,
    vagas_previstas: 2,
    vagas_efetivas: 1,
    vagas_reservadas: 1,
    ativo: true,
  },
  {
    id: '4',
    codigo: 'PT-004',
    nome: 'Gerente de Projetos',
    filial: 'Matriz São Paulo',
    centro_custo: 'PMO',
    cargo: 'Gerente de Projetos',
    tipo_colaborador: 'CLT',
    turno: 'Flexível',
    pcd_exclusivo: false,
    vagas_previstas: 2,
    vagas_efetivas: 2,
    vagas_reservadas: 0,
    ativo: true,
  },
  {
    id: '5',
    codigo: 'PT-005',
    nome: 'Operador de Produção - Noturno',
    filial: 'Filial Campinas',
    centro_custo: 'Produção',
    cargo: 'Operador de Produção',
    tipo_colaborador: 'CLT',
    turno: 'Noturno',
    pcd_exclusivo: false,
    vagas_previstas: 10,
    vagas_efetivas: 7,
    vagas_reservadas: 2,
    ativo: true,
  },
  {
    id: '6',
    codigo: 'PT-006',
    nome: 'Estagiário de Marketing',
    filial: 'Matriz São Paulo',
    centro_custo: 'Marketing',
    cargo: 'Estagiário',
    tipo_colaborador: 'Estágio',
    turno: 'Diurno',
    pcd_exclusivo: false,
    vagas_previstas: 4,
    vagas_efetivas: 2,
    vagas_reservadas: 0,
    ativo: true,
  },
];

const FILIAIS = ['Todas', 'Matriz São Paulo', 'Filial Rio de Janeiro', 'Filial Campinas'];
const CENTROS_CUSTO = ['Todos', 'Tecnologia da Informação', 'Recursos Humanos', 'Administrativo', 'PMO', 'Produção', 'Marketing'];

export default function QuadroLotacao() {
  const { isRHStaff } = useAuth();
  const [activeTab, setActiveTab] = useState('manutencao');
  const [searchTerm, setSearchTerm] = useState('');
  const [filialFilter, setFilialFilter] = useState('Todas');
  const [ccFilter, setCcFilter] = useState('Todos');
  const [showOnlyPcd, setShowOnlyPcd] = useState(false);
  const [selectedPosto, setSelectedPosto] = useState<typeof MOCK_POSTOS[0] | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetalhesOpen, setIsDetalhesOpen] = useState(false);
  const [editingPosto, setEditingPosto] = useState<typeof MOCK_POSTOS[0] | null>(null);

  // Filtrar postos
  const filteredPostos = MOCK_POSTOS.filter(posto => {
    const matchesSearch = posto.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         posto.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         posto.cargo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilial = filialFilter === 'Todas' || posto.filial === filialFilter;
    const matchesCC = ccFilter === 'Todos' || posto.centro_custo === ccFilter;
    const matchesPcd = !showOnlyPcd || posto.pcd_exclusivo;
    
    return matchesSearch && matchesFilial && matchesCC && matchesPcd;
  });

  // Calcular totais
  const totals = filteredPostos.reduce((acc, posto) => ({
    previstas: acc.previstas + posto.vagas_previstas,
    efetivas: acc.efetivas + posto.vagas_efetivas,
    reservadas: acc.reservadas + posto.vagas_reservadas,
    abertas: acc.abertas + (posto.vagas_previstas - posto.vagas_efetivas - posto.vagas_reservadas),
  }), { previstas: 0, efetivas: 0, reservadas: 0, abertas: 0 });

  const getStatusBadge = (posto: typeof MOCK_POSTOS[0]) => {
    const disponivel = posto.vagas_previstas - posto.vagas_efetivas - posto.vagas_reservadas;
    if (disponivel < 0) {
      return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Excedido</Badge>;
    }
    if (disponivel === 0) {
      return <Badge className="bg-success text-success-foreground gap-1"><CheckCircle2 className="h-3 w-3" />Completo</Badge>;
    }
    if (posto.vagas_reservadas > 0) {
      return <Badge className="bg-warning text-warning-foreground gap-1"><Clock className="h-3 w-3" />Em Seleção</Badge>;
    }
    return <Badge variant="outline" className="gap-1"><AlertTriangle className="h-3 w-3" />Vagas Abertas</Badge>;
  };

  const handleEdit = (posto: typeof MOCK_POSTOS[0]) => {
    setEditingPosto(posto);
    setIsFormOpen(true);
  };

  const handleView = (posto: typeof MOCK_POSTOS[0]) => {
    setSelectedPosto(posto);
    setIsDetalhesOpen(true);
  };

  const handleNewPosto = () => {
    setEditingPosto(null);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Quadro de Lotação</h1>
          <p className="text-muted-foreground">
            Gerenciamento de postos de trabalho e vagas
          </p>
        </div>
        {isRHStaff() && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
            <Button size="sm" onClick={handleNewPosto}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Posto
            </Button>
          </div>
        )}
      </div>

      {/* Resumo Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Vagas Previstas</p>
                <p className="text-2xl font-bold">{totals.previstas}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Vagas Ocupadas</p>
                <p className="text-2xl font-bold">{totals.efetivas}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Em Seleção</p>
                <p className="text-2xl font-bold">{totals.reservadas}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-danger/10 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-danger" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Vagas Abertas</p>
                <p className="text-2xl font-bold">{totals.abertas}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="manutencao">Manutenção do Quadro</TabsTrigger>
          <TabsTrigger value="reservas">Reservas</TabsTrigger>
          <TabsTrigger value="funcoes">Funções</TabsTrigger>
          <TabsTrigger value="definicoes">Definições por Usuário</TabsTrigger>
        </TabsList>

        <TabsContent value="manutencao" className="space-y-4">
          <ManutencaoTab />
        </TabsContent>

        <TabsContent value="reservas">
          <ReservasTab />
        </TabsContent>

        <TabsContent value="funcoes">
          <FuncoesTab />
        </TabsContent>

        <TabsContent value="definicoes">
          <DefinicoesTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
