import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Loader2 } from "lucide-react";

// Lazy load routes for better performance
const Index = lazy(() => import("./pages/Index"));
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const QuadroLotacao = lazy(() => import("./pages/QuadroLotacao"));
const Normalizacao = lazy(() => import("./pages/Normalizacao"));
const Propostas = lazy(() => import("./pages/Propostas"));
const Analytics = lazy(() => import("./pages/Analytics"));
const LGPDTitular = lazy(() => import("./pages/LGPDTitular"));
const Incidents = lazy(() => import("./pages/Incidents"));
const ROPA = lazy(() => import("./pages/ROPA"));
const ComplianceChecklist = lazy(() => import("./pages/ComplianceChecklist"));
const LGPDTraining = lazy(() => import("./pages/LGPDTraining"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfUse = lazy(() => import("./pages/TermsOfUse"));
const Configuracoes = lazy(() => import("./pages/Configuracoes"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Optimized QueryClient configuration with better cache settings
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes - data is fresh for 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes - cache garbage collection (formerly cacheTime)
      refetchOnWindowFocus: false, // Don't refetch on window focus
      retry: 1, // Retry failed requests once
      refetchOnMount: true, // Refetch on mount if data is stale
    },
  },
});

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
      <p className="text-muted-foreground">Carregando...</p>
    </div>
  </div>
);

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <AuthProvider>
            <Suspense fallback={<PageLoader />}>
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
                  <Route path="/normalizacao" element={<Normalizacao />} />
                  <Route path="/propostas" element={<Propostas />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/lgpd/titular" element={<LGPDTitular />} />
                  <Route path="/lgpd/incidents" element={<Incidents />} />
                  <Route path="/lgpd/ropa" element={<ROPA />} />
                  <Route path="/lgpd/checklist" element={<ComplianceChecklist />} />
                  <Route path="/lgpd/training" element={<LGPDTraining />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/terms-of-use" element={<TermsOfUse />} />
                  <Route path="/configuracoes" element={<Configuracoes />} />
                </Route>
                
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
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
