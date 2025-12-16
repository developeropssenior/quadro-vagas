import { useState } from "react";
import { Outlet, useSearchParams } from "react-router-dom";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { AppFooter } from "./AppFooter";
import { GlobalFilters, type GlobalFiltersState } from "./GlobalFilters";

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const [globalFilters, setGlobalFilters] = useState<GlobalFiltersState>({});
  
  // Verifica se o parâmetro hideSidebar está presente na URL
  const hideSidebar = searchParams.get("hideSidebar") === "true";

  return (
    <div className="min-h-screen flex w-full bg-[#F8F9FA]">
      {!hideSidebar && (
        <AppSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      )}
      
      <div className="flex-1 flex flex-col min-h-screen">
        <AppHeader 
          onMenuToggle={() => setSidebarOpen(true)} 
          hideMenuButton={hideSidebar}
          globalFilters={globalFilters}
          onGlobalFiltersChange={setGlobalFilters}
        />
        
        {/* Filtros Globais Mobile - Abaixo do Header */}
        <div className="lg:hidden border-b border-[#E0E0E0] bg-white px-4 py-3">
          <GlobalFilters
            filters={globalFilters}
            onFiltersChange={setGlobalFilters}
          />
        </div>
        
        <main className="flex-1 p-4 lg:p-6 overflow-auto bg-[#F8F9FA]">
          <Outlet />
        </main>
        
        <AppFooter />
      </div>
    </div>
  );
}
