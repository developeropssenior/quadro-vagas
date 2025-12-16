/**
 * Página de Gestão de Incidentes LGPD
 * Apenas DPO e RH Admin podem acessar
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { incidentService } from '@/services/supabase/incident.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, AlertTriangle, Plus } from 'lucide-react';
import { IncidentForm } from '@/components/lgpd/IncidentForm';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { Incident, IncidentSeverity } from '@/types/incident';

const SEVERITY_COLORS: Record<IncidentSeverity, string> = {
  LOW: 'bg-blue-100 text-blue-800',
  MEDIUM: 'bg-yellow-100 text-yellow-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-red-100 text-red-800',
};

const STATUS_LABELS: Record<string, string> = {
  DETECTED: 'Detectado',
  CONTAINED: 'Contido',
  INVESTIGATING: 'Investigando',
  RESOLVED: 'Resolvido',
  CLOSED: 'Fechado',
};

export default function Incidents() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    loadIncidents();
  }, []);

  const loadIncidents = async () => {
    setLoading(true);
    try {
      const data = await incidentService.list({ limit: 100 });
      setIncidents(data);
    } catch (error) {
      console.error('Erro ao carregar incidentes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    loadIncidents();
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-destructive" />
            <h1 className="text-3xl font-bold">Gestão de Incidentes LGPD</h1>
          </div>
          <p className="text-muted-foreground">
            Registro e acompanhamento de incidentes de segurança conforme LGPD
          </p>
        </div>

        <Dialog open={formOpen} onOpenChange={setFormOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Novo Incidente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Registrar Novo Incidente</DialogTitle>
              <DialogDescription>
                Preencha os dados do incidente de segurança. O DPO será notificado automaticamente.
              </DialogDescription>
            </DialogHeader>
            <IncidentForm onSuccess={handleFormSuccess} onCancel={() => setFormOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Incidentes Registrados</CardTitle>
          <CardDescription>
            Lista de todos os incidentes de segurança registrados no sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          {incidents.length === 0 ? (
            <Alert>
              <AlertDescription>Nenhum incidente registrado.</AlertDescription>
            </Alert>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Severidade</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Titulares</TableHead>
                    <TableHead>Notificações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incidents.map((incident) => (
                    <TableRow key={incident.id}>
                      <TableCell className="text-sm">
                        {new Date(incident.data_deteccao).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell>
                        <Badge className={SEVERITY_COLORS[incident.severity]}>
                          {incident.severity}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{STATUS_LABELS[incident.status]}</Badge>
                      </TableCell>
                      <TableCell className="max-w-md">
                        <p className="text-sm truncate">{incident.description}</p>
                      </TableCell>
                      <TableCell className="text-sm">{incident.titulares_afetados || 0}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1 text-xs">
                          {incident.notificacao_anpd && (
                            <Badge variant="outline" className="text-xs">
                              ANPD
                            </Badge>
                          )}
                          {incident.notificacao_titulares && (
                            <Badge variant="outline" className="text-xs">
                              Titulares
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

