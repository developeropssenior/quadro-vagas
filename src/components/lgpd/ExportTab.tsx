/**
 * ExportTab - Art. 18, V LGPD
 * Portabilidade de Dados
 */

import { useState } from 'react';
import { useLGPD } from '@/hooks/useLGPD';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Download, FileJson, FileSpreadsheet } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function ExportTab() {
  const { exportTitularData, loading } = useLGPD();
  const { toast } = useToast();
  const [exporting, setExporting] = useState<'json' | 'csv' | null>(null);

  const handleExport = async (format: 'json' | 'csv') => {
    setExporting(format);
    try {
      const exported = await exportTitularData(format);
      if (exported) {
        const blob = new Blob([exported], {
          type: format === 'json' ? 'application/json' : 'text/csv',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dados-pessoais-portabilidade-${new Date().toISOString().split('T')[0]}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        toast({
          title: 'Exportação concluída',
          description: `Seus dados foram exportados em formato ${format.toUpperCase()}`,
        });
      }
    } catch (error) {
      toast({
        title: 'Erro na exportação',
        description: 'Não foi possível exportar os dados. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Download className="h-5 w-5 text-primary" />
            <CardTitle>Portabilidade de Dados</CardTitle>
          </div>
          <CardDescription>
            Art. 18, V LGPD - Exportar dados pessoais em formato estruturado e de uso comum
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Você pode exportar seus dados pessoais em formato estruturado para portabilidade ou
            backup. Os dados exportados incluem apenas informações fornecidas por você, excluindo
            dados derivados ou calculados pelo sistema.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <FileJson className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Formato JSON</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Formato estruturado ideal para importação em outros sistemas ou backup.
                  </p>
                  <Button
                    onClick={() => handleExport('json')}
                    disabled={loading || exporting === 'json'}
                    className="w-full"
                    variant="outline"
                  >
                    {exporting === 'json' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Exportando...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Exportar JSON
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Formato CSV</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Formato de planilha compatível com Excel, Google Sheets e outras ferramentas.
                  </p>
                  <Button
                    onClick={() => handleExport('csv')}
                    disabled={loading || exporting === 'csv'}
                    className="w-full"
                    variant="outline"
                  >
                    {exporting === 'csv' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Exportando...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Exportar CSV
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <p className="text-xs text-muted-foreground">
            Nota: A exportação será registrada em auditoria conforme Art. 18, V da LGPD. Os dados
            exportados são de sua responsabilidade.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

