import { Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Proposal {
  id: string;
  title: string;
  type: string;
  requester: string;
  level: number;
  daysOpen: number;
}

const proposals: Proposal[] = [
  {
    id: "1235",
    title: "Transferência de 2 vagas",
    type: "Transferência",
    requester: "João Costa",
    level: 2,
    daysOpen: 2,
  },
  {
    id: "1236",
    title: "Aumento DEV003 para 8 vagas",
    type: "Alteração",
    requester: "Paula Santos",
    level: 1,
    daysOpen: 1,
  },
  {
    id: "1237",
    title: "Novo posto Analista QA",
    type: "Inclusão",
    requester: "Ricardo Lima",
    level: 3,
    daysOpen: 5,
  },
];

export function PendingApprovals() {
  return (
    <div className="bg-card rounded-xl border border-border shadow-sds-low animate-fade-in">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-foreground">Aguardando Aprovação</h3>
          <Badge variant="secondary" className="bg-warning/10 text-warning">
            {proposals.length}
          </Badge>
        </div>
        <Button variant="ghost" size="sm" className="text-primary">
          Ver todas
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
      
      <div className="divide-y divide-border">
        {proposals.map((proposal, index) => (
          <div
            key={proposal.id}
            className="p-4 hover:bg-muted/50 transition-colors animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-foreground truncate">
                    #{proposal.id} - {proposal.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="text-xs">
                    {proposal.type}
                  </Badge>
                  <span>•</span>
                  <span>{proposal.requester}</span>
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-1">
                <Badge
                  variant="outline"
                  className="bg-primary/10 text-primary border-primary/20"
                >
                  Nível {proposal.level}
                </Badge>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>{proposal.daysOpen}d</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
