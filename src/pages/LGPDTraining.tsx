/**
 * Página de Treinamento LGPD
 * Módulos de treinamento e quiz de validação
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { trainingService } from '@/services/supabase/training.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle2, Book, Award } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct: number;
}

const TRAINING_MODULES = [
  {
    id: 'modulo1',
    title: 'Fundamentos LGPD',
    content: [
      'O que são dados pessoais e sensíveis',
      'Princípios da LGPD',
      'Direitos dos titulares',
      'Penalidades (até 2% faturamento ou R$ 50M)',
    ],
  },
  {
    id: 'modulo2',
    title: 'Uso Correto do Sistema',
    content: [
      'Como acessar apenas dados necessários',
      'Quando solicitar acesso a dados PcD',
      'Exportação responsável de relatórios',
      'O que fazer em caso de incidente',
    ],
  },
  {
    id: 'modulo3',
    title: 'Prática',
    content: [
      'Simulação de solicitação de titular',
      'Cenários de incidentes',
      'Exercício de RIPD simplificado',
    ],
  },
];

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Dados de PcD são considerados:',
    options: ['Dados pessoais comuns', 'Dados pessoais sensíveis', 'Dados públicos', 'Não são dados pessoais'],
    correct: 1,
  },
  {
    id: 'q2',
    question: 'Qual o prazo para responder solicitações de titulares?',
    options: ['5 dias', '10 dias', '15 dias', '30 dias'],
    correct: 2,
  },
  {
    id: 'q3',
    question: 'Acesso a dados sensíveis requer:',
    options: [
      'Apenas permissão',
      'Permissão + justificativa',
      'Apenas justificativa',
      'Nenhuma validação',
    ],
    correct: 1,
  },
  {
    id: 'q4',
    question: 'Qual a base legal para tratamento de dados PcD?',
    options: [
      'Consentimento',
      'Cumprimento de obrigação legal (Lei 8.213)',
      'Legítimo interesse',
      'Execução de contrato',
    ],
    correct: 1,
  },
];

export default function LGPDTraining() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [trainingStatus, setTrainingStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentModule, setCurrentModule] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    loadTrainingStatus();
  }, []);

  const loadTrainingStatus = async () => {
    if (!user?.id) return;

    setLoading(true);
    try {
      const status = await trainingService.getTrainingStatus(user.id);
      setTrainingStatus(status);
    } catch (error) {
      console.error('Erro ao carregar status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuizAnswer = (questionId: string, answerIndex: number) => {
    setQuizAnswers({ ...quizAnswers, [questionId]: answerIndex });
  };

  const handleCompleteQuiz = () => {
    // Verificar respostas
    const correctAnswers = QUIZ_QUESTIONS.filter(
      (q) => quizAnswers[q.id] === q.correct
    ).length;
    const percentage = (correctAnswers / QUIZ_QUESTIONS.length) * 100;

    if (percentage >= 75) {
      setQuizCompleted(true);
      toast({
        title: 'Quiz concluído',
        description: `Você acertou ${correctAnswers} de ${QUIZ_QUESTIONS.length} questões (${Math.round(percentage)}%)`,
      });
    } else {
      toast({
        title: 'Quiz não aprovado',
        description: `Você precisa acertar pelo menos 75% (${correctAnswers}/${QUIZ_QUESTIONS.length}). Tente novamente.`,
        variant: 'destructive',
      });
    }
  };

  const handleCompleteTraining = async () => {
    if (!user?.id) return;

    setCompleting(true);
    try {
      await trainingService.completeTraining(user.id);
      toast({
        title: 'Treinamento concluído',
        description: 'Seu certificado LGPD foi registrado. Válido por 1 ano.',
      });
      await loadTrainingStatus();
      navigate('/');
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível concluir o treinamento',
        variant: 'destructive',
      });
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (trainingStatus?.valid) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-green-600" />
              <CardTitle>Treinamento LGPD Válido</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                Seu treinamento LGPD está válido até{' '}
                {trainingStatus.expiresAt &&
                  new Date(trainingStatus.expiresAt).toLocaleDateString('pt-BR')}
                .
              </AlertDescription>
            </Alert>
            {trainingStatus.daysUntilExpiry && trainingStatus.daysUntilExpiry <= 30 && (
              <Alert variant="destructive">
                <AlertDescription>
                  Atenção: Seu treinamento expira em {trainingStatus.daysUntilExpiry} dias. Renove
                  antes do vencimento.
                </AlertDescription>
              </Alert>
            )}
            <Button onClick={() => navigate('/')} variant="outline" className="w-full">
              Voltar ao Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Book className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Treinamento LGPD Obrigatório</h1>
        </div>
        <p className="text-muted-foreground">
          Conclua o treinamento para acessar dados sensíveis. Validade: 1 ano.
        </p>
      </div>

      {/* Módulos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TRAINING_MODULES.map((module, index) => (
          <Card key={module.id} className={index <= currentModule ? 'border-primary' : ''}>
            <CardHeader>
              <CardTitle className="text-lg">{module.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-1 text-sm">
                {module.content.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
              {index < currentModule && (
                <Badge className="mt-2 bg-green-600">Concluído</Badge>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quiz */}
      {currentModule >= TRAINING_MODULES.length && (
        <Card>
          <CardHeader>
            <CardTitle>Quiz de Validação</CardTitle>
            <CardDescription>
              Responda corretamente pelo menos 75% das questões para concluir o treinamento
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {QUIZ_QUESTIONS.map((question) => (
              <div key={question.id} className="space-y-3">
                <Label className="text-base font-semibold">{question.question}</Label>
                <div className="space-y-2">
                  {question.options.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Checkbox
                        checked={quizAnswers[question.id] === index}
                        onCheckedChange={() => handleQuizAnswer(question.id, index)}
                      />
                      <Label className="font-normal cursor-pointer">{option}</Label>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {quizCompleted ? (
              <div className="space-y-4">
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    Parabéns! Você concluiu o quiz com sucesso. Clique no botão abaixo para
                    finalizar o treinamento.
                  </AlertDescription>
                </Alert>
                <Button onClick={handleCompleteTraining} disabled={completing} className="w-full">
                  {completing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Concluindo...
                    </>
                  ) : (
                    <>
                      <Award className="h-4 w-4 mr-2" />
                      Concluir Treinamento
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <Button onClick={handleCompleteQuiz} className="w-full">
                Verificar Respostas
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {currentModule < TRAINING_MODULES.length && (
        <div className="flex justify-end">
          <Button onClick={() => setCurrentModule(currentModule + 1)}>
            Próximo Módulo
          </Button>
        </div>
      )}
    </div>
  );
}

