/**
 * Slide-in: Histórico Completo de Atividades
 * Conforme PRD Parte 9 - Seção 4
 */

import { useState, useEffect } from "react";
import { format, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { X, RefreshCw, UserPlus, UserMinus, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface Activity {
  id: string;
  type: "admissao" | "desligamento" | "proposta_aprovada" | "proposta_rejeitada" | "normalizacao";
  data: Date;
  hora: string;
  descricao: string;
  usuario?: string;
  operacao?: "aumento" | "diminuicao";
}

interface ActivityHistorySlideInProps {
  isOpen: boolean;
  onClose: () => void;
}

const iconLabels = {
  admissao: "👤",
  desligamento: "👋",
  proposta_aprovada: "✅",
  proposta_rejeitada: "❌",
  normalizacao: "🔄",
};

// Mock data - substituir por chamada real à API
const mockAllActivities: Activity[] = Array.from({ length: 50 }, (_, i) => ({
  id: `act-${i + 1}`,
  type: ["admissao", "desligamento", "proposta_aprovada", "proposta_rejeitada", "normalizacao"][
    i % 5
  ] as Activity["type"],
  data: subDays(new Date(), Math.floor(i / 2)),
  hora: `${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 5) % 60).padStart(2, "0")}`,
  descricao: `Atividade ${i + 1} - Descrição detalhada da atividade realizada`,
  usuario: `Usuário ${i + 1}`,
  operacao: i % 2 === 0 ? "aumento" : "diminuicao",
}));

export function ActivityHistorySlideIn({ isOpen, onClose }: ActivityHistorySlideInProps) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<Activity[]>([]);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterUser, setFilterUser] = useState<string>("all");
  const [dateStart, setDateStart] = useState<string>(
    format(subDays(new Date(), 30), "yyyy-MM-dd")
  );
  const [dateEnd, setDateEnd] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Carregar atividades dos últimos 30 dias
  useEffect(() => {
    if (isOpen) {
      const thirtyDaysAgo = subDays(new Date(), 30);
      const filtered = mockAllActivities.filter(
        (act) => act.data >= thirtyDaysAgo && act.data <= new Date()
      );
      setActivities(filtered);
    }
  }, [isOpen]);

  // Aplicar filtros
  useEffect(() => {
    let filtered = [...activities];

    // Filtro por tipo
    if (filterType !== "all") {
      filtered = filtered.filter((act) => act.type === filterType);
    }

    // Filtro por usuário
    if (filterUser !== "all") {
      filtered = filtered.filter((act) => act.usuario === filterUser);
    }

    // Filtro por período
    filtered = filtered.filter((act) => {
      const actDate = format(act.data, "yyyy-MM-dd");
      return actDate >= dateStart && actDate <= dateEnd;
    });

    setFilteredActivities(filtered);
    setCurrentPage(1);
  }, [activities, filterType, filterUser, dateStart, dateEnd]);

  // Paginação
  const totalPages = Math.ceil(filteredActivities.length / itemsPerPage);
  const paginatedActivities = filteredActivities.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Lista de usuários únicos
  const uniqueUsers = Array.from(new Set(activities.map((act) => act.usuario).filter(Boolean)));

  const handleClearFilters = () => {
    setFilterType("all");
    setFilterUser("all");
    setDateStart(format(subDays(new Date(), 30), "yyyy-MM-dd"));
    setDateEnd(format(new Date(), "yyyy-MM-dd"));
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Histórico de Atividades</SheetTitle>
          <SheetDescription>
            Atividades dos últimos 30 dias
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          {/* Filtros */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger>
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="admissao">Admissões</SelectItem>
                <SelectItem value="desligamento">Desligamentos</SelectItem>
                <SelectItem value="proposta_aprovada">Propostas Aprovadas</SelectItem>
                <SelectItem value="proposta_rejeitada">Propostas Rejeitadas</SelectItem>
                <SelectItem value="normalizacao">Normalizações</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Input
                type="date"
                value={dateStart}
                onChange={(e) => setDateStart(e.target.value)}
                className="flex-1"
              />
              <Input
                type="date"
                value={dateEnd}
                onChange={(e) => setDateEnd(e.target.value)}
                className="flex-1"
              />
            </div>

            <Select value={filterUser} onValueChange={setFilterUser}>
              <SelectTrigger>
                <SelectValue placeholder="Usuário" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os usuários</SelectItem>
                {uniqueUsers.map((user) => (
                  <SelectItem key={user} value={user}>
                    {user}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button variant="outline" size="sm" onClick={handleClearFilters} className="w-full">
            <RefreshCw className="h-4 w-4 mr-2" />
            Limpar Filtros
          </Button>

          {/* Lista de Atividades */}
          <ScrollArea className="h-[calc(100vh-300px)]">
            {paginatedActivities.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-4xl mb-2 block">📭</span>
                <p className="text-sm text-muted-foreground">
                  Nenhuma atividade encontrada para os filtros aplicados
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Tente ajustar os filtros ou período
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {paginatedActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 text-sm p-3 rounded-lg border border-border hover:bg-muted/50"
                  >
                    <span className="text-lg">{iconLabels[activity.type]}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-muted-foreground">
                          {format(activity.data, "dd/MM/yyyy", { locale: ptBR })}
                        </span>
                        <span className="text-muted-foreground">|</span>
                        <span className="text-muted-foreground">{activity.hora}</span>
                        <span className="text-muted-foreground">|</span>
                        <span className="text-foreground">{activity.descricao}</span>
                        {activity.operacao && (
                          <span className="text-muted-foreground">
                            {activity.operacao === "aumento" ? "📈" : "📉"}
                          </span>
                        )}
                      </div>
                      {activity.usuario && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Por: {activity.usuario}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Paginação */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                « Anterior
              </Button>
              <span className="text-sm text-muted-foreground">
                Página {currentPage} de {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Próxima »
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

