/**
 * SharingTab - Art. 18, VII LGPD
 * Informação sobre Compartilhamento de Dados
 */

import { useEffect, useState } from 'react';
import { useLGPD } from '@/hooks/useLGPD';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertCircle, Share2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export function SharingTab() {
  const { getSharingInfo, loading, error } = useLGPD();
  const [sharingInfo, setSharingInfo] = useState<any>(null);

  useEffect(() => {
    const loadSharingInfo = async () => {
      const result = await getSharingInfo();
      if (result) {
        setSharingInfo(result);
      }
    };
    loadSharingInfo();
  }, [getSharingInfo]);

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

  if (!sharingInfo) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-primary" />
            <CardTitle>Compartilhamento de Dados</CardTitle>
          </div>
          <CardDescription>
            Art. 18, VII LGPD - Informação sobre compartilhamento de dados pessoais
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Esta seção lista todas as entidades com as quais seus dados pessoais são compartilhados,
            incluindo a finalidade e base legal de cada compartilhamento.
          </p>

          {sharingInfo.entities && sharingInfo.entities.length > 0 ? (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entidade</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Finalidade</TableHead>
                    <TableHead>Base Legal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sharingInfo.entities.map((entity: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{entity.name}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            entity.type === 'public'
                              ? 'default'
                              : entity.type === 'operator'
                                ? 'secondary'
                                : 'outline'
                          }
                        >
                          {entity.type === 'public' && 'Pública'}
                          {entity.type === 'operator' && 'Operador'}
                          {entity.type === 'partner' && 'Parceiro'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{entity.purpose}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {entity.legalBasis}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Não há informações de compartilhamento disponíveis no momento.
              </AlertDescription>
            </Alert>
          )}

          <div className="mt-4 p-4 bg-muted rounded-md">
            <p className="text-xs text-muted-foreground">
              <strong>Nota:</strong> Todos os compartilhamentos são realizados em conformidade com
              a LGPD e possuem base legal adequada. Operadores (prestadores de serviço) são
              contratualmente obrigados a manter os mesmos padrões de segurança e privacidade.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

