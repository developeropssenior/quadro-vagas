# Setup Inicial do Banco de Dados

Este guia explica como configurar o banco de dados automaticamente ao iniciar o projeto.

## 🚀 Método Rápido (Recomendado)

### Opção 1: Script SQL Consolidado (Mais Simples)

**⚠️ IMPORTANTE: Execute as migrations na ordem abaixo!**

1. **Acesse o Supabase Dashboard**
   - Vá para: https://supabase.com/dashboard
   - Selecione seu projeto

2. **Abra o SQL Editor**
   - No menu lateral, clique em **SQL Editor**
   - Clique em **New Query**

3. **Execute as migrations em ordem:**

   **Passo 1: Schema Base do Sistema**
   - Abra: `supabase/migrations/20251215141450_complete_schema.sql`
   - Copie TODO o conteúdo
   - Cole no SQL Editor
   - Clique em **Run**

   **Passo 2: Roles e Permissões** (se existir)
   - Execute: `supabase/migrations/20251215153104_*.sql` (se existir)

   **Passo 3: Setup LGPD Completo**
   - Abra: `supabase/migrations/00_SETUP_COMPLETO.sql`
   - Copie TODO o conteúdo
   - Cole no SQL Editor
   - Clique em **Run**

4. **Aguarde 1-2 minutos** para o PostgREST atualizar o cache

5. **Recarregue a aplicação** (F5)

### Opção 2: Usando Supabase CLI (Para Desenvolvimento Local)

Se você tem o Supabase CLI instalado:

```bash
# Instalar Supabase CLI (se não tiver)
npm install -g supabase

# Fazer login
supabase login

# Linkar ao projeto remoto
supabase link --project-ref seu-project-ref

# Aplicar todas as migrations
supabase db push
```

### Opção 3: Script Node.js (Validação)

Para validar se os arquivos de migration estão corretos:

```bash
npm run db:setup
```

Este script apenas valida os arquivos, não executa as migrations.

## 📋 O que o Script Cria

O script `00_SETUP_COMPLETO.sql` cria:

### Tabelas LGPD:
- ✅ `lgpd_incidents` - Gestão de incidentes de segurança
- ✅ `ropa_config` - Configuração do ROPA
- ✅ `lgpd_compliance_checklist` - Checklist trimestral
- ✅ `lgpd_training` - Treinamentos obrigatórios
- ⚠️ `user_terms_acceptance` - Aceite de termos (desativado temporariamente)

### Funções:
- ✅ `update_updated_at_column()` - Atualiza campo updated_at automaticamente
- ✅ `is_rh_staff()` - Verifica se usuário é RH Staff
- ✅ `check_training_required()` - Verifica se treinamento é obrigatório

### Tipos ENUM:
- ✅ `incident_severity` - Severidade de incidentes
- ✅ `incident_status` - Status de incidentes
- ✅ `app_role` - Roles de usuário
- ✅ Tipos de propostas, normalizações, notificações

## ✅ Verificação Pós-Instalação

Execute esta query para verificar se tudo foi criado:

```sql
SELECT 
  table_name,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE tablename = table_name 
      AND schemaname = 'public'
    ) THEN '✓ RLS OK'
    ELSE '⚠️ Sem RLS'
  END as rls_status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
  'lgpd_incidents',
  'ropa_config',
  'lgpd_compliance_checklist',
  'lgpd_training'
)
ORDER BY table_name;
```

Todas devem retornar "✓ RLS OK".

## 🔧 Troubleshooting

### Erro: "relation already exists"
- Normal se você já executou migrations antes
- O script usa `CREATE TABLE IF NOT EXISTS`, então é seguro executar novamente

### Erro: "type already exists"
- Normal se os tipos ENUM já foram criados
- O script verifica antes de criar

### Tabelas não aparecem no PostgREST
- Aguarde 1-2 minutos após executar o script
- Recarregue a página do aplicativo
- Verifique Settings > API > "Expose tables via API" está habilitado

## 📝 Próximos Passos

Após executar o setup:

1. ✅ Configure dados iniciais (empresas, cargos, etc.)
2. ✅ Crie usuários de teste
3. ✅ Teste as funcionalidades LGPD
4. ✅ Configure o ROPA com dados reais da empresa

## 🆘 Suporte

Se encontrar problemas:
1. Verifique os logs do Supabase (Dashboard > Logs)
2. Execute o script de verificação: `supabase/migrations/00_LGPD_VERIFY.sql`
3. Consulte: `docs/TROUBLESHOOTING_LGPD.md`

