/**
 * Termo de Uso do Sistema
 * Conforme PRD PARTE 8 - Políticas e Documentos Obrigatórios
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function TermsOfUse() {
  return (
    <div className="container mx-auto py-6 space-y-6 max-w-4xl">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <FileText className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Termo de Uso</h1>
        </div>
        <p className="text-muted-foreground">
          Sistema de Gestão de Quadro de Lotação - Última atualização: 15/12/2025
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Termos e Condições de Uso</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none space-y-4">
          <p>
            Ao acessar e utilizar o <strong>Sistema de Gestão de Quadro de Lotação</strong>, você
            concorda com os seguintes termos:
          </p>

          <div>
            <h3 className="font-semibold mb-2">1. Uso Profissional</h3>
            <p>
              O acesso ao sistema é exclusivo para atividades profissionais relacionadas à gestão de
              recursos humanos e quadro de lotação. O uso pessoal ou não autorizado é
              expressamente proibido.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">2. Confidencialidade</h3>
            <p>
              Todos os dados acessados através do sistema são confidenciais e devem ser tratados
              com máxima discrição. Você é responsável por manter a confidencialidade das
              informações acessadas.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">3. Proibições</h3>
            <p>É expressamente proibido:</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>Compartilhar credenciais de acesso com terceiros</li>
              <li>Exportar dados sem justificativa adequada</li>
              <li>Acessar dados sem necessidade funcional</li>
              <li>Usar dados para fins não autorizados</li>
              <li>Realizar ações que comprometam a segurança do sistema</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">4. Responsabilidade</h3>
            <p>
              Você é responsável por todas as ações realizadas em sua conta. Mantenha suas
              credenciais seguras e notifique imediatamente qualquer uso não autorizado.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">5. Auditoria</h3>
            <p>
              Todos os acessos e ações no sistema são registrados em auditoria conforme LGPD e
              políticas de segurança. Os logs podem ser revisados para fins de segurança e
              conformidade.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">6. Violações</h3>
            <p>
              O uso indevido do sistema ou violação destes termos pode resultar em:
            </p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>Bloqueio imediato do acesso</li>
              <li>Sanções administrativas</li>
              <li>Responsabilização legal conforme LGPD</li>
              <li>Demissão por justa causa (quando aplicável)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">7. Conformidade LGPD</h3>
            <p>
              O uso do sistema deve estar em conformidade com a Lei Geral de Proteção de Dados
              (LGPD). Acesse a{' '}
              <a href="/privacy-policy" className="text-primary underline">
                Política de Privacidade
              </a>{' '}
              para mais informações.
            </p>
          </div>

          <div className="mt-6 p-4 bg-muted rounded-md">
            <p className="text-sm">
              <strong>Data de Aceite:</strong> Ao acessar o sistema pela primeira vez, você
              confirma que leu, compreendeu e aceita estes termos de uso.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

