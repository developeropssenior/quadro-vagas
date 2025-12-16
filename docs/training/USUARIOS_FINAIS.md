# Guia de Treinamento - Usuários Finais

## 📋 Índice

1. [Visão Geral do Sistema](#visão-geral-do-sistema)
2. [Primeiros Passos](#primeiros-passos)
3. [Módulos do Sistema](#módulos-do-sistema)
4. [Perfis de Usuário e Permissões](#perfis-de-usuário-e-permissões)
5. [Tutoriais por Módulo](#tutoriais-por-módulo)
6. [Dicas e Boas Práticas](#dicas-e-boas-práticas)
7. [FAQ - Perguntas Frequentes](#faq---perguntas-frequentes)

---

## 🎯 Visão Geral do Sistema

O **Sistema de Gestão de Quadro de Lotação** é uma plataforma desenvolvida para auxiliar empresas no gerenciamento eficiente de vagas, postos de trabalho, propostas de alteração e conformidade com legislações trabalhistas (Lei 8.213/91 - Cotas PcD).

### Principais Funcionalidades

- ✅ **Dashboard Executivo**: Visualização de KPIs e métricas em tempo real
- ✅ **Quadro de Lotação**: Gestão completa de postos e vagas
- ✅ **Normalização**: Sincronização entre quadro previsto e efetivo
- ✅ **Propostas**: Workflow de aprovação para alterações no quadro
- ✅ **Analytics**: Relatórios e análises avançadas
- ✅ **Conformidade LGPD**: Portal do titular e gestão de dados pessoais
- ✅ **Conformidade Lei 8.213**: Controle de cotas para pessoas com deficiência

### Tecnologias Utilizadas

- Interface moderna e responsiva (React + TypeScript)
- Acesso via navegador web (Chrome, Firefox, Edge, Safari)
- Sincronização em tempo real
- Exportação de relatórios (Excel, PDF)

---

## 🚀 Primeiros Passos

### 1. Acesso ao Sistema

1. Abra seu navegador e acesse a URL fornecida pela equipe de TI
2. Você será redirecionado para a tela de login
3. Informe suas credenciais (e-mail e senha)
4. Clique em **"Entrar"**

> **Nota**: Na primeira vez, você precisará aceitar os Termos de Uso e a Política de Privacidade

### 2. Primeiro Login

Ao fazer login pela primeira vez:

1. **Aceite os Termos de Uso**: Leia e aceite os termos de uso do sistema
2. **Aceite a Política de Privacidade**: Leia e aceite a política de privacidade (LGPD)
3. **Complete seu Perfil**: Verifique se seus dados estão corretos
4. **Treinamento LGPD**: Se você tiver acesso a dados sensíveis, será necessário completar o treinamento LGPD

### 3. Navegação Básica

O sistema possui um menu lateral (sidebar) com os seguintes módulos:

- 🏠 **Dashboard** - Visão geral e KPIs
- 📊 **Quadro de Lotação** - Gestão de postos e vagas
- 🔄 **Normalização** - Sincronização de quadros
- 📋 **Propostas** - Workflow de aprovação
- 📈 **Analytics** - Relatórios e análises
- 🔐 **LGPD** - Portal do titular (se aplicável)
- ⚙️ **Configurações** - Ajustes do sistema

### 4. Menu do Usuário

No canto superior direito, você encontrará:

- **Seu Nome e Perfil**: Clique para ver seu perfil
- **Notificações**: Ícone de sino para ver notificações
- **Configurações**: Ajustes pessoais
- **Logout**: Sair do sistema

---

## 👥 Perfis de Usuário e Permissões

O sistema possui diferentes perfis de usuário, cada um com permissões específicas:

### 🔴 Administrador RH (rh_admin)

**Permissões Completas:**
- Acesso total a todos os módulos
- Criação, edição e exclusão de postos
- Aprovação de propostas em todos os níveis
- Execução de normalizações
- Exportação de relatórios
- Configuração do sistema
- Gestão de usuários e permissões

**Quando usar:** Gestão completa do sistema e configurações administrativas

### 🟠 Gerente

**Permissões:**
- Visualização do dashboard
- Criação e edição de postos
- Criação de propostas
- Aprovação de propostas (Nível 1)
- Visualização de normalizações
- Visualização de analytics
- Exportação de relatórios básicos

**Quando usar:** Gestão operacional do quadro de lotação e aprovação inicial de propostas

### 🟡 Coordenador

**Permissões:**
- Visualização do dashboard
- Visualização do quadro de lotação
- Criação de propostas
- Visualização de analytics

**Quando usar:** Coordenação de equipes e criação de propostas de alteração

### 🟢 Analista RH

**Permissões:**
- Visualização do dashboard
- Visualização do quadro de lotação
- Criação de propostas
- Visualização de analytics

**Quando usar:** Análise de dados e criação de propostas

### 🔵 Diretor

**Permissões:**
- Visualização do dashboard
- Visualização do quadro de lotação
- Aprovação de propostas (Nível 3 - Aprovação final)
- Visualização de analytics
- Exportação de relatórios executivos

**Quando usar:** Aprovação final de propostas e tomada de decisão estratégica

---

## 📚 Tutoriais por Módulo

### 🏠 Módulo 1: Dashboard

**Objetivo:** Visualizar KPIs e métricas do quadro de lotação em tempo real.

#### Funcionalidades Principais

1. **Cards de KPIs**
   - Taxa de Ocupação
   - Custo por Contratação
   - Qualidade de Contratação
   - Salário vs Mercado
   - Benefícios
   - Retenção
   - Vagas Abertas (tempo médio)
   - Trabalho Remoto vs Presencial

2. **Filtros Globais**
   - Empresa
   - Período
   - Centro de Custo
   - Posto (opcional)

3. **Previsão de Demanda (IA)**
   - Cards horizontais com scroll
   - Previsões por período
   - Clique para ver detalhes

4. **Análise de Competitividade**
   - Comparação com mercado
   - Indicadores de atratividade

5. **Insights IA**
   - Cruzamentos inteligentes
   - Recomendações automáticas

6. **Atividades Recentes**
   - Timeline dos últimos 7 dias
   - Ações realizadas no sistema

#### Passo a Passo: Visualizar Dashboard

1. Após o login, você será direcionado automaticamente para o Dashboard
2. Use os filtros no topo para selecionar:
   - **Empresa**: Selecione a empresa desejada
   - **Período**: Escolha o período de análise
   - **Centro de Custo**: Filtre por centro de custo específico
3. Visualize os cards de KPIs
4. Role a página para ver:
   - Previsão de Demanda
   - Análise de Competitividade
   - Insights IA
   - Atividades Recentes
5. Clique em qualquer card ou seção para ver detalhes

#### Dicas

- Use os filtros para análises específicas
- Clique nos KPIs para navegar diretamente para módulos relacionados
- Exporte relatórios clicando no botão de exportação (se disponível)

---

### 📊 Módulo 2: Quadro de Lotação

**Objetivo:** Gerenciar postos de trabalho e vagas do quadro de lotação.

#### Abas Disponíveis

1. **Manutenção do Quadro**
   - Listagem de todos os postos
   - Criação, edição e exclusão de postos
   - Visualização de detalhes

2. **Reservas**
   - Gestão de reservas de vagas
   - Controle de vagas reservadas

#### Passo a Passo: Criar um Novo Posto

1. Acesse **Quadro de Lotação** no menu lateral
2. Certifique-se de estar na aba **"Manutenção do Quadro"**
3. Clique no botão **"+ Novo Posto"** (canto superior direito)
4. Preencha o formulário:
   - **Nome do Posto**: Ex: "Analista de RH Sênior"
   - **Código**: Código único do posto
   - **Empresa**: Selecione a empresa
   - **Centro de Custo**: Selecione o centro de custo
   - **Função**: Selecione a função
   - **Quantidade de Vagas**: Número de vagas disponíveis
   - **Tipo de Contrato**: CLT, PJ, Estágio, etc.
   - **Modalidade**: Presencial, Remoto, Híbrido
   - **Salário Base**: Faixa salarial
   - **Benefícios**: Selecione os benefícios
   - **Requisitos**: Descreva os requisitos
   - **Cota PcD**: Se aplicável, marque se é vaga para pessoa com deficiência
5. Clique em **"Salvar"**

#### Passo a Passo: Editar um Posto

1. Na lista de postos, localize o posto desejado
2. Clique no ícone de **"..."** (três pontos) na linha do posto
3. Selecione **"Editar"**
4. Faça as alterações necessárias
5. Clique em **"Salvar"**

#### Passo a Passo: Visualizar Detalhes de um Posto

1. Na lista de postos, clique no ícone de **"..."** (três pontos)
2. Selecione **"Ver Detalhes"**
3. Uma janela será aberta com todas as informações do posto

#### Passo a Passo: Gerenciar Reservas

1. Acesse a aba **"Reservas"**
2. Visualize as reservas existentes
3. Para criar uma nova reserva:
   - Clique em **"+ Nova Reserva"**
   - Selecione o posto
   - Informe a quantidade de vagas a reservar
   - Defina a data de validade da reserva
   - Clique em **"Salvar"**

#### Filtros e Busca

- **Busca**: Use a barra de busca para encontrar postos por nome ou código
- **Filtros**: Use os filtros para:
  - Empresa
  - Centro de Custo
  - Função
  - Tipo de Contrato
  - Modalidade
  - Status (Ativo, Inativo, Reservado)

#### Dicas

- Use a busca para encontrar postos rapidamente
- Exporte a lista de postos para Excel usando o botão de exportação
- Verifique sempre a conformidade com cotas PcD antes de salvar

---

### 🔄 Módulo 3: Normalização

**Objetivo:** Sincronizar o quadro efetivo com o quadro previsto.

#### Abas Disponíveis

1. **Quadro Previsto**
   - Visualização do quadro planejado
   - Postos previstos para o período

2. **Quadro Efetivo**
   - Visualização do quadro atual
   - Postos efetivamente ocupados

3. **Histórico**
   - Histórico de normalizações realizadas
   - Detalhes de cada normalização

#### Passo a Passo: Executar Normalização

1. Acesse **Normalização** no menu lateral
2. Visualize o **Quadro Previsto** na primeira aba
3. Visualize o **Quadro Efetivo** na segunda aba
4. Compare as diferenças entre os quadros
5. Clique em **"Executar Normalização"** (disponível para Administradores e Gerentes)
6. Revise as alterações propostas
7. Confirme a normalização

> **Atenção**: A normalização pode alterar o quadro efetivo. Certifique-se de revisar todas as alterações antes de confirmar.

#### Passo a Passo: Visualizar Histórico

1. Acesse a aba **"Histórico"**
2. Visualize todas as normalizações realizadas
3. Clique em uma normalização para ver detalhes:
   - Data e hora da normalização
   - Usuário que executou
   - Alterações realizadas
   - Status

#### Dicas

- Execute normalizações regularmente para manter os quadros sincronizados
- Revise sempre o histórico antes de executar uma nova normalização
- Use os filtros para analisar períodos específicos

---

### 📋 Módulo 4: Propostas

**Objetivo:** Gerenciar propostas de alteração no quadro de lotação através de workflow de aprovação.

#### Abas Disponíveis

1. **Gestão de Propostas**
   - Listagem de todas as propostas
   - Criação de novas propostas
   - Acompanhamento de status

2. **Efetivar / Aprovar**
   - Propostas pendentes de aprovação
   - Aprovação ou reprovação de propostas

#### Passo a Passo: Criar uma Proposta

1. Acesse **Propostas** no menu lateral
2. Certifique-se de estar na aba **"Gestão de Propostas"**
3. Clique em **"+ Nova Proposta"**
4. Preencha o formulário:
   - **Tipo de Proposta**: Criação, Alteração ou Exclusão de posto
   - **Posto Relacionado**: Selecione o posto (se aplicável)
   - **Justificativa**: Descreva o motivo da proposta
   - **Impacto Financeiro**: Informe o impacto estimado
   - **Prazo**: Defina o prazo para implementação
   - **Anexos**: Adicione documentos de apoio (se necessário)
5. Clique em **"Enviar para Aprovação"**

#### Passo a Passo: Aprovar uma Proposta

1. Acesse a aba **"Efetivar / Aprovar"**
2. Visualize as propostas pendentes de aprovação
3. Clique em uma proposta para ver detalhes
4. Revise todas as informações:
   - Dados do posto
   - Justificativa
   - Impacto financeiro
   - Anexos
5. Escolha uma ação:
   - **Aprovar**: A proposta será aprovada e seguirá para o próximo nível
   - **Reprovar**: A proposta será reprovada e retornará ao criador
   - **Solicitar Alterações**: A proposta retornará para revisão
6. Adicione um comentário (obrigatório)
7. Clique em **"Confirmar"**

#### Workflow de Aprovação

O sistema possui um workflow de aprovação em níveis:

1. **Nível 1 - Gerente**: Aprovação inicial
2. **Nível 2 - RH Admin**: Aprovação técnica
3. **Nível 3 - Diretor**: Aprovação final

#### Status das Propostas

- 🟡 **Pendente**: Aguardando aprovação
- 🟢 **Aprovada**: Aprovada em todos os níveis
- 🔴 **Reprovada**: Reprovada em algum nível
- 🔵 **Em Revisão**: Retornada para alterações
- ✅ **Efetivada**: Proposta implementada no quadro

#### Passo a Passo: Acompanhar Status de uma Proposta

1. Na aba **"Gestão de Propostas"**, localize sua proposta
2. Visualize o status atual na coluna **"Status"**
3. Clique na proposta para ver:
   - Histórico de aprovações
   - Comentários dos aprovadores
   - Próximos passos

#### Dicas

- Sempre adicione uma justificativa clara ao criar propostas
- Anexe documentos de apoio quando necessário
- Acompanhe regularmente o status das propostas
- Use os filtros para encontrar propostas específicas

---

### 📈 Módulo 5: Analytics

**Objetivo:** Visualizar relatórios e análises avançadas do quadro de lotação.

#### Funcionalidades Principais

1. **Dashboard Analytics**
   - Gráficos e visualizações
   - Métricas consolidadas

2. **Consulta Vagas Previstas**
   - Análise de vagas planejadas
   - Projeções futuras

3. **Parâmetros de Comparação**
   - Comparação entre períodos
   - Benchmarking

4. **Ocupação de Vagas**
   - Taxa de ocupação por setor
   - Análise de ociosidade

5. **PcD (Pessoas com Deficiência)**
   - Conformidade com Lei 8.213/91
   - Análise de cotas

#### Passo a Passo: Visualizar Relatórios

1. Acesse **Analytics** no menu lateral
2. Selecione o tipo de análise desejado
3. Configure os filtros:
   - Período
   - Empresa
   - Centro de Custo
   - Outros filtros específicos
4. Visualize os gráficos e tabelas
5. Exporte o relatório clicando em **"Exportar"**

#### Passo a Passo: Exportar Relatórios

1. Após visualizar um relatório, clique em **"Exportar"**
2. Escolha o formato:
   - **Excel (.xlsx)**: Para análises em planilhas
   - **PDF**: Para apresentações e documentação
3. O arquivo será baixado automaticamente

#### Dicas

- Use os filtros para análises específicas
- Compare períodos diferentes para identificar tendências
- Exporte relatórios regularmente para backup
- Use os gráficos interativos para explorar os dados

---

### 🔐 Módulo 6: LGPD (Portal do Titular)

**Objetivo:** Gerenciar dados pessoais conforme a Lei Geral de Proteção de Dados.

> **Nota**: Este módulo é acessível apenas para usuários com permissões específicas ou através do portal público do titular.

#### Funcionalidades Principais

1. **Consulta de Dados**
   - Visualizar dados pessoais armazenados
   - Histórico de acessos

2. **Solicitação de Alteração**
   - Solicitar correção de dados
   - Atualizar informações

3. **Solicitação de Exclusão**
   - Solicitar exclusão de dados (direito ao esquecimento)
   - Acompanhar status da solicitação

4. **Portabilidade de Dados**
   - Exportar dados em formato estruturado

#### Passo a Passo: Consultar Dados do Titular

1. Acesse **LGPD** no menu lateral (ou portal público)
2. Informe os dados de identificação
3. Visualize os dados pessoais armazenados
4. Revise o histórico de acessos

#### Dicas

- Mantenha os dados sempre atualizados
- Revise periodicamente os dados armazenados
- Use o portal para exercer seus direitos LGPD

---

### ⚙️ Módulo 7: Configurações

**Objetivo:** Configurar o sistema e preferências pessoais.

> **Nota**: Algumas configurações são restritas a Administradores.

#### Funcionalidades Disponíveis

1. **Workflow de Aprovação**
   - Configurar níveis de aprovação
   - Definir aprovadores por nível

2. **Notificações**
   - Configurar preferências de notificação
   - Definir canais de comunicação

3. **Integrações**
   - Configurar integrações externas
   - Webhooks e APIs

4. **Auditoria**
   - Visualizar logs de auditoria
   - Rastreabilidade de ações

#### Passo a Passo: Configurar Notificações

1. Acesse **Configurações** no menu lateral
2. Clique em **"Notificações"**
3. Configure suas preferências:
   - **Email**: Receber notificações por e-mail
   - **Sistema**: Receber notificações no sistema
   - **Tipos de Notificação**: Selecione quais eventos deseja receber
4. Clique em **"Salvar"**

#### Dicas

- Configure as notificações conforme sua necessidade
- Revise regularmente as configurações de workflow
- Consulte os logs de auditoria para rastreabilidade

---

## 💡 Dicas e Boas Práticas

### Segurança

- ✅ **Nunca compartilhe suas credenciais** com outras pessoas
- ✅ **Faça logout** ao sair do computador
- ✅ **Use senhas fortes** e altere-as regularmente
- ✅ **Não acesse o sistema** em computadores públicos sem fazer logout

### Performance

- ✅ **Use os filtros** para reduzir a quantidade de dados carregados
- ✅ **Exporte relatórios grandes** em vez de visualizar tudo na tela
- ✅ **Feche abas não utilizadas** para melhorar a performance

### Qualidade dos Dados

- ✅ **Preencha todos os campos obrigatórios** ao criar registros
- ✅ **Revise os dados** antes de salvar
- ✅ **Mantenha os dados atualizados** regularmente
- ✅ **Use descrições claras** em justificativas e comentários

### Conformidade

- ✅ **Verifique a conformidade com cotas PcD** antes de criar postos
- ✅ **Revise as normalizações** antes de executá-las
- ✅ **Mantenha a documentação** das propostas atualizada
- ✅ **Siga o workflow de aprovação** corretamente

---

## ❓ FAQ - Perguntas Frequentes

### Acesso e Login

**P: Esqueci minha senha. Como recuperar?**
R: Clique em "Esqueci minha senha" na tela de login e siga as instruções enviadas por e-mail.

**P: Não consigo acessar o sistema. O que fazer?**
R: Verifique se você está usando a URL correta e se suas credenciais estão corretas. Entre em contato com o suporte técnico se o problema persistir.

**P: Posso acessar o sistema de qualquer dispositivo?**
R: Sim, o sistema é responsivo e pode ser acessado de computadores, tablets e smartphones através do navegador.

### Funcionalidades

**P: Como criar um novo posto?**
R: Acesse "Quadro de Lotação" > "Manutenção do Quadro" > "+ Novo Posto" e preencha o formulário.

**P: Posso editar um posto que já foi aprovado?**
R: Depende das permissões do seu perfil. Geralmente, é necessário criar uma proposta de alteração.

**P: Como aprovar uma proposta?**
R: Acesse "Propostas" > "Efetivar / Aprovar" > Selecione a proposta > Revise > Aprove ou Reprove.

**P: O que é normalização?**
R: Normalização é o processo de sincronizar o quadro efetivo com o quadro previsto, garantindo que os dados estejam atualizados.

**P: Como exportar relatórios?**
R: Na tela de Analytics ou em qualquer lista, clique no botão "Exportar" e escolha o formato (Excel ou PDF).

### Permissões

**P: Não consigo ver determinada funcionalidade. Por quê?**
R: Suas permissões são baseadas no seu perfil de usuário. Entre em contato com o administrador do sistema se precisar de acesso adicional.

**P: Posso ter mais de um perfil?**
R: Sim, dependendo da configuração do sistema, você pode ter múltiplos perfis associados à sua conta.

### Problemas Técnicos

**P: O sistema está lento. O que fazer?**
R: Tente usar filtros mais específicos, fechar abas não utilizadas ou atualizar a página (F5).

**P: Recebi uma mensagem de erro. O que fazer?**
R: Anote a mensagem de erro completa e entre em contato com o suporte técnico informando o que você estava fazendo quando o erro ocorreu.

**P: Os dados não estão atualizando. Por quê?**
R: Verifique sua conexão com a internet e tente atualizar a página (F5). Se o problema persistir, entre em contato com o suporte.

### Conformidade

**P: Como verificar se estou em conformidade com cotas PcD?**
R: Acesse "Analytics" > "PcD" para visualizar a análise de conformidade com a Lei 8.213/91.

**P: Como solicitar acesso aos meus dados (LGPD)?**
R: Acesse o módulo "LGPD" ou o portal público do titular e faça sua solicitação.

---

## 📞 Suporte

### Contatos

- **Suporte Técnico**: [e-mail ou telefone]
- **Horário de Atendimento**: [horário]
- **Portal de Suporte**: [URL]

### Como Solicitar Suporte

1. Tente resolver o problema usando este guia
2. Consulte o FAQ acima
3. Entre em contato com o suporte técnico informando:
   - Seu nome e perfil de usuário
   - Descrição detalhada do problema
   - Mensagens de erro (se houver)
   - Passos para reproduzir o problema

---

## 📚 Recursos Adicionais

- [Guia de Treinamento para Suporte Técnico](./SUPORTE_TECNICO.md)
- [Documentação Técnica](../architecture.md)
- [Troubleshooting](../TROUBLESHOOTING_LGPD.md)

---

**Última atualização:** Dezembro 2025  
**Versão:** 1.0

