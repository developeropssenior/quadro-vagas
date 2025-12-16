# PRD - SISTEMA DE GESTÃO DE QUADRO DE LOTAÇÃO
## PARTE 9: INVENTÁRIO COMPLETO DE TELAS E COMPORTAMENTOS

---

## 📋 INFORMAÇÕES DO DOCUMENTO
- **Data:** 15 de Dezembro de 2025
- **Versão:** 1.0
- **Status:** Inventário de Telas
- **Público:** Desenvolvedores Frontend, UX Designers, QA
- **Objetivo:** Listar todas as telas previstas antes de detalhar comportamentos

---

## 📊 VISÃO GERAL

Este documento apresenta o **inventário completo de todas as telas** do Sistema de Gestão de Quadro de Lotação, organizadas por módulo. Cada tela será posteriormente detalhada com comportamentos, validações, interações e regras de negócio específicas.

**Total Estimado:** ~35 telas principais + modais/slides

---

## 🎯 MÓDULOS E ESTRUTURA DE NAVEGAÇÃO

```
SISTEMA QUADRO DE LOTAÇÃO
│
├── 🏠 DASHBOARD (1 tela principal)
│
├── 📊 QUADRO DE LOTAÇÃO (2 sub-telas)
│   ├── Manutenção do Quadro
│   └── Reservas
│
├── 🔄 NORMALIZAÇÃO (3 sub-telas)
│   ├── Quadro Previsto
│   ├── Quadro Efetivo
│   └── Histórico de Normalização
│
├── 📋 PROPOSTAS (2 sub-telas)
│   ├── Gestão de Propostas
│   └── Efetivar/Aprovar (Workflow)
│
├── 📈 ANALYTICS (5 sub-telas)
│   ├── Dashboard Analytics
│   ├── Consulta Vagas Previstas
│   ├── Parâmetros de Comparação
│   ├── Ocupação de Vagas
│   └── PcD (Pessoas com Deficiência)
│
├── 🔐 LGPD (1 tela)
│   └── Portal do Titular
│
└── ⚙️ CONFIGURAÇÕES (5 sub-telas)
    ├── Workflow de Aprovação
    ├── Notificações
    ├── Integrações
    ├── Auditoria
    └── Metas e KPIs
```

---

## 📑 INVENTÁRIO DETALHADO DE TELAS

### 🏠 MÓDULO 1: DASHBOARD

#### TELA 1.1: Dashboard Principal
**Rota:** `/dashboard` ou `/`  
**Tipo:** Tela principal  
**Acesso:** Todos os perfis autenticados  

**Componentes:**
- Header com filtros globais (Empresa, Período, Centro de Custo)
- Menu Usuário (Perfil, Configurações, Logout)
- 8 Cards de KPIs:
  - Taxa de Ocupação
  - Custo por Contratação
  - Qualidade de Contratação
  - Salário vs Mercado
  - Benefícios
  - Retenção
  - Vagas Abertas (tempo médio)
  - Trabalho Remoto vs Presencial
- Seção: Previsão de Demanda (IA) - cards horizontais com scroll
- Seção: Análise de Competitividade
- Seção: Cruzamentos Inteligentes (Insights IA)
- Seção: Atividades Recentes (Timeline últimos 7 dias)

**Modais/Dialogs:**
- Modal: Detalhes de Previsão de Demanda
- Modal: Análise de Competitividade Completa
- Modal: Detalhes de Insight (com recomendações)
- Slide-in: Histórico Completo de Atividades

---

## 🔍 DETALHAMENTO DE COMPORTAMENTOS

### 🏠 DASHBOARD PRINCIPAL - COMPORTAMENTOS DETALHADOS

#### 1. HEADER - FILTROS GLOBAIS

##### Filtro: Empresa
**Tipo:** Dropdown simples com multi-select  
**Comportamento Padrão:** Empresa do usuário logado vem pré-selecionada  
**Obrigatoriedade:** Obrigatório (mínimo 1 empresa selecionada)  
**Permissões:** Usuário vê apenas empresas que tem permissão de acesso  
**Atualização:** Automática - ao selecionar/desselecionar empresas, todos os dados do dashboard atualizam imediatamente sem necessidade de clicar em botão  
**Comportamento ao Trocar:** Mantém os outros filtros (Período, Posto de Trabalho)  
**Loading:** Mostra indicador de carregamento durante atualização dos dados  

##### Filtro: Período
**Tipo:** Seletor híbrido (Date Picker OU Dropdown de Plano de Vagas)  
**Opções:**
- **Por Data:** Date picker com data início e data fim
- **Por Plano:** Dropdown com lista de planos de vagas disponíveis
**Comportamento Padrão:** Plano de vagas vigente na data atual vem pré-selecionado  
**Períodos Pré-definidos:** Não possui (apenas data customizada ou plano específico)  
**Validações:**
- Período máximo: 12 meses
- Data início deve ser menor ou igual a data fim
- Não permite período futuro além dos planos cadastrados
**Atualização:** Automática - ao trocar período (data ou plano), todos os dados do dashboard atualizam imediatamente  
**Comportamento ao Trocar:** Mantém os outros filtros (Empresa, Posto de Trabalho)  
**Loading:** Mostra indicador de carregamento durante atualização dos dados  

##### Filtro: Posto de Trabalho
**Tipo:** Dropdown simples com multi-select  
**Comportamento Padrão:** Vazio (nenhum posto selecionado - mostra dados agregados de todos os postos)  
**Obrigatoriedade:** Opcional  
**Permissões:** Mostra apenas postos de trabalho que o usuário tem permissão de visualizar  
**Busca:** Lista todos os postos disponíveis (código + descrição)  
**Atualização:** Automática - ao selecionar/desselecionar postos, todos os dados do dashboard atualizam imediatamente  
**Comportamento ao Trocar:** Mantém os outros filtros (Empresa, Período)  
**Loading:** Mostra indicador de carregamento durante atualização dos dados  

##### Botão "Filtrar"
**Status:** Removido  
**Motivo:** Todos os filtros atualizam automaticamente ao serem modificados  

---

#### 2. CARDS DE KPIs

##### Card: Taxa de Ocupação
**Fórmula de Cálculo:**
```
Taxa de Ocupação (%) = (Vagas Efetivas / Vagas Previstas) × 100
```

**Configurações:**
- **Meta:** Configurável por empresa/período em `/configuracoes/metas-kpis` (ex: 95%)
- **Faixas de Status:** Configuráveis em `/configuracoes/metas-kpis`
  - Exemplo padrão: >95% = ✅ Verde (Acima), 85-95% = ⚠️ Amarelo (Dentro), <85% = ❌ Vermelho (Abaixo)

**Apresentação:**
- Valor principal: Percentual com 1 casa decimal (ex: "96.5%")
- Linha secundária: "Meta: 95%" (valor configurado)
- Badge de status: Cor + texto (ex: "✅ Acima da Meta")

**Interação ao Clicar:**
- Navega para: `/quadro/manutencao` (Tela de Manutenção do Quadro)
- Mantém os filtros aplicados no dashboard

**Atualização:**
- Automática: A cada 5 minutos (background refresh)
- Manual: Quando filtros são alterados
- Real-time: Quando ocorre normalização ou admissão

---

##### Card: Custo por Contratação
**Fórmula de Cálculo:**
```
Custo por Contratação = Custo Total de Recrutamento / Número de Admissões
```

**Período de Cálculo:**
- Últimos 12 meses a partir da data atual (rolling 12 months)
- Considera apenas admissões efetivadas no período

**Configurações:**
- **Budget Planejado:** Configurável em `/configuracoes/metas-kpis` (ex: R$ 4.5k)
- Valor atualizado por empresa/período

**Apresentação:**
- Valor principal: Custo médio formatado em moeda (ex: "R$ 3.2k")
- Linha secundária: "Budget: R$ 4.5k" (valor configurado)
- Indicador de variação: "29% ↓" (comparação com budget planejado)
  - Verde se abaixo do budget
  - Amarelo se próximo (±10%)
  - Vermelho se acima do budget

**Cálculo da Variação:**
```
Variação (%) = ((Custo Real - Budget) / Budget) × 100
```

**Interação ao Clicar:**
- Não faz nada (card apenas informativo)
- Cursor: Default (não mostra cursor pointer)

**Atualização:**
- Automática: A cada 5 minutos (background refresh)
- Manual: Quando filtros são alterados

---

##### Card: Qualidade de Contratação
**Fórmula de Cálculo:**
```
Qualidade (Score 0-10) = Taxa de Aprovação em Período Probatório
Taxa de Aprovação (%) = (Colaboradores Aprovados / Total Admitidos) × 100
Score = (Taxa de Aprovação / 100) × 10
```

**Período de Cálculo:**
- Últimos 12 meses a partir da data atual (rolling 12 months)
- Considera apenas colaboradores que completaram o período probatório (geralmente 90 dias)
- Colaboradores aprovados = não desligados durante ou ao final do probatório

**Configurações:**
- **Meta:** Configurável em `/configuracoes/metas-kpis` (ex: 8.0)
- **Faixas de Status:** Configuráveis em `/configuracoes/metas-kpis`
  - Exemplo padrão: ≥8.0 = ✅ Verde (Em Alta), 6.0-7.9 = ⚠️ Amarelo (Atenção), <6.0 = ❌ Vermelho (Crítico)

**Apresentação:**
- Valor principal: Score formatado com 1 casa decimal (ex: "8.4/10")
- Linha secundária: "Meta: 8.0" (valor configurado)
- Badge de status: Cor + texto (ex: "✅ Em Alta")

**Interação ao Clicar:**
- Não faz nada (card apenas informativo)
- Cursor: Default (não mostra cursor pointer)

**Atualização:**
- Automática: A cada 5 minutos (background refresh)
- Manual: Quando filtros são alterados
- Recalcula ao final de cada período probatório

---

##### Card: Salário vs Mercado
**Fórmula de Cálculo:**
```
Comparação = Média Salarial Interna vs Média Salarial do Mercado
Gap (%) = ((Média Interna - Média Mercado) / Média Mercado) × 100
```

**Período de Cálculo:**
- Últimos 12 meses a partir da data atual (rolling 12 months)
- Considera apenas colaboradores ativos no período

**Fonte de Dados:**
- **Dados Internos:** Salários dos colaboradores do sistema
- **Dados Externos:** Integração com fontes de market data (Glassdoor, LinkedIn, ou outro provider configurado)
- Fonte externa configurável em: `/configuracoes/integracoes` → Market Data

**Configurações:**
- **Fonte de Market Data:** Configurável (Glassdoor, LinkedIn, Custom API)
- **Frequência de Atualização:** Diária, Semanal, Mensal (configurável)
- **Faixas de Alerta:** Configuráveis no menu Configurações
  - Exemplo padrão: >+10% = ✅ Verde (Acima do Mercado), -5% a +10% = ⚠️ Amarelo (Competitivo), <-5% = ❌ Vermelho (Abaixo do Mercado)

**Apresentação:**
- Valor principal: Média salarial interna formatada em moeda (ex: "R$ 5.2k")
- Linha secundária: "Mercado: R$ 5.8k" (média externa)
- Indicador de gap: "10% ↓" (percentual de diferença)
  - Verde se acima do mercado (paga mais)
  - Amarelo se competitivo (±10%)
  - Vermelho se abaixo do mercado (paga menos)

**Cálculo do Gap:**
```
Gap (%) = ((Média Interna - Média Mercado) / Média Mercado) × 100
```

**Interação ao Clicar:**
- Não faz nada (card apenas informativo)
- Cursor: Default (não mostra cursor pointer)

**Atualização:**
- Automática: Conforme frequência configurada para market data (diária, semanal ou mensal)
- Manual: Quando filtros são alterados
- Background: Sincronização com fonte externa via integração configurada

---

##### Card: Retenção (Turnover)
**Fórmula de Cálculo:**
```
Turnover Mensal (%) = (Total de Desligamentos / Média de Funcionários) × 100
Média de Funcionários = (Funcionários Início do Mês + Funcionários Fim do Mês) / 2
```

**Período de Cálculo:**
- Mês atual (referência: mês vigente)
- Considera todos os desligamentos (voluntários e involuntários) do mês

**Tipos de Desligamento Considerados:**
- Desligamentos voluntários (pedidos de demissão)
- Desligamentos involuntários (demissões)
- Ambos contabilizados no cálculo do turnover

**Configurações:**
- **Meta:** Configurável em `/configuracoes/metas-kpis` (ex: 2.5%)
- **Faixas de Alerta:** Configuráveis em `/configuracoes/metas-kpis`
  - Exemplo padrão: <2% = ✅ Verde (Baixo), 2-5% = ⚠️ Amarelo (Aceitável), >5% = ❌ Vermelho (Alto)

**Apresentação:**
- Valor principal: Percentual com 1 casa decimal (ex: "3.2%")
- Linha secundária: "Meta: 2.5%" (valor configurado)
- Badge de status: Cor + texto (ex: "⚠️ Aceitável")
- Indicador de tendência: Comparação com mês anterior (ex: "+0.5% ↑" ou "-0.3% ↓")

**Objetivo:**
- Medir a capacidade da empresa de reter talentos
- Identificar problemas no clima organizacional e gestão de pessoas
- Sinalizar necessidade de ações de retenção

**Interação ao Clicar:**
- Não faz nada (card apenas informativo)
- Cursor: Default (não mostra cursor pointer)

**Atualização:**
- Automática: A cada 5 minutos (background refresh)
- Manual: Quando filtros são alterados
- Real-time: Quando ocorre desligamento no sistema

---

##### Card: Vagas Abertas (Tempo Médio)
**Fórmula de Cálculo:**
```
Tempo Médio (dias) = Σ (Data Preenchimento - Data Abertura) / Número de Vagas Preenchidas
```

**Período de Cálculo:**
- Últimos 12 meses a partir da data atual (rolling 12 months)
- Considera apenas vagas que foram preenchidas no período (com data de admissão)

**Vagas Consideradas:**
- Vagas abertas e preenchidas no período
- Calcula o tempo desde a data de abertura até a data de efetivação da admissão
- Exclui vagas ainda em aberto (sem data de fechamento)

**Configurações:**
- **Meta/Benchmark:** Configurável em `/configuracoes/metas-kpis` (ex: 30 dias)
- **Faixas de Alerta:** Configuráveis em `/configuracoes/metas-kpis`
  - Exemplo padrão: <30 dias = ✅ Verde (Rápido), 30-60 dias = ⚠️ Amarelo (Aceitável), >60 dias = ❌ Vermelho (Lento)

**Apresentação:**
- Valor principal: Tempo médio em dias (ex: "45 dias")
- Linha secundária: "Meta: 30 dias" (valor configurado)
- Badge de status: Cor + texto (ex: "⚠️ Aceitável")
- Indicador de variação: Comparação com período anterior (ex: "+5 dias ↑" ou "-3 dias ↓")

**Objetivo:**
- Medir a eficiência do processo de recrutamento e seleção
- Identificar gargalos no time-to-hire
- Comparar performance com benchmark de mercado

**Interação ao Clicar:**
- Não faz nada (card apenas informativo)
- Cursor: Default (não mostra cursor pointer)

**Atualização:**
- Automática: A cada 5 minutos (background refresh)
- Manual: Quando filtros são alterados
- Real-time: Quando uma vaga é preenchida (admissão efetivada)

---

##### Card: Trabalho Remoto vs Presencial
**O que Apresenta:**
- Distribuição percentual dos colaboradores por tipo de trabalho
- Baseado no campo "Tipo de Contrato" do colaborador

**Critérios de Classificação:**
- **Remoto:** Colaboradores com contrato 100% remoto (trabalho à distância)
- **Presencial:** Colaboradores com contrato 100% presencial (trabalho no local)
- **Híbrido:** Colaboradores com contrato híbrido (misto de remoto e presencial)

**Período de Referência:**
- Mês atual (colaboradores ativos no mês vigente)
- Snapshot do estado atual da força de trabalho

**Fórmula de Cálculo:**
```
% Remoto = (Total Colaboradores Remotos / Total Colaboradores Ativos) × 100
% Presencial = (Total Colaboradores Presenciais / Total Colaboradores Ativos) × 100
% Híbrido = (Total Colaboradores Híbridos / Total Colaboradores Ativos) × 100
```

**Apresentação:**
- Valor principal: Percentual da categoria predominante (ex: "65% Presencial")
- Linha secundária: Distribuição completa (ex: "Remoto: 15% | Híbrido: 20%")
- Gráfico visual: Mini gráfico de barras ou pizza mostrando proporção
- Cores:
  - Remoto: Azul
  - Presencial: Verde
  - Híbrido: Laranja

**Objetivo:**
- Monitorar a distribuição do modelo de trabalho
- Acompanhar tendências de trabalho remoto/flexível
- Apoiar decisões sobre política de trabalho remoto

**Interação ao Clicar:**
- Não faz nada (card apenas informativo)
- Cursor: Default (não mostra cursor pointer)

**Atualização:**
- Automática: A cada 5 minutos (background refresh)
- Manual: Quando filtros são alterados
- Real-time: Quando ocorre admissão ou alteração de contrato

---

#### 3. SEÇÃO: CONFORMIDADE PCD (LEI 8.213/91)

**Título da Seção:** "Conformidade PcD (Pessoas com Deficiência)"

**Objetivo:** Monitorar conformidade com a Lei 8.213/91 que obriga empresas a contratar pessoas com deficiência conforme faixas de tamanho

---

##### 3.1. CARD: STATUS GERAL DE CONFORMIDADE

**Apresentação:**

```
┌─────────────────────────────────────────────────┐
│ STATUS GERAL PCD                                │
│                                                  │
│        ✅ EM CONFORMIDADE                       │
│                                                  │
│ Taxa de Conformidade: 100%                      │
│                                                  │
└─────────────────────────────────────────────────┘
```

**Estados Possíveis:**

**✅ Em Conformidade (Verde):**
- Badge: Verde (#28A745)
- Texto: "EM CONFORMIDADE"
- Condição: PcD Atual ≥ PcD Obrigatório
- Taxa: 100%

**⚠️ Abaixo da Meta (Amarelo):**
- Badge: Amarelo (#FFC107)
- Texto: "ABAIXO DA META"
- Condição: PcD Atual entre 70-99% do PcD Obrigatório
- Taxa: 70-99%

**❌ Crítico (Vermelho):**
- Badge: Vermelho (#DC3545)
- Texto: "CRÍTICO - AÇÃO URGENTE"
- Condição: PcD Atual < 70% do PcD Obrigatório
- Taxa: < 70%

**Fórmula do Status:**
```
Taxa de Conformidade (%) = (PcD Atual / PcD Obrigatório) × 100
```

**Interação ao Clicar:**
- Navega para: `/analytics/pcd` (Tela 5.5: Analytics PcD)
- Mantém filtros aplicados

---

##### 3.2. CARD: QUOTA OBRIGATÓRIA

**Apresentação:**

```
┌─────────────────────────────────────────────────┐
│ QUOTA OBRIGATÓRIA                               │
│                                                  │
│              8 vagas                            │
│                                                  │
│ Base: 250 colaboradores                         │
│ Faixa: 201-500 (3%)                             │
│                                                  │
└─────────────────────────────────────────────────┘
```

**Cálculo - Lei 8.213/91:**

| Total Colaboradores | Faixa | Percentual PcD Obrigatório |
|---------------------|-------|---------------------------|
| 50 a 200 | Faixa 1 | 2% |
| 201 a 500 | Faixa 2 | 3% |
| 501 a 1.000 | Faixa 3 | 4% |
| Acima de 1.000 | Faixa 4 | 5% |

**Fórmula:**
```
PcD Obrigatório = TETO(Total Colaboradores × Percentual)

Exemplo:
250 colaboradores × 3% = 7.5 → TETO(7.5) = 8 vagas PcD
```

**Observação:** Arredondamento sempre **para cima** (ceiling/teto)

**Campos Exibidos:**

- **Valor Principal:** Número de vagas PcD obrigatórias (ex: "8 vagas")
- **Base:** Total de colaboradores ativos (ex: "Base: 250 colaboradores")
- **Faixa:** Faixa aplicada e percentual (ex: "Faixa: 201-500 (3%)")

**Atualização:**
- Automática: A cada 5 minutos
- Recalcula quando há admissão/desligamento (muda total de colaboradores)
- Pode mudar de faixa se empresa crescer/diminuir

**Interação ao Clicar:**
- Abre **Modal: Explicação da Lei 8.213**

---

##### 3.3. CARD: COLABORADORES PCD

**Apresentação:**

```
┌─────────────────────────────────────────────────┐
│ COLABORADORES PCD                               │
│                                                  │
│              8 pessoas                          │
│                                                  │
│ Física: 5 | Auditiva: 2 | Visual: 1            │
│                                                  │
└─────────────────────────────────────────────────┘
```

**Campos Exibidos:**

- **Valor Principal:** Quantidade atual de colaboradores PcD (ex: "8 pessoas")
- **Distribuição por Tipo:** Breakdown por tipo de deficiência
  - Física
  - Auditiva
  - Visual
  - Mental
  - Múltipla

**Fonte dos Dados:**
- Campo "PcD" (boolean) no cadastro do colaborador
- Campo "Tipo de Deficiência" (enum) no cadastro
- Apenas colaboradores ativos

**Atualização:**
- Automática: A cada 5 minutos
- Real-time: Quando há admissão PcD ou atualização de cadastro

**Interação ao Clicar:**
- Navega para: `/analytics/pcd` (seção Distribuição PcD)

---

##### 3.4. CARD: GAP (DÉFICIT)

**Apresentação:**

**Quando Em Conformidade (Gap = 0):**
```
┌─────────────────────────────────────────────────┐
│ GAP                                             │
│                                                  │
│         ✅ META ATINGIDA                        │
│                                                  │
│ Nenhuma contratação PcD pendente                │
│                                                  │
└─────────────────────────────────────────────────┘
```

**Quando Abaixo da Meta (Gap > 0):**
```
┌─────────────────────────────────────────────────┐
│ GAP                                             │
│                                                  │
│         ⚠️ FALTAM 2 VAGAS                       │
│                                                  │
│ Ação: Planejar contratação PcD                  │
│                                                  │
│ [Ver Recomendações]                             │
└─────────────────────────────────────────────────┘
```

**Fórmula:**
```
Gap = PcD Obrigatório - PcD Atual

Se Gap > 0: Faltam X vagas
Se Gap = 0: Meta atingida
Se Gap < 0: Acima da meta (superavitário)
```

**Estados:**

**✅ Meta Atingida (Gap = 0):**
- Cor: Verde
- Texto: "META ATINGIDA"
- Mensagem: "Nenhuma contratação PcD pendente"

**⚠️ Déficit Moderado (Gap 1-2):**
- Cor: Amarelo
- Texto: "FALTAM X VAGAS"
- Mensagem: "Ação: Planejar contratação PcD"
- Botão: [Ver Recomendações]

**❌ Déficit Crítico (Gap ≥ 3):**
- Cor: Vermelho
- Texto: "CRÍTICO - FALTAM X VAGAS"
- Mensagem: "Ação URGENTE: Risco de multa MTE"
- Botão: [Ver Recomendações]

**Botão [Ver Recomendações]:**
- Navega para: `/analytics/pcd` (seção Alertas & Recomendações)
- Mostra sugestões de postos para contratar PcD

---

##### 3.5. LAYOUT DA SEÇÃO PCD

**Posicionamento:** Entre os cards de KPIs e a seção "Atividades Recentes"

**Estrutura:**
```
┌──────────────────────────────────────────────────────┐
│ CONFORMIDADE PCD (PESSOAS COM DEFICIÊNCIA)          │
│                                                       │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐ │
│ │ Status   │ │ Quota    │ │ Colab.   │ │ Gap     │ │
│ │ Geral    │ │ Obrig.   │ │ PcD      │ │         │ │
│ └──────────┘ └──────────┘ └──────────┘ └─────────┘ │
│                                                       │
│ ℹ️ Lei 8.213/91 - Atualizado em 15/12/2025 14:30    │
└──────────────────────────────────────────────────────┘
```

**Cards Lado a Lado:**
- Desktop (≥992px): 4 cards horizontais (25% cada)
- Tablet (768-991px): 2 cards por linha (50% cada)
- Mobile (<768px): 1 card por linha (100% largura)

**Rodapé Informativo:**
- Texto: "ℹ️ Lei 8.213/91 - Atualizado em [data/hora]"
- Fonte pequena, cor cinza
- Link clicável: Abre modal explicativo

---

##### 3.6. MODAL: EXPLICAÇÃO DA LEI 8.213

**Título:** "Lei 8.213/91 - Cotas PcD"

**Estrutura:**

```
┌──────────────────────────────────────────────────────┐
│ Lei 8.213/91 - Cotas PcD                      [X]   │
├──────────────────────────────────────────────────────┤
│                                                       │
│ O QUE É?                                             │
│                                                       │
│ A Lei 8.213/91 (Lei de Cotas) determina que         │
│ empresas com 100 ou mais empregados devem            │
│ preencher de 2% a 5% dos seus cargos com            │
│ beneficiários reabilitados ou pessoas com            │
│ deficiência, habilitadas.                            │
│                                                       │
│ ─────────────────────────────────────────────────   │
│                                                       │
│ FAIXAS E PERCENTUAIS:                                │
│                                                       │
│ • 50 a 200 colaboradores → 2% PcD                   │
│ • 201 a 500 colaboradores → 3% PcD                  │
│ • 501 a 1.000 colaboradores → 4% PcD                │
│ • Acima de 1.000 colaboradores → 5% PcD             │
│                                                       │
│ ─────────────────────────────────────────────────   │
│                                                       │
│ CÁLCULO:                                             │
│                                                       │
│ PcD Obrigatório = TETO(Total Colab. × Percentual)   │
│                                                       │
│ Exemplo: 250 colaboradores × 3% = 7.5 → 8 vagas     │
│ (Arredondamento sempre para CIMA)                    │
│                                                       │
│ ─────────────────────────────────────────────────   │
│                                                       │
│ FISCALIZAÇÃO:                                        │
│                                                       │
│ • Órgão: Ministério do Trabalho e Emprego (MTE)     │
│ • Multa: R$ 2.411,28 a R$ 241.126,88 por vaga       │
│ • Periodicidade: Auditorias anuais                   │
│                                                       │
│ ─────────────────────────────────────────────────   │
│                                                       │
│ REFERÊNCIA LEGAL:                                    │
│ Lei Federal 8.213, de 24 de julho de 1991          │
│ Artigo 93                                            │
│                                                       │
│ [📄 Ver Lei Completa] [Fechar]                      │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**Botão [📄 Ver Lei Completa]:**
- Abre link externo: http://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm
- Nova aba

---

##### 3.7. ALERTAS AUTOMÁTICOS

**Quando Detectar Não Conformidade:**

**Alerta no Dashboard:**
```
⚠️ ATENÇÃO: Empresa abaixo da cota PcD
Faltam X vagas para conformidade com a Lei 8.213/91
[Ver Detalhes] [Planejar Ação]
```

**Notificação Enviada:**
- Para: RH Admin, Diretor
- Canais: Email + In-app
- Frequência: Semanal (enquanto não conforme)
- Template: "Alerta PcD" (configurável em Notificações)

**Botão [Ver Detalhes]:**
- Navega para: `/analytics/pcd`

**Botão [Planejar Ação]:**
- Navega para: `/propostas/gestao` com filtro "Inclusão" + sugestão de vaga PcD

---

##### 3.8. COMPORTAMENTOS ESPECIAIS

**Recálculo Automático:**
- Dispara quando: Admissão, Desligamento, Alteração de cadastro PcD
- Atualiza: Total colaboradores, PcD Obrigatório, PcD Atual, Gap
- Tempo: Real-time (< 2 segundos)

**Mudança de Faixa:**
- Se empresa crescer de 200 para 201 colaboradores: Faixa muda de 2% para 3%
- Recalcula PcD Obrigatório automaticamente
- Notifica RH Admin sobre mudança de faixa

**Auditoria:**
- Todas as alterações em dados PcD são registradas
- Histórico mantido por 10 anos (requisito legal)

**Exportação:**
- Botão no card: [📤 Exportar Relatório MTE]
- Gera PDF com todos os dados de conformidade
- Formato oficial para auditoria do Ministério do Trabalho

---

##### 3.9. PERMISSÕES

| Perfil | Visualizar Seção | Ver Detalhes | Exportar Relatório |
|--------|------------------|--------------|-------------------|
| **RH Admin** | ✅ Sim | ✅ Sim | ✅ Sim |
| **RH Manager** | ✅ Sim | ✅ Sim | ✅ Sim |
| **Diretor** | ✅ Sim | ✅ Sim | ✅ Sim |
| **Gerente** | ✅ Sim | ❌ Não | ❌ Não |
| **Outros** | ❌ Não | ❌ Não | ❌ Não |

---

##### 3.10. RESPONSIVIDADE

**Desktop (≥992px):**
- 4 cards lado a lado (25% cada)
- Todos visíveis sem scroll

**Tablet (768-991px):**
- 2 cards por linha (50% cada)
- 2 linhas (4 cards total)

**Mobile (<768px):**
- 1 card por linha (100% largura)
- Scroll vertical
- Cards empilhados

---

##### 3.11. ACESSIBILIDADE

- Labels: "Status de conformidade PcD", "Quota obrigatória", etc.
- ARIA: `role="region"`, `aria-label="Seção de conformidade PcD"`
- Navegação por teclado: Tab entre cards, Enter para clicar
- Screen reader: Anuncia status ("Em conformidade" ou "Abaixo da meta")
- Contraste: Badges com contraste ≥4.5:1

---

#### 4. SEÇÃO: ATIVIDADES RECENTES (TIMELINE)

**Título da Seção:** "Atividades Recentes"

**Tipos de Atividades Exibidas:**
1. **Admissões:** Quando um colaborador é admitido em um posto
2. **Desligamentos:** Quando um colaborador é desligado
3. **Propostas Aprovadas:** Quando uma proposta de alteração no quadro é aprovada
4. **Propostas Rejeitadas:** Quando uma proposta de alteração no quadro é rejeitada
5. **Normalizações:** Quando ocorre processo de normalização do quadro

**Quantidade Exibida:**
- Exibe as **últimas 7 atividades**
- Independente do período de tempo (não limitado a 7 dias)
- Ordenação: Da mais recente para a mais antiga

**Apresentação Visual de Cada Item:**
Cada item da timeline contém:
- **Data:** Formato dd/mm/yyyy (ex: "15/12/2025")
- **Hora:** Formato HH:mm (ex: "14:35")
- **Tipo de Atividade:** Ícone + texto identificador
  - 👤 Admissão
  - 👋 Desligamento
  - ✅ Proposta Aprovada
  - ❌ Proposta Rejeitada
  - 🔄 Normalização
- **Operação no Quadro:** Indica se houve aumento ou diminuição
  - 📈 Aumento (quando vagas aumentam ou são preenchidas)
  - 📉 Diminuição (quando vagas diminuem ou são esvaziadas)
- **Descrição:** Texto contextual da atividade
  - Para colaboradores: inclui nome do colaborador (ex: "Admissão de João Carlos")
  - Para propostas: inclui tipo e descrição (ex: "Proposta de inclusão aprovada - 5 vagas")
  - Para normalizações: inclui origem e quantidade (ex: "Normalização Efetivo→Previsto - 12 postos afetados")

**Formato de Exibição:**
```
[Ícone] Data | Hora | Descrição | [Indicador ↑↓]

Exemplo:
👤 15/12/2025 | 14:35 | Admissão de João Carlos - Analista de Sistemas | 📈
👋 15/12/2025 | 10:20 | Desligamento de Maria Silva - Assistente Administrativo | 📉
✅ 14/12/2025 | 16:45 | Proposta de Inclusão Aprovada - 5 vagas no RH | 📈
❌ 14/12/2025 | 09:15 | Proposta de Exclusão Rejeitada - TI | 
🔄 13/12/2025 | 22:00 | Normalização Efetivo→Previsto - 12 postos afetados | 
```

**Interação ao Clicar:**
- Não faz nada (timeline apenas informativa)
- Cursor: Default (não mostra cursor pointer)
- Itens não são clicáveis

**Link "Ver Histórico Completo":**
- Posicionamento: Ao final da lista das 7 atividades
- Comportamento ao clicar: Abre Slide-in "Histórico Completo de Atividades"
- Texto do link: "Ver todas as atividades →"

**Atualização:**
- Automática: A cada 5 minutos (background refresh)
- Real-time: Quando ocorre nova atividade no sistema
- Mantém sempre as últimas 7 atividades

**Estado Vazio:**
- Quando não há atividades: Exibe mensagem "Nenhuma atividade recente registrada"
- Ícone: 📭

---

#### 4. SLIDE-IN: HISTÓRICO COMPLETO DE ATIVIDADES

**Abertura:**
- Disparado ao clicar em: "Ver todas as atividades →" (link ao final da Timeline)
- Tipo: Slide-in lateral direito
- Largura: 600px
- Overlay: Semi-transparente com fechamento ao clicar fora

**Título:** "Histórico de Atividades"

**Período de Dados:**
- Exibe todas as atividades dos **últimos 30 dias**
- Não mostra atividades anteriores a 30 dias da data atual

**Quantidade de Atividades:**
- Todas as atividades do período (últimos 30 dias)
- **Paginação:** 20 atividades por página
- Scroll interno no slide-in
- Paginação no rodapé: "« Anterior | 1 2 3 ... | Próxima »"

**Filtros Disponíveis:**

1. **Filtro por Tipo:**
   - Dropdown multi-select
   - Opções:
     - Todas (padrão)
     - Admissões
     - Desligamentos
     - Propostas Aprovadas
     - Propostas Rejeitadas
     - Normalizações
   - Comportamento: Atualiza a lista automaticamente ao selecionar/desselecionar

2. **Filtro por Período:**
   - Date picker com data início e data fim
   - Valor padrão: Últimos 30 dias (data atual - 30 dias até data atual)
   - Validação: Data fim não pode ser maior que data atual
   - Validação: Data início não pode ser menor que 30 dias atrás
   - Comportamento: Atualiza a lista automaticamente ao alterar período

3. **Filtro por Usuário:**
   - Dropdown simples com busca
   - Opções: Lista de todos os usuários que geraram atividades nos últimos 30 dias
   - Valor padrão: "Todos os usuários"
   - Comportamento: Atualiza a lista automaticamente ao selecionar usuário

**Posicionamento dos Filtros:**
- Localização: Abaixo do título, antes da lista de atividades
- Layout: 3 filtros lado a lado (Type | Período | Usuário)
- Botão: [🔄 Limpar Filtros] (reseta todos os filtros para valores padrão)

**Apresentação das Atividades:**
- Formato idêntico à Timeline da tela principal:
  - [Ícone] Data | Hora | Descrição | [Indicador ↑↓]
- Tipos de ícones mantidos:
  - 👤 Admissão
  - 👋 Desligamento
  - ✅ Proposta Aprovada
  - ❌ Proposta Rejeitada
  - 🔄 Normalização
- Indicadores de operação:
  - 📈 Aumento (vagas aumentam ou são preenchidas)
  - 📉 Diminuição (vagas diminuem ou são esvaziadas)
- Descrição completa incluindo nomes de colaboradores quando aplicável

**Interação ao Clicar nas Atividades:**
- Não faz nada (atividades não são clicáveis)
- Cursor: Default (não mostra cursor pointer)

**Exportação:**
- Não permite exportar
- Sem botão de exportação

**Atualização:**
- Automática: A cada 5 minutos (background refresh)
- Real-time: Quando ocorre nova atividade no sistema
- Mantém filtros aplicados após atualização

**Estado Vazio:**
- Quando não há atividades no período filtrado: Exibe mensagem "Nenhuma atividade encontrada para os filtros aplicados"
- Ícone: 📭
- Sugestão: "Tente ajustar os filtros ou período"

**Botão de Fechar:**
- Posicionamento: Canto superior direito do slide-in
- Ícone: ✕ (X)
- Comportamento: Fecha o slide-in e retorna para o Dashboard

**Responsividade:**
- Em telas menores (<768px): Slide-in ocupa 100% da largura
- Mantém scroll interno e paginação

---

### 📊 MÓDULO 2: QUADRO DE LOTAÇÃO - COMPORTAMENTOS DETALHADOS

---

#### TELA 2.1: MANUTENÇÃO DO QUADRO

##### INFORMAÇÕES GERAIS
**Rota:** `/quadro/manutencao`  
**Tipo:** Tabela com CRUD  
**Acesso:** RH Admin, RH Manager, Gerente de Área  
**Objetivo:** Gerenciar vagas previstas por posto de trabalho, visualizar ocupação e controlar reservas

---

##### 1. FILTROS

###### Filtro: Empresa
**Tipo:** Dropdown simples com multi-select  
**Comportamento Padrão:** Empresa do usuário logado vem pré-selecionada  
**Obrigatoriedade:** Obrigatório (mínimo 1 empresa selecionada)  
**Permissões:** Usuário vê apenas empresas que tem permissão de acesso  
**Atualização:** Automática - ao selecionar/desselecionar empresas, a tabela atualiza imediatamente sem necessidade de clicar em botão  
**Comportamento ao Trocar:** Mantém o filtro de Posto de Trabalho  
**Loading:** Mostra indicador de carregamento durante atualização dos dados  

###### Filtro: Posto de Trabalho
**Tipo:** Dropdown simples com multi-select  
**Comportamento Padrão:** Vazio (nenhum posto selecionado - mostra todos os postos)  
**Obrigatoriedade:** Opcional  
**Permissões:** Mostra apenas postos de trabalho que o usuário tem permissão de visualizar  
**Busca:** Lista todos os postos disponíveis (código + descrição)  
**Atualização:** Automática - ao selecionar/desselecionar postos, a tabela atualiza imediatamente  
**Comportamento ao Trocar:** Mantém o filtro de Empresa  
**Loading:** Mostra indicador de carregamento durante atualização dos dados  

**Observação:** Todos os filtros atualizam automaticamente a tabela - não há botão [Filtrar]

---

##### 2. BOTÃO [+ ADICIONAR POSTO AO QUADRO]

**Posicionamento:** Canto superior direito, acima da tabela  
**Comportamento ao Clicar:** Abre tela de cadastro de nova proposta  
**Tipo de Proposta:** Proposta de Inclusão de Posto  
**Permissões por Perfil:**
- **RH Admin:** ✅ Pode adicionar
- **RH Manager:** ✅ Pode adicionar (conforme permissões da área)
- **Gerente de Área:** ✅ Pode adicionar (apenas da sua área)
- **Demais perfis:** ❌ Não visualiza o botão

**Navegação:** Redireciona para `/propostas/gestao` com tipo "Inclusão" pré-selecionado

---

##### 3. TABELA - ESTRUTURA E COLUNAS

**Colunas:**

| Coluna | Tipo | Editável | Ordenável | Descrição |
|--------|------|----------|-----------|-----------|
| Código do Posto | Text | ❌ Não | ✅ Sim | Código único do posto |
| Posto de Trabalho | Text | ❌ Não | ✅ Sim | Descrição completa do posto |
| Vagas Previstas | Number | ✅ Sim (inline) | ✅ Sim | Quantidade de vagas planejadas |
| Vagas Efetivas | Number | ❌ Não (read-only) | ✅ Sim | Colaboradores atualmente alocados |
| Vagas Reservadas | Number | ❌ Não (read-only) | ✅ Sim | Vagas em processo seletivo |
| Ações | Buttons | - | ❌ Não | Botões de ação |

**Paginação:**
- 20 registros por página (padrão)
- Opções: 10, 20, 50, 100 registros por página
- Controles: « Anterior | 1 2 3 ... | Próxima »

**Ordenação:**
- Padrão inicial: Código do Posto (crescente)
- Clique no header da coluna: Alterna entre crescente/decrescente
- Indicador visual: ▲ (crescente) ▼ (decrescente)

**Estado Vazio:**
- Quando não há postos cadastrados: "Nenhum posto encontrado para os filtros selecionados"
- Ícone: 📭
- Botão: [+ Adicionar Primeiro Posto]

---

##### 4. COLUNA "VAGAS PREVISTAS" - EDIÇÃO INLINE

**Tipo de Edição:** Inline (clique direto na célula)

**Comportamento ao Clicar:**
- Célula se transforma em input numérico
- Foco automático no input
- Valor atual selecionado (facilita substituição)

**Validações:**
- ✅ Permite zero (0)
- ❌ Não permite valores negativos
- ❌ Não permite valores não numéricos
- ❌ Não permite valores decimais (apenas inteiros)
- Valor máximo: 9999

**Mensagens de Erro:**
- Valor negativo: "Vagas Previstas não pode ser negativo"
- Valor não numérico: "Digite apenas números inteiros"
- Valor decimal: "Vagas Previstas deve ser um número inteiro"
- Valor acima do máximo: "Valor máximo: 9999"

**Ações ao Editar:**
- **Enter:** Salva alteração
- **Esc:** Cancela edição e restaura valor original
- **Tab:** Salva e move para próxima célula editável
- **Clique fora:** Salva alteração

**Feedback Visual:**
- Durante edição: Borda azul
- Salvando: Spinner + borda amarela
- Sucesso: ✅ Verde (1 segundo) + valor atualizado
- Erro: ❌ Vermelho + mensagem de erro

**Regras de Negócio:**
- Alteração de Vagas Previstas é registrada no histórico de auditoria
- Se reduzir vagas abaixo das Vagas Efetivas: Exibe alerta "⚠️ Atenção: Vagas Previstas menor que Vagas Efetivas. Considere criar proposta de ajuste."
- Não bloqueia salvamento (permite inconsistência temporária para posterior ajuste)

**Permissões:**
- **RH Admin:** ✅ Pode editar qualquer posto
- **RH Manager:** ✅ Pode editar postos da sua área
- **Gerente de Área:** ⚠️ Pode editar apenas se tiver permissão "Alterar" configurada
- **Demais perfis:** ❌ Coluna não é clicável

---

##### 5. AÇÕES NA TABELA

**Coluna Ações - Botões Disponíveis:**

###### Botão [📋 Detalhes]
**Ícone:** 📋  
**Tooltip:** "Ver Detalhes"  
**Comportamento:** Abre modal "Detalhes do Posto"  
**Permissões:** Todos os perfis com acesso à tela  

**Modal "Detalhes do Posto":**
- **Seção 1: Informações do Posto**
  - Código do Posto
  - Descrição Completa
  - Centro de Custo
  - Cargo
  - Filial/Local
  - Turno
  - Escala
  - Tipo de Colaborador
  - Status (Ativo/Inativo)

- **Seção 2: Resumo de Vagas**
  - Vagas Previstas
  - Vagas Efetivas
  - Vagas Reservadas
  - Vagas Disponíveis (calculado: Previstas - Efetivas - Reservadas)
  - Taxa de Ocupação (%)

- **Seção 3: Colaboradores Alocados**
  - Tabela: Nome, Matrícula, Data Admissão, Status
  - Se vazio: "Nenhum colaborador alocado"

- **Seção 4: Propostas Ativas**
  - Tabela: ID, Tipo, Status, Solicitante, Data
  - Se vazio: "Nenhuma proposta ativa"

- **Seção 5: Histórico de Alterações**
  - Timeline: Data, Usuário, Ação, Antes→Depois
  - Últimas 20 alterações
  - Link: "Ver histórico completo" (redireciona para Auditoria filtrado por este posto)

**Botões do Modal:**
- [Fechar]

---

###### Botão [🗑️ Deletar]
**Ícone:** 🗑️  
**Tooltip:** "Deletar Posto"  
**Comportamento:** Abre dialog de confirmação de exclusão  

**Regras de Bloqueio:**
1. ❌ **Não pode deletar se tiver Vagas Efetivas > 0**
   - Mensagem: "Não é possível deletar este posto pois existem colaboradores alocados. Primeiro realize os desligamentos ou transferências necessários."
   - Botão deletar: Desabilitado (ícone opaco)
   - Tooltip: "Posto com colaboradores alocados não pode ser deletado"

2. ❌ **Não pode deletar se tiver Propostas Ativas**
   - Mensagem: "Não é possível deletar este posto pois existem propostas ativas (pendentes de aprovação). Primeiro conclua ou cancele as propostas."
   - Botão deletar: Desabilitado (ícone opaco)
   - Tooltip: "Posto com propostas ativas não pode ser deletado"

3. ✅ **Pode deletar se:**
   - Vagas Efetivas = 0
   - Vagas Reservadas = 0 ou > 0 (permite deletar mesmo com reservas)
   - Sem propostas ativas (status: Rascunho, Nível 1, Nível 2, Nível 3, RH)
   - Propostas concluídas (Aprovada/Rejeitada) não bloqueiam

**Dialog de Confirmação:**
```
Título: ⚠️ Confirmar Exclusão

Mensagem: 
"Tem certeza que deseja deletar o posto?"

[Nome do Posto - Código]

Aviso: Esta ação não pode ser desfeita.

Botões: [Cancelar] [Deletar Posto]
```

**Feedback:**
- Ao confirmar: Loading spinner
- Sucesso: ✅ Toast "Posto deletado com sucesso"
- Erro: ❌ Toast "Erro ao deletar posto: [mensagem]"
- Após sucesso: Remove linha da tabela com animação

**Permissões:**
- **RH Admin:** ✅ Pode deletar qualquer posto (respeitando regras de bloqueio)
- **RH Manager:** ✅ Pode deletar postos da sua área (respeitando regras de bloqueio)
- **Gerente de Área:** ⚠️ Pode deletar apenas se tiver permissão "Deletar" configurada
- **Demais perfis:** ❌ Botão não aparece

**Auditoria:**
- Exclusão registrada em log de auditoria
- Registro inclui: Usuário, Data/Hora, IP, Dados completos do posto deletado (snapshot JSON)

---

##### 6. ESTADOS E FEEDBACK

**Estado de Loading:**
- Ao carregar tabela: Skeleton com 5 linhas pulsando
- Ao aplicar filtros: Overlay semi-transparente + spinner

**Estado Vazio (Sem Resultados):**
- Mensagem: "Nenhum posto encontrado para os filtros selecionados"
- Ícone: 📭
- Sugestão: "Tente ajustar os filtros ou adicionar um novo posto"
- Botão: [+ Adicionar Posto]

**Estado de Erro:**
- Mensagem: "Erro ao carregar postos. Tente novamente."
- Ícone: ⚠️
- Botão: [🔄 Recarregar]

**Atualização Automática:**
- Background refresh a cada 5 minutos
- Não interfere com edições em andamento
- Exibe badge "🔄 Atualizando..." (discreto, canto superior direito)

---

##### 7. MODAIS E DIALOGS

**Modais Relacionados:**
1. ✅ **Modal: Detalhes do Posto** (documentado acima)
2. ✅ **Dialog: Confirmação de Exclusão** (documentado acima)
3. **Navegação para Proposta:** Redireciona para `/propostas/gestao` (nova proposta)

**Observação:** Modal de "Editar Vagas" foi REMOVIDO - edição agora é inline na coluna "Vagas Previstas"

---

#### TELA 2.2: RESERVAS (VAGAS EM SELETIVO)

##### INFORMAÇÕES GERAIS
**Rota:** `/quadro/reservas`  
**Tipo:** Tabela de visualização e gestão  
**Acesso:** RH Admin, RH Manager  
**Objetivo:** Monitorar e gerenciar processos seletivos em andamento e vagas reservadas para contratação

---

##### 1. FILTROS

###### Filtro: Status Seletivo
**Tipo:** Dropdown simples com multi-select  
**Comportamento Padrão:** Vazio (todos os status selecionados - mostra todos os seletivos)  
**Obrigatoriedade:** Opcional  
**Opções:**
- Aberto
- Em Triagem
- Entrevista
- Oferta
- Fechado

**Atualização:** Automática - ao selecionar/desselecionar status, a tabela atualiza imediatamente sem necessidade de clicar em botão  
**Comportamento ao Trocar:** Mantém os outros filtros (Posto de Trabalho, Cargo, Data Abertura)  
**Loading:** Mostra indicador de carregamento durante atualização dos dados  

---

###### Filtro: Posto de Trabalho
**Tipo:** Dropdown simples com multi-select  
**Comportamento Padrão:** Vazio (nenhum posto selecionado - mostra todos os postos)  
**Obrigatoriedade:** Opcional  
**Permissões:** Mostra apenas postos de trabalho que o usuário tem permissão de visualizar  
**Busca:** Lista todos os postos disponíveis (código + descrição)  
**Atualização:** Automática - ao selecionar/desselecionar postos, a tabela atualiza imediatamente  
**Comportamento ao Trocar:** Mantém os outros filtros (Status Seletivo, Cargo, Data Abertura)  
**Loading:** Mostra indicador de carregamento durante atualização dos dados  

---

###### Filtro: Cargo
**Tipo:** Dropdown simples com multi-select  
**Comportamento Padrão:** Vazio (nenhum cargo selecionado - mostra todos os cargos)  
**Obrigatoriedade:** Opcional  
**Busca:** Lista todos os cargos disponíveis  
**Atualização:** Automática - ao selecionar/desselecionar cargos, a tabela atualiza imediatamente  
**Comportamento ao Trocar:** Mantém os outros filtros (Status Seletivo, Posto de Trabalho, Data Abertura)  
**Loading:** Mostra indicador de carregamento durante atualização dos dados  

---

###### Filtro: Data Abertura
**Tipo:** Date Range Picker (data início e data fim)  
**Comportamento Padrão:** Últimos 90 dias (data atual - 90 dias até data atual)  
**Obrigatoriedade:** Opcional  
**Validações:**
- Data início deve ser menor ou igual a data fim
- Não permite datas futuras
- Período máximo: 365 dias

**Atualização:** Automática - ao alterar as datas (início ou fim), a tabela atualiza imediatamente  
**Comportamento ao Trocar:** Mantém os outros filtros (Status Seletivo, Posto de Trabalho, Cargo)  
**Loading:** Mostra indicador de carregamento durante atualização dos dados  

**Observação:** Todos os filtros atualizam automaticamente a tabela - não há botão [Filtrar]

---

##### 2. CRIAÇÃO DE SELETIVOS

**Botão [+ Novo Seletivo]:** ❌ NÃO EXISTE

**Criação de Processos Seletivos:**
- Processos seletivos são criados **APENAS via integração externa**
- Sistema RH legado envia dados via webhook quando um novo seletivo é aberto
- Esta tela é **somente para visualização e gestão** de seletivos já criados
- Usuários não podem criar seletivos diretamente nesta interface

---

##### 3. TABELA - ESTRUTURA E COLUNAS

**Colunas:**

| Coluna | Tipo | Editável | Ordenável | Descrição |
|--------|------|----------|-----------|-----------|
| Posto de Trabalho | Text | ❌ Não | ✅ Sim | Descrição completa do posto |
| Status Seletivo | Badge | ❌ Não (editável via modal) | ✅ Sim | Status atual do processo |
| Data Abertura | Date | ❌ Não | ✅ Sim | Data de início do seletivo |
| Data Previsão | Date | ❌ Não | ✅ Sim | Previsão de fechamento |
| Candidatos | Number | ❌ Não (read-only) | ✅ Sim | Quantidade de candidatos |
| Ações | Buttons | - | ❌ Não | Botões de ação |

**Formato das Colunas:**
- **Posto de Trabalho:** Código + Descrição (ex: "001 - Analista de Sistemas")
- **Status Seletivo:** Badge colorido:
  - 🟢 Aberto (Verde)
  - 🟡 Em Triagem (Amarelo)
  - 🔵 Entrevista (Azul)
  - 🟠 Oferta (Laranja)
  - ⚫ Fechado (Cinza)
- **Data Abertura:** dd/mm/yyyy (ex: "15/12/2025")
- **Data Previsão:** dd/mm/yyyy (ex: "30/01/2026")
- **Candidatos:** Número inteiro (ex: "25")

**Paginação:**
- 10 registros por página (padrão)
- Opções: 10, 20, 50 registros por página
- Controles: « Anterior | 1 2 3 ... | Próxima »

**Ordenação:**
- Padrão inicial: Data Abertura (decrescente - mais recentes primeiro)
- Clique no header da coluna: Alterna entre crescente/decrescente
- Indicador visual: ▲ (crescente) ▼ (decrescente)

**Estado Vazio:**
- Quando não há seletivos: "Nenhum processo seletivo encontrado para os filtros selecionados"
- Ícone: 📭
- Sugestão: "Processos seletivos são criados automaticamente via integração com o sistema RH legado"

---

##### 4. AÇÕES NA TABELA

**Coluna Ações - Botões Disponíveis:**

###### Botão [✏️ Editar Status]
**Ícone:** ✏️  
**Tooltip:** "Editar Status do Seletivo"  
**Comportamento:** Abre modal "Editar Status do Seletivo"  

**Permissões:**
- **RH Admin:** ✅ Pode editar qualquer seletivo
- **RH Manager:** ✅ Pode editar seletivos da sua área/empresa
- **Demais perfis:** ❌ Botão não aparece

**Modal "Editar Status do Seletivo":**

**Título:** Editar Status - [Posto de Trabalho]

**Campos:**
- **Status Atual:** (read-only, badge colorido)
- **Novo Status:** Dropdown com opções
  - Aberto
  - Em Triagem
  - Entrevista
  - Oferta
  - Fechado
- **Comentário:** TextArea (opcional)
  - Placeholder: "Adicione observações sobre a mudança de status (opcional)"
  - Máximo: 500 caracteres

**Validações:**
- Novo Status deve ser diferente do Status Atual
- Se mudar para "Fechado": Exibe aviso "⚠️ Atenção: Mudar status para 'Fechado' não libera automaticamente a vaga reservada. A vaga só será liberada quando o colaborador for efetivamente admitido no sistema."

**Botões:**
- [Cancelar]
- [Salvar] (primário)

**Feedback:**
- Ao confirmar: Loading spinner
- Sucesso: ✅ Toast "Status atualizado com sucesso"
- Erro: ❌ Toast "Erro ao atualizar status: [mensagem]"
- Após sucesso: Atualiza o badge de status na tabela sem recarregar a página

**Auditoria:**
- Alteração registrada em log de auditoria
- Registro inclui: Usuário, Data/Hora, IP, Status Anterior→Novo Status, Comentário

---

###### Botão [📊 Ver Detalhes]
**Ícone:** 📊  
**Tooltip:** "Ver Detalhes do Seletivo"  
**Comportamento:** Abre modal "Detalhes do Seletivo"  
**Permissões:** Todos os perfis com acesso à tela  

**Modal "Detalhes do Seletivo":**

**Título:** Detalhes do Processo Seletivo

**Seção 1: Informações do Posto**
- Código do Posto
- Posto de Trabalho (descrição completa)
- Centro de Custo
- Cargo
- Filial/Local
- Status Atual (badge colorido)

**Seção 2: Dados do Processo**
- Data Abertura
- Data Previsão de Fechamento
- Data Real de Fechamento (se aplicável)
- Duração do Processo (dias)
- Total de Candidatos
- Vaga Reservada: Sim/Não (indicador)

**Seção 3: Timeline do Processo**
- Lista cronológica de eventos:
  - 📅 Abertura do Seletivo
  - 📝 Início da Triagem
  - 📞 Primeira Entrevista
  - 💼 Oferta Enviada
  - ✅ Fechamento do Seletivo
  - 👤 Admissão Efetivada (se aplicável)

Cada evento contém:
- Data/Hora
- Descrição
- Usuário responsável (se aplicável)

**Seção 4: Candidatos**
- Tabela: Nome, Etapa Atual, Data Última Atualização
- Se vazio: "Nenhum candidato registrado"
- Observação: "Dados detalhados dos candidatos são gerenciados no sistema RH legado"

**Seção 5: Liberação da Vaga Reservada**
- Status: "Vaga Reservada" ou "Vaga Liberada"
- Regra: "A vaga reservada será liberada automaticamente quando o colaborador for admitido no sistema"
- Se liberada: Mostra data e hora da liberação + nome do colaborador admitido

**Botões do Modal:**
- [Fechar]

---

##### 5. REGRAS DE NEGÓCIO - VAGAS RESERVADAS

**Criação de Reserva:**
- Quando um seletivo é criado (via webhook do sistema legado), uma vaga é automaticamente reservada no posto de trabalho correspondente
- A coluna "Vagas Reservadas" na Tela 2.1 (Manutenção do Quadro) é incrementada

**Liberação de Reserva:**
- Vaga reservada **NÃO** é liberada automaticamente quando o status muda para "Fechado"
- Vaga reservada é liberada **APENAS** quando ocorre admissão efetiva do colaborador no sistema
- Admissão pode ser via:
  - Integração automática (webhook do sistema RH legado)
  - Normalização Automática do Quadro Efetivo

**Comportamento no Status "Fechado":**
- Status "Fechado" indica apenas que o processo seletivo terminou
- A vaga permanece reservada até que:
  - O candidato seja efetivamente admitido (libera a vaga automaticamente), OU
  - RH Admin faça ajuste manual no quadro (se processo for cancelado/reprovado)

**Impacto nas Vagas Disponíveis:**
```
Vagas Disponíveis = Vagas Previstas - Vagas Efetivas - Vagas Reservadas
```

---

##### 6. ESTADOS E FEEDBACK

**Estado de Loading:**
- Ao carregar tabela: Skeleton com 5 linhas pulsando
- Ao aplicar filtros: Overlay semi-transparente + spinner

**Estado Vazio (Sem Resultados):**
- Mensagem: "Nenhum processo seletivo encontrado para os filtros selecionados"
- Ícone: 📭
- Sugestão: "Tente ajustar os filtros ou aguardar novos processos seletivos criados via integração"

**Estado de Erro:**
- Mensagem: "Erro ao carregar processos seletivos. Tente novamente."
- Ícone: ⚠️
- Botão: [🔄 Recarregar]

**Atualização Automática:**
- Background refresh a cada 5 minutos
- Real-time: Quando webhook recebe novos seletivos ou atualizações
- Exibe badge "🔄 Atualizando..." (discreto, canto superior direito)

---

##### 7. INTEGRAÇÃO E SINCRONIZAÇÃO

**Fonte de Dados:**
- Processos seletivos vêm **exclusivamente** do sistema RH legado via webhook
- Endpoint: Configurável em `/configuracoes/integracoes` → RH Legado

**Dados Recebidos via Webhook:**
- ID do Seletivo (sistema legado)
- Posto de Trabalho (código)
- Status
- Data Abertura
- Data Previsão
- Total de Candidatos
- Eventos da timeline

**Sincronização:**
- Tempo real: Webhook dispara atualizações instantâneas
- Fallback: Sincronização batch a cada 1 hora (caso webhook falhe)
- Log de integrações: Disponível em `/configuracoes/integracoes` → Ver Log

**Tratamento de Erros:**
- Se webhook falhar: Sistema mantém último estado conhecido
- Alerta visível: "⚠️ Sincronização atrasada - Última atualização: [data/hora]"
- Botão: [🔄 Forçar Sincronização] (apenas RH Admin)

---

##### 8. MODAIS E DIALOGS

**Modais Relacionados:**
1. ✅ **Modal: Editar Status do Seletivo** (documentado acima)
2. ✅ **Modal: Detalhes do Seletivo** (documentado acima)

**Navegação Relacionada:**
- Link para Tela 2.1 (Manutenção do Quadro): Visualizar vagas reservadas por posto
- Link para Configurações de Integrações: Gerenciar webhook do sistema RH legado

---

### � MÓDULO 3: NORMALIZAÇÃO - COMPORTAMENTOS DETALHADOS

---

#### TELA 3.1: QUADRO PREVISTO (NORMALIZAÇÃO)

##### INFORMAÇÕES GERAIS
**Rota:** `/normalizacao/quadro-previsto`  
**Tipo:** Wizard/Stepper de processo (4 passos)  
**Acesso:** RH Admin, RH Manager (com permissão)  
**Objetivo:** Normalizar manualmente o quadro previsto, detectando e aplicando divergências entre diferentes planos ou entre efetivo e previsto

---

##### PASSO 1: CONFIGURAÇÃO

**Objetivo do Passo:**
Configurar os parâmetros da normalização: empresas, plano de vagas, tipo de normalização e competências (quando aplicável).

---

###### Campo: Seletor Empresa

**Tipo:** Dropdown com multi-select  
**Label:** "Empresas"  
**Comportamento Padrão:** Vazio (nenhuma empresa pré-selecionada)  
**Obrigatoriedade:** Opcional  

**Regra de Preenchimento:**
- Se deixado **vazio** (nenhuma empresa selecionada): Sistema considera **todas as empresas** que o usuário tem permissão de acesso
- Se **uma ou mais empresas** selecionadas: Sistema aplica normalização apenas nas empresas selecionadas

**Permissões:**
- Lista exibe apenas empresas que o usuário tem permissão de visualizar/gerenciar
- RH Admin: Vê todas as empresas cadastradas
- RH Manager: Vê apenas empresas da sua área/responsabilidade

**Funcionalidades:**
- Busca por nome da empresa (filtro incremental)
- Seleção múltipla com checkboxes
- Badge contador: "X empresas selecionadas" (quando > 0)
- Botão: [Limpar Seleção]

**Placeholder:** "Selecione empresas (vazio = todas)"

**Tooltip:** ℹ️ "Se nenhuma empresa for selecionada, a normalização será aplicada a todas as empresas que você tem permissão de acesso"

---

###### Campo: Seletor Plano de Vagas

**Tipo:** Dropdown simples (single-select)  
**Label:** "Plano de Vagas"  
**Comportamento Padrão:** Vazio (nenhum plano selecionado)  
**Obrigatoriedade:** ✅ Obrigatório  

**Lista de Opções:**
- Exibe **todos os planos de vagas cadastrados** no sistema
- Formato: Código + Descrição (ex: "2025-01 - Plano Anual 2025")
- Ordenação: Decrescente por data (mais recentes primeiro)
- Inclui apenas planos ativos

**Busca:**
- Filtro incremental por código ou descrição
- Placeholder: "Buscar plano..."

**Validação:**
- Campo deve estar preenchido para habilitar botão [Próximo]
- Se vazio ao clicar [Próximo]: Exibe mensagem "Selecione um plano de vagas"

**Placeholder:** "Selecione o plano de vagas"

---

###### Campo: Tipo de Normalização

**Tipo:** Dropdown simples (single-select)  
**Label:** "Tipo de Normalização"  
**Comportamento Padrão:** "Efetivo→Previsto" (primeira opção pré-selecionada)  
**Obrigatoriedade:** ✅ Obrigatório  

**Opções Disponíveis:**

---

**Opção 1: Efetivo→Previsto (Equalização)**

**Label:** "Efetivo→Previsto (Equalização)"

**Descrição/Tooltip:** 
```
Atualiza o Quadro Previsto com base no Quadro Efetivo. 

Copia as quantidades de vagas realmente ocupadas (colaboradores 
alocados) para o planejamento de vagas, equalizando previsto 
com a realidade atual.

Use quando: Quiser ajustar o planejamento para refletir o 
quadro real de colaboradores.
```

**Comportamento ao Selecionar:**
- **NÃO exibe** campos de Competência (nem Origem, nem Destino)
- Sistema usará automaticamente os dados atuais do Quadro Efetivo (snapshot do momento)
- Comparação: Quadro Efetivo (atual) ↔ Quadro Previsto (plano selecionado)

---

**Opção 2: Previsto→Previsto (Cópia entre Períodos)**

**Label:** "Previsto→Previsto (Cópia entre Períodos)"

**Descrição/Tooltip:**
```
Copia o Quadro Previsto de um período para outro. 

Permite replicar o planejamento de vagas de uma competência/mês 
para outra competência/mês, facilitando o planejamento contínuo.

Use quando: Quiser copiar o planejamento de vagas de um mês 
para outro (ex: copiar planejamento de Janeiro para Fevereiro).
```

**Comportamento ao Selecionar:**
- **EXIBE** dois campos adicionais:
  - Campo: **Competência Origem**
  - Campo: **Competência Destino**
- Comparação: Quadro Previsto (competência origem) ↔ Quadro Previsto (competência destino)

---

###### Campos Condicionais: Competência Origem e Destino

**Visibilidade:** Exibidos **APENAS** quando "Previsto→Previsto (Cópia entre Períodos)" está selecionado

---

**Campo: Competência Origem**

**Tipo:** Dropdown simples (single-select)  
**Label:** "Competência Origem (Copiar de)"  
**Comportamento Padrão:** Vazio  
**Obrigatoriedade:** ✅ Obrigatório (quando visível)  

**Lista de Opções:**
- Exibe todas as competências/meses cadastrados no plano selecionado
- Formato: MM/YYYY (ex: "01/2025", "02/2025")
- Ordenação: Decrescente (mais recentes primeiro)

**Validação:**
- Deve ser diferente de Competência Destino
- Se igual: Exibe erro "Competência Origem deve ser diferente da Competência Destino"

**Placeholder:** "Selecione a competência origem"

---

**Campo: Competência Destino**

**Tipo:** Dropdown simples (single-select)  
**Label:** "Competência Destino (Copiar para)"  
**Comportamento Padrão:** Vazio  
**Obrigatoriedade:** ✅ Obrigatório (quando visível)  

**Lista de Opções:**
- Exibe todas as competências/meses cadastrados no plano selecionado
- Formato: MM/YYYY (ex: "01/2025", "02/2025")
- Ordenação: Decrescente (mais recentes primeiro)

**Validação:**
- Deve ser diferente de Competência Origem
- Se igual: Exibe erro "Competência Destino deve ser diferente da Competência Origem"

**Placeholder:** "Selecione a competência destino"

---

###### Botão: [Próximo]

**Posicionamento:** Canto inferior direito do formulário  
**Tipo:** Botão primário  
**Label:** "Próximo"  

---

**Estado: Desabilitado (padrão inicial)**

**Aparência:**
- Cor: Cinza opaco
- Cursor: not-allowed
- Tooltip: "Preencha todos os campos obrigatórios"

**Condições para Desabilitar:**
- Plano de Vagas está vazio, OU
- Tipo de Normalização = "Previsto→Previsto" E (Competência Origem vazia OU Competência Destino vazia OU Competência Origem = Competência Destino)

---

**Estado: Habilitado**

**Aparência:**
- Cor: Azul/Primária
- Cursor: pointer
- Sem tooltip

**Condições para Habilitar:**

**Para Tipo: Efetivo→Previsto:**
- ✅ Plano de Vagas está selecionado

**Para Tipo: Previsto→Previsto:**
- ✅ Plano de Vagas está selecionado
- ✅ Competência Origem está selecionada
- ✅ Competência Destino está selecionada
- ✅ Competência Origem ≠ Competência Destino

---

**Validações ao Clicar:**

**1. Validação Final de Campos:**
- Confirma que Plano de Vagas não está vazio
- Se Previsto→Previsto: Valida que Competência Origem ≠ Competência Destino
- Se falhar: Toast ❌ "Preencha todos os campos obrigatórios"

**2. Validação de Permissões:**
- Verifica se usuário tem permissão para normalizar as empresas selecionadas
- Se não tiver: Toast ❌ "Você não tem permissão para normalizar todas as empresas selecionadas"

**3. Validação de Dados:**
- Verifica se o Plano de Vagas selecionado está ativo
- Se inativo: Toast ❌ "O plano de vagas selecionado está inativo"

---

**Comportamento ao Clicar (Validações OK):**

**1. Feedback Imediato:**
- Botão muda para estado loading: **[⏳ Detectando divergências...]**
- Botão desabilitado (previne duplo clique)
- Overlay semi-transparente sobre o formulário (bloqueia edição)

**2. Requisição ao Backend:**

Envia parâmetros via POST:
```json
{
  "empresas": [1, 2, 3] ou [],  // vazio = todas
  "planoVagasId": 123,
  "tipoNormalizacao": "EFETIVO_PREVISTO" ou "PREVISTO_PREVISTO",
  "competenciaOrigem": "01/2025" ou null,
  "competenciaDestino": "02/2025" ou null
}
```

**3. Processamento Backend:**

Sistema analisa e detecta divergências:

**Para Efetivo→Previsto:**
- Compara: Quadro Efetivo (atual) ↔ Quadro Previsto (plano selecionado)
- Divergência: Postos onde Vagas Efetivas ≠ Vagas Previstas

**Para Previsto→Previsto:**
- Compara: Quadro Previsto (competência origem) ↔ Quadro Previsto (competência destino)
- Divergência: Postos onde Vagas Previstas (origem) ≠ Vagas Previstas (destino)

**4. Tempo de Processamento:**
- Loading mínimo: 500ms (feedback visual adequado)
- Tempo esperado: 2-5 segundos
- Timeout: 10 segundos
- Se ultrapassar timeout: Toast ❌ "Tempo esgotado ao detectar divergências. Tente novamente."

---

**Resultados Possíveis:**

**Caso 1: Sucesso - Postos Encontrados**
- ✅ Remove loading e overlay
- ✅ Sistema detecta quantos postos serão afetados pela normalização
- ✅ Navega para **Passo 2: Confirmação**
- ✅ Exibe quantidade de postos que serão processados

---

**Caso 2: Nenhum Posto a Normalizar (Informativo)**
- ℹ️ Remove loading e overlay
- ℹ️ Exibe modal informativo:

```
┌─────────────────────────────────────────────┐
│ ℹ️ Nenhum Posto para Normalizar             │
├─────────────────────────────────────────────┤
│                                             │
│ Não foram encontrados postos que precisam  │
│ de normalização com os parâmetros          │
│ selecionados.                              │
│                                             │
│ O quadro já está sincronizado.             │
│                                             │
│         [Voltar ao Início]                  │
└─────────────────────────────────────────────┘
```

**Botão [Voltar ao Início]:**
- Reseta o formulário para valores padrão
- Mantém usuário no Passo 1

---

**Caso 3: Erro no Processamento**
- ❌ Remove loading e overlay
- ❌ Toast: "Erro ao analisar postos: [mensagem do erro]"
- ❌ Botão volta ao estado normal (habilitado)
- ❌ Usuário permanece no Passo 1 para tentar novamente

---

##### PASSO 2: CONFIRMAÇÃO

**Objetivo do Passo:**
Confirmar a normalização antes de executá-la, informando ao usuário quantos postos serão afetados e alertando sobre a irreversibilidade da operação.

---

###### Conteúdo da Tela

**Título:** "Confirmar Normalização"

**Mensagem Principal:**
```
Tem certeza que quer normalizar X postos?
```

**Aviso de Irreversibilidade:**
```
⚠️ ATENÇÃO: Esta ação não pode ser desfeita.

Todos os postos selecionados terão suas vagas atualizadas 
de acordo com o tipo de normalização escolhido.
```

**Resumo dos Parâmetros:**
Exibe os parâmetros configurados no Passo 1:

```
Parâmetros da Normalização:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 Plano de Vagas: [Nome do Plano]

🔄 Tipo: [Efetivo→Previsto] ou [Previsto→Previsto]

🏢 Empresas: [X empresas selecionadas] ou [Todas as empresas]

📅 Competências: [Origem → Destino] (apenas se Previsto→Previsto)

📦 Postos a processar: X postos
```

---

###### Botões

**Posicionamento:** Rodapé da tela, alinhados à direita

**Botão [Voltar]**
- Tipo: Secundário
- Comportamento: Volta para Passo 1
- Permite editar os parâmetros
- Mantém os valores já preenchidos

**Botão [Confirmar e Executar]**
- Tipo: Primário (vermelho ou laranja - ação crítica)
- Comportamento: Inicia o processamento irreversível
- Navega para Passo 3 (Processamento + Resultado)

---

##### PASSO 3: PROCESSAMENTO + RESULTADO

**Objetivo do Passo:**
Processar a normalização em tempo real com feedback visual do progresso e, ao concluir, apresentar o resultado detalhado com resumo e lista de postos atualizados.

---

###### FASE 1: PROCESSAMENTO (Durante Execução)

**Título:** "Normalizando Quadro de Vagas"

**Barra de Progresso:**
- Tipo: Barra horizontal
- Exibição: Percentual (0% a 100%)
- Atualização: Tempo real conforme postos são processados
- Cor: Azul (processando)

**Contador de Postos:**
```
Processando: 15/50 postos
```

**Posto Atual:**
```
Processando: [Código] - [Descrição do Posto]

Exemplo:
Processando: 001 - Analista de Sistemas
```

**Estado Visual:**
- Texto animado: "Normalizando..."
- Sem spinner (conforme solicitado)
- Barra preenchendo progressivamente

**Observação:** Usuário **não pode cancelar** durante o processamento (ação irreversível)

---

###### FASE 2: RESULTADO (Após Conclusão)

**Título:** "Resultado da Normalização"

---

**Badge de Status Geral:**

**✅ Sucesso Total:**
```
✅ Normalização Concluída com Sucesso

X postos normalizados
```

**⚠️ Sucesso Parcial:**
```
⚠️ Normalização Concluída com Ressalvas

X postos normalizados, Y com erro
```

**❌ Falha Total:**
```
❌ Normalização Falhou

Nenhum posto foi normalizado
```

---

**Seção: Resumo Executivo**

Exibe contadores agrupados:

```
📊 Resumo da Normalização
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Postos normalizados com sucesso: 45
❌ Postos com erro: 5
📦 Total processado: 50
```

---

**Seção: Detalhes por Posto**

**Título:** "Postos Processados"

**Tabela:**

| Posto de Trabalho | Antes | Depois | Status |
|-------------------|-------|--------|--------|
| 001 - Analista de Sistemas | 5 vagas | 7 vagas | ✅ Sucesso |
| 002 - Assistente Administrativo | 3 vagas | 3 vagas | ✅ Sucesso |
| 003 - Gerente de Projetos | 2 vagas | 1 vaga | ✅ Sucesso |
| 004 - Coordenador de TI | 4 vagas | 4 vagas | ❌ Erro: [mensagem] |

**Formato das Colunas:**

- **Posto de Trabalho:** Código + Descrição
- **Antes:** Quantidade de vagas antes da normalização
- **Depois:** Quantidade de vagas após a normalização
- **Status:** 
  - ✅ Sucesso (verde)
  - ❌ Erro: [mensagem do erro] (vermelho)

**Ordenação:**
- Padrão: Ordem alfabética por código do posto
- Clicável: Permite ordenar por qualquer coluna
- Indicador visual: ▲ (crescente) ▼ (decrescente)

**Paginação:**
- 20 registros por página (padrão)
- Opções: 10, 20, 50, 100 registros por página
- Controles: « Anterior | 1 2 3 ... | Próxima »

**Filtro Rápido:**
- Dropdown: [Todos] [✅ Apenas Sucessos] [❌ Apenas Erros]
- Atualiza a tabela automaticamente ao selecionar

**Exportação:** ❌ Não permite exportar

---

**Seção: Ações Disponíveis**

**Registro de Auditoria:**
```
📝 Esta normalização foi registrada no histórico de auditoria.

Responsável: [Nome do Usuário]
Data/Hora: 15/12/2025 14:35:22
ID da Operação: #NRM-2025-001234
```

---

###### Botões Finais

**Posicionamento:** Rodapé da tela

**Botão [Ver Histórico]**
- Tipo: Secundário
- Comportamento: Abre em nova aba (ou navega para) Tela 3.3: Histórico de Normalização
- Link: `/normalizacao/historico` (filtrado por esta operação)

**Botão [Concluir]**
- Tipo: Primário
- Comportamento: Fecha o wizard e volta para tela inicial do wizard (Passo 1 resetado)
- Reseta todos os campos para valores padrão
- Exibe toast: "✅ Normalização concluída com sucesso"

---

##### NAVEGAÇÃO ENTRE PASSOS

**Stepper Visual:**
```
[1 Configuração] → [2 Confirmação] → [3 Processamento/Resultado]
```

**Durante o Wizard:**

**Passo 1 (Ativo):**
```
[●1 Configuração] → [○2 Confirmação] → [○3 Resultado]
```

**Passo 2 (Ativo):**
```
[✓1 Configuração] → [●2 Confirmação] → [○3 Resultado]
```

**Passo 3 (Ativo):**
```
[✓1 Configuração] → [✓2 Confirmação] → [●3 Resultado]
```

**Legenda:**
- ● = Passo atual (círculo preenchido + texto em negrito)
- ○ = Próximo passo (círculo vazio + texto normal)
- ✓ = Passo concluído (check verde + texto normal)

**Comportamento:**
- Não permite pular passos
- Permite voltar apenas do Passo 2 para Passo 1
- Não permite voltar do Passo 3 (processamento irreversível)
- Após clicar [Concluir]: Reinicia wizard no Passo 1

---

### �📊 MÓDULO 2: QUADRO DE LOTAÇÃO - INVENTÁRIO

#### TELA 2.1: Manutenção do Quadro (Vagas por Posto)
**Rota:** `/quadro/manutencao`  
**Tipo:** Tabela com CRUD  
**Acesso:** RH Admin, RH Manager, Gerente de Área  

**Componentes:**
- Filtros: Empresa, Centro de Custo, Cargo, Tipo Controle, Buscar
- Botão: [+ Adicionar Posto ao Quadro]
- Tabela com colunas:
  - Código do Posto
  - Posto de Trabalho (descrição completa)
  - Vagas Previstas
  - Vagas Efetivas (read-only)
  - Vagas Reservadas (read-only)
  - Ações: [✏️ Editar] [📋 Detalhes] [🗑️ Deletar]
- Paginação

**Modais/Dialogs:**
- Modal: Adicionar Posto ao Quadro (formulário)
- Modal: Editar Vagas (formulário)
- Modal: Detalhes do Posto (informações + histórico + colaboradores + propostas)
- Dialog: Confirmação de Exclusão

#### TELA 2.2: Reservas (Vagas em Seletivo)
**Rota:** `/quadro/reservas`  
**Tipo:** Tabela com visualização  
**Acesso:** RH Admin, RH Manager  

**Componentes:**
- Filtros: Status Seletivo, Centro de Custo, Cargo, Data Abertura
- Tabela com colunas:
  - Posto de Trabalho
  - Status Seletivo (Aberto, Em Triagem, Entrevista, Oferta, Fechado)
  - Data Abertura
  - Data Previsão
  - Candidatos (quantidade)
  - Ações: [✏️ Editar Status] [📊 Ver Detalhes]
- Paginação

**Modais/Dialogs:**
- Modal: Editar Status do Seletivo (formulário)
- Modal: Detalhes do Seletivo (timeline do processo, candidatos, etapas)

---

### 🔄 MÓDULO 3: NORMALIZAÇÃO

#### TELA 3.1: Quadro Previsto (Normalização Previsto → Previsto)
**Rota:** `/normalizacao/quadro-previsto`  
**Tipo:** Wizard/Stepper de processo  
**Acesso:** RH Admin, RH Manager (com permissão)  

**Componentes:**
- **Passo 1: Configuração**
  - Seletor: Empresa, Plano de Vagas, Competência (se mensal)
  - Tipo de Normalização: Efetivo→Previsto ou Previsto→Previsto
  - Botão: [Próximo]
  
- **Passo 2: Divergências Detectadas**
  - Tabela com divergências:
    - Posto de Trabalho
    - Vagas Origem
    - Vagas Destino
    - Divergência
    - Ação Sugerida
    - Checkbox: Aplicar
  - Botões: [Voltar] [Aplicar Selecionados] [Aplicar Todos]
  
- **Passo 3: Confirmação**
  - Resumo das alterações
  - Total de postos afetados
  - Log de mudanças
  - Botões: [Voltar] [Confirmar e Executar]
  
- **Passo 4: Resultado**
  - Status: Sucesso/Falha
  - Alterações aplicadas (quantidade)
  - Erros (se houver)
  - Link: [Ver Histórico de Normalização]
  - Botão: [Concluir]

**Modais/Dialogs:**
- Dialog: Confirmação de Execução (irreversível)
- Modal: Detalhes de Divergência (por posto)

#### TELA 3.2: Quadro Efetivo (Normalização Automática)
**Rota:** `/normalizacao/quadro-efetivo`  
**Tipo:** Painel de monitoramento  
**Acesso:** RH Admin, RH Manager  

**Componentes:**
- Card: Status da Normalização Automática (Ativo/Inativo)
- Card: Última Sincronização (data/hora)
- Card: Próxima Sincronização (data/hora)
- Tabela: Últimas Alterações Automáticas (últimas 50)
  - Data/Hora
  - Posto de Trabalho
  - Tipo de Movimento (Admissão, Transferência, Desligamento)
  - Colaborador
  - Antes → Depois (vagas efetivas)
  - Status
- Botões:
  - [🔄 Sincronizar Agora]
  - [⚙️ Configurar Webhooks]
  - [📋 Ver Log Completo]

**Modais/Dialogs:**
- Modal: Configuração de Webhooks (URLs, autenticação, eventos)
- Modal: Log Completo de Sincronização (filtros, busca)

#### TELA 3.3: Histórico de Normalização
**Rota:** `/normalizacao/historico`  
**Tipo:** Tabela com filtros avançados  
**Acesso:** Todos os perfis (visualização)  

**Componentes:**
- Filtros:
  - Período (data início/fim)
  - Plano de Vagas
  - Tipo de Normalização
  - Posto de Trabalho
  - Usuário Responsável
  - Status (Sucesso, Falha)
- Tabela com colunas:
  - ID
  - Data/Hora
  - Tipo (Previsto→Previsto, Efetivo→Previsto, Automática)
  - Plano de Vagas
  - Responsável
  - Postos Afetados
  - Status
  - Ações: [📋 Ver Detalhes]
- Paginação
- Exportação: [📤 Exportar Excel]

**Modais/Dialogs:**
- Modal: Detalhes da Normalização (resumo completo + log de alterações + antes/depois)

---

### 📋 MÓDULO 4: PROPOSTAS

#### TELA 4.1: Gestão de Propostas
**Rota:** `/propostas/gestao`  
**Tipo:** Tabela com CRUD  
**Acesso:** Todos os perfis (com permissões diferenciadas)  

**Componentes:**
- Filtros: Status, Tipo, Posto, Solicitante, Período
- Botão: [+ Nova Proposta]
- Tabela com colunas:
  - ID
  - Tipo (Inclusão, Alteração, Exclusão, Transferência)
  - Descrição
  - Posto de Trabalho
  - Solicitante
  - Status (Rascunho, Nível 1, Nível 2, Nível 3, RH, Aprovada, Rejeitada)
  - Data Criação
  - Ações: [✏️ Editar] [📋 Visualizar] [🗑️ Deletar]
- Paginação

**Modais/Dialogs:**
- Modal/Slide-in: Nova Proposta (formulário completo)
- Modal/Slide-in: Editar Proposta (formulário - apenas rascunho)
- Modal/Slide-in: Visualizar Proposta (detalhes completos + workflow + comentários)
- Dialog: Confirmação de Exclusão (apenas rascunho)
- Dialog: Confirmação de Envio para Aprovação

**Campos do Formulário (Nova/Editar Proposta):**
- Tipo de Proposta (Select)
- Descrição (Text)
- Detalhamento/Justificativa (TextArea)
- Posto de Trabalho (Select/Autocomplete)
- Vagas Atuais (Number - read-only)
- Vagas Solicitadas (Number)
- Posto Destino (Select - apenas Transferência)
- Quantidade Transferência (Number - apenas Transferência)
- Impacto Orçamentário (Text)
- Análise de Impacto (TextArea)
- Anexos (File Upload)
- Botões: [Salvar Rascunho] [Enviar para Aprovação] [Cancelar]

#### TELA 4.2: Efetivar/Aprovar (Workflow)
**Rota:** `/propostas/workflow`  
**Tipo:** Painel de aprovação  
**Acesso:** Aprovadores de cada nível + RH  

**Componentes:**
- Filtros: 
  - Meus Pendentes (default)
  - Todas as Áreas
  - Tipo de Proposta
  - Solicitante
- Tabela com colunas:
  - Proposta ID
  - Tipo
  - Descrição
  - Posto de Trabalho
  - Solicitante
  - Data Requisição
  - Nível Atual (Coordenação, Gerente, Diretor, RH)
  - Ações: [👁️ Visualizar] [✅ Aprovar] [❌ Rejeitar] [⏸️ Solicitar Ajuste]
- Paginação

**Modais/Dialogs:**
- Modal: Visualizar Proposta (resumo + fluxo de aprovação + histórico de comentários)
- Modal: Aprovar Proposta (formulário com comentário opcional)
- Modal: Rejeitar Proposta (formulário obrigatório: motivo + sugestão)
- Modal: Solicitar Ajuste (formulário: comentários específicos)
- Dialog: Confirmação de Ação (Aprovar/Rejeitar/Ajustar)

**Modal de Aprovação - Estrutura:**
- Resumo da Proposta
- Fluxo Atual (visual com status de cada nível)
- Campo: Seu Comentário (opcional)
- Botões: [✅ Aprovar] [❌ Rejeitar] [⏸️ Solicitar Ajuste] [Cancelar]

---

### 📈 MÓDULO 5: ANALYTICS

#### TELA 5.1: Dashboard Analytics
**Rota:** `/analytics/dashboard`  
**Tipo:** Dashboard analítico  
**Acesso:** Todos os perfis (visualização)  

**Componentes:**
- Filtros globais: Empresa, Período, Centro de Custo, Cargo
- **Seção 1: Ocupação Geral**
  - Gráfico: Pizza (Ocupadas vs Disponíveis)
  - Gráfico: Linha (Evolução Mensal)
  - Card: Taxa de Ocupação (%)
  
- **Seção 2: Vagas por Centro de Custo**
  - Gráfico: Barras horizontais (Top 10 centros)
  - Tabela: Detalhamento por centro
  
- **Seção 3: Conformidade PcD**
  - Gráfico: Gauge (% conformidade)
  - Card: Vagas PcD (Previstas vs Ocupadas)
  - Alerta: Não conformidades
  
- **Seção 4: Movimentação**
  - Gráfico: Linha (Admissões vs Desligamentos)
  - Card: Turnover (%)
  
- Botões: [📤 Exportar Dashboard] [🔄 Atualizar]

**Modais/Dialogs:**
- Modal: Detalhes de Não Conformidade PcD

#### TELA 5.2: Consulta Vagas Previstas
**Rota:** `/analytics/vagas-previstas`  
**Tipo:** Consulta com filtros avançados  
**Acesso:** Todos os perfis  

**Componentes:**
- Filtros:
  - Plano de Vagas (dropdown)
  - Empresa, Filial, Centro de Custo, Cargo
  - Local, Turno, Escala, Tipo de Colaborador
  - Status (Ativo/Inativo)
- Tabela com colunas:
  - Posto de Trabalho
  - Centro de Custo
  - Cargo
  - Filial/Local
  - Turno
  - Vagas Previstas
  - Vagas Efetivas
  - Vagas Reservadas
  - Disponíveis
  - Taxa Ocupação (%)
  - Status
- Totalizadores:
  - Total Previstas
  - Total Efetivas
  - Total Disponíveis
  - Taxa Ocupação Geral
- Paginação
- Exportação: [📤 Excel] [📄 PDF] [📋 CSV]

**Modais/Dialogs:**
- Modal: Detalhes do Posto (completo com histórico)

#### TELA 5.3: Parâmetros de Comparação (Market Data)
**Rota:** `/analytics/parametros-comparacao`  
**Tipo:** Análise comparativa de mercado  
**Acesso:** RH Admin, RH Manager, Diretor  

**Componentes:**
- Filtros: Cargo, Região, Senioridade
- **Seção 1: Salário vs Mercado**
  - Gráfico: Barras comparativas (Interno vs Mercado)
  - Tabela: Cargos com maior divergência
  
- **Seção 2: Benefícios Competitividade**
  - Score: 0-10 (quanto % competitivo)
  - Lista: Benefícios oferecidos vs mercado
  
- **Seção 3: Retenção de Talentos**
  - Gráfico: Heatmap (Cargos × Risco de Rotatividade)
  - Alerta: Cargos críticos
  
- **Seção 4: Tempo de Preenchimento**
  - Gráfico: Linha (Interno vs Benchmark Mercado)
  - Card: Custo por Dia de Vaga Aberta
  
- Botões: [🔄 Atualizar Market Data] [📤 Exportar Análise]

**Modais/Dialogs:**
- Modal: Detalhes de Cargo Crítico (risco + recomendações)
- Modal: Configuração de Fontes de Market Data

#### TELA 5.4: Ocupação de Vagas
**Rota:** `/analytics/ocupacao`  
**Tipo:** Análise de ocupação  
**Acesso:** Todos os perfis  

**Componentes:**
- Filtros: Empresa, Centro de Custo, Cargo, Período
- **Seção 1: Visão Geral**
  - Card: Vagas Totais
  - Card: Vagas Ocupadas
  - Card: Vagas Disponíveis
  - Card: Taxa de Ocupação (%)
  
- **Seção 2: Ocupação por Dimensão**
  - Gráfico: Treemap (Centro de Custo × Ocupação)
  - Gráfico: Barras empilhadas (Cargo × Status)
  
- **Seção 3: Evolução Temporal**
  - Gráfico: Área (Previstas vs Efetivas ao longo do tempo)
  - Seletor: Mensal, Trimestral, Anual
  
- **Seção 4: Top/Bottom**
  - Tabela: Top 10 Centros com Maior Ocupação
  - Tabela: Top 10 Centros com Menor Ocupação
  - Alerta: Centros abaixo de 80% ocupação
  
- Exportação: [📤 Exportar]

**Modais/Dialogs:**
- Modal: Detalhes de Centro de Custo (drilldown completo)

#### TELA 5.5: PCD (PESSOAS COM DEFICIÊNCIA)

##### INFORMAÇÕES GERAIS
**Rota:** `/analytics/pcd`  
**Tipo:** Análise de conformidade PcD  
**Acesso:** RH Admin, RH Manager, Diretor  
**Objetivo:** Análise detalhada de conformidade com a Lei 8.213/91, monitoramento de quotas PcD, distribuição por tipo de deficiência e recomendações para ações corretivas

---

##### CONCEITO: LEI 8.213/91 - COTAS PCD

A Lei 8.213/91 (Lei de Cotas) determina que empresas com 50 ou mais empregados devem preencher de 2% a 5% dos seus cargos com pessoas com deficiência (PcD) ou beneficiários reabilitados.

**Faixas Obrigatórias:**

| Total Colaboradores | Percentual Obrigatório |
|---------------------|------------------------|
| 50 a 200 | 2% |
| 201 a 500 | 3% |
| 501 a 1.000 | 4% |
| Acima de 1.000 | 5% |

**Arredondamento:** Sempre para **cima** (ceiling/teto)

---

##### 1. FILTROS

**Posicionamento:** Topo da tela

| Filtro | Tipo | Obrigatório | Descrição |
|--------|------|-------------|-----------|
| **Empresa** | Select | ❌ Não | Filtra por empresa específica. Default: Todas |
| **Filial** | Select | ❌ Não | Filtra por filial específica. Default: Todas |
| **Competência** | Month/Year Picker | ✅ Sim | Mês/Ano de referência. Default: Mês atual |

**Comportamento:**
- Atualização automática ao alterar filtros
- Loading: Mostra indicador durante atualização
- Estado vazio: Se filtro não retornar dados, mostra mensagem

---

##### 2. SEÇÃO 1: CONFORMIDADE LEI 8.213

**Título:** "Conformidade Geral"

---

###### 2.1. Card: Status Geral

**Apresentação:**

```
┌─────────────────────────────────────────────────┐
│ STATUS GERAL                                    │
│                                                  │
│        ✅ EM CONFORMIDADE                       │
│                                                  │
│ Taxa de Conformidade: 100%                      │
│                                                  │
└─────────────────────────────────────────────────┘
```

**Estados:**

**✅ Em Conformidade:**
- Badge: Verde
- Condição: PcD Atual ≥ PcD Obrigatório (em todas as filiais)
- Taxa: 100%

**⚠️ Parcialmente Conforme:**
- Badge: Amarelo
- Condição: 70-99% das filiais conformes
- Taxa: 70-99%

**❌ Não Conforme:**
- Badge: Vermelho
- Condição: < 70% das filiais conformes
- Taxa: < 70%

**Fórmula:**
```
Taxa = (Filiais Conformes / Total Filiais) × 100
```

---

###### 2.2. Card: Quota Obrigatória

**Apresentação:**

```
┌─────────────────────────────────────────────────┐
│ QUOTA OBRIGATÓRIA                               │
│                                                  │
│              24 vagas                           │
│                                                  │
│ Base: 850 colaboradores                         │
│ Faixa: 501-1000 (4%)                            │
│                                                  │
└─────────────────────────────────────────────────┘
```

**Cálculo:**
```
PcD Obrigatório = TETO(Total Colaboradores × Percentual Faixa)

Exemplo:
850 × 4% = 34 → TETO(34) = 34 vagas
```

**Campos:**
- Valor principal: Número de vagas obrigatórias
- Base: Total de colaboradores ativos
- Faixa: Faixa aplicada + percentual

---

###### 2.3. Card: Colaboradores PcD

**Apresentação:**

```
┌─────────────────────────────────────────────────┐
│ COLABORADORES PCD                               │
│                                                  │
│              26 pessoas                         │
│                                                  │
│ Acima da meta (+2)                              │
│                                                  │
└─────────────────────────────────────────────────┘
```

**Campos:**
- Valor principal: Quantidade atual de PcD
- Indicador: Acima/Abaixo da meta
- Gap: Diferença em relação à quota

---

###### 2.4. Card: Gap (Déficit ou Superavit)

**Apresentação quando Déficit:**

```
┌─────────────────────────────────────────────────┐
│ GAP                                             │
│                                                  │
│         ⚠️ FALTAM 3 VAGAS                       │
│                                                  │
│ Risco: Multa MTE                                │
│                                                  │
└─────────────────────────────────────────────────┘
```

**Apresentação quando Superavit:**

```
┌─────────────────────────────────────────────────┐
│ GAP                                             │
│                                                  │
│         ✅ +2 ACIMA DA META                     │
│                                                  │
│ Empresa superavitária                           │
│                                                  │
└─────────────────────────────────────────────────┘
```

**Fórmula:**
```
Gap = PcD Atual - PcD Obrigatório

Se Gap < 0: Déficit (faltam X)
Se Gap = 0: Exato
Se Gap > 0: Superavit (+X acima)
```

---

##### 3. SEÇÃO 2: CÁLCULO DETALHADO POR FILIAL

**Título:** "Detalhamento por Filial"

**Tabela:**

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│ Filial           │ Total │ Faixa      │ Quota │ PcD │ Gap │ Status │ Ações      │
│                  │ Colab.│            │ Obrig.│ Atual│    │        │            │
├──────────────────────────────────────────────────────────────────────────────────┤
│ São Paulo - SP   │ 450   │ 201-500 (3%)│ 14   │ 16  │ +2 │ ✅     │[📋][📊]   │
│ Rio de Janeiro   │ 250   │ 201-500 (3%)│ 8    │ 8   │ 0  │ ✅     │[📋][📊]   │
│ Belo Horizonte   │ 150   │ 50-200 (2%) │ 3    │ 2   │ -1 │ ⚠️     │[📋][📊]   │
│ Curitiba - PR    │ 80    │ 50-200 (2%) │ 2    │ 1   │ -1 │ ❌     │[📋][📊]   │
└──────────────────────────────────────────────────────────────────────────────────┘
Mostrando 4 de 12 filiais | [◀ Anterior] [1][2][3] [Próxima ▶]
```

**Colunas:**

| Coluna | Tipo | Ordenável | Descrição |
|--------|------|-----------|-----------|
| **Filial** | Text | ✅ Sim | Nome da filial |
| **Total Colab.** | Number | ✅ Sim | Total de colaboradores ativos |
| **Faixa** | Text | ✅ Sim | Faixa aplicada + percentual |
| **Quota Obrig.** | Number | ✅ Sim | Vagas PcD obrigatórias |
| **PcD Atual** | Number | ✅ Sim | Colaboradores PcD atuais |
| **Gap** | Number | ✅ Sim | Diferença (positivo ou negativo) |
| **Status** | Badge | ✅ Sim | ✅ Conforme / ⚠️ Atenção / ❌ Crítico |
| **Ações** | Buttons | ❌ Não | [📋 Detalhes] [📊 Gráfico] |

**Ordenação:**
- Padrão: Status (Crítico → Atenção → Conforme)
- Clique no header: Alterna ASC/DESC

**Paginação:**
- 10 filiais por página
- Opções: 10, 20, 50
- Server-side

**Badges de Status:**

**✅ Conforme (Verde):**
- Gap ≥ 0

**⚠️ Atenção (Amarelo):**
- Gap = -1 ou -2

**❌ Crítico (Vermelho):**
- Gap ≤ -3

---

**Ações:**

**[📋 Detalhes]**
- Abre: **Modal: Detalhes da Filial**

**[📊 Gráfico]**
- Abre: **Modal: Gráfico de Evolução da Filial**

---

##### 4. MODAL: DETALHES DA FILIAL

**Título:** "Detalhes de Conformidade - [Nome da Filial]"

**Estrutura:**

```
┌──────────────────────────────────────────────────────────┐
│ Detalhes de Conformidade - São Paulo - SP        [X]    │
├──────────────────────────────────────────────────────────┤
│                                                           │
│ RESUMO                                                   │
│ ──────────────────────────────────────────────────────  │
│ Total Colaboradores: 450                                 │
│ Faixa: 201-500 (3%)                                      │
│ Quota Obrigatória: 14 vagas                              │
│ PcD Atual: 16 pessoas                                    │
│ Gap: +2 (Acima da meta)                                  │
│ Status: ✅ Em Conformidade                               │
│                                                           │
│ DISTRIBUIÇÃO POR TIPO DE DEFICIÊNCIA                     │
│ ──────────────────────────────────────────────────────  │
│ • Física: 8 pessoas (50%)                                │
│ • Auditiva: 4 pessoas (25%)                              │
│ • Visual: 3 pessoas (18.75%)                             │
│ • Mental: 1 pessoa (6.25%)                               │
│ • Múltipla: 0 pessoas (0%)                               │
│                                                           │
│ DISTRIBUIÇÃO POR CENTRO DE CUSTO                         │
│ ──────────────────────────────────────────────────────  │
│ • TI: 5 pessoas                                          │
│ • Operações: 4 pessoas                                   │
│ • Administrativo: 3 pessoas                              │
│ • RH: 2 pessoas                                          │
│ • Financeiro: 2 pessoas                                  │
│                                                           │
│ ÚLTIMAS ADMISSÕES PCD                                    │
│ ──────────────────────────────────────────────────────  │
│ • 10/12/2025 - João Silva (Deficiência Física)          │
│ • 05/11/2025 - Maria Costa (Deficiência Auditiva)       │
│ • 15/10/2025 - Ana Santos (Deficiência Visual)          │
│                                                           │
│ [Fechar]  [📥 Exportar]                                  │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

##### 5. SEÇÃO 3: DISTRIBUIÇÃO PCD

**Título:** "Distribuição de Colaboradores PcD"

---

###### 5.1. Gráfico: Pizza (Por Tipo de Deficiência)

**Título:** "Por Tipo de Deficiência"

**Dados:**
- Física: 45%
- Auditiva: 25%
- Visual: 20%
- Mental: 8%
- Múltipla: 2%

**Apresentação:**
- Gráfico de pizza (donut chart)
- Cores distintas para cada tipo
- Legenda com percentuais e quantidade absoluta
- Tooltip ao hover: "Física: 12 pessoas (45%)"

**Interação:**
- Clique em fatia: Filtra tabela da Seção 2 por tipo

---

###### 5.2. Gráfico: Barras (Por Centro de Custo)

**Título:** "Por Centro de Custo"

**Dados:**
- TI: 8
- Operações: 6
- Administrativo: 5
- RH: 3
- Financeiro: 2
- Comercial: 2

**Apresentação:**
- Gráfico de barras horizontais
- Ordenado por quantidade (maior primeiro)
- Tooltip ao hover: "TI: 8 colaboradores PcD"

**Interação:**
- Clique em barra: Filtra tabela da Seção 2 por centro de custo

---

##### 6. SEÇÃO 4: EVOLUÇÃO HISTÓRICA

**Título:** "Evolução ao Longo do Tempo"

**Gráfico: Linha (Taxa de Conformidade)**

**Dados:**
- Eixo X: Últimos 12 meses
- Eixo Y: Taxa de conformidade (%)
- Linha 1: Taxa Atual (%)
- Linha 2: Meta (100%) - linha tracejada

**Exemplo:**
```
     │
100% │─────────────────── Meta ─────────────────────
     │          ╱╲          ╱╲
 95% │        ╱  ╲        ╱  ╲
     │      ╱     ╲      ╱     ╲
 90% │    ╱        ╲    ╱        ╲
     │  ╱           ╲  ╱           ╲
 85% │─────────────────────────────────────────
     └──┬──┬──┬──┬──┬──┬──┬──┬──┬──┬──┬──
       Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez
```

**Apresentação:**
- Linha azul: Taxa atual
- Linha verde tracejada: Meta (100%)
- Área sombreada: Zona de conformidade (≥100%)
- Tooltip ao hover: "Out/2025: 96.5% (25/26 vagas)"

**Indicadores:**
- Pontos verdes: Meses conformes
- Pontos vermelhos: Meses não conformes

---

##### 7. SEÇÃO 5: ALERTAS & RECOMENDAÇÕES

**Título:** "Alertas e Ações Recomendadas"

---

###### 7.1. Lista: Filiais Não Conformes

**Apresentação:**

```
┌──────────────────────────────────────────────────────────┐
│ ⚠️ FILIAIS NÃO CONFORMES (3)                            │
├──────────────────────────────────────────────────────────┤
│                                                           │
│ ❌ Belo Horizonte - MG (Crítico)                         │
│    Faltam: 1 vaga                                        │
│    Ação: [Planejar Contratação]                         │
│                                                           │
│ ⚠️ Curitiba - PR (Atenção)                              │
│    Faltam: 1 vaga                                        │
│    Ação: [Planejar Contratação]                         │
│                                                           │
│ ⚠️ Porto Alegre - RS (Atenção)                          │
│    Faltam: 2 vagas                                       │
│    Ação: [Planejar Contratação]                         │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

**Ordenação:** Críticos primeiro, depois Atenção

**Botão [Planejar Contratação]:**
- Navega para: `/propostas/gestao`
- Pré-preenche: Tipo "Inclusão" + Filial específica + Flag "Vaga PcD"

---

###### 7.2. Sugestões: Postos para Recrutar PcD

**Título:** "Postos Recomendados para Contratação PcD"

**Apresentação:**

```
┌──────────────────────────────────────────────────────────┐
│ POSTOS RECOMENDADOS                                      │
├──────────────────────────────────────────────────────────┤
│                                                           │
│ 💼 Assistente Administrativo                             │
│    Filial: Belo Horizonte - MG                           │
│    Requisitos: Ensino Médio                              │
│    Adequação PcD: ⭐⭐⭐⭐⭐ (Excelente)                  │
│    [Criar Proposta]                                      │
│                                                           │
│ 💼 Atendente de Telemarketing                            │
│    Filial: Curitiba - PR                                 │
│    Requisitos: Ensino Médio                              │
│    Adequação PcD: ⭐⭐⭐⭐ (Muito Boa)                    │
│    [Criar Proposta]                                      │
│                                                           │
│ 💼 Auxiliar de Escritório                                │
│    Filial: Porto Alegre - RS                             │
│    Requisitos: Ensino Fundamental                        │
│    Adequação PcD: ⭐⭐⭐⭐⭐ (Excelente)                  │
│    [Criar Proposta]                                      │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

**Critérios de Recomendação:**
- Postos com baixa exigência física
- Funções administrativas/operacionais
- Filiais com déficit PcD
- Histórico de sucesso em contratações PcD similares

**Estrelas de Adequação:**
- ⭐⭐⭐⭐⭐ Excelente: Alta acessibilidade
- ⭐⭐⭐⭐ Muito Boa: Boa acessibilidade
- ⭐⭐⭐ Boa: Acessibilidade moderada

**Botão [Criar Proposta]:**
- Navega para: `/propostas/gestao`
- Pré-preenche formulário com dados do posto + Flag PcD

---

##### 8. EXPORTAÇÃO: RELATÓRIO PCD COMPLETO

**Botão:** `[📤 Relatório PcD Completo]` (topo direito da tela)

**Comportamento:**
- Abre dialog: "Exportar Relatório PcD"

---

**Dialog: Exportar Relatório**

```
┌──────────────────────────────────────────────────────┐
│ Exportar Relatório PcD                          [X]  │
├──────────────────────────────────────────────────────┤
│                                                       │
│ Formato:                                             │
│ ⚪ Excel (.xlsx) - Recomendado                       │
│ ⚪ PDF - Para auditoria MTE                          │
│ ⚪ CSV (.csv)                                         │
│                                                       │
│ Incluir:                                             │
│ ☑ Resumo Executivo                                   │
│ ☑ Cálculo Detalhado por Filial                       │
│ ☑ Distribuição por Tipo de Deficiência              │
│ ☑ Evolução Histórica (12 meses)                      │
│ ☑ Lista de Colaboradores PcD (anônimos)             │
│ ☑ Recomendações de Ação                              │
│                                                       │
│ ℹ️ Relatório obrigatório para auditoria MTE         │
│                                                       │
│ [Exportar]  [Cancelar]                               │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**[Exportar]:**
- Gera arquivo
- Nome: `Relatorio_PcD_[EMPRESA]_[MES]_[ANO].xlsx`
- Download automático
- Toast: "✅ Relatório exportado com sucesso"

**Conteúdo do Relatório:**

**Formato Excel:**
- Aba 1: Resumo Executivo
- Aba 2: Detalhamento por Filial
- Aba 3: Distribuição por Tipo
- Aba 4: Evolução Histórica
- Aba 5: Lista de Colaboradores (ID + Tipo Deficiência)
- Aba 6: Recomendações

**Formato PDF:**
- Layout formal com logo da empresa
- Todas as seções em sequência
- Gráficos incluídos
- Rodapé: Data geração + responsável
- Cabeçalho: "Relatório de Conformidade PcD - Lei 8.213/91"

---

##### 9. MODAL: EXPLICAÇÃO DA LEI 8.213

**Abertura:** Clique no link "Lei 8.213/91" (rodapé das seções)

**Conteúdo:** Idêntico ao modal do Dashboard (especificado anteriormente)

---

##### 10. PERMISSÕES

| Perfil | Acesso Tela | Ver Detalhes | Exportar | Criar Proposta |
|--------|-------------|--------------|----------|----------------|
| **RH Admin** | ✅ Sim | ✅ Sim | ✅ Sim | ✅ Sim |
| **RH Manager** | ✅ Sim | ✅ Sim | ✅ Sim | ✅ Sim |
| **Diretor** | ✅ Sim | ✅ Sim | ✅ Sim | ❌ Não |
| **Gerente** | ✅ Sim (sua área) | ✅ Sim | ❌ Não | ❌ Não |
| **Outros** | ❌ Não | ❌ Não | ❌ Não | ❌ Não |

**Restrições:**
- Gerente: Vê apenas dados da sua filial/área
- Exportação: Apenas RH Admin e RH Manager
- Criar Proposta: Apenas RH

---

##### 11. VALIDAÇÕES

| Validação | Regra | Mensagem |
|-----------|-------|----------|
| Competência | Obrigatória | "Selecione uma competência" |
| Filtros | Combinação válida | "Nenhum dado encontrado para os filtros selecionados" |
| Exportação | Dados disponíveis | "Não há dados para exportar" |

---

##### 12. COMPORTAMENTOS ESPECIAIS

**12.1. Recálculo Automático**
- Dispara: Quando há admissão/desligamento de PcD
- Atualiza: Todos os cards e gráficos
- Tempo: Real-time (< 2 segundos)

**12.2. Alertas Críticos**
- Se Gap ≤ -5: Exibe banner vermelho no topo da tela
- Texto: "⚠️ ATENÇÃO: Gap crítico detectado. Risco de multa MTE."
- Botão: [Ver Filiais Críticas]

**12.3. Mudança de Faixa**
- Se empresa mudar de faixa (ex: 200 → 201 colaboradores):
  - Recalcula quota automaticamente
  - Notifica RH Admin
  - Registra evento no histórico

**12.4. Auditoria MTE**
- Todos os relatórios exportados são registrados
- Log: Data, Hora, Usuário, Filtros aplicados
- Mantido por 10 anos (requisito legal)

---

##### 13. RESPONSIVIDADE

**Desktop (≥992px):**
- Cards: 4 por linha (25% cada)
- Gráficos: 2 por linha (50% cada)
- Tabela: Scroll horizontal se necessário

**Tablet (768-991px):**
- Cards: 2 por linha (50% cada)
- Gráficos: 1 por linha (100%)
- Tabela: Scroll horizontal

**Mobile (<768px):**
- Cards: 1 por linha (100%)
- Gráficos: 1 por linha (100%)
- Tabela: Cards verticais (ao invés de tabela)

---

##### 14. ACESSIBILIDADE

- Labels: "Status de conformidade", "Quota obrigatória", etc.
- ARIA: `role="region"`, `aria-label="Análise de conformidade PcD"`
- Navegação por teclado: Tab entre cards, Enter para expandir
- Screen reader: Anuncia dados ao carregar ("26 colaboradores PcD, 24 obrigatórios, 2 acima da meta")
- Contraste: Todos os elementos ≥4.5:1
- Gráficos: Tabelas alternativas para screen readers

---

##### 15. PERFORMANCE

**Otimizações:**
- Cache: Dados PcD em cache (5 minutos)
- Lazy loading: Gráficos carregam sob demanda
- Pagination: Server-side para tabela de filiais
- Exportação: Processa em background se >1000 registros

---

---

#### TELA 7.5: METAS E KPIS

##### INFORMAÇÕES GERAIS
**Rota:** `/configuracoes/metas-kpis`  
**Tipo:** Configuração de metas para Dashboard  
**Acesso:** RH Admin apenas  
**Objetivo:** Configurar metas, budgets e faixas de status para os KPIs exibidos no Dashboard

---

##### CONCEITO: METAS CONFIGURÁVEIS

O Dashboard exibe 5 KPIs principais que comparam valores reais com metas configuráveis:

| KPI | Meta Configurável | Uso no Dashboard |
|-----|-------------------|------------------|
| **Taxa de Ocupação** | Meta % + Faixas (Verde/Amarelo/Vermelho) | Linha secundária: "Meta: 95%" |
| **Custo por Contratação** | Budget R$ | Linha secundária: "Budget: R$ 4.5k" |
| **Qualidade de Contratação** | Meta Score + Faixas | Linha secundária: "Meta: 8.0" |
| **Retenção (Turnover)** | Meta % + Faixas | Linha secundária: "Meta: 2.5%" |
| **Tempo Médio Preenchimento** | Meta dias + Faixas | Linha secundária: "Meta: 30 dias" |

**Essas metas podem ser configuradas por:**
- **Global** (padrão para todas as empresas)
- **Por Empresa** (sobrescreve global)
- **Por Empresa + Período** (mais específico)

---

##### 1. FILTROS DE CONTEXTO

**Posicionamento:** Topo da tela

**Filtros:**

| Filtro | Tipo | Obrigatório | Descrição |
|--------|------|-------------|-----------|
| **Empresa** | Select | ❌ Não | Empresa específica. Vazio = Metas Globais (padrão) |
| **Período/Plano** | Select | ❌ Não | Plano de vagas específico. Vazio = Metas Globais |

**Lógica de Contexto:**

**Caso 1: Ambos vazios**
- Configura: **Metas Globais** (aplicam-se a todas as empresas e períodos que não têm configuração específica)
- Badge: "🌐 Configurando Metas Globais (Padrão)"

**Caso 2: Empresa preenchida, Período vazio**
- Configura: Metas para **aquela Empresa** (todos os períodos)
- Badge: "🏢 Configurando Metas para [Empresa] (Todos os Períodos)"

**Caso 3: Empresa + Período preenchidos**
- Configura: Metas **específicas** para aquela Empresa + Período
- Badge: "🎯 Configurando Metas para [Empresa] - [Período]"

**Precedência (do mais específico ao mais genérico):**
1. Empresa + Período (mais específico)
2. Empresa (aplica para todos os períodos daquela empresa)
3. Global (padrão para todos)

---

##### 2. ESTRUTURA DA TELA

**Layout:** 5 cards verticais, um para cada KPI

```
┌──────────────────────────────────────────────────────────┐
│ METAS E KPIS                                             │
│ 🌐 Configurando Metas Globais (Padrão)                  │
├──────────────────────────────────────────────────────────┤
│                                                           │
│ ┌────────────────────────────────────────────────────┐  │
│ │ 1️⃣ TAXA DE OCUPAÇÃO                                │  │
│ │ Meta: [95____] %                                    │  │
│ │ Faixas: [Editar Faixas]                            │  │
│ └────────────────────────────────────────────────────┘  │
│                                                           │
│ ┌────────────────────────────────────────────────────┐  │
│ │ 2️⃣ CUSTO POR CONTRATAÇÃO                           │  │
│ │ Budget: R$ [4.500____]                              │  │
│ └────────────────────────────────────────────────────┘  │
│                                                           │
│ ┌────────────────────────────────────────────────────┐  │
│ │ 3️⃣ QUALIDADE DE CONTRATAÇÃO                        │  │
│ │ Meta Score: [8.0____] /10                           │  │
│ │ Faixas: [Editar Faixas]                            │  │
│ └────────────────────────────────────────────────────┘  │
│                                                           │
│ ┌────────────────────────────────────────────────────┐  │
│ │ 4️⃣ RETENÇÃO (TURNOVER)                             │  │
│ │ Meta: [2.5____] %                                   │  │
│ │ Faixas: [Editar Faixas]                            │  │
│ └────────────────────────────────────────────────────┘  │
│                                                           │
│ ┌────────────────────────────────────────────────────┐  │
│ │ 5️⃣ TEMPO MÉDIO DE PREENCHIMENTO                    │  │
│ │ Meta: [30____] dias                                 │  │
│ │ Faixas: [Editar Faixas]                            │  │
│ └────────────────────────────────────────────────────┘  │
│                                                           │
│ [Salvar Metas]  [Restaurar Padrões]  [Cancelar]         │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

##### 3. CARD 1: TAXA DE OCUPAÇÃO

**Campos:**

**Meta (%):**
- Tipo: Number Input
- Obrigatório: ✅ Sim
- Range: 0-100%
- Padrão: 95%
- Formato: 1 casa decimal
- Exemplo: "95.0"

**Botão: [Editar Faixas]**
- Abre: **Modal: Configurar Faixas de Status**

---

###### 3.1. Modal: Configurar Faixas - Taxa de Ocupação

```
┌──────────────────────────────────────────────────────┐
│ Configurar Faixas - Taxa de Ocupação          [X]   │
├──────────────────────────────────────────────────────┤
│                                                       │
│ Defina as faixas de status para o KPI:              │
│                                                       │
│ 🟢 ACIMA DA META (Verde)                             │
│ Quando ocupação for: [>_] [95____] %                │
│                                                       │
│ 🟡 DENTRO DA META (Amarelo)                          │
│ Quando ocupação estiver entre:                       │
│ [85____] % até [95____] %                            │
│                                                       │
│ 🔴 ABAIXO DA META (Vermelho)                         │
│ Quando ocupação for: [<_] [85____] %                │
│                                                       │
│ ──────────────────────────────────────────────────  │
│                                                       │
│ PREVIEW:                                             │
│ • 98% → 🟢 Acima da Meta                            │
│ • 90% → 🟡 Dentro da Meta                           │
│ • 80% → 🔴 Abaixo da Meta                           │
│                                                       │
│ [Salvar Faixas]  [Restaurar Padrões]  [Cancelar]    │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**Validações:**
- Valores devem estar em ordem lógica
- Não pode ter sobreposição de faixas
- Limite inferior < Limite superior

**Valores Padrão:**
- Verde: > 95%
- Amarelo: 85-95%
- Vermelho: < 85%

---

##### 4. CARD 2: CUSTO POR CONTRATAÇÃO

**Campos:**

**Budget (R$):**
- Tipo: Currency Input
- Obrigatório: ✅ Sim
- Mínimo: R$ 0
- Máximo: R$ 999.999,99
- Padrão: R$ 4.500,00
- Formato: Moeda brasileira (R$ 4.500,00)

**Comportamento:**
- Não tem faixas configuráveis
- Dashboard calcula variação: (Custo Real - Budget) / Budget × 100
- Cor automática:
  - Verde: Custo Real < Budget
  - Amarelo: Budget ± 10%
  - Vermelho: Custo Real > Budget + 10%

---

##### 5. CARD 3: QUALIDADE DE CONTRATAÇÃO

**Campos:**

**Meta Score (0-10):**
- Tipo: Number Input
- Obrigatório: ✅ Sim
- Range: 0-10
- Padrão: 8.0
- Formato: 1 casa decimal
- Exemplo: "8.0"

**Botão: [Editar Faixas]**
- Abre: **Modal: Configurar Faixas - Qualidade**

---

###### 5.1. Modal: Configurar Faixas - Qualidade de Contratação

```
┌──────────────────────────────────────────────────────┐
│ Configurar Faixas - Qualidade de Contratação  [X]   │
├──────────────────────────────────────────────────────┤
│                                                       │
│ 🟢 EM ALTA (Verde)                                   │
│ Quando score for: [≥_] [8.0____]                    │
│                                                       │
│ 🟡 ATENÇÃO (Amarelo)                                 │
│ Quando score estiver entre:                          │
│ [6.0____] até [7.9____]                              │
│                                                       │
│ 🔴 CRÍTICO (Vermelho)                                │
│ Quando score for: [<_] [6.0____]                    │
│                                                       │
│ ──────────────────────────────────────────────────  │
│                                                       │
│ PREVIEW:                                             │
│ • 8.5/10 → 🟢 Em Alta                               │
│ • 7.2/10 → 🟡 Atenção                               │
│ • 5.5/10 → 🔴 Crítico                               │
│                                                       │
│ [Salvar]  [Restaurar Padrões]  [Cancelar]           │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**Valores Padrão:**
- Verde: ≥ 8.0
- Amarelo: 6.0-7.9
- Vermelho: < 6.0

---

##### 6. CARD 4: RETENÇÃO (TURNOVER)

**Campos:**

**Meta (%):**
- Tipo: Number Input
- Obrigatório: ✅ Sim
- Range: 0-100%
- Padrão: 2.5%
- Formato: 1 casa decimal
- Exemplo: "2.5"

**Botão: [Editar Faixas]**
- Abre: **Modal: Configurar Faixas - Turnover**

---

###### 6.1. Modal: Configurar Faixas - Turnover

```
┌──────────────────────────────────────────────────────┐
│ Configurar Faixas - Retenção (Turnover)       [X]   │
├──────────────────────────────────────────────────────┤
│                                                       │
│ 🟢 BAIXO (Verde) - Ótimo                             │
│ Quando turnover for: [<_] [2.0____] %               │
│                                                       │
│ 🟡 ACEITÁVEL (Amarelo) - Normal                      │
│ Quando turnover estiver entre:                       │
│ [2.0____] % até [5.0____] %                          │
│                                                       │
│ 🔴 ALTO (Vermelho) - Preocupante                     │
│ Quando turnover for: [>_] [5.0____] %               │
│                                                       │
│ ──────────────────────────────────────────────────  │
│                                                       │
│ ℹ️ Turnover menor é melhor (mais retenção)          │
│                                                       │
│ PREVIEW:                                             │
│ • 1.5% → 🟢 Baixo (Ótimo)                           │
│ • 3.2% → 🟡 Aceitável                               │
│ • 6.8% → 🔴 Alto (Preocupante)                      │
│                                                       │
│ [Salvar]  [Restaurar Padrões]  [Cancelar]           │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**Valores Padrão:**
- Verde: < 2.0%
- Amarelo: 2.0-5.0%
- Vermelho: > 5.0%

---

##### 7. CARD 5: TEMPO MÉDIO DE PREENCHIMENTO

**Campos:**

**Meta (dias):**
- Tipo: Number Input
- Obrigatório: ✅ Sim
- Range: 1-365 dias
- Padrão: 30 dias
- Formato: Inteiro
- Exemplo: "30"

**Botão: [Editar Faixas]**
- Abre: **Modal: Configurar Faixas - Tempo**

---

###### 7.1. Modal: Configurar Faixas - Tempo de Preenchimento

```
┌──────────────────────────────────────────────────────┐
│ Configurar Faixas - Tempo de Preenchimento    [X]   │
├──────────────────────────────────────────────────────┤
│                                                       │
│ 🟢 RÁPIDO (Verde) - Ótimo                            │
│ Quando tempo for: [<_] [30____] dias                │
│                                                       │
│ 🟡 ACEITÁVEL (Amarelo) - Normal                      │
│ Quando tempo estiver entre:                          │
│ [30____] até [60____] dias                           │
│                                                       │
│ 🔴 LENTO (Vermelho) - Preocupante                    │
│ Quando tempo for: [>_] [60____] dias                │
│                                                       │
│ ──────────────────────────────────────────────────  │
│                                                       │
│ ℹ️ Tempo menor é melhor (contratação mais rápida)   │
│                                                       │
│ PREVIEW:                                             │
│ • 25 dias → 🟢 Rápido                               │
│ • 45 dias → 🟡 Aceitável                            │
│ • 75 dias → 🔴 Lento                                │
│                                                       │
│ [Salvar]  [Restaurar Padrões]  [Cancelar]           │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**Valores Padrão:**
- Verde: < 30 dias
- Amarelo: 30-60 dias
- Vermelho: > 60 dias

---

##### 8. BOTÕES DE AÇÃO

**Posicionamento:** Rodapé da tela

**[Salvar Metas]**
- Valida todos os campos obrigatórios
- Valida consistência das faixas (não pode ter sobreposição)
- Toast ao salvar: "✅ Metas atualizadas com sucesso para [contexto]"
- Dashboard atualiza automaticamente após salvar

**[Restaurar Padrões]**
- Dialog de confirmação: "Deseja restaurar as metas padrão? As configurações atuais serão perdidas."
- Restaura valores padrão:
  - Taxa de Ocupação: 95% (>95% verde, 85-95% amarelo, <85% vermelho)
  - Custo por Contratação: R$ 4.500,00
  - Qualidade: 8.0 (≥8.0 verde, 6.0-7.9 amarelo, <6.0 vermelho)
  - Turnover: 2.5% (<2% verde, 2-5% amarelo, >5% vermelho)
  - Tempo: 30 dias (<30 verde, 30-60 amarelo, >60 vermelho)
- Toast: "ℹ️ Metas restauradas para os valores padrão"

**[Cancelar]**
- Se há alterações: Dialog "Descartar alterações não salvas?"
- Se não há alterações: Volta para página anterior

---

##### 9. VALIDAÇÕES

| Validação | Regra | Mensagem |
|-----------|-------|----------|
| Taxa Ocupação | 0-100% | "Taxa deve estar entre 0% e 100%" |
| Custo | Mínimo R$ 0 | "Custo deve ser positivo" |
| Qualidade Score | 0-10 | "Score deve estar entre 0 e 10" |
| Turnover | 0-100% | "Turnover deve estar entre 0% e 100%" |
| Tempo | Mínimo 1 dia | "Tempo deve ser pelo menos 1 dia" |
| Faixas | Sem sobreposição | "Faixas não podem se sobrepor" |
| Faixas | Ordem lógica | "Limite inferior deve ser menor que superior" |

---

##### 10. COMPORTAMENTO NO DASHBOARD

**Após salvar metas:**

1. **Dashboard atualiza automaticamente** (refresh em 2 segundos)
2. **Cards KPIs mostram novas metas:**
   - Linha secundária: "Meta: [novo valor]"
   - Badge de status recalculado com novas faixas
3. **Cores dos badges mudam** conforme novas faixas
4. **Indicadores de variação atualizam** com novo cálculo

**Exemplo:**
- Antes: Meta 95%, Atual 90% → 🟡 Dentro da Meta
- Usuário muda meta para 85%
- Depois: Meta 85%, Atual 90% → 🟢 Acima da Meta

---

##### 11. HERANÇA E PRECEDÊNCIA

**Cenário 1: Apenas Metas Globais configuradas**
- Todas as empresas/períodos usam metas globais

**Cenário 2: Meta específica para Empresa A**
- Empresa A: Usa meta específica
- Outras empresas: Usam meta global

**Cenário 3: Meta específica para Empresa A - Plano 2025**
- Empresa A - Plano 2025: Usa meta específica
- Empresa A - Outros planos: Usa meta da Empresa A (se configurada) ou meta global
- Outras empresas: Usam meta global

**Indicador Visual no Dashboard:**
- Tooltip ao hover na meta: "Meta configurada para [contexto]"
- Exemplo: "Meta: 95% (configurada para Empresa A - Plano 2025)"

---

##### 12. PERMISSÕES

| Perfil | Acesso | Ver Metas | Editar | Salvar | Restaurar |
|--------|--------|-----------|--------|--------|-----------|
| **RH Admin** | ✅ Sim | ✅ Sim | ✅ Sim | ✅ Sim | ✅ Sim |
| **RH Manager** | ❌ Não | ❌ Não | ❌ Não | ❌ Não | ❌ Não |
| **Outros** | ❌ Não | ❌ Não | ❌ Não | ❌ Não | ❌ Não |

**Restrição:**
- Apenas RH Admin pode configurar metas
- Outros perfis veem os valores no Dashboard mas não podem alterar

---

##### 13. AUDITORIA

**Todas as alterações de metas são registradas:**

```json
{
  "timestamp": "2025-12-15T14:30:00Z",
  "usuario": "admin@empresa.com",
  "acao": "Alterar Meta",
  "contexto": {
    "empresa": "Empresa A",
    "periodo": "Plano 2025"
  },
  "kpi": "Taxa de Ocupação",
  "valor_anterior": {
    "meta": 95.0,
    "faixas": {
      "verde": "> 95%",
      "amarelo": "85-95%",
      "vermelho": "< 85%"
    }
  },
  "valor_novo": {
    "meta": 90.0,
    "faixas": {
      "verde": "> 90%",
      "amarelo": "80-90%",
      "vermelho": "< 80%"
    }
  }
}
```

---

##### 14. RESPONSIVIDADE

**Desktop (≥992px):**
- Cards: 100% largura, max-width 800px
- Modais: 600px width

**Tablet (768px-991px):**
- Cards: 100% largura
- Campos: Empilhados

**Mobile (<768px):**
- Cards: 100% largura, padding reduzido
- Inputs: Full width
- Modais: 100% width

---

##### 15. ACESSIBILIDADE

- Labels claros em todos os inputs
- ARIA: `role="form"` no formulário
- Navegação por teclado: Tab entre campos
- Screen reader: Anuncia valores ao mudar
- Contraste: ≥4.5:1
- Preview: Lido por screen reader ("Taxa 98% resulta em status Acima da Meta")

---

##### 16. EXEMPLO COMPLETO

**Configuração Atual:**

```yaml
Contexto: Empresa A - Plano 2025

KPIs:
  Taxa de Ocupação:
    meta: 92%
    faixas:
      verde: > 92%
      amarelo: 82-92%
      vermelho: < 82%
  
  Custo por Contratação:
    budget: R$ 5.000,00
  
  Qualidade de Contratação:
    meta: 7.5
    faixas:
      verde: ≥ 7.5
      amarelo: 5.5-7.4
      vermelho: < 5.5
  
  Retenção (Turnover):
    meta: 3.0%
    faixas:
      verde: < 3.0%
      amarelo: 3.0-6.0%
      vermelho: > 6.0%
  
  Tempo Médio Preenchimento:
    meta: 45 dias
    faixas:
      verde: < 45 dias
      amarelo: 45-75 dias
      vermelho: > 75 dias
```

**Dashboard Resultante:**

| KPI | Valor Real | Meta | Status | Badge |
|-----|------------|------|--------|-------|
| Taxa Ocupação | 94% | 92% | 🟢 Acima da Meta | Verde |
| Custo Contratação | R$ 4.800 | R$ 5.000 | - | Verde (4% abaixo) |
| Qualidade | 7.8/10 | 7.5 | 🟢 Em Alta | Verde |
| Turnover | 2.8% | 3.0% | 🟢 Baixo | Verde |
| Tempo | 52 dias | 45 dias | 🟡 Aceitável | Amarelo |

---

---

### 🔐 MÓDULO 6: LGPD

#### TELA 6.1: Portal do Titular
**Rota:** `/lgpd/portal-titular`  
**Tipo:** Portal self-service  
**Acesso:** Qualquer colaborador autenticado (acessa apenas seus próprios dados)  

**Componentes:**
- **Seção 1: Meus Dados**
  - Painel: "O sistema processa seus dados pessoais"
  - Lista: Categorias de dados coletados
  - Lista: Finalidades de cada categoria
  
- **Seção 2: Visualizar Dados**
  - Tabela: Todos os dados pessoais do titular
  - Inclui: Dados de RH, Logs de acesso (últimos 90 dias)
  - Botão: [📤 Exportar Dados] (JSON/CSV)
  
- **Seção 3: Solicitar Correção**
  - Botão: [✏️ Solicitar Correção]
  - Form: Campo incorreto + Valor correto
  - Workflow: Aprovação RH (SLA 15 dias)
  
- **Seção 4: Solicitar Exclusão**
  - Botão: [🗑️ Solicitar Exclusão]
  - Aviso: "Dados podem ser mantidos por obrigação legal"
  - Timeline: Dados retidos + Prazo de eliminação
  
- **Seção 5: Portabilidade**
  - Botão: [📦 Exportar para Outro Sistema]
  - Formato: JSON estruturado (padrão ANPD)
  
- **Seção 6: Compartilhamento**
  - Lista: Entidades com quem compartilhamos (MTE, etc.)
  - Lista: Operadores (cloud providers)
  - Finalidade: Para cada compartilhamento
  
- **Seção 7: Consentimentos**
  - Lista: Consentimentos ativos
  - Botão: [❌ Revogar] (por consentimento)
  
- **Seção 8: Contestar Tratamento**
  - Botão: [⚠️ Contestar Tratamento]
  - Form: Motivo da oposição
  - Análise: DPO (resposta em 15 dias)

**Modais/Dialogs:**
- Modal: Formulário de Solicitação de Correção
- Modal: Confirmação de Solicitação de Exclusão
- Modal: Exportação de Dados (escolher formato)
- Modal: Formulário de Contestação

---

### ⚙️ MÓDULO 7: CONFIGURAÇÕES

---

#### TELA 7.1: WORKFLOW DE APROVAÇÃO

##### INFORMAÇÕES GERAIS
**Rota:** `/configuracoes/workflow`  
**Tipo:** Configuração visual de fluxo de aprovação  
**Acesso:** RH Admin apenas  
**Objetivo:** Configurar o workflow de aprovação de propostas por Empresa/Área, definindo quantos níveis hierárquicos, quem aprova em cada nível e o que acontece em caso de rejeição

---

##### CONCEITO: WORKFLOWS CONFIGURÁVEIS

**O que é configurável?**

O sistema permite criar workflows diferentes para cada combinação Empresa + Área, adaptando o fluxo de aprovação à estrutura organizacional de cada contexto.

**Exemplos:**

**Empresa Grande - TI:**
- Nível 1: Coordenador TI (João)
- Nível 2: Gerente TI (Maria)
- Nível 3: Diretor TI (Carlos)
- RH: Efetivação (Paula)
→ 4 aprovações

**Empresa Pequena - Operações:**
- Nível 1: Gerente Operações (Ana)
- RH: Efetivação (Paula)
→ 2 aprovações

**Workflow Padrão:**
- Se não configurar Empresa+Área específica, usa workflow padrão/global que vale para todas as combinações não configuradas

---

##### 1. FILTROS DE CONTEXTO

**Posicionamento:** Topo da tela, antes de todas as seções

**Filtros Disponíveis:**

| Filtro | Tipo | Obrigatório | Comportamento |
|--------|------|-------------|---------------|
| **Empresa** | Select | ❌ Não | Filtra por empresa específica. Se vazio = Workflow Padrão |
| **Área** | Select | ❌ Não | Filtra por área específica. Se vazio = Workflow Padrão |

**Lógica de Filtros:**

**Caso 1: Ambos vazios**
- Exibe/Edita: **Workflow Padrão** (global)
- Aplica-se a: Todas as combinações Empresa+Área que não têm workflow específico
- Badge: "🌐 Configurando Workflow Padrão (Global)"

**Caso 2: Empresa preenchida, Área vazia**
- Exibe/Edita: Workflow para **toda aquela Empresa** (todas as áreas)
- Badge: "🏢 Configurando Workflow para [Nome da Empresa] (Todas as Áreas)"

**Caso 3: Empresa preenchida, Área preenchida**
- Exibe/Edita: Workflow **específico** para aquela Empresa + Área
- Badge: "🎯 Configurando Workflow para [Empresa] - [Área]"

**Comportamento ao Alterar Filtros:**
- Se configuração atual não salva: Dialog "Você tem alterações não salvas. Deseja salvar antes de trocar de contexto?"
  - [Salvar e Continuar] [Descartar Alterações] [Cancelar]
- Se salvou: Carrega configuração do novo contexto filtrado
- Se contexto não tem configuração: Exibe tela limpa com mensagem "Nenhum workflow configurado para este contexto. Configure abaixo."

---

##### 2. SEÇÃO 1: CONFIGURAÇÃO DE NÍVEIS

**Título:** "Níveis de Aprovação"

**Descrição:**
Define quantos níveis hierárquicos de aprovação existem e quem aprova em cada nível.

---

###### 2.1. Dropdown: Número de Níveis

**Label:** "Quantos níveis de aprovação?"  
**Tipo:** Select  
**Opções:** 1, 2, 3 ou 4 níveis  
**Valor Padrão:** 3 (Coordenador + Gerente + Diretor + RH)

**Comportamento ao Alterar:**

**Aumentar Níveis (ex: 2 → 3):**
- Adiciona novo card de nível vazio abaixo dos existentes
- Foco automático no campo "Nome do Nível" do novo card

**Reduzir Níveis (ex: 3 → 2):**
- Esconde cards dos níveis removidos (3º em diante)
- **Importante:** Configuração dos níveis escondidos fica salva em background (não perde)
- Se usuário voltar para 3 níveis, recupera configuração anterior
- Toast informativo: "ℹ️ Configuração do Nível 3 foi ocultada mas permanece salva"

**Impacto Visual:**
- Mostra N cards de níveis abaixo do dropdown
- Último card sempre é RH (fixo, não pode remover)

---

###### 2.2. Card de Nível (Repetível)

**Para cada nível configurado, exibe um card:**

```
┌────────────────────────────────────────────────────────┐
│ NÍVEL 1 [⠿ Drag Handle]                    [🗑️ Remover]│
├────────────────────────────────────────────────────────┤
│ Nome do Nível: [Coordenação________________]          │
│                                                         │
│ Aprovador(es): [João Silva ×] [Maria Souza ×] [+ Add] │
│                                                         │
│ Lógica: ⚪ Qualquer um aprova (OR)                    │
│         ⚪ Todos devem aprovar (AND)                   │
│                                                         │
│ Em caso de rejeição:                                   │
│ ⚪ Retorna para Rascunho (solicitante pode corrigir)  │
│ ⚪ Termina Processo (proposta rejeitada definitiva)   │
└────────────────────────────────────────────────────────┘
```

**Campos do Card:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| **Nome do Nível** | Text Input | ✅ Sim | Ex: Coordenação, Gerência, Diretoria |
| **Aprovador(es)** | Multi-select com Tags | ✅ Sim (mín. 1) | Usuários que podem aprovar neste nível |
| **Lógica** | Radio Button | ✅ Sim | OR ou AND |
| **Ação em Rejeição** | Radio Button | ✅ Sim | Retorna Rascunho ou Termina Processo |

---

**Campo: Nome do Nível**

- **Tipo:** Text Input
- **Tamanho Máximo:** 50 caracteres
- **Validação:** Não pode ser vazio
- **Exemplos:** "Coordenação", "Gerência de Área", "Diretoria Executiva"
- **Comportamento:** Placeholder "Ex: Coordenação"

---

**Campo: Aprovador(es)**

- **Tipo:** Multi-select com busca + Tags
- **Componente:** Autocomplete que busca usuários
- **Comportamento:**
  - Ao clicar: Abre dropdown de busca
  - Busca: Por nome ou email
  - Seleção: Adiciona tag com nome do usuário + botão [×] para remover
  - Botão [+ Adicionar]: Sempre visível à direita das tags
- **Validação:** Mínimo 1 aprovador obrigatório
- **Múltiplos Aprovadores:** Permitido (sem limite)

**Busca de Usuários:**
- Busca em tempo real (debounce 300ms)
- Resultados mostram: Nome + Email + Cargo
- Filtra apenas usuários com perfil de aprovador (Coordenador, Gerente, Diretor)
- Se usuário já adicionado: Não aparece nos resultados

---

**Campo: Lógica de Aprovação**

- **Tipo:** Radio Button Group
- **Opções:**
  - ⚪ **Qualquer um aprova (OR):** Se houver múltiplos aprovadores, basta 1 aprovar para avançar
  - ⚪ **Todos devem aprovar (AND):** Se houver múltiplos aprovadores, todos precisam aprovar para avançar
- **Valor Padrão:** OR (mais comum)
- **Comportamento:**
  - Se apenas 1 aprovador: Campo fica desabilitado (não faz diferença)
  - Se 2+ aprovadores: Campo fica habilitado

**Exemplo de Uso:**

**OR (padrão):**
- Aprovadores: João, Maria, Carlos
- Resultado: Qualquer um dos 3 pode aprovar e a proposta avança

**AND:**
- Aprovadores: João, Maria, Carlos
- Resultado: Os 3 precisam aprovar para a proposta avançar

---

**Campo: Ação em Rejeição**

- **Tipo:** Radio Button Group
- **Opções:**
  - ⚪ **Retorna para Rascunho:** Proposta volta ao status "Rascunho", solicitante recebe notificação e pode editar/reenviar
  - ⚪ **Termina Processo:** Proposta fica com status "Rejeitada Definitivamente", não pode mais ser editada
- **Valor Padrão:** Retorna para Rascunho
- **Descrição Visual:**
  - Cada opção tem texto explicativo em cinza abaixo do label

---

**Funcionalidades do Card:**

**[⠿ Drag Handle]**
- **Função:** Arrastar card para reordenar níveis
- **Comportamento:** Drag & Drop vertical
- **Reordenação:** Automática (ao soltar, renumera "NÍVEL 1", "NÍVEL 2", etc.)
- **Restrição:** Não pode arrastar card RH (sempre último)

**[🗑️ Remover]**
- **Função:** Remove o nível
- **Comportamento:** 
  - Solicita confirmação: "Tem certeza que deseja remover este nível?"
  - Ao confirmar: Remove card
  - Ajusta dropdown "Número de Níveis" automaticamente (ex: se tinha 3 e removeu 1, fica 2)
- **Restrição:** Não pode remover se for o único nível (antes do RH)

---

###### 2.3. Card RH (Fixo)

**Sempre exibido após os níveis configurados:**

```
┌────────────────────────────────────────────────────────┐
│ RH - EFETIVAÇÃO ✅ (Obrigatório)            [🔒 Fixo] │
├────────────────────────────────────────────────────────┤
│ Nome do Nível: Efetivação RH (não editável)           │
│                                                         │
│ Aprovador(es): [Perfil: RH Admin]                      │
│                                                         │
│ ℹ️ O RH é sempre o último nível e efetiva a proposta  │
│    aplicando mudanças no Quadro de Lotação.            │
└────────────────────────────────────────────────────────┘
```

**Características:**

- **Não Removível:** Sempre presente (checkbox marcado e desabilitado)
- **Não Editável:** Nome e aprovadores fixos
- **Não Reordenável:** Sempre último
- **Aprovadores:** Automático = todos os usuários com perfil "RH Admin"
- **Função:** Efetivação final que aplica mudanças no Quadro

---

##### 3. SEÇÃO 2: PREVIEW DO FLUXO

**Título:** "Visualização do Fluxo Configurado"

**Descrição:**
Mostra diagrama visual do workflow configurado para facilitar compreensão.

---

**Componente: Fluxograma Vertical**

```
┌─────────────────────────────────────────────────┐
│              PROPOSTA CRIADA                    │
│         (Solicitante: Maria Silva)              │
└───────────────────┬─────────────────────────────┘
                    │
                    ↓
┌─────────────────────────────────────────────────┐
│ NÍVEL 1: Coordenação                            │
│ Aprovadores: João Silva (OR)                    │
│ Se Rejeitar: Retorna Rascunho                   │
└───────────────────┬─────────────────────────────┘
                    │
                    ↓
┌─────────────────────────────────────────────────┐
│ NÍVEL 2: Gerência                               │
│ Aprovadores: Maria Souza, Carlos Lima (OR)      │
│ Se Rejeitar: Retorna Rascunho                   │
└───────────────────┬─────────────────────────────┘
                    │
                    ↓
┌─────────────────────────────────────────────────┐
│ NÍVEL 3: Diretoria                              │
│ Aprovadores: Ana Costa (OR)                     │
│ Se Rejeitar: Termina Processo                   │
└───────────────────┬─────────────────────────────┘
                    │
                    ↓
┌─────────────────────────────────────────────────┐
│ RH: EFETIVAÇÃO ✅                               │
│ Aprovadores: Perfil RH Admin                    │
│ Aplica mudanças no Quadro de Lotação            │
└───────────────────┬─────────────────────────────┘
                    │
                    ↓
        [PROPOSTA EFETIVADA]
```

**Características do Preview:**

- **Atualização:** Tempo real (ao alterar configuração, preview atualiza imediatamente)
- **Cores:** 
  - Boxes: Fundo branco, borda azul (#1E90FF)
  - Setas: Cinza (#6C757D)
  - RH: Fundo verde claro (#E8F5E9), borda verde (#28A745)
- **Responsividade:** Em mobile, boxes ficam menores mas mantêm legibilidade

---

##### 4. BOTÕES DE AÇÃO

**Posicionamento:** Rodapé da tela (fixo na parte inferior)

**Botões Disponíveis:**

| Botão | Estilo | Ação | Validações |
|-------|--------|------|------------|
| **[Salvar Configuração]** | Primary | Salva workflow configurado | Valida formulário completo |
| **[Testar Workflow]** | Secondary | Abre modal de simulação | Requer configuração salva |
| **[Cancelar]** | Ghost | Descarta alterações e volta | Confirma se há mudanças |

---

**[Salvar Configuração]**

**Validações antes de salvar:**

1. **Cada nível tem:**
   - Nome preenchido
   - Pelo menos 1 aprovador selecionado
   - Lógica de aprovação selecionada (OR ou AND)
   - Ação em rejeição selecionada

2. **Existe pelo menos 1 nível configurado** (além do RH)

3. **Não há nomes de níveis duplicados**

**Mensagens de Erro:**

- "❌ Configure pelo menos um nível de aprovação"
- "❌ O Nível X está sem aprovadores. Adicione pelo menos um."
- "❌ O Nível X está sem nome. Preencha o nome do nível."
- "❌ Os níveis 'Coordenação' e 'Gerência' têm o mesmo nome. Use nomes únicos."

**Ao Salvar com Sucesso:**
- Toast: "✅ Workflow configurado com sucesso para [contexto]"
- Mantém na tela (não redireciona)
- Desabilita botão por 2 segundos (evita duplicação)

---

**[Testar Workflow]**

**Pré-requisito:** Configuração precisa estar salva

**Comportamento:**
- Se não salvou: Toast "⚠️ Salve a configuração antes de testar o workflow"
- Se salvou: Abre **Modal: Simulação de Workflow**

---

**[Cancelar]**

**Comportamento:**
- Se há alterações não salvas: Dialog "Tem certeza que deseja descartar as alterações?"
  - [Descartar] [Continuar Editando]
- Se não há alterações: Volta para página anterior (ex: Dashboard de Configurações)

---

##### 5. MODAL: SIMULAÇÃO DE WORKFLOW

**Título:** "Testar Workflow - Simulação de Proposta"

**Descrição:**
Simula o fluxo completo de uma proposta fictícia para visualizar como o workflow configurado funcionaria na prática.

---

**Estrutura do Modal:**

```
┌───────────────────────────────────────────────────────┐
│ Testar Workflow - Simulação de Proposta        [X]   │
├───────────────────────────────────────────────────────┤
│                                                        │
│ 📋 PROPOSTA FICTÍCIA                                  │
│ ID: #TESTE-001                                        │
│ Tipo: Inclusão de Vaga                                │
│ Descrição: Adicionar 1 Dev Backend Pleno             │
│ Solicitante: Maria Silva (Gerente TI)                │
│                                                        │
│ ─────────────────────────────────────────────────────│
│                                                        │
│ FLUXO DE APROVAÇÃO:                                   │
│                                                        │
│ ✅ Criada por Maria Silva                            │
│    Data: 15/12/2025 10:00                             │
│                                                        │
│ ⏳ NÍVEL 1: Coordenação                              │
│    Aguardando: João Silva                             │
│    Ação: [Simular Aprovação] [Simular Rejeição]      │
│                                                        │
│ ⭕ NÍVEL 2: Gerência                                 │
│    Pendente (aguarda Nível 1)                         │
│                                                        │
│ ⭕ NÍVEL 3: Diretoria                                │
│    Pendente (aguarda Nível 2)                         │
│                                                        │
│ ⭕ RH: EFETIVAÇÃO                                     │
│    Pendente (aguarda Nível 3)                         │
│                                                        │
│ ─────────────────────────────────────────────────────│
│                                                        │
│ [Reiniciar Simulação] [Fechar]                        │
│                                                        │
└───────────────────────────────────────────────────────┘
```

**Funcionalidade:**

**Etapa Inicial:**
- Mostra proposta fictícia criada
- Primeiro nível fica ⏳ "Aguardando Aprovação"
- Demais níveis ficam ⭕ "Pendentes"

**[Simular Aprovação]:**
- Adiciona registro: "✅ Aprovado por João Silva (15/12/2025 10:05)"
- Avança para próximo nível
- Próximo nível fica ⏳ "Aguardando"
- Continua até chegar no RH

**[Simular Rejeição]:**
- Adiciona registro: "❌ Rejeitado por João Silva (15/12/2025 10:05)"
- **Se configurado "Retorna Rascunho":**
  - Status: "🔄 Retornada para Rascunho (solicitante pode corrigir)"
  - Desabilita demais botões
- **Se configurado "Termina Processo":**
  - Status: "❌ Proposta Rejeitada Definitivamente"
  - Desabilita demais botões

**[Reiniciar Simulação]:**
- Reseta fluxo para estado inicial
- Volta proposta para "Criada"
- Reabilita todos os botões

---

##### 6. PERMISSÕES

| Perfil | Acesso | Pode Editar | Pode Salvar | Pode Testar |
|--------|--------|-------------|-------------|-------------|
| **RH Admin** | ✅ Sim | ✅ Sim | ✅ Sim | ✅ Sim |
| **RH Manager** | ❌ Não | ❌ Não | ❌ Não | ❌ Não |
| **Gerente/Coordenador** | ❌ Não | ❌ Não | ❌ Não | ❌ Não |
| **Demais perfis** | ❌ Não | ❌ Não | ❌ Não | ❌ Não |

**Restrição de Acesso:**
- Apenas RH Admin tem acesso total
- Outros perfis: Tela não aparece no menu, rota retorna 403 (Forbidden)

---

##### 7. COMPORTAMENTOS ESPECIAIS

**7.1. Herança de Workflows**

**Ordem de Precedência (do mais específico ao mais genérico):**

1. **Workflow específico (Empresa + Área)**
   - Ex: "Empresa A - TI" tem workflow configurado
   - Aplica: Workflow específico de TI da Empresa A
   
2. **Workflow da Empresa (todas as áreas)**
   - Ex: "Empresa A" tem workflow configurado
   - Aplica: Workflow geral da Empresa A (se TI não tiver específico)
   
3. **Workflow Padrão (global)**
   - Ex: Nenhuma configuração específica
   - Aplica: Workflow padrão para todos

**Indicador Visual:**
- Badge colorido mostra qual workflow está sendo aplicado
- ℹ️ Tooltip explica precedência

---

**7.2. Aprovadores Indisponíveis**

**Cenário:** Aprovador configurado foi desligado ou teve perfil alterado

**Comportamento:**
- Tag do aprovador fica com fundo vermelho + texto tachado
- Tooltip: "⚠️ Usuário não está mais disponível como aprovador"
- Validação ao salvar: "❌ O Nível X tem aprovadores indisponíveis. Remova-os antes de salvar."

---

**7.3. Notificação de Mudanças**

**Quando workflow é alterado:**
- Sistema envia notificação para todos os aprovadores configurados
- Notificação: "ℹ️ O workflow de aprovação foi atualizado. Você foi adicionado como aprovador do [Nível X]."

---

##### 8. VALIDAÇÕES COMPLETAS

| Validação | Regra | Mensagem de Erro |
|-----------|-------|------------------|
| Mínimo de níveis | Pelo menos 1 nível (além RH) | "Configure pelo menos um nível de aprovação" |
| Nome do nível | Não pode ser vazio | "Preencha o nome do Nível X" |
| Nomes únicos | Não pode ter nomes duplicados | "Os níveis X e Y têm o mesmo nome. Use nomes únicos." |
| Aprovadores | Mínimo 1 por nível | "O Nível X está sem aprovadores. Adicione pelo menos um." |
| Aprovadores válidos | Não pode ter usuários indisponíveis | "O Nível X tem aprovadores indisponíveis. Remova-os." |
| Lógica de aprovação | Obrigatória | "Selecione a lógica de aprovação para o Nível X" |
| Ação em rejeição | Obrigatória | "Selecione o que acontece em caso de rejeição no Nível X" |

---

##### 9. RESPONSIVIDADE

**Desktop (≥992px):**
- Cards de nível: 100% largura, max-width 800px
- Preview: Lado direito (50% da tela)

**Tablet (768px-991px):**
- Cards de nível: 100% largura
- Preview: Abaixo dos cards (100% largura)

**Mobile (<768px):**
- Cards de nível: 100% largura, padding reduzido
- Preview: Simplificado (lista textual ao invés de diagrama)
- Drag handle desabilitado (usa botões ↑↓ para reordenar)

---

##### 10. ACESSIBILIDADE

- **Labels:** Todos os campos têm labels claros
- **ARIA:** `role="form"` no formulário, `aria-label` nos botões
- **Navegação por teclado:** Tab navega entre campos, Enter salva
- **Screen reader:** Anuncia alterações no preview ao mudar configuração
- **Contraste:** Todos os textos têm contraste ≥4.5:1

---

---

#### TELA 7.2: NOTIFICAÇÕES

##### INFORMAÇÕES GERAIS
**Rota:** `/configuracoes/notificacoes`  
**Tipo:** Configuração de preferências e templates  
**Acesso:** 
- Todos os usuários (Aba: Minhas Preferências)
- RH Admin (Aba: Templates Globais)
**Objetivo:** Permitir que usuários configurem suas preferências de notificação e que RH Admin gerencie templates de emails/SMS

---

##### CONCEITO: NOTIFICAÇÕES MULTICANAL

O sistema envia notificações por 3 canais:

| Canal | Descrição | Quando Usar |
|-------|-----------|-------------|
| **Email** | Mensagem enviada ao email corporativo | Notificações importantes que requerem ação |
| **In-app** | Notificação dentro do sistema (sino no header) | Todas as notificações (sempre ativo) |
| **SMS** | Mensagem de texto no celular | Apenas notificações críticas |

**Cada usuário pode escolher quais canais deseja receber para cada tipo de evento.**

---

##### 1. ESTRUTURA EM ABAS

**Abas Disponíveis:**

| Aba | Visível Para | Função |
|-----|--------------|--------|
| **Minhas Preferências** | Todos os usuários | Configurar preferências pessoais de notificação |
| **Templates Globais** | RH Admin apenas | Editar templates de emails e SMS |

**Comportamento:**
- Aba padrão ao abrir: "Minhas Preferências"
- RH Admin vê as 2 abas
- Outros usuários veem apenas "Minhas Preferências"

---

##### 2. ABA 1: MINHAS PREFERÊNCIAS

**Objetivo:** Permitir que cada usuário configure individualmente quais notificações deseja receber e por quais canais.

---

###### 2.1. Título e Descrição

**Título:** "Minhas Preferências de Notificação"

**Descrição:**
```
Escolha como deseja ser notificado para cada tipo de evento. 
Notificações In-app estão sempre ativas e não podem ser desabilitadas.
```

---

###### 2.2. Tabela de Preferências

**Estrutura:**

```
┌────────────────────────────────────────────────────────────────────┐
│ Tipo de Evento                  │ Email │ In-app │ SMS │ Push      │
├────────────────────────────────────────────────────────────────────┤
│ 📋 Proposta Criada             │  ☑    │   ☑    │ ☐   │ ☑         │
│ ✅ Proposta Aprovada           │  ☑    │   ☑    │ ☐   │ ☑         │
│ ❌ Proposta Rejeitada          │  ☑    │   ☑    │ ☑   │ ☑         │
│ ⏳ Proposta Aguardando Ação    │  ☑    │   ☑    │ ☐   │ ☑         │
│ 🔄 Normalização Executada      │  ☑    │   ☑    │ ☐   │ ☐         │
│ 👤 Admissão de Colaborador     │  ☑    │   ☑    │ ☐   │ ☐         │
│ 👋 Desligamento de Colaborador │  ☑    │   ☑    │ ☐   │ ☐         │
│ ⚠️ Alerta PcD (abaixo da cota) │  ☑    │   ☑    │ ☑   │ ☑         │
│ 📊 Relatório Agendado Gerado   │  ☑    │   ☑    │ ☐   │ ☐         │
│ 🔔 Menção em Comentário        │  ☑    │   ☑    │ ☐   │ ☑         │
└────────────────────────────────────────────────────────────────────┘
```

**Tipos de Evento:**

| Evento | Descrição | Quando Dispara |
|--------|-----------|----------------|
| **Proposta Criada** | Nova proposta foi criada | Quando alguém cria proposta (notifica aprovadores) |
| **Proposta Aprovada** | Proposta foi aprovada em algum nível | Após aprovação em qualquer nível (notifica solicitante) |
| **Proposta Rejeitada** | Proposta foi rejeitada | Após rejeição (notifica solicitante) |
| **Proposta Aguardando Ação** | Proposta pendente de sua aprovação | Quando proposta chega no seu nível de aprovação |
| **Normalização Executada** | Rotina de normalização foi executada | Após normalização automática (notifica RH) |
| **Admissão de Colaborador** | Novo colaborador foi admitido | Após integração com RH Legado (notifica gestores) |
| **Desligamento de Colaborador** | Colaborador foi desligado | Após integração com RH Legado (notifica gestores) |
| **Alerta PcD** | Empresa abaixo da cota PcD | Quando cálculo detecta não conformidade (notifica RH) |
| **Relatório Agendado Gerado** | Relatório agendado foi gerado | Após geração de relatório (notifica quem agendou) |
| **Menção em Comentário** | Alguém te mencionou (@você) | Quando mencionado em comentário de proposta |

---

###### 2.3. Checkboxes por Canal

**Comportamento:**

**Email:**
- ☑ Marcado: Recebe notificação por email
- ☐ Desmarcado: NÃO recebe notificação por email
- Padrão: Marcado para eventos importantes

**In-app:**
- ☑ Sempre marcado (não pode desmarcar)
- Desabilitado (read-only)
- Tooltip: "Notificações in-app estão sempre ativas"
- Cor: Cinza (indicando que não é editável)

**SMS:**
- ☑ Marcado: Recebe SMS (apenas eventos críticos)
- ☐ Desmarcado: NÃO recebe SMS
- Padrão: Desmarcado (exceto eventos críticos como "Alerta PcD" e "Proposta Rejeitada")
- ⚠️ Aviso: "SMS tem custo adicional. Use apenas para notificações críticas."

**Push:**
- ☑ Marcado: Recebe notificação push (se tiver app mobile)
- ☐ Desmarcado: NÃO recebe push
- Padrão: Marcado para eventos importantes
- ℹ️ Info: "Requer app mobile instalado"

---

###### 2.4. Configurações Adicionais

**Seção: Configurações Gerais**

```
┌────────────────────────────────────────────────────────┐
│ CONFIGURAÇÕES GERAIS                                   │
├────────────────────────────────────────────────────────┤
│                                                         │
│ Horário Preferencial para Notificações:               │
│ [Qualquer horário ▼]                                   │
│ Opções:                                                │
│ • Qualquer horário (24h)                               │
│ • Horário comercial (08:00 - 18:00)                   │
│ • Personalizado: [__:__] até [__:__]                  │
│                                                         │
│ Agrupar Notificações In-app:                           │
│ ☑ Agrupar notificações do mesmo tipo (recomendado)    │
│   Ex: "3 propostas aguardando sua aprovação"          │
│                                                         │
│ Resumo Diário:                                         │
│ ☑ Receber resumo diário de notificações por email     │
│   Horário: [08:00▼]                                    │
│                                                         │
└────────────────────────────────────────────────────────┘
```

**Campos:**

**Horário Preferencial:**
- **Função:** Define janela de horário para receber notificações (exceto in-app)
- **Opções:**
  - Qualquer horário: Recebe a qualquer momento
  - Horário comercial: Apenas 08:00 - 18:00
  - Personalizado: Usuário define início e fim
- **Padrão:** Qualquer horário
- **Comportamento:** Notificações fora do horário ficam na fila e são enviadas no próximo horário válido

**Agrupar Notificações In-app:**
- **Função:** Agrupa notificações do mesmo tipo
- **Exemplo:** Ao invés de "Proposta A aprovada", "Proposta B aprovada", mostra "2 propostas aprovadas"
- **Padrão:** Marcado

**Resumo Diário:**
- **Função:** Envia email com resumo de todas as notificações do dia anterior
- **Horário:** Usuário escolhe (default: 08:00)
- **Padrão:** Desmarcado

---

###### 2.5. Botões de Ação

**Posicionamento:** Rodapé da aba

| Botão | Estilo | Função |
|-------|--------|--------|
| **[Salvar Preferências]** | Primary | Salva configurações do usuário |
| **[Restaurar Padrões]** | Secondary | Volta configuração padrão do sistema |
| **[Cancelar]** | Ghost | Descarta alterações |

**[Salvar Preferências]**
- Toast ao salvar: "✅ Suas preferências de notificação foram salvas com sucesso"
- Desabilita botão por 2 segundos (evita duplicação)

**[Restaurar Padrões]**
- Dialog de confirmação: "Deseja restaurar as configurações padrão? Suas preferências personalizadas serão perdidas."
- Ao confirmar: Reseta todos os checkboxes para valores padrão
- Toast: "ℹ️ Preferências restauradas para o padrão do sistema"

**[Cancelar]**
- Se há alterações: Dialog "Descartar alterações não salvas?"
- Se não há alterações: Fecha aba/tela

---

##### 3. ABA 2: TEMPLATES GLOBAIS (RH ADMIN APENAS)

**Objetivo:** Permitir que RH Admin edite templates de emails e SMS enviados pelo sistema.

---

###### 3.1. Título e Descrição

**Título:** "Templates de Notificação"

**Descrição:**
```
Edite os templates de emails e SMS enviados pelo sistema. 
Use variáveis para personalizar mensagens dinamicamente.
```

---

###### 3.2. Lista de Templates

**Visualização:**

```
┌────────────────────────────────────────────────────────────┐
│ TEMPLATES DE NOTIFICAÇÃO                  [+ Novo Template]│
├────────────────────────────────────────────────────────────┤
│ Template                        │ Canal │ Status │ Ações   │
├────────────────────────────────────────────────────────────┤
│ Proposta Criada                │ Email │ ✅     │[✏️][👁️]│
│ Proposta Aprovada              │ Email │ ✅     │[✏️][👁️]│
│ Proposta Rejeitada             │ Email │ ✅     │[✏️][👁️]│
│ Proposta Aguardando Aprovação  │ Email │ ✅     │[✏️][👁️]│
│ Alerta PcD                     │ Email │ ✅     │[✏️][👁️]│
│ Alerta PcD                     │ SMS   │ ✅     │[✏️][👁️]│
│ Relatório Gerado               │ Email │ ✅     │[✏️][👁️]│
│ Normalização Executada         │ Email │ ✅     │[✏️][👁️]│
└────────────────────────────────────────────────────────────┘
```

**Colunas:**

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| **Template** | Text | Nome do template |
| **Canal** | Badge | Email ou SMS |
| **Status** | Badge | ✅ Ativo / ⏸️ Desativado |
| **Ações** | Buttons | [✏️ Editar] [👁️ Preview] |

---

###### 3.3. Ações

**[✏️ Editar]**
- Abre **Modal: Editar Template**

**[👁️ Preview]**
- Abre **Modal: Preview de Template** (visualiza como fica a notificação)

**[+ Novo Template]**
- Abre modal vazio para criar template personalizado (uso avançado)

---

##### 4. MODAL: EDITAR TEMPLATE

**Título:** "Editar Template - [Nome do Template]"

**Estrutura:**

```
┌──────────────────────────────────────────────────────────┐
│ Editar Template - Proposta Criada              [X]      │
├──────────────────────────────────────────────────────────┤
│                                                           │
│ Nome do Template:                                        │
│ [Proposta Criada_____________________________]           │
│                                                           │
│ Canal: [Email ▼]                                         │
│                                                           │
│ Status: ☑ Ativo                                          │
│                                                           │
│ ─────────────────────────────────────────────────────── │
│                                                           │
│ Assunto: (Apenas para Email)                            │
│ [Nova Proposta #{proposta_id} Criada__________]          │
│                                                           │
│ Corpo da Mensagem:                                       │
│ ┌──────────────────────────────────────────────────────┐│
│ │ Olá {{nome_usuario}},                                ││
│ │                                                       ││
│ │ Uma nova proposta foi criada:                        ││
│ │                                                       ││
│ │ • ID: #{{proposta_id}}                               ││
│ │ • Tipo: {{proposta_tipo}}                            ││
│ │ • Descrição: {{proposta_descricao}}                  ││
│ │ • Solicitante: {{solicitante_nome}}                  ││
│ │                                                       ││
│ │ Acesse o sistema para mais detalhes:                 ││
│ │ {{link_proposta}}                                    ││
│ │                                                       ││
│ │ Atenciosamente,                                       ││
│ │ Sistema de Quadro de Lotação                         ││
│ └──────────────────────────────────────────────────────┘│
│                                                           │
│ ─────────────────────────────────────────────────────── │
│                                                           │
│ VARIÁVEIS DISPONÍVEIS:                                   │
│ {{nome_usuario}} - Nome do destinatário                  │
│ {{proposta_id}} - ID da proposta                         │
│ {{proposta_tipo}} - Tipo da proposta                     │
│ {{proposta_descricao}} - Descrição da proposta           │
│ {{solicitante_nome}} - Nome do solicitante               │
│ {{link_proposta}} - Link direto para proposta            │
│ {{data_hora}} - Data e hora atual                        │
│                                                           │
│ [Inserir Variável ▼]  [Formatar Texto]  [Preview]       │
│                                                           │
│ ─────────────────────────────────────────────────────── │
│                                                           │
│ [Salvar Template]  [Enviar Teste]  [Cancelar]           │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

###### 4.1. Campos do Modal

**Nome do Template:**
- Tipo: Text input
- Obrigatório: Sim
- Máximo: 100 caracteres

**Canal:**
- Tipo: Select
- Opções: Email, SMS
- Comportamento: Ao trocar, altera campos disponíveis (SMS não tem "Assunto")

**Status:**
- Tipo: Checkbox
- ☑ Ativo: Template em uso
- ☐ Desativado: Template não será usado (sistema não envia)

**Assunto:** (Apenas Email)
- Tipo: Text input
- Obrigatório: Sim
- Máximo: 200 caracteres
- Suporta variáveis: {{variavel}}

**Corpo da Mensagem:**
- Tipo: Textarea com editor rico
- Obrigatório: Sim
- Máximo: 
  - Email: 5000 caracteres
  - SMS: 160 caracteres
- Suporta variáveis: {{variavel}}
- Formatação: Negrito, itálico, listas, links (apenas Email)

---

###### 4.2. Botões do Modal

**[Inserir Variável ▼]**
- Dropdown com lista de variáveis disponíveis
- Ao selecionar: Insere `{{variavel}}` na posição do cursor

**[Formatar Texto]**
- Toolbar de formatação (negrito, itálico, lista, link)
- Apenas habilitado para Email

**[Preview]**
- Abre **Modal: Preview de Template** com dados fictícios

**[Salvar Template]**
- Validações:
  - Nome preenchido
  - Assunto preenchido (se Email)
  - Corpo preenchido
  - Variáveis válidas (sem {{variavel_inexistente}})
- Toast ao salvar: "✅ Template salvo com sucesso"

**[Enviar Teste]**
- Solicita email de destino
- Envia notificação de teste com dados fictícios
- Toast: "📧 Email de teste enviado para [email]"

**[Cancelar]**
- Fecha modal sem salvar

---

##### 5. MODAL: PREVIEW DE TEMPLATE

**Título:** "Preview - [Nome do Template]"

**Estrutura:**

```
┌──────────────────────────────────────────────────────────┐
│ Preview - Proposta Criada                       [X]      │
├──────────────────────────────────────────────────────────┤
│                                                           │
│ COMO FICARÁ A NOTIFICAÇÃO:                               │
│                                                           │
│ ┌──────────────────────────────────────────────────────┐│
│ │ De: sistema@senior.com.br                            ││
│ │ Para: usuario@empresa.com.br                         ││
│ │ Assunto: Nova Proposta #145 Criada                   ││
│ │                                                       ││
│ │ ─────────────────────────────────────────────────── ││
│ │                                                       ││
│ │ Olá Maria Silva,                                      ││
│ │                                                       ││
│ │ Uma nova proposta foi criada:                        ││
│ │                                                       ││
│ │ • ID: #145                                           ││
│ │ • Tipo: Inclusão de Vaga                             ││
│ │ • Descrição: Adicionar Dev Backend Pleno             ││
│ │ • Solicitante: João Costa                            ││
│ │                                                       ││
│ │ Acesse o sistema para mais detalhes:                 ││
│ │ https://sistema.com/propostas/145                    ││
│ │                                                       ││
│ │ Atenciosamente,                                       ││
│ │ Sistema de Quadro de Lotação                         ││
│ │                                                       ││
│ └──────────────────────────────────────────────────────┘│
│                                                           │
│ ℹ️ Dados fictícios para demonstração                    │
│                                                           │
│ [Fechar]                                                 │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

**Características:**
- Mostra como ficará o email/SMS final
- Substitui variáveis por dados fictícios
- Renderiza formatação (negrito, listas, etc.)

---

##### 6. PERMISSÕES

| Perfil | Aba: Preferências | Aba: Templates | Editar Templates | Enviar Teste |
|--------|-------------------|----------------|------------------|--------------|
| **RH Admin** | ✅ Sim | ✅ Sim | ✅ Sim | ✅ Sim |
| **RH Manager** | ✅ Sim | ❌ Não | ❌ Não | ❌ Não |
| **Outros perfis** | ✅ Sim | ❌ Não | ❌ Não | ❌ Não |

**Restrições:**
- Todos podem configurar suas próprias preferências
- Apenas RH Admin pode editar templates globais

---

##### 7. VALIDAÇÕES

| Validação | Regra | Mensagem |
|-----------|-------|----------|
| Nome template | Obrigatório | "Preencha o nome do template" |
| Assunto (email) | Obrigatório se Email | "Preencha o assunto do email" |
| Corpo | Obrigatório | "Preencha o corpo da mensagem" |
| Corpo SMS | Máximo 160 caracteres | "SMS não pode ter mais de 160 caracteres" |
| Variáveis | Apenas variáveis válidas | "Variável {{x}} não existe" |
| Email teste | Email válido | "Informe um email válido" |

---

##### 8. COMPORTAMENTOS ESPECIAIS

**8.1. Notificações In-app Sempre Ativas**
- Não podem ser desabilitadas
- Garantem que usuário sempre veja notificações importantes dentro do sistema

**8.2. Custo de SMS**
- Aviso visual sobre custo adicional de SMS
- Recomendação: Usar apenas para notificações críticas

**8.3. Horário Preferencial**
- Notificações fora do horário ficam na fila
- Enviadas no próximo horário válido
- In-app não respeita horário (sempre imediato)

**8.4. Variáveis Dinâmicas**
- Templates suportam variáveis que são substituídas dinamicamente
- Se variável não tem valor, fica vazio (não mostra {{variavel}})

---

##### 9. RESPONSIVIDADE

**Desktop (≥992px):**
- Tabela de preferências: 100% largura
- Modal templates: 800px width

**Tablet (768px-991px):**
- Tabela de preferências: Scroll horizontal se necessário
- Modal templates: 90% largura

**Mobile (<768px):**
- Tabela de preferências: Cards empilhados (ao invés de tabela)
- Cada evento vira um card com checkboxes embaixo
- Modal templates: 100% largura, padding reduzido

---

##### 10. ACESSIBILIDADE

- Labels claros em todos os checkboxes
- ARIA labels: `aria-label="Receber proposta criada por email"`
- Navegação por teclado: Tab para navegar, Space para marcar/desmarcar
- Screen reader: Anuncia estado dos checkboxes ao mudar
- Contraste: Todos os elementos ≥4.5:1

---

---

#### TELA 7.3: INTEGRAÇÕES

##### INFORMAÇÕES GERAIS
**Rota:** `/configuracoes/integracoes`  
**Tipo:** Configuração de integrações externas  
**Acesso:** RH Admin, DevOps  
**Objetivo:** Configurar e monitorar integrações com sistemas externos (RH Legado, Market Data, IA/ML, Platform Notifications)

---

##### CONCEITO: INTEGRAÇÕES EXTERNAS

O sistema se integra com diversos sistemas para enriquecer funcionalidades:

| Integração | Função | Obrigatória | Direção |
|------------|--------|-------------|---------|
| **RH Legado API** | Sincroniza colaboradores (admissão/transferência/desligamento) | ✅ Sim | Bidirecional (webhook + API) |
| **Platform Notifications** | Envia emails, SMS, push | ✅ Sim | Saída (sistema → plataforma) |
| **Market Data** | Dados de mercado (salários, tendências) | ❌ Não | Entrada (mercado → sistema) |
| **IA/ML** | Previsões e insights | ❌ Não | Bidirecional |

---

##### 1. LAYOUT DA TELA

**Estrutura:** 4 seções (cards) empilhados verticalmente, um para cada integração

```
┌─────────────────────────────────────────────────────┐
│ INTEGRAÇÕES EXTERNAS                                │
├─────────────────────────────────────────────────────┤
│                                                      │
│ ┌─────────────────────────────────────────────────┐│
│ │ 1. INTEGRAÇÃO RH LEGADO                         ││
│ │ Status: 🟢 Ativo  •  Última Sync: há 2 horas    ││
│ │ [Configurar] [Testar] [Ver Logs]                ││
│ └─────────────────────────────────────────────────┘│
│                                                      │
│ ┌─────────────────────────────────────────────────┐│
│ │ 2. PLATFORM NOTIFICATIONS                        ││
│ │ Status: 🟢 Ativo  •  Última Envio: há 5 min     ││
│ │ [Configurar] [Testar] [Ver Logs]                ││
│ └─────────────────────────────────────────────────┘│
│                                                      │
│ ┌─────────────────────────────────────────────────┐│
│ │ 3. MARKET DATA (Opcional)                        ││
│ │ Status: 🔴 Inativo                               ││
│ │ [Configurar] [Ativar]                            ││
│ └─────────────────────────────────────────────────┘│
│                                                      │
│ ┌─────────────────────────────────────────────────┐│
│ │ 4. IA/ML (Opcional)                              ││
│ │ Status: 🔴 Inativo                               ││
│ │ [Configurar] [Ativar]                            ││
│ └─────────────────────────────────────────────────┘│
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

##### 2. SEÇÃO 1: INTEGRAÇÃO RH LEGADO

**Objetivo:** Sincronizar dados de colaboradores do sistema RH legado da Senior (admissão, transferência, desligamento)

---

###### 2.1. Card: Resumo

**Status:** Badge colorido
- 🟢 Ativo: Verde
- 🔴 Inativo: Vermelho
- 🟡 Erro: Amarelo (se última tentativa falhou)

**Última Sincronização:**
- Formato: "há X minutos/horas/dias"
- Se nunca sincronizou: "Nunca sincronizado"

**Botões:**
- [Configurar] → Expande seção de configuração
- [Testar Conexão] → Testa API
- [Sincronizar Agora] → Força sincronização manual
- [Ver Logs] → Modal com histórico

---

###### 2.2. Seção Expandida: Configuração

**Ao clicar [Configurar], expande:**

```
┌──────────────────────────────────────────────────────┐
│ CONFIGURAÇÃO - RH LEGADO API                         │
├──────────────────────────────────────────────────────┤
│                                                       │
│ URL da API:                                          │
│ [https://api.senior.com.br/rh/v1_____________]       │
│                                                       │
│ Autenticação:                                        │
│ Tipo: [OAuth 2.0 ▼]                                  │
│ Client ID: [abc123_________________________]         │
│ Client Secret: [●●●●●●●●●●] [👁️ Mostrar]           │
│                                                       │
│ Eventos Sincronizados:                               │
│ ☑ Admissão de Colaborador                           │
│ ☑ Transferência de Área/Cargo                       │
│ ☑ Desligamento                                       │
│ ☐ Férias (opcional)                                  │
│ ☐ Afastamento (opcional)                             │
│                                                       │
│ Webhook (Para Receber Eventos):                      │
│ URL: https://sistema.com/webhook/rh [📋 Copiar]     │
│ Secret: 8f7d6s5a4d3f2g1h [🔄 Gerar Novo]            │
│                                                       │
│ Sincronização Automática:                            │
│ Frequência: [A cada 1 hora ▼]                        │
│ Próxima: 15/12/2025 15:00                            │
│                                                       │
│ [Salvar Configuração] [Testar Conexão]              │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**Campos:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| **URL da API** | Text Input | ✅ Sim | Endpoint da API RH Legado |
| **Tipo Autenticação** | Select | ✅ Sim | OAuth 2.0, API Key, Basic Auth |
| **Client ID** | Text Input | ✅ Sim (se OAuth) | ID do cliente OAuth |
| **Client Secret** | Password Input | ✅ Sim (se OAuth) | Secret do cliente |
| **Eventos** | Checkboxes | ✅ Mín. 1 | Quais eventos sincronizar |
| **Webhook URL** | Text (read-only) | - | URL para RH Legado chamar |
| **Webhook Secret** | Text (read-only) | - | Secret para validar webhook |
| **Frequência** | Select | ✅ Sim | A cada 30min, 1h, 2h, 6h, 12h, 24h |

---

**Botão: [👁️ Mostrar/Ocultar]**
- Alterna visibilidade do Client Secret entre `●●●●●●` e valor real

**Botão: [📋 Copiar]**
- Copia Webhook URL para clipboard
- Toast: "✅ URL copiada"

**Botão: [🔄 Gerar Novo]**
- Gera novo Webhook Secret (invalidando o anterior)
- Dialog de confirmação: "Isso invalidará o secret anterior. Tem certeza?"

**[Salvar Configuração]**
- Validações:
  - URL válida (formato https://)
  - Client ID e Secret preenchidos (se OAuth)
  - Pelo menos 1 evento selecionado
- Toast ao salvar: "✅ Configuração salva com sucesso"
- Altera status para 🟢 Ativo

**[Testar Conexão]**
- Faz requisição de teste à API
- Modal com resultado:
  - ✅ Sucesso: "Conexão estabelecida. API respondeu em 234ms"
  - ❌ Erro: "Falha ao conectar. Erro: [mensagem]"

---

##### 3. SEÇÃO 2: PLATFORM NOTIFICATIONS

**Objetivo:** Configurar provedores de email, SMS e push notifications via Platform da Senior

---

###### 3.1. Card: Resumo

**Status:** 🟢 Sempre Ativo (integração obrigatória)

**Última Envio:**
- Formato: "há X minutos"
- Se nunca enviou: "Nenhuma notificação enviada ainda"

**Botões:**
- [Configurar] → Expande configuração
- [Testar Envio] → Envia notificação de teste
- [Ver Logs] → Histórico de envios

---

###### 3.2. Seção Expandida: Configuração

```
┌──────────────────────────────────────────────────────┐
│ CONFIGURAÇÃO - PLATFORM NOTIFICATIONS                │
├──────────────────────────────────────────────────────┤
│                                                       │
│ EMAIL PROVIDER:                                      │
│ Provider: [SendGrid ▼]                               │
│ API Key: [●●●●●●●●●●] [👁️]                          │
│ From Email: [noreply@senior.com.br________]          │
│ From Name: [Sistema Quadro Lotação________]          │
│ Status: 🟢 Ativo                                     │
│                                                       │
│ ──────────────────────────────────────────────────  │
│                                                       │
│ SMS PROVIDER:                                        │
│ Provider: [Twilio ▼]                                 │
│ Account SID: [AC123456789_______________]            │
│ Auth Token: [●●●●●●●●●●] [👁️]                       │
│ From Number: [+5511999999999_________]               │
│ Status: 🟢 Ativo                                     │
│                                                       │
│ ──────────────────────────────────────────────────  │
│                                                       │
│ PUSH PROVIDER (Mobile App):                          │
│ Provider: [Firebase Cloud Messaging ▼]               │
│ Server Key: [●●●●●●●●●●] [👁️]                       │
│ Status: 🔴 Inativo (app mobile não configurado)     │
│                                                       │
│ ──────────────────────────────────────────────────  │
│                                                       │
│ [Salvar Configuração] [Testar Email] [Testar SMS]   │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**Providers Suportados:**

**Email:**
- SendGrid
- AWS SES
- SMTP Customizado
- Outro

**SMS:**
- Twilio
- AWS SNS
- Vonage
- Outro

**Push:**
- Firebase Cloud Messaging (FCM)
- Apple Push Notification Service (APNS)
- OneSignal

---

**Botões de Teste:**

**[Testar Email]**
- Dialog: "Enviar email de teste para:"
- Input: Email de destino
- Envia email: "Teste de Integração - Sistema Quadro Lotação"
- Modal com resultado (sucesso/erro)

**[Testar SMS]**
- Dialog: "Enviar SMS de teste para:"
- Input: Número de celular (formato: +5511999999999)
- Envia SMS: "Teste de Integração - Sistema Quadro Lotação"
- Modal com resultado (sucesso/erro)

---

##### 4. SEÇÃO 3: MARKET DATA (OPCIONAL)

**Objetivo:** Integrar com fontes de dados de mercado para comparar salários e tendências

---

###### 4.1. Card: Resumo

**Status:** 🔴 Inativo (por padrão)

**Descrição:**
```
ℹ️ Integre com fontes de dados de mercado como Glassdoor, 
LinkedIn Salary Insights ou outras para comparar salários 
e identificar tendências do mercado de trabalho.
```

**Botões:**
- [Configurar] → Expande configuração
- [Ativar] → Ativa integração após configurar

---

###### 4.2. Seção Expandida: Configuração

```
┌──────────────────────────────────────────────────────┐
│ CONFIGURAÇÃO - MARKET DATA                           │
├──────────────────────────────────────────────────────┤
│                                                       │
│ Fonte de Dados:                                      │
│ [Glassdoor API ▼]                                    │
│ Opções: Glassdoor, LinkedIn, Custom API              │
│                                                       │
│ API Key:                                             │
│ [●●●●●●●●●●] [👁️ Mostrar]                           │
│                                                       │
│ Endpoint (se Custom):                                │
│ [https://api.exemplo.com/market-data______]          │
│                                                       │
│ Frequência de Atualização:                           │
│ [Semanal ▼]                                          │
│ Opções: Diária, Semanal, Mensal                      │
│                                                       │
│ Última Atualização:                                  │
│ Nunca atualizado                                     │
│                                                       │
│ Regiões/Mercados:                                    │
│ ☑ Brasil                                             │
│ ☐ América Latina                                     │
│ ☐ Global                                             │
│                                                       │
│ [Salvar] [Testar Conexão] [Atualizar Agora]         │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**Validações:**
- API Key obrigatória
- Endpoint válido (se Custom)
- Pelo menos 1 região selecionada

**[Atualizar Agora]**
- Força atualização imediata dos dados de mercado
- Mostra progresso: "Baixando dados... 45%"
- Toast ao concluir: "✅ Dados de mercado atualizados. 1.247 cargos sincronizados."

---

##### 5. SEÇÃO 4: IA/ML (OPCIONAL)

**Objetivo:** Integrar com plataforma de Machine Learning para previsões e insights

---

###### 5.1. Card: Resumo

**Status:** 🔴 Inativo (por padrão)

**Descrição:**
```
ℹ️ Integre com plataformas de IA/ML (BigQuery ML, Azure ML, 
AWS SageMaker, Custom) para gerar previsões de turnover, 
tendências de contratação e insights avançados.
```

**Botões:**
- [Configurar] → Expande configuração
- [Ativar] → Ativa integração

---

###### 5.2. Seção Expandida: Configuração

```
┌──────────────────────────────────────────────────────┐
│ CONFIGURAÇÃO - IA/ML                                 │
├──────────────────────────────────────────────────────┤
│                                                       │
│ Plataforma:                                          │
│ [BigQuery ML ▼]                                      │
│ Opções: BigQuery ML, Azure ML, AWS SageMaker,       │
│         Custom API                                   │
│                                                       │
│ Endpoint:                                            │
│ [https://bigquery.googleapis.com/______]             │
│                                                       │
│ Autenticação:                                        │
│ Tipo: [Service Account JSON ▼]                       │
│ Credenciais: [📎 Upload JSON] credentials.json      │
│                                                       │
│ Modelos Habilitados:                                 │
│ ☑ Previsão de Turnover                              │
│ ☑ Tendências de Contratação                         │
│ ☐ Análise de Sentimento (comentários)               │
│ ☐ Recomendação de Salários                          │
│                                                       │
│ Retreinamento Automático:                            │
│ Frequência: [Mensal ▼]                               │
│ Último Treinamento: Nunca treinado                  │
│                                                       │
│ [Salvar] [Testar Conexão] [Retreinar Modelo]        │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**[Retreinar Modelo]**
- Inicia processo de retreinamento com dados atuais
- Mostra progresso: "Treinando modelo... Isso pode levar alguns minutos"
- Notificação ao concluir: "✅ Modelo retreinado com sucesso. Acurácia: 87.3%"

---

##### 6. MODAL: LOG DE INTEGRAÇÕES

**Título:** "Histórico de Integrações - [Nome da Integração]"

**Estrutura:**

```
┌──────────────────────────────────────────────────────────┐
│ Histórico de Integrações - RH Legado API         [X]    │
├──────────────────────────────────────────────────────────┤
│ Filtros: [Últimas 24h ▼] [Todas ▼] [Buscar...]         │
│          Período          Status                        │
├──────────────────────────────────────────────────────────┤
│ Data/Hora      │ Tipo    │ Status │ Detalhes │ Ações   │
├──────────────────────────────────────────────────────────┤
│ 15/12 14:30   │ Webhook │ ✅ OK  │ Admissão │[👁️ Ver]│
│ 15/12 14:15   │ API     │ ✅ OK  │ Sync     │[👁️ Ver]│
│ 15/12 13:00   │ API     │ ❌ Erro│ Timeout  │[👁️ Ver]│
│ 15/12 12:30   │ Webhook │ ✅ OK  │ Transfer │[👁️ Ver]│
│ 15/12 11:00   │ API     │ ✅ OK  │ Sync     │[👁️ Ver]│
└──────────────────────────────────────────────────────────┘
Mostrando 5 de 1.247 registros | [Anterior] [1][2][3]...[42] [Próxima]
```

**Colunas:**

| Coluna | Descrição |
|--------|-----------|
| **Data/Hora** | Timestamp da chamada |
| **Tipo** | API (chamada saída), Webhook (chamada recebida) |
| **Status** | ✅ Sucesso, ❌ Erro, ⏳ Em Progresso |
| **Detalhes** | Resumo do que foi processado |
| **Ações** | [👁️ Ver] detalhes completos |

---

**[👁️ Ver] - Modal Detalhes da Chamada:**

```
┌──────────────────────────────────────────────────────┐
│ Detalhes da Integração                         [X]  │
├──────────────────────────────────────────────────────┤
│ Data/Hora: 15/12/2025 14:30:45                      │
│ Tipo: Webhook Recebido                              │
│ Evento: Admissão de Colaborador                     │
│ Status: ✅ Sucesso                                  │
│                                                      │
│ REQUEST:                                            │
│ POST /webhook/rh                                    │
│ Headers:                                            │
│ {                                                   │
│   "Content-Type": "application/json",              │
│   "X-Signature": "abc123..."                       │
│ }                                                   │
│ Body:                                               │
│ {                                                   │
│   "evento": "admissao",                            │
│   "colaborador_id": "12345",                       │
│   "nome": "João Silva",                            │
│   "cargo": "Analista",                             │
│   "data_admissao": "2025-12-15"                    │
│ }                                                   │
│                                                      │
│ RESPONSE:                                           │
│ Status: 200 OK                                      │
│ Body:                                               │
│ {                                                   │
│   "success": true,                                 │
│   "message": "Colaborador processado"              │
│ }                                                   │
│                                                      │
│ Tempo de Processamento: 234ms                       │
│                                                      │
│ [Fechar]                                            │
└──────────────────────────────────────────────────────┘
```

---

##### 7. PERMISSÕES

| Perfil | Acesso Tela | Configurar | Testar | Ver Logs | Salvar |
|--------|-------------|------------|--------|----------|--------|
| **RH Admin** | ✅ Sim | ✅ Sim | ✅ Sim | ✅ Sim | ✅ Sim |
| **DevOps** | ✅ Sim | ✅ Sim | ✅ Sim | ✅ Sim | ✅ Sim |
| **Outros perfis** | ❌ Não | ❌ Não | ❌ Não | ❌ Não | ❌ Não |

**Restrição:**
- Apenas RH Admin e DevOps têm acesso a integrações (configurações técnicas sensíveis)

---

##### 8. VALIDAÇÕES

| Validação | Regra | Mensagem |
|-----------|-------|----------|
| URL API | Formato válido (https://) | "URL deve começar com https://" |
| API Key | Não vazio | "Informe a API Key" |
| Email teste | Email válido | "Informe um email válido" |
| Celular teste | Formato internacional | "Use formato: +5511999999999" |
| Webhook Secret | Mínimo 16 caracteres | "Secret deve ter pelo menos 16 caracteres" |
| Eventos RH | Mínimo 1 selecionado | "Selecione pelo menos 1 evento" |

---

##### 9. COMPORTAMENTOS ESPECIAIS

**9.1. Monitoramento de Saúde**
- Sistema monitora status de cada integração a cada 5 minutos
- Se detectar 3 falhas consecutivas: Altera status para 🟡 Erro
- Notifica RH Admin: "⚠️ Integração [nome] apresentando falhas"

**9.2. Retry Automático**
- Se chamada de API falhar: Retry automático (3 tentativas)
- Backoff exponencial: 1s, 2s, 4s
- Se todas falharem: Registra erro no log

**9.3. Webhook Validation**
- Valida signature do webhook usando secret
- Se signature inválida: Retorna 401 Unauthorized
- Registra tentativas de acesso não autorizado

**9.4. Criptografia de Credenciais**
- Todos os secrets/keys são criptografados em repouso
- Descriptografa apenas no momento de uso
- Nunca expõe valores completos em logs

---

##### 10. RESPONSIVIDADE

**Desktop (≥992px):**
- Cards: 100% largura, max-width 1000px
- Seções expandidas: Dentro do card

**Tablet (768px-991px):**
- Cards: 100% largura
- Campos: Empilhados (label acima do input)

**Mobile (<768px):**
- Cards: 100% largura, padding reduzido
- Botões: Full width, empilhados verticalmente
- Logs: Tabela vira cards

---

##### 11. ACESSIBILIDADE

- Labels claros em todos os inputs
- ARIA: `role="region"` para cada seção
- Navegação por teclado: Tab entre campos
- Screen reader: Anuncia status das integrações
- Contraste: ≥4.5:1 em todos os elementos

---

---

#### TELA 7.4: AUDITORIA

##### INFORMAÇÕES GERAIS
**Rota:** `/configuracoes/auditoria`  
**Tipo:** Consulta de logs e auditoria  
**Acesso:** RH Admin, Auditor  
**Objetivo:** Rastrear todas as ações realizadas no sistema para fins de auditoria, compliance e troubleshooting

---

##### CONCEITO: AUDITORIA 360°

O sistema registra **TODAS as ações** realizadas pelos usuários, criando um trail completo e imutável:

| O Que é Registrado | Informações Capturadas |
|-------------------|------------------------|
| **QUEM** | Usuário (ID + Nome + Email + Perfil) |
| **O QUE** | Ação (Criar, Editar, Deletar, Aprovar, Rejeitar, etc.) |
| **QUANDO** | Data/Hora precisa (timestamp com milissegundos) |
| **ONDE** | IP do usuário, navegador, dispositivo |
| **COMO** | Módulo, tela, entidade afetada |
| **ANTES/DEPOIS** | Valores anteriores e novos (JSON completo) |
| **RESULTADO** | Sucesso ou Falha (com motivo se falhou) |

---

##### 1. LAYOUT DA TELA

**Estrutura:** Filtros no topo + Tabela principal + Paginação

```
┌──────────────────────────────────────────────────────────┐
│ AUDITORIA DO SISTEMA                    [📥 Exportar]   │
├──────────────────────────────────────────────────────────┤
│ FILTROS:                                                 │
│ Período: [15/11/2025] até [15/12/2025]                  │
│ Usuário: [Buscar usuário..._______________] [×]         │
│ Módulo: [Todos ▼]                                        │
│ Ação: [Todas ▼]                                          │
│ Entidade: [Todas ▼]                                      │
│ IP: [192.168.1.___________] [×]                          │
│ Status: [Todos ▼]                                        │
│                                                          │
│ [🔍 Filtrar] [🔄 Limpar Filtros]                        │
├──────────────────────────────────────────────────────────┤
│ RESULTADOS: 1.247 registros encontrados                 │
├──────────────────────────────────────────────────────────┤
│ Data/Hora      │ Usuário │ Módulo │ Ação │ Status │ ... │
├──────────────────────────────────────────────────────────┤
│ 15/12 14:30:45│ Maria   │ Proposta│ Criar│ ✅    │[👁️]│
│ 15/12 14:25:12│ João    │ Quadro  │ Editar│ ✅   │[👁️]│
│ 15/12 14:20:33│ Ana     │ Proposta│ Aprovar│ ✅  │[👁️]│
│ 15/12 14:15:08│ Carlos  │ Config  │ Editar│ ❌   │[👁️]│
│ 15/12 14:10:52│ Paula   │ Normal. │ Exec. │ ✅   │[👁️]│
└──────────────────────────────────────────────────────────┘
Mostrando 1-20 de 1.247 | [◀ Anterior] [1][2][3]...[63] [Próxima ▶]
```

---

##### 2. FILTROS

**Objetivo:** Permitir busca granular em milhões de registros de auditoria

---

###### 2.1. Filtro: Período

**Tipo:** Date Range Picker  
**Campos:** 
- Data Início (obrigatório)
- Data Fim (obrigatório)

**Comportamento:**
- Padrão: Últimos 30 dias
- Máximo: 1 ano (365 dias)
- Se usuário tentar período > 1 ano: Alerta "⚠️ Período máximo: 1 ano"

**Atalhos Rápidos:**
- [Hoje]
- [Últimos 7 dias]
- [Últimos 30 dias]
- [Este mês]
- [Mês passado]

---

###### 2.2. Filtro: Usuário

**Tipo:** Autocomplete com busca  
**Comportamento:**
- Busca por nome ou email
- Debounce: 300ms
- Resultados: Top 10 mais relevantes
- Mostra: Nome + Email + Perfil
- Permite múltiplas seleções (tags)

**Exemplo:**
```
[Maria Silva (maria@empresa.com) ×] [João Costa (joao@empresa.com) ×]
```

---

###### 2.3. Filtro: Módulo

**Tipo:** Select (dropdown)  
**Opções:**
- Todos (padrão)
- Dashboard
- Quadro de Lotação
- Normalização
- Propostas
- Analytics
- LGPD
- Configurações

---

###### 2.4. Filtro: Ação

**Tipo:** Select (dropdown)  
**Opções:**
- Todas (padrão)
- **CRUD:**
  - Criar
  - Editar
  - Deletar
  - Visualizar
- **Workflow:**
  - Aprovar
  - Rejeitar
  - Solicitar Ajustes
  - Efetivar
- **Outros:**
  - Exportar
  - Importar
  - Normalizar
  - Login
  - Logout

---

###### 2.5. Filtro: Entidade

**Tipo:** Select (dropdown)  
**Opções:**
- Todas (padrão)
- Posto de Trabalho
- Proposta
- Normalização
- Colaborador
- Plano de Vagas
- Usuário
- Configuração
- Workflow
- Template Notificação

---

###### 2.6. Filtro: IP

**Tipo:** Text Input  
**Formato:** IPv4 (xxx.xxx.xxx.xxx)  
**Validação:** Formato válido de IP  
**Uso:** Investigar ações de um IP específico (suspeita de invasão)

---

###### 2.7. Filtro: Status

**Tipo:** Select (dropdown)  
**Opções:**
- Todos (padrão)
- ✅ Sucesso
- ❌ Falha

---

###### 2.8. Botões de Filtro

**[🔍 Filtrar]**
- Aplica filtros e atualiza tabela
- Loading: "Buscando registros..."
- Se nenhum resultado: "Nenhum registro encontrado com os filtros aplicados"

**[🔄 Limpar Filtros]**
- Reseta todos os filtros para valores padrão
- Atualiza tabela automaticamente

---

##### 3. TABELA DE AUDITORIA

**Objetivo:** Exibir logs de forma clara e navegável

---

###### 3.1. Colunas

| Coluna | Tipo | Ordenável | Largura | Descrição |
|--------|------|-----------|---------|-----------|
| **Data/Hora** | DateTime | ✅ Sim | 150px | dd/mm/yyyy HH:mm:ss |
| **Usuário** | Text | ✅ Sim | 150px | Nome do usuário |
| **IP** | Text | ✅ Sim | 120px | IPv4 |
| **Módulo** | Text | ✅ Sim | 120px | Módulo do sistema |
| **Ação** | Text | ✅ Sim | 100px | Tipo de ação |
| **Entidade** | Text | ✅ Sim | 120px | Tipo de entidade |
| **ID Entidade** | Text | ❌ Não | 80px | ID do registro afetado |
| **Status** | Badge | ✅ Sim | 80px | ✅ Sucesso / ❌ Falha |
| **Ações** | Buttons | ❌ Não | 60px | [👁️ Ver Detalhes] |

---

###### 3.2. Ordenação

**Padrão:** Data/Hora decrescente (mais recentes primeiro)

**Comportamento:**
- Clique no header da coluna: Alterna ASC/DESC
- Indicador visual: ▲ (ASC) ou ▼ (DESC)
- Apenas 1 coluna ordenável por vez

---

###### 3.3. Paginação

**Configuração:**
- Registros por página: 20 (padrão)
- Opções: [10] [20] [50] [100]
- Paginação: Server-side (performance para milhões de registros)

**Controles:**
- [◀ Anterior] [1][2][3]...[N] [Próxima ▶]
- Mostra: "Mostrando X-Y de Z"
- Navegação direta: Clique no número da página

---

###### 3.4. Badges de Status

**✅ Sucesso:**
- Cor: Verde (#28A745)
- Texto: "Sucesso"

**❌ Falha:**
- Cor: Vermelho (#DC3545)
- Texto: "Falha"
- Tooltip: Mostra motivo do erro (hover)

---

###### 3.5. [👁️ Ver Detalhes]

**Comportamento:** Abre **Modal: Detalhes da Auditoria**

---

##### 4. MODAL: DETALHES DA AUDITORIA

**Título:** "Detalhes da Auditoria - ID #[ID_LOG]"

**Estrutura:**

```
┌──────────────────────────────────────────────────────────┐
│ Detalhes da Auditoria - ID #123456              [X]     │
├──────────────────────────────────────────────────────────┤
│                                                           │
│ INFORMAÇÕES GERAIS                                       │
│ ──────────────────────────────────────────────────────  │
│ Data/Hora: 15/12/2025 14:30:45.234                      │
│ Usuário: Maria Silva (maria@empresa.com)                │
│ Perfil: RH Manager                                       │
│ IP: 192.168.1.105                                        │
│ Navegador: Chrome 120.0 (Windows 10)                    │
│ Dispositivo: Desktop                                     │
│                                                           │
│ AÇÃO REALIZADA                                           │
│ ──────────────────────────────────────────────────────  │
│ Módulo: Propostas                                        │
│ Ação: Editar                                             │
│ Entidade: Proposta                                       │
│ ID Entidade: #145                                        │
│ Status: ✅ Sucesso                                       │
│ Tempo de Execução: 234ms                                 │
│                                                           │
│ DADOS ALTERADOS                                          │
│ ──────────────────────────────────────────────────────  │
│                                                           │
│ ANTES:                                                   │
│ {                                                        │
│   "tipo": "Inclusão de Vaga",                           │
│   "descricao": "Adicionar 1 Dev Backend",               │
│   "vagas_solicitadas": 1,                               │
│   "posto_id": "DEV001",                                 │
│   "status": "Rascunho"                                  │
│ }                                                        │
│                                                           │
│ DEPOIS:                                                  │
│ {                                                        │
│   "tipo": "Inclusão de Vaga",                           │
│   "descricao": "Adicionar 2 Devs Backend Pleno",       │
│   "vagas_solicitadas": 2,                               │
│   "posto_id": "DEV001",                                 │
│   "status": "Rascunho"                                  │
│ }                                                        │
│                                                           │
│ DIFF (Campos Alterados):                                │
│ • descricao: "Adicionar 1 Dev Backend" → "Adicionar 2  │
│   Devs Backend Pleno"                                   │
│ • vagas_solicitadas: 1 → 2                              │
│                                                           │
│ ──────────────────────────────────────────────────────  │
│                                                           │
│ METADADOS                                                │
│ ──────────────────────────────────────────────────────  │
│ Request ID: req_abc123xyz                                │
│ Session ID: sess_789def456                               │
│ Trace ID: trace_xyz789abc                                │
│                                                           │
│ [Fechar]  [📋 Copiar JSON]  [📥 Exportar]               │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

###### 4.1. Seções do Modal

**INFORMAÇÕES GERAIS:**
- Timestamp preciso (com milissegundos)
- Dados completos do usuário
- IP, navegador, dispositivo (user agent)

**AÇÃO REALIZADA:**
- Módulo, ação, entidade afetada
- Status (sucesso/falha)
- Tempo de execução da operação

**DADOS ALTERADOS:**
- **ANTES:** JSON completo do estado anterior
- **DEPOIS:** JSON completo do estado novo
- **DIFF:** Destacado apenas os campos que mudaram (visual colorido)
  - Verde: Valor novo
  - Vermelho: Valor antigo

**METADADOS:**
- IDs técnicos para correlação com logs do backend
- Request ID: Rastreia requisição HTTP
- Session ID: Identifica sessão do usuário
- Trace ID: Para distributed tracing

---

###### 4.2. Botões do Modal

**[📋 Copiar JSON]**
- Copia JSON completo (ANTES + DEPOIS) para clipboard
- Toast: "✅ JSON copiado para área de transferência"

**[📥 Exportar]**
- Exporta registro individual como arquivo JSON
- Nome arquivo: `auditoria_[ID]_[TIMESTAMP].json`

---

##### 5. BOTÃO: [📥 EXPORTAR] (TABELA PRINCIPAL)

**Posicionamento:** Header da tela (topo direito)

**Comportamento:**
- Exporta registros filtrados (não toda a base)
- Abre dialog: "Exportar Auditoria"

---

###### 5.1. Dialog: Exportar Auditoria

```
┌──────────────────────────────────────────────────────┐
│ Exportar Auditoria                              [X]  │
├──────────────────────────────────────────────────────┤
│                                                       │
│ Formato:                                             │
│ ⚪ Excel (.xlsx)                                     │
│ ⚪ CSV (.csv)                                        │
│ ⚪ JSON (.json)                                      │
│                                                       │
│ Registros:                                           │
│ ⚪ Todos os filtrados (1.247 registros)             │
│ ⚪ Página atual (20 registros)                       │
│                                                       │
│ Incluir:                                             │
│ ☑ Dados ANTES                                        │
│ ☑ Dados DEPOIS                                       │
│ ☑ Metadados técnicos                                 │
│                                                       │
│ ⚠️ Exportações grandes podem levar alguns minutos   │
│                                                       │
│ [Exportar]  [Cancelar]                               │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**[Exportar]:**
- Valida quantidade de registros
- Se > 10.000: Aviso "Exportação grande. Será processada em background e você receberá notificação quando concluir."
- Se ≤ 10.000: Download imediato
- Nome arquivo: `auditoria_[DATA_INICIO]_a_[DATA_FIM].[ext]`
- Toast: "✅ Exportação concluída. Arquivo baixado."

---

##### 6. CASOS DE USO

**6.1. Investigar Alteração Suspeita**
- Usuário: Auditor
- Filtros: Usuário específico, Módulo "Propostas", Ação "Editar"
- Resultado: Lista todas as edições feitas por aquele usuário
- Ver Detalhes: Analisa ANTES/DEPOIS para identificar mudanças indevidas

**6.2. Compliance LGPD**
- Usuário: DPO
- Filtros: Módulo "LGPD", Ação "Visualizar", Entidade "Colaborador"
- Resultado: Lista quem acessou dados pessoais
- Exporta: Relatório para auditoria externa

**6.3. Troubleshooting de Erro**
- Usuário: DevOps
- Filtros: Status "Falha", Período "Hoje"
- Resultado: Lista erros do dia
- Ver Detalhes: Analisa motivo do erro (Request ID para correlacionar com logs do backend)

**6.4. Monitoramento de Aprovações**
- Usuário: RH Admin
- Filtros: Módulo "Propostas", Ação "Aprovar/Rejeitar"
- Resultado: Timeline de aprovações
- Análise: Tempo médio de aprovação por nível

---

##### 7. PERMISSÕES

| Perfil | Acesso | Filtros | Ver Detalhes | Exportar |
|--------|--------|---------|--------------|----------|
| **RH Admin** | ✅ Total | ✅ Todos | ✅ Todos registros | ✅ Sim |
| **Auditor** | ✅ Total | ✅ Todos | ✅ Todos registros | ✅ Sim |
| **RH Manager** | ✅ Parcial | ⚠️ Apenas seu módulo | ⚠️ Apenas suas ações | ❌ Não |
| **Outros perfis** | ❌ Não | ❌ Não | ❌ Não | ❌ Não |

**Restrições:**
- RH Manager: Vê apenas auditoria de ações do módulo Quadro/Propostas que ele tem acesso
- Auditor: Acesso total (perfil específico para compliance)
- Outros: Não têm acesso à tela de auditoria

---

##### 8. RETENÇÃO DE LOGS

**Política de Retenção:**

| Tipo de Log | Retenção | Motivo |
|-------------|----------|--------|
| **Logs Operacionais** | 90 dias | Troubleshooting |
| **Logs de Auditoria** | 7 anos | CLT Art. 225 |
| **Logs LGPD** | 10 anos | LGPD Art. 16 |
| **Logs Financeiros** | 10 anos | CTN Art. 174 |

**Arquivamento:**
- Após período de retenção online, logs são arquivados em cold storage
- Recuperação de logs arquivados: 24-48h
- Usuário pode solicitar recuperação via ticket

**Aviso na Tela:**
```
ℹ️ Logs são mantidos online por 7 anos para fins de auditoria e compliance.
   Após este período, são arquivados e podem ser recuperados sob demanda.
```

---

##### 9. VALIDAÇÕES

| Validação | Regra | Mensagem |
|-----------|-------|----------|
| Período | Máximo 1 ano | "Período máximo: 1 ano (365 dias)" |
| Período | Data início < Data fim | "Data início deve ser anterior à data fim" |
| IP | Formato IPv4 válido | "Formato de IP inválido. Use: xxx.xxx.xxx.xxx" |
| Exportação | Máximo 50.000 registros | "Exportação muito grande. Refine os filtros." |

---

##### 10. PERFORMANCE

**Otimizações:**

**Indexação:**
- Índices em: data_hora, usuario_id, modulo, acao, status
- Full-text search em: entidade, descricao

**Paginação:**
- Server-side pagination (não carrega todos os registros)
- Cursor-based para performance em datasets grandes

**Cache:**
- Filtros mais usados em cache (Redis)
- TTL: 5 minutos

**Compressão:**
- JSON ANTES/DEPOIS comprimido (gzip)
- Descomprime apenas ao visualizar detalhes

---

##### 11. COMPORTAMENTOS ESPECIAIS

**11.1. Log Imutável**
- Logs de auditoria NÃO podem ser editados ou deletados
- Nem mesmo por RH Admin
- Garantia de integridade para compliance

**11.2. Alertas Automáticos**
- Sistema monitora padrões suspeitos:
  - Múltiplas tentativas de acesso negado (possível invasão)
  - Alterações em massa (possível script malicioso)
  - Acessos fora do horário (possível vazamento de credenciais)
- Se detectado: Notifica RH Admin + Auditor

**11.3. Anonimização LGPD**
- Se colaborador solicitar exclusão (LGPD), sistema anonimiza:
  - Nome → "Usuário Anonimizado"
  - Email → "anonimizado@sistema.com"
  - Mas mantém ID para rastreabilidade

**11.4. Correlação de Eventos**
- Sistema agrupa ações relacionadas
- Exemplo: "Proposta Criada" → "Nível 1 Aprovado" → "Nível 2 Aprovado" → "Efetivada"
- Permite visualizar workflow completo de uma proposta

---

##### 12. RESPONSIVIDADE

**Desktop (≥992px):**
- Tabela: Scroll horizontal se necessário
- Modal: 900px width

**Tablet (768px-991px):**
- Tabela: Scroll horizontal
- Filtros: 2 colunas
- Modal: 90% width

**Mobile (<768px):**
- Tabela → Cards verticais
- Cada registro = 1 card expansível
- Filtros: Acordeão (esconde por padrão)
- Modal: 100% width

---

##### 13. ACESSIBILIDADE

- Labels em todos os filtros
- ARIA: `role="table"` na tabela
- Navegação por teclado: Tab entre filtros, Enter para aplicar
- Screen reader: Anuncia quantidade de resultados após filtrar
- Contraste: ≥4.5:1
- Focus visible: Outline azul em elementos focados

---

##### 14. EXEMPLO DE REGISTRO COMPLETO

**JSON de Log de Auditoria:**

```json
{
  "id": "log_123456",
  "timestamp": "2025-12-15T14:30:45.234Z",
  "usuario": {
    "id": "user_789",
    "nome": "Maria Silva",
    "email": "maria@empresa.com",
    "perfil": "RH Manager"
  },
  "request": {
    "ip": "192.168.1.105",
    "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0",
    "device": "Desktop",
    "request_id": "req_abc123xyz",
    "session_id": "sess_789def456",
    "trace_id": "trace_xyz789abc"
  },
  "acao": {
    "modulo": "Propostas",
    "tipo": "Editar",
    "entidade": "Proposta",
    "entidade_id": "145"
  },
  "dados": {
    "antes": {
      "tipo": "Inclusão de Vaga",
      "descricao": "Adicionar 1 Dev Backend",
      "vagas_solicitadas": 1
    },
    "depois": {
      "tipo": "Inclusão de Vaga",
      "descricao": "Adicionar 2 Devs Backend Pleno",
      "vagas_solicitadas": 2
    },
    "diff": [
      {
        "campo": "descricao",
        "anterior": "Adicionar 1 Dev Backend",
        "novo": "Adicionar 2 Devs Backend Pleno"
      },
      {
        "campo": "vagas_solicitadas",
        "anterior": 1,
        "novo": 2
      }
    ]
  },
  "resultado": {
    "status": "sucesso",
    "tempo_execucao_ms": 234
  },
  "metadados": {
    "versao_sistema": "1.2.3",
    "ambiente": "producao"
  }
}
```

---

## ✅ MÓDULO 7: CONFIGURAÇÕES - COMPLETO

**Total de Telas Detalhadas:** 4
1. ✅ Workflow de Aprovação
2. ✅ Notificações
3. ✅ Integrações
4. ✅ Auditoria

**Próximo:** Validação do PRD-9 completo ou prosseguir para outras tarefas.

---
  - Ações: [👁️ Ver Detalhes]
- Paginação (com paginação server-side - milhões de registros)
- Exportação: [📤 Exportar Log] (Excel/CSV)

**Modais/Dialogs:**
- Modal: Detalhes de Log (JSON formatado + contexto)

---

## 📊 RESUMO QUANTITATIVO - PRD-9 COMPLETO

### Telas por Módulo (DETALHADAS)

| Módulo | Telas Principais | Modais/Dialogs | Total Componentes | Status |
|--------|------------------|----------------|-------------------|--------|
| Dashboard | 1 | 4 | 5 | ✅ Detalhado |
| Quadro de Lotação | 4 | 12 | 16 | ✅ Detalhado |
| Normalização | 3 | 6 | 9 | ✅ Detalhado |
| Propostas | 2 | 8 | 10 | ✅ Detalhado |
| Analytics | 5 | 6 | 11 | 📝 Summary |
| LGPD | 1 | 4 | 5 | 📝 Summary |
| **Configurações** | **4** | **10** | **14** | **✅ Detalhado** |
| **TOTAL** | **20** | **50** | **70** | **15 Detalhadas** |

### Detalhamento do Módulo 7: Configurações (RECÉM COMPLETADO)

| Tela | Modais/Dialogs | Funcionalidades Principais |
|------|----------------|----------------------------|
| **7.1 Workflow de Aprovação** | 2 | Configuração de níveis, drag & drop, preview fluxo, simulação |
| **7.2 Notificações** | 3 | Preferências por canal, templates globais, editor rich text, testes |
| **7.3 Integrações** | 4 | RH Legado, Platform Notifications, Market Data, IA/ML, webhooks, logs |
| **7.4 Auditoria** | 1 | Filtros avançados, logs imutáveis, diff JSON, exportação, compliance |
| **Subtotal** | **10 modais** | **4 telas completas** |

### Distribuição por Tipo de Tela

| Tipo de Tela | Quantidade | Exemplos |
|--------------|------------|----------|
| Dashboard/Painel | 4 | Dashboard Principal, Analytics Dashboard, Config Dashboard |
| Tabela CRUD | 9 | Quadro Lotação, Propostas, Normalização, Auditoria |
| Wizard/Stepper | 1 | Normalização Previsto→Previsto |
| Consulta/Análise | 5 | Analytics (5 telas) |
| Configuração | 4 | Workflow, Notificações, Integrações, Auditoria |
| Portal Self-Service | 1 | LGPD Portal do Titular |
| **TOTAL Principal** | **24** | - |
| Modais/Slide-ins | 38 | Criação, Edição, Visualização detalhada |
| Dialogs/Confirmações | 12 | Confirmações de ações críticas |
| **TOTAL GERAL** | **74** | **Componentes de UI** |

### Status de Documentação

| Status | Módulos | Telas | Percentual |
|--------|---------|-------|------------|
| ✅ **Detalhado** | 5 módulos | 15 telas | **75%** |
| 📝 **Summary** | 2 módulos | 5 telas | **25%** |
| **TOTAL** | **7 módulos** | **20 telas** | **100%** |

**Módulos Detalhados:**
- ✅ Módulo 1: Dashboard (1 tela)
- ✅ Módulo 2: Quadro de Lotação (4 telas)
- ✅ Módulo 3: Normalização (3 telas)
- ✅ Módulo 4: Propostas (2 telas)
- ✅ Módulo 7: Configurações (4 telas) ← **RECÉM COMPLETADO**

**Módulos em Summary:**
- 📝 Módulo 5: Analytics (5 telas)
- 📝 Módulo 6: LGPD (1 tela)

---

## 🎉 CONQUISTAS DO PRD-9

### Especificações Completas Incluem:

**Para cada tela detalhada:**
- ✅ Informações gerais (rota, tipo, acesso, objetivo)
- ✅ Conceitos e regras de negócio explicados
- ✅ Todos os filtros com comportamentos completos
- ✅ Tabelas com colunas, ordenação, paginação
- ✅ Formulários com todos os campos especificados
- ✅ Validações detalhadas (obrigatórios, formatos, limites)
- ✅ Modais/dialogs com estrutura completa
- ✅ Botões de ação com comportamentos e confirmações
- ✅ Permissões granulares por perfil
- ✅ Comportamentos especiais e edge cases
- ✅ Responsividade (desktop/tablet/mobile)
- ✅ Acessibilidade (ARIA, teclado, screen reader)

### Números do Módulo 7: Configurações

**Páginas Documentadas:** ~2.500 linhas de especificação  
**Modais Especificados:** 10 modais com estrutura completa  
**Campos de Formulário:** 35+ campos detalhados  
**Validações Documentadas:** 40+ regras de validação  
**Casos de Uso:** 15+ cenários práticos  
**Permissões Mapeadas:** 4 perfis com acessos granulares  

---

## 🎯 PRÓXIMOS PASSOS (OPCIONAIS)

### Opção 1: Detalhar Módulos Restantes (Analytics + LGPD)

Se necessário, podemos expandir os 2 módulos que estão em formato summary:
- Módulo 5: Analytics (5 telas)
- Módulo 6: LGPD (1 tela)

Seguindo o mesmo padrão de detalhamento usado nos outros módulos.

### Opção 2: Revisão e Validação

- Revisar especificações existentes
- Validar consistência entre módulos
- Identificar possíveis gaps ou melhorias

### Opção 3: Documentação Técnica

- Modelagem de banco de dados
- Endpoints de API REST
- Estrutura de componentes frontend
- Diagramas de arquitetura

### Opção 4: Protótipos

- Wireframes de alta fidelidade
- Protótipos interativos (Figma)
- Design system components

---

## ✅ STATUS FINAL

**PRD-9 - DOCUMENTAÇÃO DE COMPORTAMENTOS DE TELA:**

✅ **COMPLETO** - 20 telas inventariadas  
✅ **75% DETALHADO** - 15 telas com especificações completas  
✅ **25% SUMMARY** - 5 telas com overview funcional  
✅ **PRONTO PARA DESENVOLVIMENTO** - Especificações implementáveis

---

## 📝 CONTROLE DE VERSÃO

| Versão | Data | Autor | Alterações |
|--------|------|-------|------------|
| 1.0 | 15/12/2025 | Equipe PRD | Versão inicial - Inventário completo |
| 2.0 | 15/12/2025 | Equipe PRD | Detalhamento Módulos 1-4 (11 telas) |
| 3.0 | 15/12/2025 | Equipe PRD | Detalhamento Módulo 7 Configurações (4 telas) ✅ |

**Última Atualização:** 15/12/2025  
**Status:** Documentação completa e pronta para implementação

---

#### TELA 3.2: QUADRO EFETIVO (NORMALIZAÇÃO AUTOMÁTICA)

##### INFORMAÇÕES GERAIS
**Rota:** `/normalizacao/quadro-efetivo`  
**Tipo:** Painel de monitoramento e controle  
**Acesso:** RH Admin, RH Manager  
**Objetivo:** Monitorar e controlar a sincronização automática entre a contagem real de colaboradores (Real) e o campo "Vagas Efetivas" (Efetivo) do sistema

---

##### CONCEITO: REAL → EFETIVO

**O que é essa sincronização?**

**Real:**
- Contagem física de colaboradores alocados em cada posto
- Quantidade real de pessoas trabalhando em cada posição

**Efetivo:**
- Campo "Vagas Efetivas" na tabela do sistema (Tela 2.1)
- Valor armazenado no banco de dados

**Função da Rotina:**
- Conta automaticamente quantos colaboradores estão alocados em cada posto
- Atualiza o campo "Vagas Efetivas" com essa contagem real
- Equaliza dados, garantindo consistência entre realidade e sistema
- Usado principalmente na implantação inicial ou para corrigir inconsistências

---

##### 1. CARD: STATUS DA NORMALIZAÇÃO AUTOMÁTICA

**Título:** "Normalização Automática"

**Elementos do Card:**

---

###### Toggle Ativar/Desativar

**Tipo:** Toggle switch (ligado/desligado)  
**Posicionamento:** Topo direito do card  

**Estados:**

**🟢 Ativo:**
- Toggle: Ligado (verde)
- Texto: "Ativo"
- Comportamento: Rotina agendada executa automaticamente no horário configurado
- Processo: Todo dia no horário definido, recalcula automaticamente as vagas efetivas contando colaboradores por posto

**🔴 Inativo:**
- Toggle: Desligado (cinza)
- Texto: "Inativo"
- Comportamento: Rotina agendada NÃO executa automaticamente
- Processo: Recálculo só acontece quando clicar manualmente no botão [🔄 Sincronizar Agora]

**Permissão:**
- **RH Admin:** ✅ Pode ativar/desativar toggle e configurar horário
- **RH Manager:** ❌ Apenas visualiza (toggle desabilitado, somente leitura)
- **Demais perfis:** ❌ Não tem acesso à tela

**Comportamento ao Alternar Toggle:**
- Solicita confirmação: 
  - Ativando: "Tem certeza que deseja ativar a normalização automática?"
  - Desativando: "Tem certeza que deseja desativar a normalização automática? O recálculo só ocorrerá manualmente."
- Após confirmar: Toast de sucesso "✅ Normalização automática [ativada/desativada] com sucesso"
- Atualiza card "Próxima Sincronização" imediatamente

---

###### Campo: Horário de Execução

**Tipo:** Time Picker (HH:MM)  
**Label:** "Horário de Execução Diária"  
**Comportamento:** Usuário configura um horário fixo para execução diária  
**Formato:** 24 horas (ex: 02:00, 14:30)  

**Validações:**
- Formato obrigatório: HH:MM
- Valores válidos: 00:00 até 23:59
- Não permite valores inválidos (ex: 25:00, 13:70)

**Comportamento ao Alterar:**
- Solicita confirmação: "Deseja alterar o horário de execução para HH:MM?"
- Após confirmar: Toast "✅ Horário atualizado com sucesso"
- Atualiza card "Próxima Sincronização" com novo horário

**Permissão:**
- **RH Admin:** ✅ Pode editar
- **RH Manager:** ❌ Somente leitura (campo desabilitado)

**Valor Padrão:** 02:00 (madrugada)

---

###### Informação: Escopo da Normalização

**Texto Informativo:**
```
ℹ️ Esta rotina normaliza apenas os planos de vagas vigentes.

A sincronização conta colaboradores reais alocados em cada posto 
e atualiza automaticamente o campo "Vagas Efetivas".
```

**Apresentação:**
- Ícone: ℹ️ (azul)
- Fonte: Menor, cor cinza
- Posicionamento: Rodapé do card

---

##### 2. CARD: ÚLTIMA SINCRONIZAÇÃO

**Título:** "Última Sincronização"

**Conteúdo:**

**Data e Hora:**
- Formato: dd/mm/yyyy às HH:mm
- Exemplo: "15/12/2025 às 02:00"

**Status:**

**✅ Sucesso:**
- Badge verde: "✅ Concluída com Sucesso"
- Linha adicional: "X postos sincronizados"

**❌ Erro:**
- Badge vermelho: "❌ Concluída com Erros"
- Linha adicional: "X postos sincronizados, Y com erro"
- Link: [Ver Detalhes] → Abre modal com lista de erros

**Estado Inicial:**
- Se nunca executou: "Nenhuma sincronização realizada ainda"
- Ícone: 📭

**Atualização:**
- Automática: Atualiza após cada execução (agendada ou manual)
- Real-time: Quando sincronização é concluída

---

##### 3. CARD: PRÓXIMA SINCRONIZAÇÃO

**Título:** "Próxima Sincronização"

**Conteúdo:**

**Data e Hora:**
- Formato: dd/mm/yyyy às HH:mm
- Exemplo: "16/12/2025 às 02:00"
- Calculado: Data atual + próximo horário configurado

**Plano de Vagas:**
- Texto: "Plano: [Código + Descrição do Plano Vigente]"
- Exemplo: "Plano: 2025-12 - Plano Dezembro 2025"

**Comportamento:**

**Se Normalização Ativa:**
- Exibe data/hora da próxima execução agendada
- Exibe plano vigente que será normalizado

**Se Normalização Inativa:**
- Texto: "Normalização automática desativada"
- Ícone: 🔴
- Não exibe data/hora nem plano

**Atualização:**
- Tempo real: Atualiza a cada minuto (contagem regressiva, se implementado)
- Imediata: Quando toggle é ativado/desativado ou horário é alterado

---

##### 4. TABELA: ÚLTIMAS ALTERAÇÕES AUTOMÁTICAS

**Título:** "Últimas Alterações Automáticas"

**Descrição:**
Exibe as últimas 50 alterações realizadas pelas sincronizações automáticas, mostrando o antes e depois de cada posto processado.

---

**Colunas:**

| Coluna | Tipo | Ordenável | Descrição |
|--------|------|-----------|-----------|
| Data/Hora | DateTime | ✅ Sim | Momento da sincronização |
| Posto de Trabalho | Text | ✅ Sim | Código + Descrição do posto |
| Antes | Number | ✅ Sim | Vagas Efetivas antes da sincronização |
| Depois | Number | ✅ Sim | Vagas Efetivas após a sincronização |
| Status | Badge | ✅ Sim | Sucesso ou Erro |
| Plano de Vagas | Text | ✅ Sim | Plano normalizado |

**Formato das Colunas:**

- **Data/Hora:** dd/mm/yyyy HH:mm
- **Posto de Trabalho:** Código + Descrição (ex: "001 - Analista de Sistemas")
- **Antes:** Número inteiro
- **Depois:** Número inteiro
  - Se Antes ≠ Depois: Destaca em amarelo (houve mudança)
  - Se Antes = Depois: Texto normal (sem mudança)
- **Status:**
  - ✅ Sucesso (verde)
  - ❌ Erro: [mensagem] (vermelho)
- **Plano de Vagas:** Código + Descrição

**Paginação:**
- 10 registros por página (padrão)
- Opções: 10, 20, 50 registros por página
- Controles: « Anterior | 1 2 3 ... | Próxima »
- Total: Últimas 50 alterações

**Ordenação:**
- Padrão inicial: Data/Hora (decrescente - mais recentes primeiro)
- Clique no header: Alterna entre crescente/decrescente
- Indicador visual: ▲ (crescente) ▼ (decrescente)

**Estado Vazio:**
- Quando não há alterações: "Nenhuma alteração automática registrada"
- Ícone: 📭

**Atualização:**
- Automática: Atualiza após cada sincronização (agendada ou manual)
- Background refresh: A cada 5 minutos

---

##### 5. BOTÃO [🔄 SINCRONIZAR AGORA]

**Posicionamento:** Abaixo dos cards, ao lado do botão [📋 Ver Log Completo]  
**Tipo:** Botão secundário  
**Label:** "🔄 Sincronizar Agora"  

**Permissão:**
- **RH Admin:** ✅ Pode clicar
- **RH Manager:** ❌ Botão não aparece
- **Demais perfis:** ❌ Botão não aparece

---

###### Comportamento ao Clicar

**Passo 1: Modal de Confirmação**

```
┌─────────────────────────────────────────────┐
│ ⚠️ Confirmar Sincronização Manual           │
├─────────────────────────────────────────────┤
│                                             │
│ Tem certeza que deseja recalcular as vagas │
│ efetivas agora?                            │
│                                             │
│ Esta operação irá:                         │
│ • Contar colaboradores alocados por posto  │
│ • Atualizar o campo "Vagas Efetivas"      │
│ • Processar todos os postos dos planos     │
│   vigentes                                 │
│                                             │
│ Plano(s) a processar:                      │
│ • 2025-12 - Plano Dezembro 2025            │
│                                             │
│         [Cancelar]  [Confirmar]            │
└─────────────────────────────────────────────┘
```

**Botões:**
- [Cancelar] → Fecha modal sem executar
- [Confirmar] → Inicia processamento

---

**Passo 2: Processamento (Durante Execução)**

**Feedback Visual:**
- Modal sobrepõe a tela (ou substitui o conteúdo do card)
- Título: "Sincronizando Quadro Efetivo"

**Barra de Progresso:**
- Tipo: Barra horizontal
- Exibição: Percentual (0% a 100%)
- Atualização: Tempo real conforme postos são processados
- Cor: Azul (processando)

**Contador de Postos:**
```
Processando: 15/50 postos
```

**Posto Atual:**
```
Processando: [Código] - [Descrição do Posto]

Exemplo:
Processando: 001 - Analista de Sistemas
```

**Estado Visual:**
- Texto animado: "Sincronizando..."
- Sem spinner
- Barra preenchendo progressivamente

**Observação:** Usuário **não pode cancelar** durante o processamento

---

**Passo 3: Resultado (Modal Detalhado)**

**Título:** "Resultado da Sincronização Manual"

**Badge de Status Geral:**

**✅ Sucesso Total:**
```
✅ Sincronização Concluída com Sucesso

X postos sincronizados
```

**⚠️ Sucesso Parcial:**
```
⚠️ Sincronização Concluída com Ressalvas

X postos sincronizados, Y com erro
```

**❌ Falha Total:**
```
❌ Sincronização Falhou

Nenhum posto foi sincronizado
```

---

**Seção: Resumo Executivo**

```
📊 Resumo da Sincronização
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Postos sincronizados com sucesso: 45
❌ Postos com erro: 5
📦 Total processado: 50
⏱️ Duração: 1min 23s
```

---

**Seção: Detalhes por Posto**

**Título:** "Postos Processados"

**Tabela:**

| Posto de Trabalho | Antes | Depois | Status |
|-------------------|-------|--------|--------|
| 001 - Analista de Sistemas | 5 vagas | 7 vagas | ✅ Sucesso |
| 002 - Assistente Administrativo | 3 vagas | 3 vagas | ✅ Sucesso |
| 003 - Gerente de Projetos | 2 vagas | 1 vaga | ✅ Sucesso |
| 004 - Coordenador de TI | 4 vagas | 4 vagas | ❌ Erro: [mensagem] |

**Formato:** Idêntico ao Passo 3 do wizard da Tela 3.1

**Paginação:**
- 20 registros por página
- Opções: 10, 20, 50, 100 registros por página
- Controles: « Anterior | 1 2 3 ... | Próxima »

**Ordenação:**
- Padrão: Ordem alfabética por código do posto
- Clicável: Permite ordenar por qualquer coluna

**Filtro Rápido:**
- Dropdown: [Todos] [✅ Apenas Sucessos] [❌ Apenas Erros]

**Exportação:** ❌ Não permite exportar

---

**Registro de Auditoria:**
```
📝 Esta sincronização foi registrada no log de auditoria.

Responsável: [Nome do Usuário RH Admin]
Data/Hora: 15/12/2025 14:35:22
ID da Operação: #SYNC-2025-001234
Tipo: Manual (via botão)
```

---

**Botão do Modal:**
- [Fechar] → Fecha modal de resultado
- Ao fechar: Atualiza automaticamente os cards "Última Sincronização" e tabela "Últimas Alterações Automáticas"

---

##### 6. BOTÃO [📋 VER LOG COMPLETO]

**Posicionamento:** Abaixo dos cards, ao lado do botão [🔄 Sincronizar Agora]  
**Tipo:** Botão secundário  
**Label:** "📋 Ver Log Completo"  

**Permissão:**
- **RH Admin:** ✅ Pode clicar
- **RH Manager:** ✅ Pode clicar (visualização apenas)
- **Demais perfis:** ❌ Botão não aparece

---

###### Modal: Log Completo de Sincronizações

**Abertura:** Disparado ao clicar no botão [📋 Ver Log Completo]  
**Tipo:** Modal centralizado  
**Largura:** 900px  

**Título:** "Log Completo de Sincronizações - Últimos 30 Dias"

---

**Descrição:**
Exibe histórico detalhado de todas as sincronizações (automáticas e manuais) realizadas nos últimos 30 dias.

---

**Tabela:**

| Data/Hora | Status | Postos Processados | Duração | Usuário | Tipo |
|-----------|--------|-------------------|---------|---------|------|
| 15/12/2025 14:35 | ✅ Sucesso | 50 | 1min 23s | João Silva | Manual |
| 15/12/2025 02:00 | ✅ Sucesso | 48 | 58s | Sistema | Automático |
| 14/12/2025 02:00 | ⚠️ Parcial | 45/50 | 1min 15s | Sistema | Automático |
| 13/12/2025 02:00 | ❌ Erro | 0 | 5s | Sistema | Automático |

**Formato das Colunas:**

- **Data/Hora:** dd/mm/yyyy HH:mm
- **Status:**
  - ✅ Sucesso (verde)
  - ⚠️ Parcial (amarelo) + tooltip com detalhes
  - ❌ Erro (vermelho) + tooltip com mensagem de erro
- **Postos Processados:**
  - Sucesso total: Número inteiro (ex: "50")
  - Parcial: Formato "X/Y" (ex: "45/50")
  - Erro: "0"
- **Duração:** Formato "Xmin Ys" ou "Xs" (ex: "1min 23s" ou "58s")
- **Usuário:**
  - Manual: Nome do usuário que clicou no botão
  - Automático: "Sistema"
- **Tipo:**
  - Badge azul: "Automático" (execução agendada)
  - Badge laranja: "Manual" (via botão)

**Paginação:**
- 20 registros por página
- Opções: 10, 20, 50 registros por página
- Controles: « Anterior | 1 2 3 ... | Próxima »

**Ordenação:**
- Padrão: Data/Hora (decrescente - mais recentes primeiro)
- Não permite ordenar por outras colunas (ordem fixa)

**Período:**
- Fixo: Últimos 30 dias a partir da data atual
- Não permite alterar período

**Interação:**
- Clique na linha: Não faz nada (linhas não clicáveis)
- Sem ações disponíveis
- Sem exportação

**Estado Vazio:**
- Quando não há logs: "Nenhuma sincronização realizada nos últimos 30 dias"
- Ícone: 📭

**Botão do Modal:**
- [Fechar] → Fecha o modal

---

##### 7. ESTADOS E FEEDBACK

**Estado de Loading:**
- Cards: Skeleton pulsando enquanto carrega dados
- Tabela: Skeleton com 5 linhas pulsando

**Atualização Automática:**
- Background refresh: A cada 5 minutos
- Real-time: Quando sincronização é concluída (automática ou manual)
- Exibe badge: "🔄 Atualizando..." (discreto, canto superior direito)

**Estado de Erro:**
- Se falhar ao carregar dados: Toast ❌ "Erro ao carregar dados. Tente novamente."
- Botão: [🔄 Recarregar]

---

#### TELA 3.3: HISTÓRICO DE NORMALIZAÇÃO

##### INFORMAÇÕES GERAIS
**Rota:** `/normalizacao/historico`  
**Tipo:** Tabela de consulta com filtros  
**Acesso:** RH Admin, RH Manager  
**Objetivo:** Consultar histórico completo e unificado de todas as normalizações realizadas no sistema (manuais e automáticas)

---

##### CONCEITO: HISTÓRICO UNIFICADO

**O que esta tela exibe?**

Histórico completo de **todas as normalizações** do sistema:
- **Tela 3.1 - Quadro Previsto:** Normalizações manuais via wizard (Efetivo→Previsto e Previsto→Previsto)
- **Tela 3.2 - Quadro Efetivo:** Normalizações automáticas e manuais (Real→Efetivo)

**Objetivo:** Centralizar o histórico de todas as operações de normalização para consulta, auditoria e análise.

---

##### 1. FILTROS

**Posicionamento:** Topo da tela, acima da tabela  
**Comportamento:** Auto-update (atualiza tabela automaticamente ao alterar filtros)  
**Botão:** [🔄 Limpar Filtros] (reseta todos os filtros para valores padrão)

---

###### Filtro: Período

**Tipo:** Date Range Picker (data início e data fim)  
**Label:** "Período"  
**Comportamento Padrão:** Últimos 90 dias (data atual - 90 dias até data atual)  
**Obrigatoriedade:** Opcional  

**Validações:**
- Data início deve ser menor ou igual a data fim
- Não permite datas futuras
- Período máximo: 365 dias

**Atualização:** Automática ao alterar qualquer data

---

###### Filtro: Tipo de Normalização

**Tipo:** Dropdown com multi-select  
**Label:** "Tipo de Normalização"  
**Comportamento Padrão:** Vazio (todos os tipos selecionados)  
**Obrigatoriedade:** Opcional  

**Opções:**
- Efetivo→Previsto (Equalização)
- Previsto→Previsto (Cópia entre Períodos)
- Real→Efetivo (Sincronização Automática)

**Atualização:** Automática ao selecionar/desselecionar

---

###### Filtro: Status

**Tipo:** Dropdown com multi-select  
**Label:** "Status"  
**Comportamento Padrão:** Vazio (todos os status selecionados)  
**Obrigatoriedade:** Opcional  

**Opções:**
- ✅ Sucesso
- ⚠️ Parcial (com erros)
- ❌ Erro

**Atualização:** Automática ao selecionar/desselecionar

---

###### Filtro: Usuário

**Tipo:** Dropdown simples com busca  
**Label:** "Usuário"  
**Comportamento Padrão:** Vazio (todos os usuários)  
**Obrigatoriedade:** Opcional  

**Opções:**
- Lista todos os usuários que executaram normalizações (incluindo "Sistema" para automáticas)
- Busca incremental por nome
- Ordenação: Alfabética

**Atualização:** Automática ao selecionar

---

###### Filtro: Empresa

**Tipo:** Dropdown com multi-select  
**Label:** "Empresa"  
**Comportamento Padrão:** Vazio (todas as empresas)  
**Obrigatoriedade:** Opcional  

**Permissões:**
- RH Admin: Vê todas as empresas cadastradas
- RH Manager: Vê apenas empresas que tem permissão

**Atualização:** Automática ao selecionar/desselecionar

---

###### Filtro: Plano de Vagas

**Tipo:** Dropdown com multi-select  
**Label:** "Plano de Vagas"  
**Comportamento Padrão:** Vazio (todos os planos)  
**Obrigatoriedade:** Opcional  

**Opções:**
- Lista todos os planos de vagas (ativos e inativos)
- Formato: Código + Descrição
- Ordenação: Decrescente por data

**Atualização:** Automática ao selecionar/desselecionar

---

##### 2. TABELA: HISTÓRICO DE NORMALIZAÇÕES

**Título:** "Histórico de Normalizações"

**Descrição:**
Exibe todas as normalizações realizadas no sistema de acordo com os filtros aplicados.

---

**Colunas:**

| Coluna | Tipo | Ordenável | Descrição |
|--------|------|-----------|-----------|
| Data/Hora | DateTime | ✅ Sim | Data e hora da execução |
| Tipo de Normalização | Badge | ✅ Sim | Tipo da normalização |
| Status | Badge | ✅ Sim | Resultado da execução |
| Usuário | Text | ✅ Sim | Quem executou |
| Empresa(s) | Text | ✅ Sim | Empresas afetadas |
| Plano de Vagas | Text | ✅ Sim | Plano normalizado |
| Postos Processados | Number | ✅ Sim | Quantidade processada |
| Duração | Time | ✅ Sim | Tempo de execução |
| Ações | Button | ❌ Não | Ação disponível |

---

**Formato das Colunas:**

**Data/Hora:**
- Formato: dd/mm/yyyy HH:mm
- Exemplo: "15/12/2025 14:35"

**Tipo de Normalização:**
- Badge azul: "Efetivo→Previsto"
- Badge verde: "Previsto→Previsto"
- Badge laranja: "Real→Efetivo"

**Status:**
- ✅ Sucesso (verde)
- ⚠️ Parcial (amarelo) + tooltip: "X postos com sucesso, Y com erro"
- ❌ Erro (vermelho) + tooltip com mensagem

**Usuário:**
- Nome do usuário (ex: "João Silva")
- "Sistema" (para normalizações automáticas)

**Empresa(s):**
- Uma empresa: Nome da empresa (ex: "Empresa Matriz")
- Múltiplas: "X empresas" + tooltip com lista completa
- Todas: "Todas as empresas"

**Plano de Vagas:**
- Formato: Código + Descrição (ex: "2025-12 - Plano Dezembro 2025")

**Postos Processados:**
- Sucesso total: Número inteiro (ex: "50")
- Parcial: Formato "X/Y" (ex: "45/50" = 45 sucesso de 50 total)
- Erro total: "0"

**Duração:**
- Formato: "Xmin Ys" ou "Xs"
- Exemplos: "1min 23s", "58s", "2min 15s"

**Ações:**
- Botão: [📊 Ver Detalhes]
- Tooltip: "Ver detalhes da normalização"

---

**Paginação:**
- 20 registros por página (padrão)
- Opções: 10, 20, 50, 100 registros por página
- Controles: « Anterior | 1 2 3 ... | Próxima »

**Ordenação:**
- Padrão inicial: Data/Hora (decrescente - mais recentes primeiro)
- Todas as colunas são ordenáveis (exceto Ações)
- Clique no header: Alterna entre crescente/decrescente
- Indicador visual: ▲ (crescente) ▼ (decrescente)

**Estado Vazio:**
- Quando não há registros: "Nenhuma normalização encontrada para os filtros aplicados"
- Ícone: 📭
- Sugestão: "Tente ajustar os filtros ou período"

**Atualização:**
- Automática: Quando nova normalização é concluída (real-time)
- Background refresh: A cada 5 minutos

---

##### 3. AÇÃO: BOTÃO [📊 VER DETALHES]

**Posicionamento:** Coluna "Ações" de cada linha da tabela  
**Tipo:** Botão com ícone  
**Label:** "📊 Ver Detalhes"  

**Permissão:**
- **RH Admin:** ✅ Pode clicar em qualquer registro
- **RH Manager:** ✅ Pode clicar em registros de empresas que tem permissão
- **Demais perfis:** ❌ Não tem acesso à tela

---

###### Modal: Detalhes da Normalização

**Abertura:** Disparado ao clicar no botão [📊 Ver Detalhes] de uma linha  
**Tipo:** Modal centralizado  
**Largura:** 1000px  

**Título:** "Detalhes da Normalização - [Tipo]"

---

**Conteúdo do Modal:**

**Seção 1: Informações Gerais**

```
📋 Informações da Normalização
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ID da Operação: #NRM-2025-001234
Data/Hora: 15/12/2025 às 14:35:22
Tipo: Efetivo→Previsto (Equalização)
Status: ✅ Concluída com Sucesso
Responsável: João Silva (RH Admin)
Origem: Manual (Wizard Tela 3.1)

Parâmetros:
• Empresas: Empresa Matriz, Filial SP (2 empresas)
• Plano de Vagas: 2025-12 - Plano Dezembro 2025
• Competência Origem: 11/2025 (se aplicável)
• Competência Destino: 12/2025 (se aplicável)
```

---

**Seção 2: Resumo Executivo**

```
📊 Resumo da Execução
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Postos normalizados com sucesso: 45
❌ Postos com erro: 5
📦 Total processado: 50
⏱️ Duração: 1min 23s
```

---

**Seção 3: Detalhes por Posto**

**Título:** "Postos Processados"

**Tabela:**

| Posto de Trabalho | Antes | Depois | Status |
|-------------------|-------|--------|--------|
| 001 - Analista de Sistemas | 5 vagas | 7 vagas | ✅ Sucesso |
| 002 - Assistente Administrativo | 3 vagas | 3 vagas | ✅ Sucesso |
| 003 - Gerente de Projetos | 2 vagas | 1 vaga | ✅ Sucesso |
| 004 - Coordenador de TI | 4 vagas | 4 vagas | ❌ Erro: [mensagem] |

**Formato:** Idêntico ao Passo 3 dos wizards (Tela 3.1 e 3.2)

**Paginação:**
- 20 registros por página
- Opções: 10, 20, 50, 100 registros por página
- Controles: « Anterior | 1 2 3 ... | Próxima »

**Ordenação:**
- Padrão: Ordem alfabética por código do posto
- Clicável: Permite ordenar por qualquer coluna

**Filtro Rápido:**
- Dropdown: [Todos] [✅ Apenas Sucessos] [❌ Apenas Erros]

**Exportação:** ❌ Não permite exportar

---

**Botão do Modal:**
- [Fechar] → Fecha o modal e retorna para a tabela de histórico

---

##### 4. ESTADOS E FEEDBACK

**Estado de Loading:**
- Tabela: Skeleton com 10 linhas pulsando
- Filtros: Carregam rapidamente (cache)

**Estado Vazio (Sem Resultados):**
- Mensagem: "Nenhuma normalização encontrada para os filtros aplicados"
- Ícone: 📭
- Sugestão: "Tente ajustar os filtros ou período de busca"
- Botão: [🔄 Limpar Filtros]

**Estado de Erro:**
- Mensagem: "Erro ao carregar histórico. Tente novamente."
- Ícone: ⚠️
- Botão: [🔄 Recarregar]

**Atualização Automática:**
- Background refresh: A cada 5 minutos
- Real-time: Quando normalização é concluída (adiciona novo registro no topo)
- Exibe badge: "🔄 Atualizando..." (discreto, canto superior direito)
- Mantém filtros e página atual após atualização

---

## MÓDULO 4: PROPOSTAS

---

#### TELA 4.1: GESTÃO DE PROPOSTAS

##### INFORMAÇÕES GERAIS
**Rota:** `/propostas/gestao`  
**Tipo:** Tabela CRUD com filtros  
**Acesso:** RH Admin, RH Manager, Gerente de Área, Coordenador, Diretor  
**Objetivo:** Criar, editar, visualizar e deletar propostas de alteração no quadro de vagas

---

##### CONCEITO: PROPOSTAS

**O que são Propostas?**

Propostas são solicitações formais de alteração no Quadro de Vagas que passam por um fluxo estruturado de aprovação antes de serem aplicadas.

**Tipos de Propostas:**
1. **Inclusão de Posto:** Adicionar novo posto ao quadro com vagas
2. **Alteração de Vagas:** Modificar quantidade de vagas em posto existente
3. **Exclusão de Posto:** Remover posto do quadro

**Fluxo:** Criação → Aprovação (3 níveis + RH) → Efetivação → Aplicação no Quadro

---

##### 1. FILTROS

**Posicionamento:** Topo da tela, acima da tabela  
**Comportamento:** Auto-update (atualiza tabela automaticamente ao alterar filtros)  
**Botão:** [🔄 Limpar Filtros] (reseta todos os filtros para valores padrão)

---

###### Filtro: Status

**Tipo:** Dropdown com multi-select  
**Label:** "Status"  
**Comportamento Padrão:** Vazio (todos os status selecionados)  
**Obrigatoriedade:** Opcional  

**Opções:**
- ✏️ Rascunho
- ⏳ Em Aprovação Nível 1
- ⏳ Em Aprovação Nível 2
- ⏳ Em Aprovação Nível 3
- ⏳ Aguardando RH
- ✅ Efetivada
- ❌ Rejeitada
- ⏸️ Aguardando Ajustes

**Atualização:** Automática ao selecionar/desselecionar

---

###### Filtro: Tipo de Proposta

**Tipo:** Dropdown com multi-select  
**Label:** "Tipo de Proposta"  
**Comportamento Padrão:** Vazio (todos os tipos selecionados)  
**Obrigatoriedade:** Opcional  

**Opções:**
- Inclusão de Posto
- Alteração de Vagas
- Exclusão de Posto

**Atualização:** Automática ao selecionar/desselecionar

---

###### Filtro: Posto de Trabalho

**Tipo:** Dropdown com busca  
**Label:** "Posto de Trabalho"  
**Comportamento Padrão:** Vazio (todos os postos)  
**Obrigatoriedade:** Opcional  

**Opções:**
- Lista apenas postos que têm propostas cadastradas
- Formato: Código + Descrição (ex: "DEV001 - Dev Backend Pleno TI")
- Busca incremental por código ou descrição
- Ordenação: Alfabética por código

**Atualização:** Automática ao selecionar

---

###### Campo: Buscar

**Tipo:** Input text com ícone de lupa  
**Placeholder:** "Buscar..."  
**Comportamento Padrão:** Vazio  
**Obrigatoriedade:** Opcional  

**Busca em:**
- Descrição da proposta
- ID da proposta (ex: #145)
- Nome do solicitante

**Comportamento:**
- Busca incremental (ao digitar)
- Case-insensitive
- Mínimo 3 caracteres para ativar busca

**Atualização:** Automática após pausa de 500ms

---

##### 2. TABELA: GESTÃO DE PROPOSTAS

**Título:** "Gestão de Propostas"

**Descrição:**
Exibe todas as propostas de alteração no quadro de vagas de acordo com os filtros aplicados e permissões do usuário.

---

**Colunas:**

| Coluna | Tipo | Ordenável | Descrição |
|--------|------|-----------|-----------|
| ID | Text | ✅ Sim | Identificador da proposta |
| Tipo | Badge | ✅ Sim | Tipo da proposta |
| Descrição | Text | ✅ Sim | Título resumido |
| Solicitante | Text | ✅ Sim | Quem criou a proposta |
| Status | Badge | ✅ Sim | Status atual no workflow |
| Criação | DateTime | ✅ Sim | Data/hora de criação |
| Ações | Buttons | ❌ Não | Ações disponíveis |

---

**Formato das Colunas:**

**ID:**
- Formato: #XXX (ex: "#145")
- Clicável: Abre modal [📋 Visualizar Detalhes]

**Tipo:**
- Badge azul: "Inclusão"
- Badge verde: "Alteração"
- Badge vermelho: "Exclusão"

**Descrição:**
- Texto livre (max 100 caracteres visíveis)
- Trunca com "..." se exceder
- Tooltip mostra descrição completa

**Solicitante:**
- Nome completo do usuário (ex: "Maria Silva")
- Formato: Nome + Sobrenome

**Status:**
- ✏️ Rascunho (cinza)
- ⏳ Em Aprovação Nível 1 (amarelo)
- ⏳ Em Aprovação Nível 2 (amarelo)
- ⏳ Em Aprovação Nível 3 (amarelo)
- ⏳ Aguardando RH (laranja)
- ✅ Efetivada (verde)
- ❌ Rejeitada (vermelho)
- ⏸️ Aguardando Ajustes (azul)

**Criação:**
- Formato: dd/mm/yyyy HH:mm
- Exemplo: "15/12/2025 14:30"

**Ações:**
- [✏️] Editar (apenas se status = Rascunho)
- [📋] Visualizar Detalhes (sempre disponível)
- [🗑️] Deletar (apenas se status = Rascunho)

---

**Paginação:**
- 20 registros por página (padrão)
- Opções: 10, 20, 50, 100 registros por página
- Controles: « Anterior | 1 2 3 ... | Próxima »

**Ordenação:**
- Padrão inicial: Criação (decrescente - mais recentes primeiro)
- Todas as colunas são ordenáveis (exceto Ações)
- Clique no header: Alterna entre crescente/decrescente
- Indicador visual: ▲ (crescente) ▼ (decrescente)

**Estado Vazio:**
- Quando não há propostas: "Nenhuma proposta encontrada"
- Ícone: 📭
- Sugestão: "Crie sua primeira proposta ou ajuste os filtros"
- Botão: [+ Criar Primeira Proposta]

**Atualização:**
- Automática: Quando nova proposta é criada ou status muda
- Background refresh: A cada 30 segundos (para status em aprovação)

---

##### 3. AÇÃO: BOTÃO [+ NOVA PROPOSTA]

**Posicionamento:** Canto superior direito, acima da tabela  
**Tipo:** Botão primário (azul) com ícone  
**Label:** "+ Nova Proposta"  

**Permissão:**
- **RH Admin:** ✅ Sempre disponível
- **RH Manager:** ✅ Sempre disponível
- **Gerente de Área:** ✅ Sempre disponível
- **Coordenador:** ✅ Sempre disponível
- **Diretor:** ✅ Sempre disponível

---

###### Modal: Formulário Nova Proposta

**Abertura:** Disparado ao clicar no botão [+ Nova Proposta]  
**Tipo:** Modal centralizado  
**Largura:** 800px  

**Título:** "Nova Proposta de Alteração"

---

**Campos do Formulário:**

---

**Campo 1: Tipo Proposta**

**Tipo:** Select (dropdown)  
**Label:** "Tipo de Proposta"  
**Obrigatoriedade:** ✅ Obrigatório  
**Comportamento Padrão:** Vazio (usuário deve selecionar)

**Opções:**
- Inclusão de Posto
- Alteração de Vagas
- Exclusão de Posto

**Validações:**
- Obrigatório: "Selecione o tipo de proposta"

**Comportamento:**
- Ao selecionar um tipo, campos condicionais aparecem/desaparecem

---

**Campo 2: Descrição**

**Tipo:** Input text  
**Label:** "Descrição"  
**Placeholder:** "Ex: Adicionar 2 vagas Dev Backend"  
**Obrigatoriedade:** ✅ Obrigatório  
**Tamanho:** Máximo 200 caracteres

**Validações:**
- Obrigatório: "Informe uma descrição"
- Máximo 200 caracteres: "Descrição muito longa"

---

**Campo 3: Detalhamento**

**Tipo:** Text Area  
**Label:** "Detalhamento / Justificativa"  
**Placeholder:** "Descreva em detalhes a justificativa para esta alteração..."  
**Obrigatoriedade:** ✅ Obrigatório  
**Tamanho:** Máximo 2000 caracteres

**Validações:**
- Obrigatório: "Informe o detalhamento da proposta"
- Máximo 2000 caracteres

**Ajuda:**
- Texto auxiliar: "Explique o motivo da alteração, impacto esperado e outras informações relevantes."

---

**Campo 4: Posto de Trabalho**

**Tipo:** Select com busca (autocomplete)  
**Label:** "Posto de Trabalho"  
**Placeholder:** "Selecione o posto..."  
**Obrigatoriedade:** ✅ Obrigatório  

**Opções:**
- Lista todos os postos cadastrados no Quadro de Vagas
- Formato: Código + Descrição + Centro de Custo + Turno
- Exemplo: "DEV001 - Dev Backend Pleno - TI - Noturno"
- Busca incremental por código ou descrição
- Ordenação: Alfabética por código

**Validações:**
- Obrigatório: "Selecione o posto de trabalho"

**Comportamento:**
- Ao selecionar posto, preenche automaticamente campo "Vagas Atuais"

---

**Campo 5: Vagas Atuais**

**Tipo:** Number (Read-Only)  
**Label:** "Vagas Atuais"  
**Comportamento:** 🔒 Preenchido automaticamente ao selecionar posto  

**Formato:**
- Número inteiro
- Exemplo: "8 vagas"

**Visibilidade:**
- **Inclusão de Posto:** Não exibido (novo posto não tem vagas atuais)
- **Alteração de Vagas:** ✅ Exibido
- **Exclusão de Posto:** ✅ Exibido

---

**Campo 6: Vagas Solicitadas**

**Tipo:** Number input (spinner)  
**Label:** "Vagas Solicitadas"  
**Placeholder:** "0"  
**Obrigatoriedade:** ✅ Obrigatório (para Inclusão e Alteração)  

**Validações:**
- Obrigatório: "Informe a quantidade de vagas"
- Mínimo: 0
- Máximo: 999

**Ajuda:**
- Para **Inclusão:** "Quantas vagas deseja adicionar no novo posto"
- Para **Alteração:** "Nova quantidade total de vagas para este posto"

**Visibilidade:**
- **Inclusão de Posto:** ✅ Exibido
- **Alteração de Vagas:** ✅ Exibido
- **Exclusão de Posto:** ❌ Não exibido

---

**Campo 7: Posto Superior/Pai**

**Tipo:** Select com busca (autocomplete)  
**Label:** "Posto Superior na Hierarquia (Opcional)"  
**Placeholder:** "Selecione o posto superior..."  
**Obrigatoriedade:** ⭕ Opcional  

**Opções:**
- Lista todos os postos cadastrados no Quadro de Vagas
- Formato: Código + Descrição
- Exemplo: "GER001 - Gerente de TI"
- Busca incremental por código ou descrição
- Ordenação: Alfabética por código
- Opção vazia: "Sem superior (posto de topo)"

**Ajuda:**
- "Defina o posto ao qual este novo posto estará subordinado na hierarquia organizacional"

**Visibilidade:**
- **Inclusão de Posto:** ✅ Exibido
- **Alteração de Vagas:** ❌ Não exibido
- **Exclusão de Posto:** ❌ Não exibido

---

**Campo 8: Impacto Orçamentário**

**Tipo:** Input text  
**Label:** "Impacto Orçamentário (Opcional)"  
**Placeholder:** "Ex: R$ 15.000/mês"  
**Obrigatoriedade:** ⭕ Opcional  
**Tamanho:** Máximo 100 caracteres

**Ajuda:**
- "Estimativa de custo da alteração proposta"

**Visibilidade:**
- **Todos os tipos:** ✅ Exibido

---

**Campo 8: Análise de Impacto**

**Tipo:** Text Area  
**Label:** "Análise de Impacto (Opcional)"  
**Placeholder:** "Como esta alteração afeta outras áreas ou processos..."  
**Obrigatoriedade:** ⭕ Opcional  
**Tamanho:** Máximo 1000 caracteres

**Ajuda:**
- "Descreva impactos em outras áreas, processos ou recursos"

**Visibilidade:**
- **Todos os tipos:** ✅ Exibido

---

**Campo 9: Anexos**

**Tipo:** File Upload (múltiplos)  
**Label:** "Anexos (Opcional)"  
**Obrigatoriedade:** ⭕ Opcional  

**Validações:**
- Tamanho máximo por arquivo: 10MB
- Formatos aceitos: PDF, DOC, DOCX, XLS, XLSX
- Quantidade máxima: 5 arquivos

**Comportamento:**
- Drag & drop habilitado
- Preview de arquivos anexados
- Botão [X] para remover cada arquivo

**Ajuda:**
- "Anexe documentos que justifiquem ou complementem a proposta"

**Visibilidade:**
- **Todos os tipos:** ✅ Exibido

---

**Resumo de Campos Condicionais:**

| Campo | Inclusão | Alteração | Exclusão |
|-------|----------|-----------|----------|
| Tipo Proposta | ✅ | ✅ | ✅ |
| Descrição | ✅ | ✅ | ✅ |
| Detalhamento | ✅ | ✅ | ✅ |
| Posto de Trabalho | ✅ | ✅ | ✅ |
| Vagas Atuais (RO) | ❌ | ✅ | ✅ |
| Vagas Solicitadas | ✅ | ✅ | ❌ |
| Impacto Orçamentário | ✅ | ✅ | ✅ |
| Análise de Impacto | ✅ | ✅ | ✅ |
| Anexos | ✅ | ✅ | ✅ |

---

**Botões do Modal:**

**[Cancelar]**
- Posição: Esquerda inferior
- Tipo: Secundário (cinza)
- Ação: Fecha modal sem salvar
- Confirmação: Se houver dados preenchidos, pergunta "Descartar alterações?"

**[Salvar como Rascunho]**
- Posição: Centro inferior
- Tipo: Secundário (azul claro)
- Ação: Salva proposta com status "Rascunho"
- Validações: Apenas campos obrigatórios (Tipo, Descrição, Detalhamento, Posto)
- Feedback: Toast verde "✅ Proposta salva como rascunho"

**[Enviar para Aprovação]**
- Posição: Direita inferior
- Tipo: Primário (azul)
- Ação: Valida todos os campos e envia para Nível 1 de aprovação
- Validações: Todas as validações descritas acima
- Feedback: Toast verde "✅ Proposta enviada para aprovação"

---

**Validações do Formulário:**

Ao clicar em [Enviar para Aprovação]:

1. **Campos Obrigatórios:**
   - Tipo Proposta: obrigatório
   - Descrição: obrigatório (máx 200 caracteres)
   - Detalhamento: obrigatório (máx 2000 caracteres)
   - Posto de Trabalho: obrigatório
   - Vagas Solicitadas: obrigatório para Inclusão e Alteração

2. **Validações de Negócio:**
   - "Vagas Solicitadas" deve ser ≥ 0
   - Se anexo presente: máximo 10MB por arquivo
   - Formatos aceitos: PDF, DOC, DOCX, XLS, XLSX apenas

3. **Mensagens de Erro:**
   - Exibidas inline abaixo de cada campo com erro
   - Cor vermelha (#DC3545)
   - Ícone ⚠️ antes da mensagem

---

##### 4. AÇÃO: BOTÃO [✏️ EDITAR]

**Posicionamento:** Coluna "Ações" de cada linha da tabela  
**Tipo:** Botão com ícone  
**Label:** "✏️"  
**Tooltip:** "Editar proposta"

**Permissão:**
- **RH Admin:** ✅ Pode editar qualquer proposta em Rascunho
- **RH Manager:** ✅ Pode editar qualquer proposta em Rascunho
- **Gerente de Área:** ✅ Pode editar apenas suas propostas em Rascunho
- **Coordenador:** ✅ Pode editar apenas suas propostas em Rascunho
- **Diretor:** ✅ Pode editar apenas suas propostas em Rascunho

**Visibilidade:**
- ✅ Aparece apenas quando Status = "Rascunho"
- ❌ Não aparece para outros status

---

###### Modal: Editar Proposta

**Abertura:** Disparado ao clicar no botão [✏️ Editar]  
**Tipo:** Modal centralizado (idêntico ao modal Nova Proposta)  
**Largura:** 800px  

**Título:** "Editar Proposta #[ID]"

**Conteúdo:**
- Todos os campos preenchidos com dados da proposta
- Mesmas validações do formulário de criação
- Mesmos campos condicionais por tipo

**Botões do Modal:**

**[Cancelar]**
- Fecha modal sem salvar alterações
- Confirmação se houver mudanças não salvas

**[Salvar Alterações]**
- Atualiza proposta mantendo status "Rascunho"
- Feedback: Toast verde "✅ Proposta atualizada"

**[Enviar para Aprovação]**
- Salva alterações e envia para Nível 1
- Muda status para "Em Aprovação Nível 1"
- Feedback: Toast verde "✅ Proposta enviada para aprovação"

---

##### 5. AÇÃO: BOTÃO [📋 VISUALIZAR DETALHES]

**Posicionamento:** Coluna "Ações" de cada linha da tabela  
**Tipo:** Botão com ícone  
**Label:** "📋"  
**Tooltip:** "Ver detalhes da proposta"

**Permissão:**
- **RH Admin:** ✅ Pode visualizar qualquer proposta
- **RH Manager:** ✅ Pode visualizar qualquer proposta
- **Gerente de Área:** ✅ Pode visualizar suas propostas + propostas da sua área
- **Coordenador:** ✅ Pode visualizar suas propostas + propostas da sua área
- **Diretor:** ✅ Pode visualizar qualquer proposta

**Visibilidade:**
- ✅ Sempre disponível para todos os status

---

###### Modal: Detalhes da Proposta

**Abertura:** Disparado ao clicar no botão [📋 Visualizar Detalhes]  
**Tipo:** Modal centralizado (somente leitura)  
**Largura:** 900px  

**Título:** "Detalhes da Proposta #[ID]"

---

**Seção 1: Dados da Proposta**

```
📋 Informações da Proposta
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ID: #145
Tipo: Inclusão de Posto
Status: ⏳ Em Aprovação Nível 2
Criado por: Maria Silva (RH Manager)
Data de Criação: 08/12/2025 às 14:30

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Descrição:
Adicionar 2 vagas Dev Backend Pleno

Detalhamento:
Devido ao crescimento do projeto X, precisamos reforçar
a equipe de desenvolvimento backend. As 2 vagas adicionais
permitirão distribuir melhor as demandas e reduzir o prazo
de entrega do projeto.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Posto de Trabalho: DEV001 - Dev Backend Pleno - TI - Noturno
Vagas Atuais: 8
Vagas Solicitadas: 10 (+2 vagas)

Impacto Orçamentário: R$ 15.000/mês
Análise de Impacto: Impacta positivamente o time de TI,
permitindo atender mais demandas simultâneas.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Anexos:
📄 justificativa_projeto_x.pdf (1.2 MB) [Download]
📊 planilha_custos.xlsx (450 KB) [Download]
```

---

**Seção 2: Fluxo de Aprovação**

```
🔄 Histórico de Aprovações
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Criado
   • Por: Maria Silva (RH Manager)
   • Data: 08/12/2025 14:30
   • Ação: Proposta criada e enviada para aprovação

✅ Nível 1: Coordenação
   • Aprovador: Carlos Santos (Coordenador TI)
   • Data: 08/12/2025 15:45
   • Ação: Aprovado
   • Comentário: "Aprovado. Necessário para projeto X."

⏳ Nível 2: Gerente de Área
   • Aprovador: João Silva (Gerente TI)
   • Status: Aguardando aprovação
   • Desde: 08/12/2025 15:45

⭕ Nível 3: Diretor
   • Aprovador: Roberto Lima (Diretor)
   • Status: Pendente
   
⭕ RH: Efetivação
   • Responsável: Equipe RH
   • Status: Pendente
```

**Formato Timeline:**
- ✅ Verde: Concluído (aprovado)
- ⏳ Amarelo: Em andamento (aguardando)
- ⭕ Cinza: Pendente (não iniciado)
- ❌ Vermelho: Rejeitado

---

**Seção 3: Comentários**

```
💬 Comentários dos Aprovadores
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Carlos Santos (Coordenador TI)
08/12/2025 15:45
"Aprovado. Necessário para projeto X. Orçamento já previsto."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Se rejeitada:**

```
❌ PROPOSTA REJEITADA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Rejeitado por: João Silva (Gerente TI)
Data: 09/12/2025 10:30

Motivo:
Orçamento insuficiente para este trimestre.

Sugestão:
Reenviar proposta para o próximo trimestre com
nova análise de orçamento.
```

---

**Botão do Modal:**
- [Fechar] → Fecha o modal e retorna para a tabela

---

##### 6. AÇÃO: BOTÃO [🗑️ DELETAR]

**Posicionamento:** Coluna "Ações" de cada linha da tabela  
**Tipo:** Botão com ícone (vermelho)  
**Label:** "🗑️"  
**Tooltip:** "Excluir proposta"

**Permissão:**
- **RH Admin:** ✅ Pode deletar qualquer proposta em Rascunho
- **RH Manager:** ✅ Pode deletar qualquer proposta em Rascunho
- **Gerente de Área:** ✅ Pode deletar apenas suas propostas em Rascunho
- **Coordenador:** ✅ Pode deletar apenas suas propostas em Rascunho
- **Diretor:** ✅ Pode deletar apenas suas propostas em Rascunho

**Visibilidade:**
- ✅ Aparece apenas quando Status = "Rascunho"
- ❌ Não aparece para outros status

---

###### Modal: Confirmação de Exclusão

**Abertura:** Disparado ao clicar no botão [🗑️ Deletar]  
**Tipo:** Modal de confirmação (pequeno, centralizado)  
**Largura:** 500px  

**Título:** "⚠️ Excluir Proposta"

**Conteúdo:**

```
Tem certeza que deseja excluir esta proposta?

Proposta #145 - Adicionar 2 vagas Dev Backend

⚠️ Esta ação é irreversível e não poderá ser desfeita.
```

**Botões:**

**[Cancelar]**
- Tipo: Secundário (cinza)
- Ação: Fecha modal sem deletar

**[Sim, Excluir]**
- Tipo: Primário (vermelho)
- Ação: Deleta proposta permanentemente
- Feedback: Toast vermelho "❌ Proposta excluída com sucesso"
- Comportamento: Remove linha da tabela instantaneamente

---

##### 7. PERMISSÕES POR PERFIL

**RH Admin:**
- ✅ Criar propostas
- ✅ Editar qualquer proposta em Rascunho
- ✅ Deletar qualquer proposta em Rascunho
- ✅ Visualizar todas as propostas
- ✅ Acesso sem restrição de empresa/área

**RH Manager:**
- ✅ Criar propostas
- ✅ Editar qualquer proposta em Rascunho
- ✅ Deletar qualquer proposta em Rascunho
- ✅ Visualizar todas as propostas
- ✅ Acesso sem restrição de empresa/área

**Gerente de Área:**
- ✅ Criar propostas para sua área
- ✅ Editar apenas suas propostas em Rascunho
- ✅ Deletar apenas suas propostas em Rascunho
- ✅ Visualizar propostas da sua área + suas propostas
- ⚠️ Acesso restrito à sua área/empresa

**Coordenador:**
- ✅ Criar propostas para sua área
- ✅ Editar apenas suas propostas em Rascunho
- ✅ Deletar apenas suas propostas em Rascunho
- ✅ Visualizar propostas da sua área + suas propostas
- ⚠️ Acesso restrito à sua área/empresa

**Diretor:**
- ✅ Criar propostas
- ✅ Editar apenas suas propostas em Rascunho
- ✅ Deletar apenas suas propostas em Rascunho
- ✅ Visualizar todas as propostas
- ✅ Acesso sem restrição de empresa/área

---

##### 8. ESTADOS E FEEDBACK

**Estado de Loading:**
- Tabela: Skeleton com 10 linhas pulsando
- Filtros: Carregam rapidamente (cache)
- Modal: Spinner centralizado ao salvar/enviar

**Estado Vazio (Sem Resultados):**
- Mensagem: "Nenhuma proposta encontrada"
- Ícone: 📭
- Sugestão: "Crie sua primeira proposta ou ajuste os filtros"
- Botão: [+ Criar Primeira Proposta]

**Estado de Erro:**
- Mensagem: "Erro ao carregar propostas. Tente novamente."
- Ícone: ⚠️
- Botão: [🔄 Recarregar]

**Feedbacks de Sucesso (Toast Verde):**
- "✅ Proposta criada com sucesso"
- "✅ Proposta salva como rascunho"
- "✅ Proposta enviada para aprovação"
- "✅ Proposta atualizada"

**Feedbacks de Exclusão (Toast Vermelho):**
- "❌ Proposta excluída com sucesso"

**Feedbacks de Validação (Inline):**
- Mensagens de erro aparecem abaixo do campo com erro
- Cor vermelha (#DC3545)
- Ícone ⚠️ antes da mensagem
- Exemplos:
  - "⚠️ Campo obrigatório"
  - "⚠️ Descrição muito longa (máx 200 caracteres)"
  - "⚠️ Arquivo muito grande (máx 10MB)"
  - "⚠️ Formato não aceito"

**Atualização Automática:**
- Background refresh: A cada 30 segundos
- Real-time: Quando status de proposta muda
- Exibe badge: "🔄 Atualizando..." (discreto, canto superior direito)
- Mantém filtros e página atual após atualização

---

#### TELA 4.2: EFETIVAR / APROVAR (WORKFLOW)

##### INFORMAÇÕES GERAIS
**Rota:** `/propostas/aprovar`  
**Tipo:** Tabela de aprovação com ações  
**Acesso:** Coordenador, Gerente de Área, Diretor, RH Admin, RH Manager  
**Objetivo:** Aprovar, rejeitar ou solicitar ajustes em propostas pendentes de aprovação conforme hierarquia

---

##### CONCEITO: WORKFLOW DE APROVAÇÃO

**Como funciona o fluxo?**

As propostas passam por 3 níveis de aprovação + RH antes de serem aplicadas no Quadro de Vagas:

```
1. NÍVEL 1: COORDENAÇÃO
   ↓ (aprova)
2. NÍVEL 2: GERENTE DE ÁREA
   ↓ (aprova)
3. NÍVEL 3: DIRETOR
   ↓ (aprova)
4. RH: EFETIVAÇÃO
   ↓ (efetiva)
5. APLICAR NO QUADRO DE VAGAS
```

**Cada aprovador vê apenas:**
- Propostas pendentes no seu nível hierárquico
- Exemplo: Gerente (Nível 2) vê apenas propostas com status "Em Aprovação Nível 2"

---

##### 1. TÍTULO DINÂMICO

**Comportamento:** Título da tela muda conforme perfil do usuário logado

**Títulos por Perfil:**

| Perfil | Título da Tela |
|--------|----------------|
| Coordenador | "Propostas Pendentes - Nível 1 (Coordenação)" |
| Gerente de Área | "Propostas Pendentes - Nível 2 (Gerência)" |
| Diretor | "Propostas Pendentes - Nível 3 (Diretoria)" |
| RH Admin | "Propostas Pendentes - Efetivação RH" |
| RH Manager | "Propostas Pendentes - Efetivação RH" |

---

##### 2. TABELA: PROPOSTAS PENDENTES

**Descrição:**
Exibe apenas propostas que estão aguardando aprovação do usuário logado, conforme seu nível hierárquico.

**Sem Filtros:**
- Tabela mostra automaticamente apenas propostas pendentes do usuário
- Não há necessidade de filtros adicionais

---

**Colunas:**

| Coluna | Tipo | Ordenável | Descrição |
|--------|------|-----------|-----------|
| Proposta | Text | ✅ Sim | ID da proposta |
| Tipo | Badge | ✅ Sim | Tipo da proposta |
| Descrição | Text | ✅ Sim | Título resumido |
| Solicitante | Text | ✅ Sim | Quem criou |
| Data da Solicitação | DateTime | ✅ Sim | Quando foi criada |
| Ações | Buttons | ❌ Não | Ações disponíveis |

---

**Formato das Colunas:**

**Proposta:**
- Formato: #XXX (ex: "#145")
- Clicável: Abre modal [👁️ Ver Detalhes]

**Tipo:**
- Badge azul: "Inclusão"
- Badge verde: "Alteração"
- Badge vermelho: "Exclusão"

**Descrição:**
- Texto livre (max 80 caracteres visíveis)
- Trunca com "..." se exceder
- Tooltip mostra descrição completa

**Solicitante:**
- Nome completo + perfil
- Formato: "Maria Silva (RH Manager)"

**Data da Solicitação:**
- Formato: dd/mm/yyyy HH:mm
- Exemplo: "08/12/2025 14:30"

**Ações:**
- **Para Níveis 1, 2, 3:**
  - [👁️] Ver Detalhes
  - [✅] Aprovar
  - [❌] Rejeitar
  - [⏸️] Solicitar Ajustes

- **Para RH:**
  - [👁️] Ver Detalhes
  - [✅] Efetivar
  - [❌] Rejeitar

---

**Paginação:**
- 20 registros por página (padrão)
- Opções: 10, 20, 50, 100 registros por página
- Controles: « Anterior | 1 2 3 ... | Próxima »

**Ordenação:**
- Padrão inicial: Data da Solicitação (crescente - mais antigas primeiro)
- Todas as colunas são ordenáveis (exceto Ações)
- Clique no header: Alterna entre crescente/decrescente
- Indicador visual: ▲ (crescente) ▼ (decrescente)

**Estado Vazio:**
- Quando não há propostas pendentes: "Nenhuma proposta pendente de aprovação"
- Ícone: ✅
- Mensagem: "Você está em dia! Não há propostas aguardando sua aprovação no momento."

**Atualização:**
- Real-time: Quando proposta é aprovada/rejeitada, remove da lista automaticamente
- Background refresh: A cada 30 segundos

---

##### 3. AÇÃO: BOTÃO [👁️ VER DETALHES]

**Posicionamento:** Coluna "Ações" de cada linha da tabela  
**Tipo:** Botão com ícone  
**Label:** "👁️"  
**Tooltip:** "Ver detalhes da proposta"

**Permissão:**
- Todos os aprovadores podem clicar

---

###### Modal: Detalhes da Proposta

**Abertura:** Disparado ao clicar no botão [👁️ Ver Detalhes]  
**Tipo:** Modal centralizado (somente leitura)  
**Largura:** 900px  

**Título:** "Detalhes da Proposta #[ID]"

**Conteúdo:** Idêntico ao modal da Tela 4.1 (Seção 5)
- Dados da Proposta
- Fluxo de Aprovação (timeline)
- Comentários dos aprovadores anteriores
- Anexos

**Botão do Modal:**
- [Fechar] → Fecha modal e retorna para tabela

---

##### 4. AÇÃO: BOTÃO [✅ APROVAR]

**Posicionamento:** Coluna "Ações" de cada linha da tabela  
**Tipo:** Botão com ícone (verde)  
**Label:** "✅"  
**Tooltip:** "Aprovar proposta"

**Permissão:**
- **Coordenador:** ✅ Propostas "Em Aprovação Nível 1"
- **Gerente de Área:** ✅ Propostas "Em Aprovação Nível 2"
- **Diretor:** ✅ Propostas "Em Aprovação Nível 3"

**Visibilidade:**
- **Níveis 1, 2, 3:** ✅ Sempre visível
- **RH:** ❌ Não aparece (RH usa botão [Efetivar])

---

###### Modal: Aprovar Proposta

**Abertura:** Disparado ao clicar no botão [✅ Aprovar]  
**Tipo:** Modal centralizado  
**Largura:** 700px  

**Título:** "Aprovar Proposta #[ID]"

---

**Conteúdo:**

```
📋 RESUMO DA PROPOSTA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Proposta: #145
Tipo: Inclusão de Posto
Descrição: Adicionar 2 vagas Dev Backend Pleno
Solicitante: Maria Silva (RH Manager)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Detalhamento:
Devido ao crescimento do projeto X, precisamos reforçar
a equipe de desenvolvimento backend.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Posto: DEV001 - Dev Backend Pleno - TI - Noturno
Vagas Atuais: 8
Vagas Solicitadas: 10 (+2 vagas)
Impacto Orçamentário: R$ 15.000/mês

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Você está aprovando esta proposta.
Após sua aprovação, ela seguirá para o próximo nível.
```

---

**Campo: Comentário (Opcional)**

**Tipo:** Text Area  
**Label:** "Comentário (Opcional)"  
**Placeholder:** "Adicione um comentário sobre sua aprovação..."  
**Obrigatoriedade:** ⭕ Opcional  
**Tamanho:** Máximo 500 caracteres

**Ajuda:**
- "Seu comentário ficará registrado no histórico da proposta"

---

**Botões do Modal:**

**[Cancelar]**
- Tipo: Secundário (cinza)
- Ação: Fecha modal sem aprovar

**[Confirmar Aprovação]**
- Tipo: Primário (verde)
- Ação: Aprova proposta e envia para próximo nível
- Efeito:
  - Remove proposta da lista do aprovador atual
  - Muda status para próximo nível (ex: "Em Aprovação Nível 2")
  - Notifica solicitante: "✅ Proposta #145 aprovada por [Nome]"
  - Se for último nível antes do RH, notifica RH
- Feedback: Toast verde "✅ Proposta aprovada com sucesso"

---

##### 5. AÇÃO: BOTÃO [❌ REJEITAR]

**Posicionamento:** Coluna "Ações" de cada linha da tabela  
**Tipo:** Botão com ícone (vermelho)  
**Label:** "❌"  
**Tooltip:** "Rejeitar proposta"

**Permissão:**
- **Coordenador:** ✅ Propostas "Em Aprovação Nível 1"
- **Gerente de Área:** ✅ Propostas "Em Aprovação Nível 2"
- **Diretor:** ✅ Propostas "Em Aprovação Nível 3"
- **RH Admin/Manager:** ✅ Propostas "Aguardando RH"

**Visibilidade:**
- ✅ Sempre visível para todos os aprovadores

---

###### Modal: Rejeitar Proposta

**Abertura:** Disparado ao clicar no botão [❌ Rejeitar]  
**Tipo:** Modal centralizado  
**Largura:** 700px  

**Título:** "⚠️ Rejeitar Proposta #[ID]"

---

**Conteúdo:**

```
📋 RESUMO DA PROPOSTA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Proposta: #145
Tipo: Inclusão de Posto
Descrição: Adicionar 2 vagas Dev Backend Pleno
Solicitante: Maria Silva (RH Manager)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ Você está rejeitando esta proposta.
Ela retornará ao status "Rascunho" e o solicitante poderá
editá-la e reenviar para aprovação.
```

---

**Campo 1: Motivo da Rejeição**

**Tipo:** Text Area  
**Label:** "Motivo da Rejeição"  
**Placeholder:** "Explique por que está rejeitando esta proposta..."  
**Obrigatoriedade:** ✅ Obrigatório  
**Tamanho:** Máximo 1000 caracteres

**Validações:**
- Obrigatório: "Informe o motivo da rejeição"
- Mínimo 10 caracteres: "Motivo muito curto"

---

**Campo 2: Sugestão/Orientação**

**Tipo:** Text Area  
**Label:** "Sugestão/Orientação para Correção"  
**Placeholder:** "Oriente o solicitante sobre como ajustar a proposta..."  
**Obrigatoriedade:** ✅ Obrigatório  
**Tamanho:** Máximo 1000 caracteres

**Validações:**
- Obrigatório: "Informe sugestões para correção"
- Mínimo 10 caracteres: "Sugestão muito curta"

**Ajuda:**
- "Seja específico sobre o que precisa ser ajustado para uma nova submissão"

---

**Botões do Modal:**

**[Cancelar]**
- Tipo: Secundário (cinza)
- Ação: Fecha modal sem rejeitar

**[Confirmar Rejeição]**
- Tipo: Primário (vermelho)
- Ação: Rejeita proposta e retorna para status "Rascunho"
- Validações: Campos obrigatórios preenchidos
- Efeito:
  - Remove proposta da lista do aprovador
  - Muda status para "Rascunho"
  - Notifica solicitante: "❌ Proposta #145 rejeitada por [Nome]"
  - Solicitante pode editar e reenviar
- Feedback: Toast vermelho "❌ Proposta rejeitada"

---

##### 6. AÇÃO: BOTÃO [⏸️ SOLICITAR AJUSTES]

**Posicionamento:** Coluna "Ações" de cada linha da tabela  
**Tipo:** Botão com ícone (amarelo)  
**Label:** "⏸️"  
**Tooltip:** "Solicitar ajustes"

**Permissão:**
- **Coordenador:** ✅ Propostas "Em Aprovação Nível 1"
- **Gerente de Área:** ✅ Propostas "Em Aprovação Nível 2"
- **Diretor:** ✅ Propostas "Em Aprovação Nível 3"

**Visibilidade:**
- **Níveis 1, 2, 3:** ✅ Sempre visível
- **RH:** ❌ Não aparece (RH só Efetiva ou Rejeita)

---

###### Modal: Solicitar Ajustes

**Abertura:** Disparado ao clicar no botão [⏸️ Solicitar Ajustes]  
**Tipo:** Modal centralizado (idêntico ao Modal Rejeitar)  
**Largura:** 700px  

**Título:** "⏸️ Solicitar Ajustes na Proposta #[ID]"

**Comportamento:** Igual ao Modal Rejeitar
- Campos obrigatórios: Motivo + Sugestão
- Retorna para status "Aguardando Ajustes"
- Solicitante pode editar e reenviar

**Diferença:**
- Status muda para "⏸️ Aguardando Ajustes" (não "Rascunho")
- Notificação: "⏸️ Proposta #145 requer ajustes solicitados por [Nome]"

---

##### 7. AÇÃO: BOTÃO [✅ EFETIVAR] (APENAS RH)

**Posicionamento:** Coluna "Ações" de cada linha da tabela  
**Tipo:** Botão com ícone (azul)  
**Label:** "✅ Efetivar"  
**Tooltip:** "Efetivar proposta e aplicar no Quadro"

**Permissão:**
- **RH Admin:** ✅ Propostas "Aguardando RH"
- **RH Manager:** ✅ Propostas "Aguardando RH"

**Visibilidade:**
- Apenas para perfis RH Admin e RH Manager

---

###### Modal: Efetivar Proposta

**Abertura:** Disparado ao clicar no botão [✅ Efetivar]  
**Tipo:** Modal centralizado  
**Largura:** 800px  

**Título:** "✅ Efetivar Proposta #[ID]"

---

**Conteúdo:**

```
📋 RESUMO DA PROPOSTA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Proposta: #145
Tipo: Inclusão de Posto
Descrição: Adicionar 2 vagas Dev Backend Pleno
Solicitante: Maria Silva (RH Manager)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Posto: DEV001 - Dev Backend Pleno - TI - Noturno
Vagas Atuais: 8
Vagas Solicitadas: 10 (+2 vagas)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

APROVAÇÕES CONCLUÍDAS:
✅ Nível 1: Carlos Santos (Coordenador) - 08/12/2025 15:45
✅ Nível 2: João Silva (Gerente TI) - 09/12/2025 09:30
✅ Nível 3: Roberto Lima (Diretor) - 09/12/2025 14:20

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ ATENÇÃO: Ao efetivar esta proposta, as seguintes
alterações serão aplicadas automaticamente no Quadro de Vagas:

AÇÃO QUE SERÁ EXECUTADA:
• Posto: DEV001 - Dev Backend Pleno - TI - Noturno
• Vagas Previstas: 8 → 10 (aumento de 2 vagas)

✅ Esta alteração será registrada no histórico de auditoria.
```

---

**Campo: Comentário (Opcional)**

**Tipo:** Text Area  
**Label:** "Comentário RH (Opcional)"  
**Placeholder:** "Adicione observações sobre a efetivação..."  
**Obrigatoriedade:** ⭕ Opcional  
**Tamanho:** Máximo 500 caracteres

---

**Botões do Modal:**

**[Cancelar]**
- Tipo: Secundário (cinza)
- Ação: Fecha modal sem efetivar

**[Confirmar Efetivação]**
- Tipo: Primário (azul)
- Ação: Efetiva proposta e aplica no Quadro de Vagas
- Efeito:
  1. **Remove proposta** da lista de pendentes
  2. **Muda status** para "✅ Efetivada"
  3. **Aplica alterações** no Quadro de Vagas automaticamente:
     - **Inclusão:** Adiciona novo posto com vagas especificadas
     - **Alteração:** Atualiza quantidade de vagas do posto
     - **Exclusão:** Remove posto do quadro
  4. **Registra auditoria** completa:
     - Quem efetivou (RH)
     - Data/hora
     - Alterações aplicadas (antes → depois)
     - Histórico de aprovações
  5. **Notifica solicitante:** "✅ Proposta #145 efetivada e aplicada no Quadro"
  6. **Notifica todos aprovadores:** "✅ Proposta #145 que você aprovou foi efetivada"
- Feedback: Toast verde "✅ Proposta efetivada e aplicada no Quadro de Vagas"

---

**Alterações no Quadro de Vagas por Tipo:**

**Tipo: Inclusão de Posto**
- Sistema adiciona novo registro no Quadro
- Campos preenchidos:
  - Posto de Trabalho: [selecionado na proposta]
  - Vagas Previstas: [valor da proposta]
  - Posto Superior: [se informado]
  - Status: Ativo
  - Data de Criação: [data da efetivação]

**Tipo: Alteração de Vagas**
- Sistema atualiza registro existente
- Campos alterados:
  - Vagas Previstas: [antigo] → [novo]
  - Data de Atualização: [data da efetivação]
  - Observações: "Alterado via Proposta #[ID]"

**Tipo: Exclusão de Posto**
- Sistema marca registro como inativo
- Campos alterados:
  - Status: Ativo → Inativo
  - Data de Inativação: [data da efetivação]
  - Motivo: "Excluído via Proposta #[ID]"
  - Vagas Previstas: [mantém valor] mas marcado como 0 efetivas

---

##### 8. PERMISSÕES POR PERFIL

**Coordenador (Nível 1):**
- Visualiza: Propostas com status "Em Aprovação Nível 1"
- Ações disponíveis:
  - [👁️] Ver Detalhes
  - [✅] Aprovar → Move para "Em Aprovação Nível 2"
  - [❌] Rejeitar → Volta para "Rascunho"
  - [⏸️] Solicitar Ajustes → Muda para "Aguardando Ajustes"

**Gerente de Área (Nível 2):**
- Visualiza: Propostas com status "Em Aprovação Nível 2"
- Ações disponíveis:
  - [👁️] Ver Detalhes
  - [✅] Aprovar → Move para "Em Aprovação Nível 3"
  - [❌] Rejeitar → Volta para "Rascunho"
  - [⏸️] Solicitar Ajustes → Muda para "Aguardando Ajustes"

**Diretor (Nível 3):**
- Visualiza: Propostas com status "Em Aprovação Nível 3"
- Ações disponíveis:
  - [👁️] Ver Detalhes
  - [✅] Aprovar → Move para "Aguardando RH"
  - [❌] Rejeitar → Volta para "Rascunho"
  - [⏸️] Solicitar Ajustes → Muda para "Aguardando Ajustes"

**RH Admin / RH Manager:**
- Visualiza: Propostas com status "Aguardando RH"
- Ações disponíveis:
  - [👁️] Ver Detalhes
  - [✅ Efetivar] → Aplica no Quadro e muda para "Efetivada"
  - [❌] Rejeitar → Volta para "Rascunho"

---

##### 9. NOTIFICAÇÕES

**Quando Aprovar:**
- Notifica: **Solicitante**
- Mensagem: "✅ Sua proposta #[ID] foi aprovada por [Nome do Aprovador] ([Nível])"
- Canal: In-app + E-mail

**Quando Rejeitar:**
- Notifica: **Solicitante**
- Mensagem: "❌ Sua proposta #[ID] foi rejeitada por [Nome]. Veja os motivos e ajuste para reenvio."
- Canal: In-app + E-mail
- Inclui: Motivo + Sugestão

**Quando Solicitar Ajustes:**
- Notifica: **Solicitante**
- Mensagem: "⏸️ Sua proposta #[ID] requer ajustes solicitados por [Nome]. Veja os comentários."
- Canal: In-app + E-mail
- Inclui: Motivo + Sugestão

**Quando Efetivar:**
- Notifica: **Solicitante + Todos Aprovadores**
- Mensagem para solicitante: "✅ Sua proposta #[ID] foi efetivada e as alterações foram aplicadas no Quadro de Vagas!"
- Mensagem para aprovadores: "✅ A proposta #[ID] que você aprovou foi efetivada por RH"
- Canal: In-app + E-mail

---

##### 10. ESTADOS E FEEDBACK

**Estado de Loading:**
- Tabela: Skeleton com 10 linhas pulsando
- Modal: Spinner centralizado ao processar ação

**Estado Vazio:**
- Mensagem: "Nenhuma proposta pendente de aprovação"
- Ícone: ✅
- Texto: "Você está em dia! Não há propostas aguardando sua aprovação no momento."

**Estado de Erro:**
- Mensagem: "Erro ao carregar propostas pendentes. Tente novamente."
- Ícone: ⚠️
- Botão: [🔄 Recarregar]

**Feedbacks de Sucesso (Toast Verde):**
- "✅ Proposta aprovada com sucesso"
- "✅ Proposta efetivada e aplicada no Quadro de Vagas"

**Feedbacks de Rejeição (Toast Vermelho):**
- "❌ Proposta rejeitada"

**Feedbacks de Ajustes (Toast Amarelo):**
- "⏸️ Ajustes solicitados. Solicitante foi notificado."

**Feedbacks de Validação (Inline):**
- Mensagens de erro aparecem abaixo do campo com erro
- Cor vermelha (#DC3545)
- Ícone ⚠️ antes da mensagem
- Exemplos:
  - "⚠️ Motivo da rejeição é obrigatório"
  - "⚠️ Motivo muito curto (mínimo 10 caracteres)"
  - "⚠️ Sugestão é obrigatória"

**Atualização Automática:**
- Real-time: Remove proposta da lista imediatamente após ação
- Background refresh: A cada 30 segundos
- Exibe badge: "🔄 Verificando novas propostas..." (discreto)

---

**Fim do PRD Parte 9 - Inventário de Telas**
