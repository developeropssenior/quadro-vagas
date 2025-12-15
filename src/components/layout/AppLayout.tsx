import { useState } from "react";
import { Outlet, useSearchParams } from "react-router-dom";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchParams] = useSearchParams();
  
  // Verifica se o parâmetro hideSidebar está presente na URL
  const hideSidebar = searchParams.get("hideSidebar") === "true";

  return (
    <div className="min-h-screen flex w-full bg-background">
      {!hideSidebar && (
        <AppSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      )}
      
      <div className="flex-1 flex flex-col min-h-screen">
        <AppHeader 
          onMenuToggle={() => setSidebarOpen(true)} 
          hideMenuButton={hideSidebar}
        />
        
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
