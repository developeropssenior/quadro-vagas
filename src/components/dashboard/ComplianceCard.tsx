import { ShieldCheck, Users, AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ComplianceData {
  category: string;
  current: number;
  required: number;
  percentage: number;
  status: "compliant" | "warning" | "critical";
}

const complianceData: ComplianceData[] = [
  {
    category: "PcD - Filial SP",
    current: 45,
    required: 42,
    percentage: 107,
    status: "compliant",
  },
  {
    category: "PcD - Filial RJ",
    current: 18,
    required: 20,
    percentage: 90,
    status: "warning",
  },
  {
    category: "PcD - Matriz",
    current: 8,
    required: 15,
    percentage: 53,
    status: "critical",
  },
];

const statusStyles = {
  compliant: {
    bg: "bg-success",
    text: "text-success",
    label: "Conforme",
  },
  warning: {
    bg: "bg-warning",
    text: "text-warning",
    label: "Atenção",
  },
  critical: {
    bg: "bg-danger",
    text: "text-danger",
    label: "Crítico",
  },
};

export function ComplianceCard() {
  return (
    <div className="bg-card rounded-xl border border-border shadow-sds-low animate-fade-in">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Conformidade PcD</h3>
            <p className="text-xs text-muted-foreground">Lei 8.213/91</p>
          </div>
        </div>
      </div>
      
      <div className="p-4 space-y-4">
        {complianceData.map((item, index) => {
          const style = statusStyles[item.status];
          return (
            <div
              key={item.category}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">
                  {item.category}
                </span>
                <span className={cn("text-sm font-semibold", style.text)}>
                  {item.percentage}%
                </span>
              </div>
              
              <div className="relative">
                <Progress 
                  value={Math.min(item.percentage, 100)} 
                  className="h-2"
                />
                <div
                  className={cn(
                    "absolute top-0 left-0 h-2 rounded-full transition-all",
                    style.bg
                  )}
                  style={{ width: `${Math.min(item.percentage, 100)}%` }}
                />
              </div>
              
              <div className="flex items-center justify-between mt-1">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="h-3 w-3" />
                  <span>
                    {item.current}/{item.required} colaboradores
                  </span>
                </div>
                <span
                  className={cn(
                    "text-xs font-medium px-2 py-0.5 rounded-full",
                    item.status === "compliant" && "bg-success/10 text-success",
                    item.status === "warning" && "bg-warning/10 text-warning",
                    item.status === "critical" && "bg-danger/10 text-danger"
                  )}
                >
                  {item.status === "compliant" && "✓ "}
                  {item.status === "warning" && "⚠ "}
                  {item.status === "critical" && "✕ "}
                  {style.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
