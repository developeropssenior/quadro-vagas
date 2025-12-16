/**
 * Política de Privacidade
 * Conforme PRD PARTE 8 - Políticas e Documentos Obrigatórios
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="container mx-auto py-6 space-y-6 max-w-4xl">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Política de Privacidade</h1>
        </div>
        <p className="text-muted-foreground">
          Sistema de Gestão de Quadro de Lotação - Última atualização: 15/12/2025
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>1. INTRODUÇÃO</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <p>
            [Nome da Empresa] respeita sua privacidade e está comprometida com a Lei Geral de
            Proteção de Dados (LGPD - Lei nº 13.709/2018). Esta Política de Privacidade descreve
            como coletamos, usamos, armazenamos e protegemos seus dados pessoais.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>2. DADOS COLETADOS</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Dados Cadastrais:</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Nome completo</li>
              <li>CPF</li>
              <li>E-mail</li>
              <li>Telefone</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Dados Profissionais:</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Cargo/função</li>
              <li>Unidade/área de lotação</li>
              <li>Salário/faixa salarial</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Dados Sensíveis:</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Informações de PcD (apenas se aplicável)</li>
              <li>Tipo de deficiência</li>
              <li>CID (quando aplicável)</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>3. FINALIDADES</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <ul className="list-disc list-inside space-y-1">
            <li>Gestão de recursos humanos</li>
            <li>Cumprimento de obrigações legais (Lei 8.213 - cota PcD)</li>
            <li>Segurança e auditoria</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>4. BASES LEGAIS</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <ul className="list-disc list-inside space-y-1">
            <li>Execução de contrato de trabalho (Art. 7º, V LGPD)</li>
            <li>Cumprimento de obrigação legal (Art. 7º, II e Art. 11, II, a LGPD)</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>5. COMPARTILHAMENTO</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <p>Seus dados podem ser compartilhados com:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Ministério do Trabalho e Emprego (MTE) - para fiscalização de cota PcD</li>
            <li>Prestadores de serviço (cloud, e-mail) sob contrato com cláusulas LGPD</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>6. SEUS DIREITOS</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <p>Você pode exercer os seguintes direitos conforme Art. 18 da LGPD:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Acessar seus dados</li>
            <li>Corrigir dados incorretos</li>
            <li>Solicitar exclusão (quando permitido)</li>
            <li>Exportar dados (portabilidade)</li>
            <li>Revogar consentimento (quando aplicável)</li>
            <li>Contestar tratamento</li>
          </ul>
          <p className="mt-4">
            <strong>Acesse:</strong>{' '}
            <a href="/lgpd/titular" className="text-primary underline">
              Portal do Titular
            </a>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>7. RETENÇÃO</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <p>
            Dados mantidos por <strong>5 anos</strong> após desligamento conforme obrigação legal
            (CLT e legislação fiscal).
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>8. SEGURANÇA</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <p>Implementamos medidas técnicas e organizacionais para proteger seus dados:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Criptografia TLS 1.3 em trânsito</li>
            <li>Criptografia AES-256 em repouso (dados sensíveis)</li>
            <li>Controle de acesso baseado em função (RBAC)</li>
            <li>Logs de auditoria</li>
            <li>Data Loss Prevention (DLP)</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>9. CONTATO DPO</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <p>
            Para questões sobre tratamento de dados pessoais ou exercício de direitos, entre em
            contato com o Encarregado de Proteção de Dados (DPO):
          </p>
          <ul className="list-none space-y-1 mt-2">
            <li>
              <strong>E-mail:</strong> dpo@empresa.com
            </li>
            <li>
              <strong>Telefone:</strong> +55 11 XXXX-XXXX
            </li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>10. ATUALIZAÇÕES</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <p>
            Esta política pode ser atualizada periodicamente. A versão atual está sempre
            disponível nesta página.
          </p>
          <p className="mt-2">
            <strong>Última atualização:</strong> 15/12/2025
            <br />
            <strong>Versão:</strong> 1.0
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

