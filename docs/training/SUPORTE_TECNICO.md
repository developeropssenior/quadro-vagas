# Guia de Treinamento - Suporte Técnico

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Arquitetura do Sistema](#arquitetura-do-sistema)
3. [Procedimentos Operacionais](#procedimentos-operacionais)
4. [Troubleshooting](#troubleshooting)
5. [Gestão de Usuários](#gestão-de-usuários)
6. [Monitoramento e Logs](#monitoramento-e-logs)
7. [Procedimentos de Incidentes](#procedimentos-de-incidentes)
8. [Backup e Restore](#backup-e-restore)
9. [Segurança](#segurança)
10. [FAQ Técnico](#faq-técnico)

---

## 🎯 Visão Geral

Este guia é destinado à equipe de **Suporte Técnico** do Sistema de Gestão de Quadro de Lotação. Ele contém informações técnicas, procedimentos operacionais e guias de troubleshooting para resolver problemas comuns.

### Objetivos do Guia

- Fornecer conhecimento técnico sobre a arquitetura do sistema
- Documentar procedimentos operacionais padronizados
- Facilitar a resolução de problemas comuns
- Estabelecer processos de incidentes e escalação

### Público-Alvo

- Analistas de Suporte Técnico
- Administradores de Sistema
- Equipe de DevOps
- Especialistas em Banco de Dados

---

## 🏗️ Arquitetura do Sistema

### Stack Tecnológica

```
Frontend:
├── React 18 + TypeScript
├── Vite (Build Tool)
├── React Router (Roteamento)
├── shadcn-ui (Componentes UI)
└── Tailwind CSS (Estilização)

Backend:
├── Supabase (BaaS)
│   ├── PostgreSQL (Banco de Dados)
│   ├── PostgREST (API REST)
│   ├── Realtime (WebSockets)
│   └── Storage (Arquivos)
└── Platform APIs (Externas)
    ├── Auth Service
    ├── Authorization Service
    └── Notifications Service
```

### Infraestrutura

- **Frontend**: Aplicação SPA (Single Page Application) hospedada em CDN
- **Backend**: Supabase (PostgreSQL + APIs)
- **Autenticação**: Integração com Platform Auth Service
- **Autorização**: RBAC (Role-Based Access Control) via Platform Authorization Service

### Fluxo de Dados

```
Usuário → Frontend (React) → Supabase API → PostgreSQL
                              ↓
                         Platform APIs
                         (Auth, Authorization, Notifications)
```

### Variáveis de Ambiente

O sistema utiliza as seguintes variáveis de ambiente:

```env
# Supabase
VITE_SUPABASE_URL=https://[project].supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=[anon_key]

# Platform APIs (opcional - podem ser mocks)
VITE_PLATFORM_API_URL=https://platform-api.example.com
VITE_PLATFORM_API_KEY=[api_key]
```

---

## 🔧 Procedimentos Operacionais

### 1. Verificação de Saúde do Sistema

#### Checklist Diário

Execute diariamente:

```bash
# 1. Verificar status do Supabase
curl https://[project].supabase.co/rest/v1/ -H "apikey: [anon_key]"

# 2. Verificar conectividade com Platform APIs
curl https://platform-api.example.com/health

# 3. Verificar logs de erro no frontend
# Acessar: Sentry / LogRocket / Console do navegador

# 4. Verificar métricas de performance
# Acessar: Dashboard de monitoramento
```

#### Indicadores de Saúde

- ✅ **Uptime**: > 99.5%
- ✅ **Tempo de Resposta**: < 3s (P95)
- ✅ **Taxa de Erro**: < 0.1%
- ✅ **Disponibilidade do Banco**: 100%

### 2. Gestão de Deployments

#### Deploy de Frontend

```bash
# 1. Build de produção
npm run build

# 2. Verificar build
npm run preview

# 3. Deploy (conforme configuração CI/CD)
# GitHub Actions / Vercel / Netlify / etc.
```

#### Deploy de Migrations (Supabase)

```bash
# Via Supabase CLI
supabase db push

# Via Dashboard
# 1. Acessar Supabase Dashboard
# 2. SQL Editor
# 3. Executar migration manualmente
```

### 3. Manutenção do Banco de Dados

#### Backup Automático

O Supabase realiza backups automáticos diários. Para backup manual:

```sql
-- Via Supabase Dashboard > Database > Backups
-- Ou via CLI:
supabase db dump > backup_$(date +%Y%m%d).sql
```

#### Limpeza de Dados Antigos

```sql
-- Exemplo: Limpar logs de auditoria com mais de 1 ano
DELETE FROM auditoria_logs 
WHERE created_at < NOW() - INTERVAL '1 year';

-- Exemplo: Arquivar normalizações antigas
UPDATE normalizacoes 
SET status = 'arquivada' 
WHERE created_at < NOW() - INTERVAL '2 years' 
AND status = 'concluida';
```

#### Otimização de Performance

```sql
-- Analisar queries lentas
SELECT * FROM pg_stat_statements 
ORDER BY total_time DESC 
LIMIT 10;

-- Reindexar tabelas grandes
REINDEX TABLE postos;
REINDEX TABLE propostas;
```

---

## 🔍 Troubleshooting

### Problemas Comuns

#### 1. Usuário não consegue fazer login

**Sintomas:**
- Erro "Credenciais inválidas"
- Redirecionamento infinito
- Erro 401/403

**Diagnóstico:**

```bash
# 1. Verificar se usuário existe no Supabase
SELECT * FROM auth.users WHERE email = 'usuario@exemplo.com';

# 2. Verificar integração com Platform Auth
curl -X POST https://platform-api.example.com/auth/verify \
  -H "Content-Type: application/json" \
  -d '{"token": "[token]"}'

# 3. Verificar logs do navegador (F12 > Console)
```

**Soluções:**

1. **Credenciais incorretas**: Resetar senha via Platform Auth
2. **Usuário não existe**: Criar usuário no sistema
3. **Problema de integração**: Verificar conectividade com Platform APIs
4. **Token expirado**: Limpar cache do navegador e tentar novamente

**Comando de Reset de Senha:**

```sql
-- Via Platform Auth API (não diretamente no Supabase)
-- Usar endpoint: POST /auth/reset-password
```

#### 2. Erro ao carregar dados do Dashboard

**Sintomas:**
- Dashboard vazio
- Loading infinito
- Erro 500 no console

**Diagnóstico:**

```bash
# 1. Verificar queries do Supabase
# Acessar: Supabase Dashboard > Logs > API Logs

# 2. Verificar permissões RLS (Row Level Security)
SELECT * FROM pg_policies WHERE tablename = 'postos';

# 3. Verificar se tabelas existem
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

**Soluções:**

1. **RLS bloqueando acesso**: Verificar políticas RLS
2. **Tabela não existe**: Executar migrations pendentes
3. **Query lenta**: Otimizar query ou adicionar índices
4. **Timeout**: Aumentar timeout ou otimizar query

**Verificar RLS:**

```sql
-- Listar políticas de uma tabela
SELECT * FROM pg_policies WHERE tablename = 'postos';

-- Desabilitar RLS temporariamente (apenas para debug)
ALTER TABLE postos DISABLE ROW LEVEL SECURITY;
-- ⚠️ REABILITAR APÓS DEBUG
ALTER TABLE postos ENABLE ROW LEVEL SECURITY;
```

#### 3. Proposta não aparece na fila de aprovação

**Sintomas:**
- Proposta criada mas não aparece para aprovação
- Status incorreto
- Workflow não funciona

**Diagnóstico:**

```sql
-- 1. Verificar proposta no banco
SELECT * FROM propostas WHERE id = '[id]';

-- 2. Verificar workflow
SELECT * FROM workflow_aprovacoes WHERE proposta_id = '[id]';

-- 3. Verificar permissões do usuário
SELECT * FROM user_roles WHERE user_id = '[user_id]';
```

**Soluções:**

1. **Workflow não iniciado**: Verificar trigger de criação de workflow
2. **Permissões incorretas**: Verificar roles do usuário
3. **Status incorreto**: Atualizar status manualmente se necessário

**Corrigir Status Manualmente:**

```sql
-- ⚠️ Use com cuidado
UPDATE propostas 
SET status = 'pendente_aprovacao_n1' 
WHERE id = '[id]' AND status = 'rascunho';
```

#### 4. Normalização não executa

**Sintomas:**
- Botão de normalização desabilitado
- Erro ao executar normalização
- Normalização não completa

**Diagnóstico:**

```sql
-- 1. Verificar permissões
SELECT * FROM user_roles WHERE user_id = '[user_id]' 
AND role IN ('rh_admin', 'gerente');

-- 2. Verificar dados necessários
SELECT COUNT(*) FROM postos WHERE plano_id = '[plano_id]';
SELECT COUNT(*) FROM normalizacoes WHERE status = 'em_andamento';

-- 3. Verificar logs
SELECT * FROM auditoria_logs 
WHERE acao = 'normalizacao_executar' 
ORDER BY created_at DESC LIMIT 10;
```

**Soluções:**

1. **Sem permissão**: Verificar roles do usuário
2. **Dados faltando**: Verificar se há postos no plano
3. **Normalização em andamento**: Aguardar ou cancelar normalização anterior

#### 5. Exportação de relatórios falha

**Sintomas:**
- Erro ao exportar Excel/PDF
- Download não inicia
- Arquivo corrompido

**Diagnóstico:**

```bash
# 1. Verificar logs do navegador
# F12 > Console > Erros

# 2. Verificar tamanho dos dados
SELECT COUNT(*) FROM [tabela];

# 3. Verificar limites de memória
# Verificar configuração do Vite/build
```

**Soluções:**

1. **Dados muito grandes**: Implementar paginação na exportação
2. **Timeout**: Aumentar timeout ou processar em background
3. **Memória insuficiente**: Otimizar query ou processar em chunks

#### 6. Notificações não são enviadas

**Sintomas:**
- Usuários não recebem notificações
- Notificações duplicadas
- Notificações incorretas

**Diagnóstico:**

```sql
-- 1. Verificar preferências de notificação
SELECT * FROM notification_preferences WHERE user_id = '[user_id]';

-- 2. Verificar fila de notificações
SELECT * FROM notifications WHERE status = 'pendente';

-- 3. Verificar integração com Platform Notifications
curl -X POST https://platform-api.example.com/notifications/send \
  -H "Content-Type: application/json" \
  -d '{"user_id": "[user_id]", "message": "test"}'
```

**Soluções:**

1. **Preferências desabilitadas**: Habilitar notificações do usuário
2. **Integração falha**: Verificar conectividade com Platform API
3. **Fila travada**: Processar notificações pendentes manualmente

---

## 👥 Gestão de Usuários

### Criar Novo Usuário

#### Via Platform Auth (Recomendado)

```bash
# Usar API do Platform Auth
curl -X POST https://platform-api.example.com/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer [admin_token]" \
  -d '{
    "email": "usuario@exemplo.com",
    "password": "[senha_temporaria]",
    "name": "Nome do Usuário",
    "roles": ["analista_rh"]
  }'
```

#### Via Supabase (Alternativo)

```sql
-- ⚠️ Apenas se Platform Auth não estiver disponível
-- Criar usuário no Supabase Auth
-- Depois criar registro na tabela de usuários
INSERT INTO usuarios (id, email, nome, created_at)
VALUES (
  '[uuid_do_auth_user]',
  'usuario@exemplo.com',
  'Nome do Usuário',
  NOW()
);

-- Associar roles
INSERT INTO user_roles (user_id, role)
VALUES ('[user_id]', 'analista_rh');
```

### Atualizar Roles de Usuário

```sql
-- Adicionar role
INSERT INTO user_roles (user_id, role)
VALUES ('[user_id]', 'gerente')
ON CONFLICT (user_id, role) DO NOTHING;

-- Remover role
DELETE FROM user_roles 
WHERE user_id = '[user_id]' AND role = 'analista_rh';

-- Listar roles de um usuário
SELECT role FROM user_roles WHERE user_id = '[user_id]';
```

### Resetar Senha

```bash
# Via Platform Auth API
curl -X POST https://platform-api.example.com/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@exemplo.com"
  }'
```

### Desativar Usuário

```sql
-- Marcar como inativo (não deletar)
UPDATE usuarios 
SET ativo = false, updated_at = NOW()
WHERE id = '[user_id]';

-- Remover roles (opcional)
DELETE FROM user_roles WHERE user_id = '[user_id]';
```

---

## 📊 Monitoramento e Logs

### Logs do Supabase

**Acessar Logs:**

1. Supabase Dashboard > Logs
2. Filtrar por:
   - API Logs (queries REST)
   - Auth Logs (autenticação)
   - Postgres Logs (queries SQL)
   - Realtime Logs (WebSockets)

**Consultar Logs via SQL:**

```sql
-- Logs de auditoria do sistema
SELECT * FROM auditoria_logs 
ORDER BY created_at DESC 
LIMIT 100;

-- Filtrar por usuário
SELECT * FROM auditoria_logs 
WHERE user_id = '[user_id]'
ORDER BY created_at DESC;

-- Filtrar por ação
SELECT * FROM auditoria_logs 
WHERE acao = 'posto_criar'
ORDER BY created_at DESC;
```

### Métricas de Performance

**Queries Lentas:**

```sql
-- Habilitar pg_stat_statements (se não estiver habilitado)
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Top 10 queries mais lentas
SELECT 
  query,
  calls,
  total_time,
  mean_time,
  max_time
FROM pg_stat_statements
ORDER BY total_time DESC
LIMIT 10;
```

**Tamanho das Tabelas:**

```sql
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Alertas Configurados

Configure alertas para:

- ⚠️ **Uptime < 99%**: Sistema indisponível
- ⚠️ **Tempo de resposta > 5s**: Performance degradada
- ⚠️ **Taxa de erro > 1%**: Muitos erros
- ⚠️ **Espaço em disco < 20%**: Necessário limpeza
- ⚠️ **Backup falhou**: Backup não executado

---

## 🚨 Procedimentos de Incidentes

### Classificação de Incidentes

#### Crítico (P1)
- Sistema completamente indisponível
- Perda de dados
- Violação de segurança

**Tempo de Resposta:** Imediato (< 15 min)  
**Tempo de Resolução:** < 4 horas

#### Alto (P2)
- Funcionalidade principal indisponível
- Performance severamente degradada
- Múltiplos usuários afetados

**Tempo de Resposta:** < 1 hora  
**Tempo de Resolução:** < 8 horas

#### Médio (P3)
- Funcionalidade secundária indisponível
- Performance levemente degradada
- Poucos usuários afetados

**Tempo de Resposta:** < 4 horas  
**Tempo de Resolução:** < 24 horas

#### Baixo (P4)
- Problema cosmético
- Melhoria sugerida
- Documentação

**Tempo de Resposta:** < 1 dia  
**Tempo de Resolução:** Conforme planejamento

### Processo de Resolução

#### 1. Identificação

- Usuário reporta problema
- Monitoramento detecta anomalia
- Logs indicam erro

#### 2. Triagem

- Classificar severidade
- Identificar área afetada
- Verificar se é problema conhecido

#### 3. Investigação

- Consultar logs
- Reproduzir problema
- Identificar causa raiz

#### 4. Resolução

- Aplicar correção
- Testar solução
- Verificar se problema foi resolvido

#### 5. Documentação

- Documentar problema e solução
- Atualizar runbook
- Compartilhar aprendizado

### Escalação

**Quando Escalar:**

- Problema crítico (P1)
- Não há solução conhecida
- Requer acesso privilegiado
- Impacto em múltiplos sistemas

**Canais de Escalação:**

1. **Equipe de Desenvolvimento**: Problemas de código/bugs
2. **Equipe de Infraestrutura**: Problemas de infra/hosting
3. **Equipe de Banco de Dados**: Problemas de performance/consultas
4. **Equipe de Segurança**: Violações de segurança

---

## 💾 Backup e Restore

### Backup Automático

O Supabase realiza backups automáticos:

- **Frequência**: Diária
- **Retenção**: 7 dias (padrão)
- **Localização**: Gerenciado pelo Supabase

### Backup Manual

#### Backup Completo do Banco

```bash
# Via Supabase CLI
supabase db dump > backup_$(date +%Y%m%d_%H%M%S).sql

# Via pg_dump (se tiver acesso direto)
pg_dump -h [host] -U [user] -d [database] > backup.sql
```

#### Backup de Tabelas Específicas

```sql
-- Exportar dados de uma tabela
COPY postos TO '/tmp/postos_backup.csv' WITH CSV HEADER;

-- Ou via Supabase Dashboard > Table Editor > Export
```

### Restore

#### Restore Completo

```bash
# ⚠️ CUIDADO: Isso substituirá todos os dados
psql -h [host] -U [user] -d [database] < backup.sql

# Via Supabase CLI
supabase db reset  # ⚠️ Reseta tudo
# Depois aplicar backup
```

#### Restore de Tabela Específica

```sql
-- ⚠️ Fazer backup antes
-- Restaurar de CSV
COPY postos FROM '/tmp/postos_backup.csv' WITH CSV HEADER;

-- Ou restaurar de backup SQL específico
```

### Procedimento de Restore de Emergência

1. **Identificar ponto de restauração**
2. **Notificar usuários** (se necessário)
3. **Fazer backup atual** (antes de restaurar)
4. **Executar restore**
5. **Validar dados restaurados**
6. **Notificar conclusão**

---

## 🔒 Segurança

### Auditoria de Acessos

```sql
-- Verificar acessos recentes
SELECT * FROM auditoria_logs 
WHERE acao LIKE '%login%' OR acao LIKE '%logout%'
ORDER BY created_at DESC 
LIMIT 100;

-- Verificar acessos de um usuário específico
SELECT * FROM auditoria_logs 
WHERE user_id = '[user_id]'
ORDER BY created_at DESC;
```

### Verificação de Permissões

```sql
-- Listar todas as políticas RLS
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Verificar roles de usuários
SELECT 
  u.email,
  u.nome,
  array_agg(ur.role) as roles
FROM usuarios u
LEFT JOIN user_roles ur ON u.id = ur.user_id
GROUP BY u.id, u.email, u.nome;
```

### Detecção de Anomalias

**Acessos Suspeitos:**

```sql
-- Múltiplos logins falhados
SELECT 
  email,
  COUNT(*) as tentativas_falhadas,
  MAX(created_at) as ultima_tentativa
FROM auth_logs
WHERE sucesso = false
AND created_at > NOW() - INTERVAL '1 hour'
GROUP BY email
HAVING COUNT(*) > 5;
```

**Ações Massivas:**

```sql
-- Muitas ações em pouco tempo
SELECT 
  user_id,
  acao,
  COUNT(*) as quantidade,
  MIN(created_at) as inicio,
  MAX(created_at) as fim
FROM auditoria_logs
WHERE created_at > NOW() - INTERVAL '1 hour'
GROUP BY user_id, acao
HAVING COUNT(*) > 100;
```

### Atualização de Segurança

1. **Manter dependências atualizadas**
   ```bash
   npm audit
   npm audit fix
   ```

2. **Verificar vulnerabilidades do Supabase**
   - Acessar Supabase Dashboard > Settings > Security

3. **Revisar políticas RLS regularmente**
   - Verificar se políticas estão corretas
   - Remover políticas desnecessárias

---

## ❓ FAQ Técnico

### Banco de Dados

**P: Como verificar se uma migration foi aplicada?**
R: Consultar a tabela `supabase_migrations.schema_migrations` ou verificar no Supabase Dashboard > Database > Migrations.

**P: Como reverter uma migration?**
R: Criar uma nova migration que desfaça as alterações ou restaurar de backup.

**P: Como otimizar uma query lenta?**
R: Usar `EXPLAIN ANALYZE` para identificar gargalos, adicionar índices apropriados, ou reescrever a query.

### Autenticação

**P: Como integrar com outro provedor de autenticação?**
R: Configurar OAuth no Supabase Dashboard > Authentication > Providers ou integrar via Platform Auth API.

**P: Como implementar SSO?**
R: Configurar SAML ou OAuth no Supabase ou Platform Auth Service.

### Performance

**P: O sistema está lento. Como identificar o problema?**
R: Verificar logs do Supabase, consultar `pg_stat_statements`, verificar métricas de rede, e analisar performance do frontend.

**P: Como melhorar a performance de queries?**
R: Adicionar índices apropriados, otimizar queries, usar materialized views para dados complexos, e implementar cache quando apropriado.

### Deploy

**P: Como fazer rollback de um deploy?**
R: Reverter para commit anterior e fazer novo deploy, ou restaurar backup do banco se necessário.

**P: Como fazer deploy sem downtime?**
R: Usar blue-green deployment ou feature flags para ativar gradualmente novas funcionalidades.

---

## 📚 Recursos Adicionais

- [Documentação do Supabase](https://supabase.com/docs)
- [Documentação do React](https://react.dev)
- [Guia de Usuários Finais](./USUARIOS_FINAIS.md)
- [Documentação Técnica](../architecture.md)
- [Troubleshooting LGPD](../TROUBLESHOOTING_LGPD.md)

---

## 📞 Contatos de Escalação

- **Desenvolvimento**: [contato]
- **Infraestrutura**: [contato]
- **Banco de Dados**: [contato]
- **Segurança**: [contato]
- **Gerência**: [contato]

---

**Última atualização:** Dezembro 2025  
**Versão:** 1.0

