/**
 * DataAccessTab - Art. 18, II LGPD
 * Acesso aos Dados Pessoais
 */

import { useEffect, useState } from 'react';
import { useLGPD } from '@/hooks/useLGPD';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Download, AlertCircle, Eye } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export function DataAccessTab() {
  const { getTitularData, exportTitularData, loading, error } = useLGPD();
  const [data, setData] = useState<any>(null);
  const [exportLoading, setExportLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const result = await getTitularData();
      if (result) {
        setData(result);
      }
    };
    loadData();
  }, [getTitularData]);

  const handleExport = async (format: 'json' | 'csv') => {
    setExportLoading(true);
    try {
      const exported = await exportTitularData(format);
      if (exported) {
        const blob = new Blob([exported], {
          type: format === 'json' ? 'application/json' : 'text/csv',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dados-pessoais-${new Date().toISOString().split('T')[0]}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } finally {
      setExportLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Meus Dados Pessoais</CardTitle>
              <CardDescription>
                Art. 18, II LGPD - Acesso aos dados pessoais do titular
              </CardDescription>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar Dados
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Exportar Dados Pessoais</DialogTitle>
                  <DialogDescription>
                    Escolha o formato para exportação dos seus dados pessoais (Art. 18, V LGPD -
                    Portabilidade)
                  </DialogDescription>
                </DialogHeader>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleExport('json')}
                    disabled={exportLoading}
                    className="flex-1"
                  >
                    {exportLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Download className="h-4 w-4 mr-2" />
                    )}
                    JSON
                  </Button>
                  <Button
                    onClick={() => handleExport('csv')}
                    disabled={exportLoading}
                    variant="outline"
                    className="flex-1"
                  >
                    {exportLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Download className="h-4 w-4 mr-2" />
                    )}
                    CSV
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Dados de Identificação */}
          {data.identificacao && (
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Dados de Identificação
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(data.identificacao).map(([key, value]) => (
                  <div key={key}>
                    <span className="text-xs text-muted-foreground capitalize">
                      {key.replace('_', ' ')}:
                    </span>
                    <p className="text-sm font-medium">
                      {value || <span className="text-muted-foreground">Não informado</span>}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dados Profissionais */}
          {data.profissional && (
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Dados Profissionais
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(data.profissional).map(([key, value]) => (
                  <div key={key}>
                    <span className="text-xs text-muted-foreground capitalize">
                      {key.replace('_', ' ')}:
                    </span>
                    <p className="text-sm font-medium">
                      {value || <span className="text-muted-foreground">Não informado</span>}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dados PcD (se aplicável) */}
          {data.pcd && (
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Dados PcD (Sensíveis)
                <Badge variant="secondary" className="ml-2">
                  Sensível
                </Badge>
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(data.pcd).map(([key, value]) => (
                  <div key={key}>
                    <span className="text-xs text-muted-foreground capitalize">
                      {key.replace('_', ' ')}:
                    </span>
                    <p className="text-sm font-medium">
                      {value || <span className="text-muted-foreground">Não informado</span>}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Logs de Acesso */}
          {data.logs_acesso && data.logs_acesso.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-3">Histórico de Acessos (Últimos 90 dias)</h3>
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data/Hora</TableHead>
                      <TableHead>Ação</TableHead>
                      <TableHead>Recurso</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.logs_acesso.map((log: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell className="text-sm">
                          {new Date(log.data).toLocaleString('pt-BR')}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{log.acao}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">{log.recurso}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

