/**
 * Timeline de Atividades Recentes
 * Exibe últimas 7 atividades conforme PRD Parte 9
 */

import { useState, useEffect } from "react";
import { UserPlus, UserMinus, CheckCircle, XCircle, RefreshCw, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ActivityHistorySlideIn } from "./ActivityHistorySlideIn";
import { Button } from "@/components/ui/button";

interface Activity {
  id: string;
  type: "admissao" | "desligamento" | "proposta_aprovada" | "proposta_rejeitada" | "normalizacao";
  data: Date;
  hora: string;
  descricao: string;
  operacao?: "aumento" | "diminuicao"; // Para indicar ↑ ou ↓
}

// Mock data - substituir por chamada real à API
const mockActivities: Activity[] = [
  {
    id: "1",
    type: "admissao",
    data: new Date(),
    hora: "14:35",
    descricao: "Admissão de João Carlos - Analista de Sistemas",
    operacao: "aumento",
  },
  {
    id: "2",
    type: "desligamento",
    data: new Date(Date.now() - 2 * 60 * 60 * 1000),
    hora: "10:20",
    descricao: "Desligamento de Maria Silva - Assistente Administrativo",
    operacao: "diminuicao",
  },
  {
    id: "3",
    type: "proposta_aprovada",
    data: new Date(Date.now() - 24 * 60 * 60 * 1000),
    hora: "16:45",
    descricao: "Proposta de Inclusão Aprovada - 5 vagas no RH",
    operacao: "aumento",
  },
  {
    id: "4",
    type: "proposta_rejeitada",
    data: new Date(Date.now() - 24 * 60 * 60 * 1000),
    hora: "09:15",
    descricao: "Proposta de Exclusão Rejeitada - TI",
  },
  {
    id: "5",
    type: "normalizacao",
    data: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    hora: "22:00",
    descricao: "Normalização Efetivo→Previsto - 12 postos afetados",
  },
];

const iconMap = {
  admissao: UserPlus,
  desligamento: UserMinus,
  proposta_aprovada: CheckCircle,
  proposta_rejeitada: XCircle,
  normalizacao: RefreshCw,
};

const iconLabels = {
  admissao: "👤",
  desligamento: "👋",
  proposta_aprovada: "✅",
  proposta_rejeitada: "❌",
  normalizacao: "🔄",
};

export function ActivityTimeline() {
  const [activities, setActivities] = useState<Activity[]>(mockActivities.slice(0, 7));
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Atualização automática a cada 5 minutos
  useEffect(() => {
    const interval = setInterval(() => {
      // TODO: Buscar atividades reais da API
      setActivities(mockActivities.slice(0, 7));
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  if (activities.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border shadow-sds-low animate-fade-in">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-foreground">Atividades Recentes</h3>
        </div>
        <div className="p-8 text-center">
          <span className="text-4xl mb-2 block">📭</span>
          <p className="text-sm text-muted-foreground">
            Nenhuma atividade recente registrada
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-card rounded-xl border border-border shadow-sds-low animate-fade-in">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-foreground">Atividades Recentes</h3>
        </div>
        
        <div className="p-4">
          <div className="space-y-3">
            {activities.map((activity) => {
              const Icon = iconMap[activity.type];
              const iconLabel = iconLabels[activity.type];
              
              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 text-sm"
                >
                  <span className="text-lg">{iconLabel}</span>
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
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="mt-4 pt-4 border-t border-border">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsHistoryOpen(true)}
              className="w-full justify-center text-muted-foreground hover:text-foreground"
            >
              Ver todas as atividades →
            </Button>
          </div>
        </div>
      </div>

      <ActivityHistorySlideIn
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />
    </>
  );
}
