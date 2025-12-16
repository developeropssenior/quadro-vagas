# Setup do Banco de Dados LGPD

Este guia explica como aplicar as migrations necessárias para habilitar todas as funcionalidades LGPD no Supabase.

## 🚀 Método Rápido (Recomendado)

### Opção 1: Executar Script Consolidado

1. **Acesse o Supabase Dashboard**
   - Vá para: https://supabase.com/dashboard
   - Selecione seu projeto

2. **Abra o SQL Editor**
   - No menu lateral, clique em **SQL Editor**
   - Clique em **New Query**

3. **Execute o Script Completo**
   - Abra o arquivo: `supabase/migrations/00_LGPD_COMPLETE_SETUP.sql`
   - Copie TODO o conteúdo
   - Cole no SQL Editor do Supabase
   - Clique em **Run** (ou pressione `Ctrl+Enter`)

4. **Verifique se as tabelas foram criadas**
   Execute esta query para confirmar:
   ```sql
   SELECT table_name 
   FROM information_schema.tables 
   WHERE table_schema = 'public' 
   AND table_name IN (
     'lgpd_incidents',
     'ropa_config',
     'lgpd_compliance_checklist',
     'lgpd_training',
     'user_terms_acceptance'
   );
   ```
   
   Você deve ver 5 tabelas listadas.

### Opção 2: Executar Migrations Individuais (em ordem)

Se preferir executar uma por uma, execute na seguinte ordem:

1. `20251216000000_incidents_table.sql`
2. `20251216000001_ropa_config.sql`
3. `20251216000002_compliance_checklist.sql`
4. `20251216000003_lgpd_training.sql`
5. `20251216000004_user_terms_acceptance.sql`
6. `20251216000005_encrypt_sensitive_fields.sql` (opcional)

## 📋 Tabelas Criadas

Após executar o script, as seguintes tabelas serão criadas:

| Tabela | Descrição |
|--------|-----------|
| `lgpd_incidents` | Gestão de incidentes de segurança LGPD |
| `ropa_config` | Configuração do ROPA (Registro de Operações) |
| `lgpd_compliance_checklist` | Checklist trimestral de conformidade |
| `lgpd_training` | Registro de treinamentos LGPD obrigatórios |
| `user_terms_acceptance` | Aceite de Termos de Uso pelos usuários |

## ✅ Verificação Pós-Instalação

Execute estas queries para verificar se tudo está funcionando:

### 1. Verificar tabelas criadas
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'lgpd%' OR table_name = 'user_terms_acceptance' OR table_name = 'ropa_config';
```

### 2. Verificar políticas RLS
```sql
SELECT tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN (
  'lgpd_incidents',
  'ropa_config',
  'lgpd_compliance_checklist',
  'lgpd_training',
  'user_terms_acceptance'
);
```

### 3. Verificar função de treinamento
```sql
SELECT proname 
FROM pg_proc 
WHERE proname = 'check_training_required';
```

## 🔧 Solução de Problemas

### Erro: "relation already exists"
Se você receber este erro, significa que a tabela já existe. Você pode:
- **Opção 1**: Ignorar o erro e continuar (o script usa `CREATE TABLE IF NOT EXISTS`)
- **Opção 2**: Dropar a tabela e recriar (cuidado: isso apaga dados!)
  ```sql
  DROP TABLE IF EXISTS public.nome_da_tabela CASCADE;
  ```

### Erro: "function does not exist"
Se receber erro sobre `update_updated_at_column()`, você precisa criar essa função primeiro:
```sql
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Erro: "permission denied"
Certifique-se de estar executando como usuário com permissões de administrador no Supabase.

### Erro: "type already exists"
Se receber erro sobre tipos ENUM já existentes, você pode ignorar ou dropar primeiro:
```sql
DROP TYPE IF EXISTS public.incident_severity CASCADE;
DROP TYPE IF EXISTS public.incident_status CASCADE;
```

## 📝 Próximos Passos

Após executar as migrations:

1. ✅ Teste o Portal do Titular: `/lgpd/titular`
2. ✅ Teste a criação de incidentes: `/lgpd/incidents`
3. ✅ Verifique o ROPA: `/lgpd/ropa`
4. ✅ Acesse o checklist: `/lgpd/checklist`
5. ✅ Teste o treinamento: `/lgpd/training`

## 🆘 Suporte

Se encontrar problemas:
1. Verifique os logs do Supabase (Dashboard > Logs)
2. Confirme que todas as tabelas foram criadas
3. Verifique as políticas RLS estão ativas
4. Teste as queries de verificação acima

