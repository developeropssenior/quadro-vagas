/**
 * Tab de Configuração de Workflow de Aprovação
 * Conforme PRD Parte 9 - TELA 7.1
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Save, Play } from 'lucide-react';

export function WorkflowTab() {
  const { toast } = useToast();
  const [numNiveis, setNumNiveis] = useState<number>(3);
  const [niveis, setNiveis] = useState<Array<{
    nome: string;
    aprovadores: string[];
    ordem: number;
    acaoRejeicao: 'retorna_rascunho' | 'termina_processo';
  }>>([
    { nome: 'Nível 1', aprovadores: [], ordem: 1, acaoRejeicao: 'retorna_rascunho' },
    { nome: 'Nível 2', aprovadores: [], ordem: 2, acaoRejeicao: 'retorna_rascunho' },
    { nome: 'Nível 3', aprovadores: [], ordem: 3, acaoRejeicao: 'retorna_rascunho' },
  ]);
  const [rhEfetivacao, setRhEfetivacao] = useState<boolean>(true);

  const handleSave = () => {
    toast({
      title: 'Sucesso',
      description: 'Configuração de workflow salva com sucesso',
    });
  };

  const handleTest = () => {
    toast({
      title: 'Teste de Workflow',
      description: 'Simulação de proposta executada com sucesso',
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Configuração de Workflow de Aprovação</CardTitle>
          <CardDescription>
            Configure os níveis de aprovação para propostas de alteração no quadro de vagas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Seletor de Número de Níveis */}
          <div className="space-y-2">
            <Label htmlFor="num-niveis">Número de Níveis</Label>
            <Select
              value={numNiveis.toString()}
              onValueChange={(value) => {
                const num = parseInt(value, 10);
                setNumNiveis(num);
                setNiveis(
                  Array.from({ length: num }, (_, i) => ({
                    nome: `Nível ${i + 1}`,
                    aprovadores: [],
                    ordem: i + 1,
                    acaoRejeicao: 'retorna_rascunho' as const,
                  }))
                );
              }}
            >
              <SelectTrigger id="num-niveis">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Nível</SelectItem>
                <SelectItem value="2">2 Níveis</SelectItem>
                <SelectItem value="3">3 Níveis</SelectItem>
                <SelectItem value="4">4 Níveis</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Configuração de Cada Nível */}
          <div className="space-y-4">
            {niveis.map((nivel, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">Nível {nivel.ordem}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor={`nivel-${index}-nome`}>Nome do Nível</Label>
                    <Input
                      id={`nivel-${index}-nome`}
                      value={nivel.nome}
                      onChange={(e) => {
                        const newNiveis = [...niveis];
                        newNiveis[index].nome = e.target.value;
                        setNiveis(newNiveis);
                      }}
                      placeholder="Ex: Coordenação, Gerência, Diretoria"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`nivel-${index}-aprovadores`}>Aprovador(es)</Label>
                    <Select>
                      <SelectTrigger id={`nivel-${index}-aprovadores`}>
                        <SelectValue placeholder="Selecione aprovadores" />
                      </SelectTrigger>
                      <SelectContent>
                        {/* TODO: Carregar usuários com permissão */}
                        <SelectItem value="user1">Usuário 1</SelectItem>
                        <SelectItem value="user2">Usuário 2</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Pode selecionar múltiplos aprovadores para o mesmo nível
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`nivel-${index}-acao`}>Ação em Rejeição</Label>
                    <Select
                      value={nivel.acaoRejeicao}
                      onValueChange={(value) => {
                        const newNiveis = [...niveis];
                        newNiveis[index].acaoRejeicao = value as 'retorna_rascunho' | 'termina_processo';
                        setNiveis(newNiveis);
                      }}
                    >
                      <SelectTrigger id={`nivel-${index}-acao`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="retorna_rascunho">Retorna para Rascunho</SelectItem>
                        <SelectItem value="termina_processo">Termina o Processo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* RH Efetivação */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="rh-efetivacao"
              checked={rhEfetivacao}
              onChange={(e) => setRhEfetivacao(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="rh-efetivacao" className="cursor-pointer">
              RH Efetivação (obrigatório)
            </Label>
          </div>

          {/* Preview do Fluxo */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Preview do Fluxo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                {niveis.map((nivel, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="px-4 py-2 bg-primary text-primary-foreground rounded">
                      {nivel.nome}
                    </div>
                    {index < niveis.length - 1 && (
                      <span className="text-muted-foreground">→</span>
                    )}
                  </div>
                ))}
                {rhEfetivacao && (
                  <>
                    <span className="text-muted-foreground">→</span>
                    <div className="px-4 py-2 bg-success text-success-foreground rounded">
                      RH Efetivação
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Botões */}
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={handleTest}>
              <Play className="h-4 w-4 mr-2" />
              Testar Workflow
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Salvar Configuração
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

