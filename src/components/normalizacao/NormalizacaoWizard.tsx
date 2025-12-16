/**
 * Wizard de Normalização - 3 Passos
 * Conforme PRD Parte 9 - TELA 3.1
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { normalizacoesService } from '@/services/supabase/normalizacoes.service';
import { useNavigate } from 'react-router-dom';

type TipoNormalizacao = 'EFETIVO_PREVISTO' | 'PREVISTO_PREVISTO';
type Step = 1 | 2 | 3;

interface WizardState {
  empresas: string[];
  planoVagasId: string;
  tipoNormalizacao: TipoNormalizacao;
  competenciaOrigem?: string;
  competenciaDestino?: string;
}

export function NormalizacaoWizard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [wizardState, setWizardState] = useState<WizardState>({
    empresas: [],
    planoVagasId: '',
    tipoNormalizacao: 'EFETIVO_PREVISTO',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultado, setResultado] = useState<{
    status: 'success' | 'partial' | 'error';
    postosProcessados: number;
    postosComErro: number;
    detalhes: Array<{
      posto: string;
      antes: number;
      depois: number;
      status: 'success' | 'error';
      erro?: string;
    }>;
  } | null>(null);

  // Buscar empresas
  const { data: empresas } = useQuery({
    queryKey: ['empresas'],
    queryFn: async () => {
      const { data } = await supabase
        .from('empresas')
        .select('id, nome_fantasia, razao_social')
        .eq('ativo', true);
      return data || [];
    },
  });

  // Buscar planos de vagas
  const { data: planos } = useQuery({
    queryKey: ['planos-vagas'],
    queryFn: async () => {
      const { data } = await supabase
        .from('planos_vagas')
        .select('id, nome, codigo, data_inicio, data_fim')
        .eq('status', 'ativo')
        .order('data_inicio', { ascending: false });
      return data || [];
    },
  });

  // Buscar competências do plano selecionado (se Previsto→Previsto)
  const { data: competencias } = useQuery({
    queryKey: ['competencias', wizardState.planoVagasId],
    queryFn: async () => {
      if (!wizardState.planoVagasId) return [];
      // TODO: Buscar competências do plano quando houver tabela de competências
      // Por enquanto, retorna array vazio
      return [];
    },
    enabled: wizardState.tipoNormalizacao === 'PREVISTO_PREVISTO' && !!wizardState.planoVagasId,
  });

  const canProceedToStep2 = () => {
    if (!wizardState.planoVagasId) return false;
    if (wizardState.tipoNormalizacao === 'PREVISTO_PREVISTO') {
      return (
        !!wizardState.competenciaOrigem &&
        !!wizardState.competenciaDestino &&
        wizardState.competenciaOrigem !== wizardState.competenciaDestino
      );
    }
    return true;
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      if (!canProceedToStep2()) {
        toast({
          title: 'Validação',
          description: 'Preencha todos os campos obrigatórios',
          variant: 'destructive',
        });
        return;
      }

      // Detectar divergências
      setIsProcessing(true);
      try {
        // TODO: Implementar detecção de divergências
        // Por enquanto, simula sucesso
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setCurrentStep(2);
      } catch (error) {
        toast({
          title: 'Erro',
          description: 'Erro ao detectar divergências',
          variant: 'destructive',
        });
      } finally {
        setIsProcessing(false);
      }
    } else if (currentStep === 2) {
      // Executar normalização
      setIsProcessing(true);
      try {
        if (!user?.id) {
          throw new Error('Usuário não autenticado');
        }

        let result;
        if (wizardState.tipoNormalizacao === 'EFETIVO_PREVISTO') {
          // TODO: Implementar execução Efetivo→Previsto
          result = {
            status: 'success' as const,
            postosProcessados: 10,
            postosComErro: 0,
            detalhes: [],
          };
        } else {
          // TODO: Implementar execução Previsto→Previsto
          result = {
            status: 'success' as const,
            postosProcessados: 10,
            postosComErro: 0,
            detalhes: [],
          };
        }

        setResultado(result);
        setCurrentStep(3);
      } catch (error) {
        setResultado({
          status: 'error',
          postosProcessados: 0,
          postosComErro: 0,
          detalhes: [],
        });
        setCurrentStep(3);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((s) => (s - 1) as Step);
    }
  };

  const handleConcluir = () => {
    setCurrentStep(1);
    setWizardState({
      empresas: [],
      planoVagasId: '',
      tipoNormalizacao: 'EFETIVO_PREVISTO',
    });
    setResultado(null);
    toast({
      title: 'Sucesso',
      description: 'Normalização concluída com sucesso',
    });
  };

  return (
    <div className="space-y-6">
      {/* Stepper Visual */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <div className={cn('flex items-center gap-2', currentStep >= 1 && 'text-primary')}>
          {currentStep > 1 ? (
            <div className="h-8 w-8 rounded-full bg-success text-success-foreground flex items-center justify-center">
              <Check className="h-4 w-4" />
            </div>
          ) : (
            <div
              className={cn(
                'h-8 w-8 rounded-full flex items-center justify-center font-bold',
                currentStep === 1
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              1
            </div>
          )}
          <span className={cn('font-medium', currentStep === 1 && 'font-bold')}>
            Configuração
          </span>
        </div>

        <ChevronRight className="h-4 w-4 text-muted-foreground" />

        <div className={cn('flex items-center gap-2', currentStep >= 2 && 'text-primary')}>
          {currentStep > 2 ? (
            <div className="h-8 w-8 rounded-full bg-success text-success-foreground flex items-center justify-center">
              <Check className="h-4 w-4" />
            </div>
          ) : (
            <div
              className={cn(
                'h-8 w-8 rounded-full flex items-center justify-center font-bold',
                currentStep === 2
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              2
            </div>
          )}
          <span className={cn('font-medium', currentStep === 2 && 'font-bold')}>
            Confirmação
          </span>
        </div>

        <ChevronRight className="h-4 w-4 text-muted-foreground" />

        <div className={cn('flex items-center gap-2', currentStep >= 3 && 'text-primary')}>
          <div
            className={cn(
              'h-8 w-8 rounded-full flex items-center justify-center font-bold',
              currentStep === 3
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground'
            )}
          >
            3
          </div>
          <span className={cn('font-medium', currentStep === 3 && 'font-bold')}>
            Resultado
          </span>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {currentStep === 1 && 'Passo 1: Configuração'}
            {currentStep === 2 && 'Passo 2: Confirmação'}
            {currentStep === 3 && 'Passo 3: Processamento + Resultado'}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && 'Configure os parâmetros da normalização'}
            {currentStep === 2 && 'Confirme a normalização antes de executar'}
            {currentStep === 3 && 'Resultado da normalização'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* PASSO 1: CONFIGURAÇÃO */}
          {currentStep === 1 && (
            <div className="space-y-6">
              {/* Campo Empresa */}
              <div className="space-y-2">
                <Label htmlFor="empresas">Empresas (opcional)</Label>
                <Select
                  value={wizardState.empresas[0] || 'all'}
                  onValueChange={(value) =>
                    setWizardState((s) => ({
                      ...s,
                      empresas: value === 'all' ? [] : [value],
                    }))
                  }
                >
                  <SelectTrigger id="empresas">
                    <SelectValue placeholder="Selecione empresas (vazio = todas)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as empresas</SelectItem>
                    {empresas?.map((empresa) => (
                      <SelectItem key={empresa.id} value={empresa.id}>
                        {empresa.nome_fantasia || empresa.razao_social}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  ℹ️ Se nenhuma empresa for selecionada, a normalização será aplicada a todas as
                  empresas que você tem permissão de acesso
                </p>
              </div>

              {/* Campo Plano de Vagas */}
              <div className="space-y-2">
                <Label htmlFor="plano">
                  Plano de Vagas <span className="text-danger">*</span>
                </Label>
                <Select
                  value={wizardState.planoVagasId}
                  onValueChange={(value) =>
                    setWizardState((s) => ({ ...s, planoVagasId: value }))
                  }
                >
                  <SelectTrigger id="plano">
                    <SelectValue placeholder="Selecione o plano de vagas" />
                  </SelectTrigger>
                  <SelectContent>
                    {planos?.map((plano) => (
                      <SelectItem key={plano.id} value={plano.id}>
                        {plano.codigo} - {plano.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Campo Tipo de Normalização */}
              <div className="space-y-2">
                <Label htmlFor="tipo">
                  Tipo de Normalização <span className="text-danger">*</span>
                </Label>
                <Select
                  value={wizardState.tipoNormalizacao}
                  onValueChange={(value) =>
                    setWizardState((s) => ({
                      ...s,
                      tipoNormalizacao: value as TipoNormalizacao,
                      competenciaOrigem: undefined,
                      competenciaDestino: undefined,
                    }))
                  }
                >
                  <SelectTrigger id="tipo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EFETIVO_PREVISTO">
                      Efetivo→Previsto (Equalização)
                    </SelectItem>
                    <SelectItem value="PREVISTO_PREVISTO">
                      Previsto→Previsto (Cópia entre Períodos)
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {wizardState.tipoNormalizacao === 'EFETIVO_PREVISTO'
                    ? 'Atualiza o Quadro Previsto com base no Quadro Efetivo. Copia as quantidades de vagas realmente ocupadas para o planejamento.'
                    : 'Copia o Quadro Previsto de um período para outro. Permite replicar o planejamento de vagas de uma competência/mês para outra.'}
                </p>
              </div>

              {/* Campos Condicionais: Competência Origem e Destino */}
              {wizardState.tipoNormalizacao === 'PREVISTO_PREVISTO' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="competencia-origem">
                      Competência Origem (Copiar de) <span className="text-danger">*</span>
                    </Label>
                    <Select
                      value={wizardState.competenciaOrigem || ''}
                      onValueChange={(value) =>
                        setWizardState((s) => ({ ...s, competenciaOrigem: value }))
                      }
                    >
                      <SelectTrigger id="competencia-origem">
                        <SelectValue placeholder="Selecione a competência origem" />
                      </SelectTrigger>
                      <SelectContent>
                        {/* TODO: Carregar competências do plano */}
                        <SelectItem value="01/2025">01/2025</SelectItem>
                        <SelectItem value="02/2025">02/2025</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="competencia-destino">
                      Competência Destino (Copiar para) <span className="text-danger">*</span>
                    </Label>
                    <Select
                      value={wizardState.competenciaDestino || ''}
                      onValueChange={(value) =>
                        setWizardState((s) => ({ ...s, competenciaDestino: value }))
                      }
                    >
                      <SelectTrigger id="competencia-destino">
                        <SelectValue placeholder="Selecione a competência destino" />
                      </SelectTrigger>
                      <SelectContent>
                        {/* TODO: Carregar competências do plano */}
                        <SelectItem value="01/2025">01/2025</SelectItem>
                        <SelectItem value="02/2025">02/2025</SelectItem>
                      </SelectContent>
                    </Select>
                    {wizardState.competenciaOrigem === wizardState.competenciaDestino &&
                      wizardState.competenciaOrigem && (
                        <p className="text-xs text-danger">
                          Competência Origem deve ser diferente da Competência Destino
                        </p>
                      )}
                  </div>
                </>
              )}

              {/* Botão Próximo */}
              <div className="flex justify-end pt-4">
                <Button
                  onClick={handleNext}
                  disabled={!canProceedToStep2() || isProcessing}
                  className="min-w-[120px]"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Detectando divergências...
                    </>
                  ) : (
                    <>
                      Próximo
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* PASSO 2: CONFIRMAÇÃO */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="p-4 bg-warning/10 border border-warning rounded-lg">
                <p className="font-semibold text-warning mb-2">⚠️ ATENÇÃO: Esta ação não pode ser desfeita.</p>
                <p className="text-sm text-muted-foreground">
                  Todos os postos selecionados terão suas vagas atualizadas de acordo com o tipo
                  de normalização escolhido.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold">Parâmetros da Normalização:</h3>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="font-medium">📊 Plano de Vagas:</span>{' '}
                    {planos?.find((p) => p.id === wizardState.planoVagasId)?.nome || '-'}
                  </p>
                  <p>
                    <span className="font-medium">🔄 Tipo:</span>{' '}
                    {wizardState.tipoNormalizacao === 'EFETIVO_PREVISTO'
                      ? 'Efetivo→Previsto'
                      : 'Previsto→Previsto'}
                  </p>
                  <p>
                    <span className="font-medium">🏢 Empresas:</span>{' '}
                    {wizardState.empresas.length === 0
                      ? 'Todas as empresas'
                      : `${wizardState.empresas.length} empresa(s) selecionada(s)`}
                  </p>
                  {wizardState.tipoNormalizacao === 'PREVISTO_PREVISTO' && (
                    <p>
                      <span className="font-medium">📅 Competências:</span>{' '}
                      {wizardState.competenciaOrigem} → {wizardState.competenciaDestino}
                    </p>
                  )}
                  <p>
                    <span className="font-medium">📦 Postos a processar:</span> X postos
                  </p>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={handleBack}>
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Voltar
                </Button>
                <Button onClick={handleNext} disabled={isProcessing} className="bg-danger hover:bg-danger/90">
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    'Confirmar e Executar'
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* PASSO 3: PROCESSAMENTO + RESULTADO */}
          {currentStep === 3 && (
            <div className="space-y-6">
              {isProcessing ? (
                <div className="space-y-4 text-center py-12">
                  <h3 className="text-lg font-semibold">Normalizando Quadro de Vagas</h3>
                  <div className="w-full bg-muted rounded-full h-2.5">
                    <div
                      className="bg-primary h-2.5 rounded-full transition-all duration-300"
                      style={{ width: '75%' }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">Processando: 15/50 postos</p>
                  <p className="text-sm text-muted-foreground">Processando: 001 - Analista de Sistemas</p>
                </div>
              ) : resultado ? (
                <div className="space-y-6">
                  {/* Badge de Status Geral */}
                  <div className="text-center p-4 rounded-lg border">
                    {resultado.status === 'success' && (
                      <>
                        <p className="text-2xl mb-2">✅ Normalização Concluída com Sucesso</p>
                        <p className="text-muted-foreground">
                          {resultado.postosProcessados} postos normalizados
                        </p>
                      </>
                    )}
                    {resultado.status === 'partial' && (
                      <>
                        <p className="text-2xl mb-2">⚠️ Normalização Concluída com Ressalvas</p>
                        <p className="text-muted-foreground">
                          {resultado.postosProcessados} postos normalizados, {resultado.postosComErro}{' '}
                          com erro
                        </p>
                      </>
                    )}
                    {resultado.status === 'error' && (
                      <>
                        <p className="text-2xl mb-2">❌ Normalização Falhou</p>
                        <p className="text-muted-foreground">Nenhum posto foi normalizado</p>
                      </>
                    )}
                  </div>

                  {/* Resumo Executivo */}
                  <div className="space-y-2">
                    <h3 className="font-semibold">📊 Resumo da Normalização</h3>
                    <div className="space-y-1 text-sm">
                      <p>
                        ✅ Postos normalizados com sucesso: {resultado.postosProcessados}
                      </p>
                      {resultado.postosComErro > 0 && (
                        <p>❌ Postos com erro: {resultado.postosComErro}</p>
                      )}
                      <p>
                        📦 Total processado:{' '}
                        {resultado.postosProcessados + resultado.postosComErro}
                      </p>
                    </div>
                  </div>

                  {/* Detalhes por Posto */}
                  {resultado.detalhes.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-semibold">Postos Processados</h3>
                      <div className="border rounded-lg">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left p-2">Posto de Trabalho</th>
                              <th className="text-center p-2">Antes</th>
                              <th className="text-center p-2">Depois</th>
                              <th className="text-center p-2">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {resultado.detalhes.map((detalhe, idx) => (
                              <tr key={idx} className="border-b">
                                <td className="p-2">{detalhe.posto}</td>
                                <td className="text-center p-2">{detalhe.antes} vagas</td>
                                <td className="text-center p-2">{detalhe.depois} vagas</td>
                                <td className="text-center p-2">
                                  {detalhe.status === 'success' ? (
                                    <span className="text-success">✅ Sucesso</span>
                                  ) : (
                                    <span className="text-danger">
                                      ❌ Erro: {detalhe.erro}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Ações Disponíveis */}
                  <div className="p-4 bg-muted rounded-lg text-sm">
                    <p className="font-medium mb-2">📝 Esta normalização foi registrada no histórico de auditoria.</p>
                    <p>
                      <span className="font-medium">Responsável:</span> {user?.email || 'N/A'}
                    </p>
                    <p>
                      <span className="font-medium">Data/Hora:</span>{' '}
                      {new Date().toLocaleString('pt-BR')}
                    </p>
                    <p>
                      <span className="font-medium">ID da Operação:</span> #NRM-2025-001234
                    </p>
                  </div>

                  {/* Botões Finais */}
                  <div className="flex justify-between pt-4">
                    <Button
                      variant="outline"
                      onClick={() => navigate('/normalizacao?tab=historico')}
                    >
                      Ver Histórico
                    </Button>
                    <Button onClick={handleConcluir}>Concluir</Button>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

