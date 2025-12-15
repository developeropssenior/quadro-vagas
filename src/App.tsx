import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import QuadroLotacao from "./pages/QuadroLotacao";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Rota pública - dentro do AuthProvider */}
            <Route path="/auth" element={<Auth />} />
            
            {/* Rotas protegidas */}
            <Route element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }>
              <Route path="/" element={<Index />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/quadro" element={<QuadroLotacao />} />
              <Route path="/normalizacao" element={<PlaceholderPage title="Normalização" />} />
              <Route path="/propostas" element={<PlaceholderPage title="Propostas" />} />
              <Route path="/colaboradores" element={<PlaceholderPage title="Colaboradores" />} />
              <Route path="/analytics" element={<PlaceholderPage title="Analytics" />} />
              <Route path="/configuracoes" element={<PlaceholderPage title="Configurações" />} />
            </Route>
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

// Temporary placeholder for other pages
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-foreground mb-2">{title}</h1>
      <p className="text-muted-foreground">
        Este módulo será implementado nas próximas fases do desenvolvimento.
      </p>
    </div>
  );
}

export default App;
