import { Search, ChevronDown, Menu, LogOut, User, Settings, Shield, Briefcase, Lock } from "lucide-react";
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
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { GlobalFilters, type GlobalFiltersState } from "./GlobalFilters";
import { useState } from "react";

interface AppHeaderProps {
  onMenuToggle: () => void;
  hideMenuButton?: boolean;
  globalFilters?: GlobalFiltersState;
  onGlobalFiltersChange?: (filters: GlobalFiltersState) => void;
}

// Mapeamento de rotas para títulos
const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/dashboard': 'Dashboard',
  '/quadro': 'Quadro de Lotação',
  '/normalizacao': 'Normalização',
  '/propostas': 'Propostas',
  '/analytics': 'Analytics',
  '/lgpd/titular': 'Portal do Titular',
  '/configuracoes': 'Configurações',
};

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  rh_admin: { label: 'RH Admin', color: 'bg-danger text-danger-foreground' },
  gerente: { label: 'Gerente', color: 'bg-warning text-warning-foreground' },
  coordenador: { label: 'Coordenador', color: 'bg-primary text-primary-foreground' },
  analista_rh: { label: 'Analista RH', color: 'bg-success text-success-foreground' },
};

export function AppHeader({ 
  onMenuToggle, 
  hideMenuButton = false,
  globalFilters: externalFilters,
  onGlobalFiltersChange,
}: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [localFilters, setLocalFilters] = useState<GlobalFiltersState>({});
  
  const globalFilters = externalFilters || localFilters;
  const handleFiltersChange = (filters: GlobalFiltersState) => {
    if (externalFilters) {
      onGlobalFiltersChange?.(filters);
    } else {
      setLocalFilters(filters);
    }
  };

  // Obter título da página atual
  const pageTitle = ROUTE_TITLES[location.pathname] || 'Dashboard';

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
    <header className="h-14 md:h-16 border-b border-border bg-white flex items-center justify-between px-2 md:px-4 lg:px-6 sticky top-0 z-40">
      {/* Esquerda: Logo + Título */}
      <div className="flex items-center gap-3 min-w-0 flex-shrink">
        {!hideMenuButton && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuToggle}
            className="lg:hidden h-9 w-9"
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        
        {/* Logo */}
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <Briefcase className="h-5 w-5 text-primary-foreground" />
        </div>
        
        {/* Título */}
        <h2 className="text-lg md:text-xl font-bold text-[#333333] truncate">
          {pageTitle}
        </h2>
      </div>

      {/* Centro: Filtros Globais (desktop) */}
      <div className="hidden lg:flex items-center flex-1 justify-center px-4">
        <GlobalFilters
          filters={globalFilters}
          onFiltersChange={handleFiltersChange}
        />
      </div>

      {/* Direita: Badge + Notificações + Menu Usuário */}
      <div className="flex items-center gap-2 lg:gap-4 flex-shrink-0">
        {/* Platform X Badge */}
        <Badge variant="outline" className="hidden sm:flex gap-1 text-xs">
          <Shield className="h-3 w-3" />
          Platform X
        </Badge>

        {/* Notifications */}
        <NotificationCenter />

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
            <DropdownMenuItem onClick={() => navigate('/lgpd/titular')}>
              <Lock className="mr-2 h-4 w-4" />
              Portal do Titular (LGPD)
            </DropdownMenuItem>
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
