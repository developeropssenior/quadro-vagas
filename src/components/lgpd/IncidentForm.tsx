/**
 * IncidentForm - Formulário de criação/edição de incidente LGPD
 */

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { incidentService } from '@/services/supabase/incident.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import type { IncidentSeverity, CreateIncidentInput } from '@/types/incident';

interface IncidentFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function IncidentForm({ onSuccess, onCancel }: IncidentFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateIncidentInput>({
    severity: 'LOW',
    description: '',
    affected_data: [],
    titulares_afetados: 0,
    medidas_tomadas: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id) {
      toast({
        title: 'Erro',
        description: 'Usuário não autenticado',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.description || formData.description.trim().length < 10) {
      toast({
        title: 'Descrição obrigatória',
        description: 'A descrição deve ter no mínimo 10 caracteres',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      await incidentService.createIncident(formData, user.id);
      toast({
        title: 'Incidente criado',
        description: 'O incidente foi registrado e o DPO foi notificado',
      });
      onSuccess?.();
    } catch (error) {
      toast({
        title: 'Erro ao criar incidente',
        description: error instanceof Error ? error.message : 'Erro desconhecido',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="severity">Severidade *</Label>
        <Select
          value={formData.severity}
          onValueChange={(value: IncidentSeverity) =>
            setFormData({ ...formData, severity: value })
          }
        >
          <SelectTrigger id="severity">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="LOW">Baixa - Acesso não autorizado sem vazamento</SelectItem>
            <SelectItem value="MEDIUM">Média - Vazamento &lt; 100 registros sem dados sensíveis</SelectItem>
            <SelectItem value="HIGH">Alta - Vazamento &gt; 100 registros OU dados sensíveis</SelectItem>
            <SelectItem value="CRITICAL">Crítica - Vazamento massivo OU dados sensíveis publicados</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          A severidade será classificada automaticamente se não especificada
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição do Incidente *</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Descreva detalhadamente o incidente de segurança..."
          rows={6}
          required
          minLength={10}
        />
        <p className="text-xs text-muted-foreground">
          Mínimo 10 caracteres. Seja específico sobre o que aconteceu, quando e quais dados foram
          afetados.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="titulares_afetados">Titulares Afetados (Estimativa)</Label>
        <Input
          id="titulares_afetados"
          type="number"
          min="0"
          value={formData.titulares_afetados || 0}
          onChange={(e) =>
            setFormData({ ...formData, titulares_afetados: parseInt(e.target.value) || 0 })
          }
        />
        <p className="text-xs text-muted-foreground">
          Número estimado de titulares de dados afetados pelo incidente
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="medidas_tomadas">Medidas Tomadas (Opcional)</Label>
        <Textarea
          id="medidas_tomadas"
          value={formData.medidas_tomadas || ''}
          onChange={(e) => setFormData({ ...formData, medidas_tomadas: e.target.value })}
          placeholder="Descreva as medidas imediatas tomadas para conter o incidente..."
          rows={4}
        />
      </div>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription className="text-xs">
          <strong>Processo Automático:</strong>
          <ul className="list-disc list-inside mt-1 space-y-1">
            <li>DPO será notificado imediatamente</li>
            <li>Incidentes HIGH/CRITICAL: Notificação ANPD agendada (2 dias úteis)</li>
            <li>Incidentes HIGH/CRITICAL resolvidos: Titulares serão notificados</li>
            <li>Todos os incidentes são registrados em auditoria</li>
          </ul>
        </AlertDescription>
      </Alert>

      <div className="flex gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Criando...
            </>
          ) : (
            <>
              <AlertTriangle className="h-4 w-4 mr-2" />
              Criar Incidente
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

