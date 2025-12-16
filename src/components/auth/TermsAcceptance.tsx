/**
 * TermsAcceptance - Componente de aceite de Termo de Uso
 * Exibido no primeiro login conforme PRD PARTE 8
 */

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, AlertCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TermsAcceptanceProps {
  onAccept: () => void;
}

export function TermsAcceptance({ onAccept }: TermsAcceptanceProps) {
  const { user } = useAuth();
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAccept = async () => {
    if (!user?.id || !accepted) return;

    setLoading(true);
    try {
      // Tentar inserir o aceite
      const { data, error } = await supabase
        .from('user_terms_acceptance')
        .insert({
          user_id: user.id,
          terms_version: '1.0',
          accepted_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        // Se erro for de tabela não encontrada
        if (error.code === 'PGRST205' || error.message?.includes('not found') || error.message?.includes('Could not find')) {
          console.error('Tabela user_terms_acceptance não encontrada:', error);
          
          // Em desenvolvimento, permitir continuar após aviso
          const shouldContinue = confirm(
            'ERRO: Tabela não encontrada no PostgREST.\n\n' +
            'Você executou o script 00_LGPD_FINAL_FIX.sql?\n\n' +
            'Opções:\n' +
            '1. Clique OK para continuar temporariamente (desenvolvimento)\n' +
            '2. Clique Cancelar para resolver o problema primeiro\n\n' +
            'Para resolver:\n' +
            '- Execute: 00_LGPD_FINAL_FIX.sql\n' +
            '- Aguarde 1-2 minutos\n' +
            '- Verifique Settings > API > Expose tables\n' +
            '- Recarregue a página'
          );
          
          if (shouldContinue) {
            // Salvar no localStorage como fallback temporário
            localStorage.setItem(`terms_accepted_${user.id}`, 'true');
            console.warn('Aceite salvo temporariamente no localStorage');
            onAccept();
          }
          setLoading(false);
          return;
        } 
        // Se erro for de violação de constraint única (já aceitou antes)
        else if (error.code === '23505' || error.message?.includes('duplicate') || error.message?.includes('unique')) {
          console.log('Usuário já aceitou os termos anteriormente');
          // Prosseguir normalmente
          onAccept();
          return;
        } 
        // Outros erros
        else {
          console.error('Erro ao registrar aceite:', error);
          alert(`Erro ao registrar aceite: ${error.message}\n\nCódigo: ${error.code}`);
          setLoading(false);
          return;
        }
      }

      // Sucesso!
      console.log('Termos aceitos com sucesso:', data);
      // Remover fallback do localStorage se existir
      localStorage.removeItem(`terms_accepted_${user.id}`);
      onAccept();
    } catch (error) {
      console.error('Erro inesperado ao aceitar termos:', error);
      alert(`Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] flex flex-col">
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <CardTitle>Termo de Uso - Aceite Obrigatório</CardTitle>
          </div>
          <CardDescription>
            Leia e aceite os termos de uso para continuar usando o sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Este é seu primeiro acesso. Você deve ler e aceitar o Termo de Uso para continuar.
            </AlertDescription>
          </Alert>

          <ScrollArea className="flex-1 border rounded-md p-4">
            <div className="prose prose-sm max-w-none">
              <h3>Termos e Condições de Uso</h3>
              <p>
                Ao acessar e utilizar o <strong>Sistema de Gestão de Quadro de Lotação</strong>,
                você concorda com os seguintes termos:
              </p>

              <h4>1. Uso Profissional</h4>
              <p>
                O acesso ao sistema é exclusivo para atividades profissionais relacionadas à gestão
                de recursos humanos e quadro de lotação.
              </p>

              <h4>2. Confidencialidade</h4>
              <p>
                Todos os dados acessados são confidenciais e devem ser tratados com máxima
                discrição.
              </p>

              <h4>3. Proibições</h4>
              <ul>
                <li>Compartilhar credenciais de acesso</li>
                <li>Exportar dados sem justificativa</li>
                <li>Acessar dados sem necessidade funcional</li>
              </ul>

              <h4>4. Responsabilidade</h4>
              <p>Você é responsável por todas as ações realizadas em sua conta.</p>

              <h4>5. Auditoria</h4>
              <p>
                Todos os acessos são registrados em auditoria conforme LGPD e políticas de
                segurança.
              </p>

              <h4>6. Violações</h4>
              <p>
                O uso indevido pode resultar em bloqueio de acesso, sanções administrativas e
                responsabilização legal.
              </p>

              <p className="text-xs text-muted-foreground mt-4">
                Para ler o termo completo, acesse:{' '}
                <a href="/terms-of-use" target="_blank" className="text-primary underline">
                  Termo de Uso Completo
                </a>
              </p>
            </div>
          </ScrollArea>

          <div className="flex items-center gap-2 p-4 border rounded-md bg-muted">
            <Checkbox
              id="accept-terms"
              checked={accepted}
              onCheckedChange={(checked) => setAccepted(checked === true)}
            />
            <Label htmlFor="accept-terms" className="cursor-pointer">
              Li e aceito os Termos de Uso do sistema
            </Label>
          </div>

          <Button onClick={handleAccept} disabled={!accepted || loading} className="w-full">
            {loading ? 'Processando...' : 'Aceitar e Continuar'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

