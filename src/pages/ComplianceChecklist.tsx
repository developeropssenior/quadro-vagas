/**
 * Página de Checklist de Conformidade LGPD Trimestral
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { complianceChecklistService } from '@/services/supabase/compliance-checklist.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Loader2, CheckCircle2, FileText, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { exportService } from '@/services/export.service';
import type { ChecklistItem } from '@/services/supabase/compliance-checklist.service';

const CATEGORIA_LABELS: Record<string, string> = {
  data_mapping: 'Mapeamento de Dados',
  legal_basis: 'Bases Legais',
  security: 'Segurança',
  titular_rights: 'Direitos dos Titulares',
  incidents: 'Incidentes',
  training: 'Treinamento',
  documentation: 'Documentação',
};

export default function ComplianceChecklist() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<any>(null);
  const [selectedItem, setSelectedItem] = useState<ChecklistItem | null>(null);
  const [comment, setComment] = useState('');

  useEffect(() => {
    loadChecklist();
  }, []);

  const loadChecklist = async () => {
    setLoading(true);
    try {
      const checklistItems = await complianceChecklistService.getChecklist();
      setItems(checklistItems);

      const reportData = await complianceChecklistService.generateReport();
      setReport(reportData);
    } catch (error) {
      console.error('Erro ao carregar checklist:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar o checklist',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleItem = async (item: ChecklistItem) => {
    if (!user?.id) return;

    try {
      const newStatus = item.status === 'completed' ? 'pending' : 'completed';
      await complianceChecklistService.updateItem(item.id, {
        status: newStatus,
        responsavel_id: user.id,
      });
      await loadChecklist();
      toast({
        title: 'Item atualizado',
        description: `Status alterado para ${newStatus === 'completed' ? 'concluído' : 'pendente'}`,
      });
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar o item',
        variant: 'destructive',
      });
    }
  };

  const handleAddComment = async () => {
    if (!selectedItem) return;

    try {
      await complianceChecklistService.updateItem(selectedItem.id, {
        comentarios: comment,
      });
      setComment('');
      setSelectedItem(null);
      await loadChecklist();
      toast({
        title: 'Comentário adicionado',
      });
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível adicionar comentário',
        variant: 'destructive',
      });
    }
  };

  const handleExportReport = async () => {
    if (!report || !user?.id) return;

    try {
      const exportData = report.items.map((item: ChecklistItem) => ({
        Categoria: CATEGORIA_LABELS[item.categoria] || item.categoria,
        Item: item.item,
        Status: item.status === 'completed' ? 'Concluído' : 'Pendente',
        'Data Conclusão': item.data_conclusao || '-',
        Comentários: item.comentarios || '-',
      }));

      await exportService.exportToExcel(exportData, {
        filename: `Checklist_LGPD_T${report.trimestre}_${report.ano}.xlsx`,
        userId: user.id,
        userName: user.nome_completo,
        addWatermark: true,
      });

      toast({
        title: 'Relatório exportado',
        description: 'O checklist foi exportado com sucesso',
      });
    } catch (error) {
      toast({
        title: 'Erro ao exportar',
        description: error instanceof Error ? error.message : 'Erro desconhecido',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const itemsByCategory = items.reduce((acc, item) => {
    if (!acc[item.categoria]) {
      acc[item.categoria] = [];
    }
    acc[item.categoria].push(item);
    return acc;
  }, {} as Record<string, ChecklistItem[]>);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-primary" />
            <h1 className="text-3xl font-bold">Checklist de Conformidade LGPD</h1>
          </div>
          <p className="text-muted-foreground">
            Trimestre {report?.trimestre || 1} de {report?.ano || new Date().getFullYear()}
          </p>
        </div>

        {report && (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Progresso</p>
              <p className="text-2xl font-bold">
                {report.completed}/{report.total} ({Math.round(report.porcentagem)}%)
              </p>
            </div>
            <Button onClick={handleExportReport}>
              <Download className="h-4 w-4 mr-2" />
              Exportar Relatório
            </Button>
          </div>
        )}
      </div>

      {report && (
        <Card>
          <CardHeader>
            <CardTitle>Resumo do Checklist</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-muted rounded-md">
                <p className="text-2xl font-bold">{report.total}</p>
                <p className="text-sm text-muted-foreground">Total de Itens</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-md">
                <p className="text-2xl font-bold text-green-600">{report.completed}</p>
                <p className="text-sm text-muted-foreground">Concluídos</p>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-md">
                <p className="text-2xl font-bold text-yellow-600">{report.pending}</p>
                <p className="text-sm text-muted-foreground">Pendentes</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {Object.entries(itemsByCategory).map(([categoria, categoriaItems]) => (
        <Card key={categoria}>
          <CardHeader>
            <CardTitle>{CATEGORIA_LABELS[categoria] || categoria}</CardTitle>
            <CardDescription>
              {categoriaItems.filter((i) => i.status === 'completed').length} de{' '}
              {categoriaItems.length} itens concluídos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {categoriaItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-3 border rounded-md hover:bg-muted/50"
                >
                  <Checkbox
                    checked={item.status === 'completed'}
                    onCheckedChange={() => handleToggleItem(item)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Label className="font-medium cursor-pointer" onClick={() => handleToggleItem(item)}>
                        {item.item}
                      </Label>
                      {item.status === 'completed' && (
                        <Badge variant="default" className="bg-green-600">
                          Concluído
                        </Badge>
                      )}
                    </div>
                    {item.comentarios && (
                      <p className="text-sm text-muted-foreground mt-1">{item.comentarios}</p>
                    )}
                    {item.data_conclusao && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Concluído em: {new Date(item.data_conclusao).toLocaleDateString('pt-BR')}
                      </p>
                    )}
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedItem(item);
                          setComment(item.comentarios || '');
                        }}
                      >
                        <FileText className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{item.item}</DialogTitle>
                        <DialogDescription>Adicionar comentários ou evidências</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Comentários</Label>
                          <Textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={4}
                            placeholder="Adicione comentários ou referências a evidências..."
                          />
                        </div>
                        <Button onClick={handleAddComment} className="w-full">
                          Salvar Comentário
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

