import { FileEdit, UserPlus, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Activity {
  id: string;
  type: "edit" | "create" | "approve" | "reject" | "pending";
  title: string;
  description: string;
  user: string;
  time: string;
}

const activities: Activity[] = [
  {
    id: "1",
    type: "approve",
    title: "Proposta aprovada",
    description: "Proposta #1234 - Aumento de vagas DEV001",
    user: "Carlos Mendes",
    time: "Há 5 minutos",
  },
  {
    id: "2",
    type: "edit",
    title: "Quadro atualizado",
    description: "DEV002 - Vagas alteradas de 5 para 7",
    user: "Maria Silva",
    time: "Há 1 hora",
  },
  {
    id: "3",
    type: "create",
    title: "Novo posto criado",
    description: "GER003 - Gerente de Projetos III",
    user: "Ana Paula",
    time: "Há 2 horas",
  },
  {
    id: "4",
    type: "pending",
    title: "Aguardando aprovação",
    description: "Proposta #1235 - Transferência de vagas",
    user: "João Costa",
    time: "Há 3 horas",
  },
  {
    id: "5",
    type: "reject",
    title: "Proposta rejeitada",
    description: "Proposta #1230 - Exclusão de posto GER001",
    user: "Diretor TI",
    time: "Há 5 horas",
  },
];

const iconMap = {
  edit: FileEdit,
  create: UserPlus,
  approve: CheckCircle,
  reject: AlertCircle,
  pending: Clock,
};

const colorMap = {
  edit: "bg-info text-info-foreground",
  create: "bg-success text-success-foreground",
  approve: "bg-success text-success-foreground",
  reject: "bg-danger text-danger-foreground",
  pending: "bg-warning text-warning-foreground",
};

export function ActivityTimeline() {
  return (
    <div className="bg-card rounded-xl border border-border shadow-sds-low animate-fade-in">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-foreground">Atividades Recentes</h3>
      </div>
      
      <div className="p-4">
        <div className="space-y-4">
          {activities.map((activity, index) => {
            const Icon = iconMap[activity.type];
            return (
              <div
                key={activity.id}
                className="flex gap-3 animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="relative">
                  <div
                    className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center",
                      colorMap[activity.type]
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  {index < activities.length - 1 && (
                    <div className="absolute top-8 left-1/2 -translate-x-1/2 w-0.5 h-full bg-border" />
                  )}
                </div>
                
                <div className="flex-1 pb-4">
                  <p className="text-sm font-medium text-foreground">
                    {activity.title}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {activity.description}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">
                      {activity.user}
                    </span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">
                      {activity.time}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
