/**
 * Tab de Configuração de Notificações
 * Conforme PRD Parte 9 - TELA 7.2
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Save, Bell } from 'lucide-react';

export function NotificacoesTab() {
  const { toast } = useToast();
  const [preferencias, setPreferencias] = useState({
    proposta_criada: { email: true, sms: false, in_app: true },
    proposta_aprovada: { email: true, sms: false, in_app: true },
    proposta_rejeitada: { email: true, sms: false, in_app: true },
    normalizacao_concluida: { email: true, sms: false, in_app: true },
  });

  const handleSave = () => {
    toast({
      title: 'Sucesso',
      description: 'Preferências de notificação salvas com sucesso',
    });
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="preferencias" className="space-y-6">
        <TabsList>
          <TabsTrigger value="preferencias">Minhas Preferências</TabsTrigger>
          <TabsTrigger value="templates">Templates (RH Admin)</TabsTrigger>
        </TabsList>

        <TabsContent value="preferencias" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Minhas Preferências de Notificação</CardTitle>
              <CardDescription>
                Configure como você deseja receber notificações
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {Object.entries(preferencias).map(([tipo, canais]) => (
                <div key={tipo} className="space-y-2">
                  <Label className="font-semibold capitalize">
                    {tipo.replace(/_/g, ' ')}
                  </Label>
                  <div className="flex gap-6">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={canais.email}
                        onChange={(e) => {
                          setPreferencias((p) => ({
                            ...p,
                            [tipo]: { ...canais, email: e.target.checked },
                          }));
                        }}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      <span>Email</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={canais.sms}
                        onChange={(e) => {
                          setPreferencias((p) => ({
                            ...p,
                            [tipo]: { ...canais, sms: e.target.checked },
                          }));
                        }}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      <span>SMS</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={canais.in_app}
                        onChange={(e) => {
                          setPreferencias((p) => ({
                            ...p,
                            [tipo]: { ...canais, in_app: e.target.checked },
                          }));
                        }}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      <span>No App</span>
                    </label>
                  </div>
                </div>
              ))}

              <div className="flex justify-end pt-4">
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" />
                  Salvar Preferências
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Templates de Notificação</CardTitle>
              <CardDescription>
                Gerencie os templates de notificação do sistema (apenas RH Admin)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Editor de templates será implementado aqui
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

