/**
 * Página de Visualização ROPA
 * Registro de Operações de Tratamento conforme LGPD
 */

import { useState, useEffect } from 'react';
import { ropaService } from '@/services/supabase/ropa.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, FileText, Download } from 'lucide-react';
import { exportService } from '@/services/export.service';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import type { ROPAReport } from '@/services/supabase/ropa.service';

export default function ROPA() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [report, setReport] = useState<ROPAReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadROPA();
  }, []);

  const loadROPA = async () => {
    setLoading(true);
    try {
      const data = await ropaService.generateReport();
      setReport(data);
    } catch (error) {
      console.error('Erro ao carregar ROPA:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar o ROPA',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!report || !user?.id) return;

    try {
      // Converter ROPA para formato de tabela
      const ropaData = [
        {
          Item: 'Controlador',
          Descrição: report.config.controlador,
        },
        {
          Item: 'DPO',
          Descrição: `${report.config.dpo_nome || ''} - ${report.config.dpo_email || ''}`,
        },
        {
          Item: 'Operadores',
          Descrição: report.config.operadores.join(', '),
        },
        {
          Item: 'Categorias de Titulares',
          Descrição: report.config.categorias_titulares.join(', '),
        },
        {
          Item: 'Dados Tratados',
          Descrição: report.config.dados_tratados.join(', '),
        },
        {
          Item: 'Finalidades',
          Descrição: report.config.finalidades.join(', '),
        },
        {
          Item: 'Bases Legais',
          Descrição: report.config.bases_legais.join(', '),
        },
        {
          Item: 'Compartilhamento',
          Descrição: report.config.compartilhamento.join(', '),
        },
        {
          Item: 'Transferência Internacional',
          Descrição: report.config.transferencia_internacional.join(', '),
        },
        {
          Item: 'Período de Retenção',
          Descrição: `${report.config.periodo_retencao} dias (${report.config.periodo_retencao / 365} anos)`,
        },
        {
          Item: 'Medidas de Segurança',
          Descrição: report.config.medidas_seguranca.join(', '),
        },
        {
          Item: 'Total de Titulares',
          Descrição: report.data_mapping.total_titulares.toString(),
        },
        {
          Item: 'Colaboradores Ativos',
          Descrição: report.data_mapping.total_colaboradores_ativos.toString(),
        },
        {
          Item: 'Colaboradores PcD',
          Descrição: report.data_mapping.total_colaboradores_pcd.toString(),
        },
        {
          Item: 'Última Atualização',
          Descrição: new Date(report.last_updated).toLocaleString('pt-BR'),
        },
      ];

      await exportService.exportToPDF(
        ropaData,
        ['Item', 'Descrição'],
        {
          filename: `ROPA_${new Date().toISOString().split('T')[0]}.pdf`,
          userId: user.id,
          userName: user.nome_completo,
          addWatermark: true,
        }
      );

      toast({
        title: 'ROPA exportado',
        description: 'O relatório foi exportado com sucesso',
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

  if (!report) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">ROPA não configurado. Configure primeiro.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            <h1 className="text-3xl font-bold">ROPA - Registro de Operações de Tratamento</h1>
          </div>
          <p className="text-muted-foreground">
            Registro conforme Art. 37 da LGPD - Última atualização:{' '}
            {new Date(report.last_updated).toLocaleString('pt-BR')}
          </p>
        </div>

        <Button onClick={handleExportPDF}>
          <Download className="h-4 w-4 mr-2" />
          Exportar PDF
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações do ROPA</CardTitle>
          <CardDescription>Dados do Registro de Operações de Tratamento</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md">
            <Table>
              <TableBody>
                <TableRow>
                  <TableHead className="w-[200px]">Controlador</TableHead>
                  <TableCell>{report.config.controlador}</TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>DPO</TableHead>
                  <TableCell>
                    {report.config.dpo_nome && (
                      <>
                        {report.config.dpo_nome}
                        {report.config.dpo_email && ` - ${report.config.dpo_email}`}
                        {report.config.dpo_telefone && ` - ${report.config.dpo_telefone}`}
                      </>
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Operadores</TableHead>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {report.config.operadores.map((op, index) => (
                        <Badge key={index} variant="outline">
                          {op}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Categorias de Titulares</TableHead>
                  <TableCell>
                    <ul className="list-disc list-inside">
                      {report.config.categorias_titulares.map((cat, index) => (
                        <li key={index}>{cat}</li>
                      ))}
                    </ul>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Dados Tratados</TableHead>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {report.config.dados_tratados.map((dado, index) => (
                        <Badge key={index} variant="secondary">
                          {dado}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Finalidades</TableHead>
                  <TableCell>
                    <ul className="list-disc list-inside">
                      {report.config.finalidades.map((finalidade, index) => (
                        <li key={index}>{finalidade}</li>
                      ))}
                    </ul>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Bases Legais</TableHead>
                  <TableCell>
                    <ul className="list-disc list-inside">
                      {report.config.bases_legais.map((base, index) => (
                        <li key={index}>{base}</li>
                      ))}
                    </ul>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Compartilhamento</TableHead>
                  <TableCell>
                    <ul className="list-disc list-inside">
                      {report.config.compartilhamento.map((comp, index) => (
                        <li key={index}>{comp}</li>
                      ))}
                    </ul>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Transferência Internacional</TableHead>
                  <TableCell>
                    {report.config.transferencia_internacional.map((transf, index) => (
                      <Badge key={index} variant="outline" className="mr-1">
                        {transf}
                      </Badge>
                    ))}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Período de Retenção</TableHead>
                  <TableCell>
                    {report.config.periodo_retencao} dias ({report.config.periodo_retencao / 365}{' '}
                    anos)
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Medidas de Segurança</TableHead>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {report.config.medidas_seguranca.map((medida, index) => (
                        <Badge key={index} variant="outline">
                          {medida}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Total de Titulares</TableHead>
                  <TableCell className="font-semibold">
                    {report.data_mapping.total_titulares}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Colaboradores Ativos</TableHead>
                  <TableCell>{report.data_mapping.total_colaboradores_ativos}</TableCell>
                </TableRow>
                <TableRow>
                  <TableHead>Colaboradores PcD</TableHead>
                  <TableCell>{report.data_mapping.total_colaboradores_pcd}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

