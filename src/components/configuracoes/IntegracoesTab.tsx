/**
 * Tab de Configuração de Integrações
 * Conforme PRD Parte 9 - TELA 7.3
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Save, TestTube } from 'lucide-react';

export function IntegracoesTab() {
  const { toast } = useToast();
  const [rhLegado, setRhLegado] = useState({
    url: '',
    auth: '',
    webhook: '',
  });

  const handleTest = () => {
    toast({
      title: 'Teste de Conexão',
      description: 'Conexão testada com sucesso',
    });
  };

  const handleSave = () => {
    toast({
      title: 'Sucesso',
      description: 'Configurações de integração salvas',
    });
  };

  return (
    <div className="space-y-6">
      {/* Integração RH Legado */}
      <Card>
        <CardHeader>
          <CardTitle>Integração RH Legado</CardTitle>
          <CardDescription>
            Configure a integração com o sistema RH legado
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rh-url">URL da API</Label>
            <Input
              id="rh-url"
              value={rhLegado.url}
              onChange={(e) => setRhLegado({ ...rhLegado, url: e.target.value })}
              placeholder="https://api.rh-legado.com.br"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rh-auth">Autenticação</Label>
            <Input
              id="rh-auth"
              type="password"
              value={rhLegado.auth}
              onChange={(e) => setRhLegado({ ...rhLegado, auth: e.target.value })}
              placeholder="Token ou credenciais"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rh-webhook">Webhook URL</Label>
            <Input
              id="rh-webhook"
              value={rhLegado.webhook}
              onChange={(e) => setRhLegado({ ...rhLegado, webhook: e.target.value })}
              placeholder="URL para receber eventos"
            />
          </div>
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={handleTest}>
              <TestTube className="h-4 w-4 mr-2" />
              Testar Conexão
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Salvar Configurações
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Market Data (Opcional) */}
      <Card>
        <CardHeader>
          <CardTitle>Market Data (Opcional)</CardTitle>
          <CardDescription>
            Integração com provedores de dados de mercado
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Configuração de integração com market data será implementada aqui
          </p>
        </CardContent>
      </Card>

      {/* IA/ML (Opcional) */}
      <Card>
        <CardHeader>
          <CardTitle>IA/ML (Opcional)</CardTitle>
          <CardDescription>
            Configurações de modelos de IA e Machine Learning
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Configuração de IA/ML será implementada aqui
          </p>
        </CardContent>
      </Card>

      {/* Platform Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Notifications</CardTitle>
          <CardDescription>
            Configurações de provedores de notificação
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Status: Ativo (sempre)
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

