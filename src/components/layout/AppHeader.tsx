import { Bell, Search, ChevronDown, Menu, LogOut, User, Settings, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface AppHeaderProps {
  onMenuToggle: () => void;
  hideMenuButton?: boolean;
}

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  rh_admin: { label: 'RH Admin', color: 'bg-danger text-danger-foreground' },
  gerente: { label: 'Gerente', color: 'bg-warning text-warning-foreground' },
  coordenador: { label: 'Coordenador', color: 'bg-primary text-primary-foreground' },
  analista_rh: { label: 'Analista RH', color: 'bg-success text-success-foreground' },
};

export function AppHeader({ onMenuToggle, hideMenuButton = false }: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    toast.success("Logout realizado com sucesso!");
    navigate("/auth");
  };

  // Get user initials
  const getInitials = (name: string | undefined) => {
    if (!name) return "U";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const primaryRole = user?.roles?.[0];
  const roleInfo = primaryRole ? ROLE_LABELS[primaryRole] : null;

  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-4 lg:px-6 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        {!hideMenuButton && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuToggle}
            className="lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        
        <div className="hidden md:flex items-center gap-2 bg-secondary/50 rounded-lg px-3 py-2 w-64 lg:w-80">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar postos, colaboradores..."
            className="border-0 bg-transparent h-auto p-0 focus-visible:ring-0 placeholder:text-muted-foreground/70"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        {/* Platform X Badge */}
        <Badge variant="outline" className="hidden sm:flex gap-1 text-xs">
          <Shield className="h-3 w-3" />
          Platform X
        </Badge>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-danger text-danger-foreground">
                3
              </Badge>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="px-3 py-2 border-b">
              <h4 className="font-semibold">Notificações</h4>
            </div>
            <DropdownMenuItem className="flex flex-col items-start gap-1 py-3">
              <span className="font-medium text-sm">Proposta aprovada</span>
              <span className="text-xs text-muted-foreground">
                Proposta #1234 foi aprovada pelo Nível 2
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex flex-col items-start gap-1 py-3">
              <span className="font-medium text-sm">Normalização concluída</span>
              <span className="text-xs text-muted-foreground">
                Quadro efetivo sincronizado com RH
              </span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-center text-primary">
              Ver todas
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 px-2">
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                <span className="text-sm font-semibold text-primary-foreground">
                  {getInitials(user?.nome_completo)}
                </span>
              </div>
              <div className="hidden lg:flex flex-col items-start">
                <span className="text-sm font-medium truncate max-w-[120px]">
                  {user?.nome_completo || "Usuário"}
                </span>
                {roleInfo && (
                  <Badge className={`${roleInfo.color} text-xs h-5`}>
                    {roleInfo.label}
                  </Badge>
                )}
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground hidden lg:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5 border-b mb-1">
              <p className="text-sm font-medium">{user?.nome_completo}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
              {roleInfo && (
                <Badge className={`${roleInfo.color} mt-1`}>
                  {roleInfo.label}
                </Badge>
              )}
            </div>
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              Meu Perfil
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              Configurações
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-danger" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
