import { NavLink } from "@/components/NavLink";
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Settings,
  Grid3X3,
  RefreshCw,
  Briefcase,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    href: "/",
  },
  {
    title: "Quadro de Lotação",
    icon: Grid3X3,
    href: "/quadro",
  },
  {
    title: "Normalização",
    icon: RefreshCw,
    href: "/normalizacao",
  },
  {
    title: "Propostas",
    icon: FileText,
    href: "/propostas",
  },
  {
    title: "Analytics",
    icon: BarChart3,
    href: "/analytics",
  },
];

const bottomItems = [
  {
    title: "Configurações",
    icon: Settings,
    href: "/configuracoes",
  },
];

export function AppSidebar({ isOpen, onClose }: AppSidebarProps) {
  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar - SDS Light Theme */}
      <aside
        className={cn(
          "fixed lg:sticky top-0 left-0 z-50 h-screen w-[250px] bg-[#F8F9FA] flex flex-col transition-transform duration-300 lg:translate-x-0 border-r border-[#E0E0E0]",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#E0E0E0]">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Briefcase className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-[#333333] text-sm">
                Senior X
              </span>
              <span className="text-xs text-[#6C757D]">
                Quadro de Lotação
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="lg:hidden text-[#333333] hover:bg-[#F0F0F0]"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Navigation - SDS Style */}
        <nav className="flex-1 py-4 px-0 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-[#333333] transition-all duration-200 relative",
                  "hover:bg-[#F0F0F0]",
                  "text-sm font-semibold"
                )}
                activeClassName="bg-[#E8F4FF] border-l-4 border-l-[#1E90FF] pl-[12px] [&>svg]:text-[#1E90FF]"
                onClick={onClose}
              >
                <Icon className="h-6 w-6 flex-shrink-0 text-[#6C757D]" />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom items - SDS Style */}
        <div className="py-4 px-0 border-t border-[#E0E0E0]">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-[#333333] transition-all duration-200 relative",
                  "hover:bg-[#F0F0F0]",
                  "text-sm font-semibold"
                )}
                activeClassName="bg-[#E8F4FF] border-l-4 border-l-[#1E90FF] pl-[12px] [&>svg]:text-[#1E90FF]"
                onClick={onClose}
              >
                <Icon className="h-6 w-6 flex-shrink-0 text-[#6C757D]" />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E0E0E0]">
          <div className="text-xs text-[#6C757D] text-center">
            v1.0.0 • © 2025 Senior X
          </div>
        </div>
      </aside>
    </>
  );
}
