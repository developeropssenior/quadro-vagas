import { Plus, FileText, RefreshCw, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export function QuickActions() {
  return (
    <div className="bg-card rounded-xl border border-border p-4 shadow-sds-low animate-fade-in">
      <h3 className="font-semibold text-foreground mb-4">Ações Rápidas</h3>
      
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          className="h-auto flex-col gap-2 p-4 hover:bg-accent hover:text-accent-foreground hover:border-primary/30"
        >
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Plus className="h-5 w-5 text-primary" />
          </div>
          <span className="text-sm font-medium">Nova Proposta</span>
        </Button>
        
        <Button
          variant="outline"
          className="h-auto flex-col gap-2 p-4 hover:bg-accent hover:text-accent-foreground hover:border-primary/30"
        >
          <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
            <FileText className="h-5 w-5 text-success" />
          </div>
          <span className="text-sm font-medium">Ver Quadro</span>
        </Button>
        
        <Button
          variant="outline"
          className="h-auto flex-col gap-2 p-4 hover:bg-accent hover:text-accent-foreground hover:border-primary/30"
        >
          <div className="h-10 w-10 rounded-lg bg-info/10 flex items-center justify-center">
            <RefreshCw className="h-5 w-5 text-info" />
          </div>
          <span className="text-sm font-medium">Normalizar</span>
        </Button>
        
        <Button
          variant="outline"
          className="h-auto flex-col gap-2 p-4 hover:bg-accent hover:text-accent-foreground hover:border-primary/30"
        >
          <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
            <Download className="h-5 w-5 text-warning" />
          </div>
          <span className="text-sm font-medium">Exportar</span>
        </Button>
      </div>
    </div>
  );
}
