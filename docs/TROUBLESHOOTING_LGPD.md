# Troubleshooting LGPD - Problemas Comuns

## Erro: "Could not find the table 'public.user_terms_acceptance' in the schema cache"

### Causa
O PostgREST (API do Supabase) não reconheceu a tabela recém-criada. Isso pode acontecer quando:
- A migration foi executada mas o cache do PostgREST não foi atualizado
- A tabela não foi criada corretamente
- Há um problema de permissões

### Solução

#### Passo 1: Verificar se a tabela existe
Execute no SQL Editor do Supabase:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'user_terms_acceptance';
```

Se não retornar nenhuma linha, a tabela não foi criada. Execute o script `00_LGPD_COMPLETE_SETUP.sql` novamente.

#### Passo 2: Forçar atualização do schema
Execute o script `00_LGPD_FIX_POSTGREST.sql` que recria a tabela se necessário e força a atualização.

#### Passo 3: Aguardar ou reiniciar
- Aguarde 10-30 segundos após executar a migration
- Se ainda não funcionar, pode ser necessário reiniciar o projeto no Supabase Dashboard:
  - Vá em Settings > Database
  - Clique em "Restart" (se disponível)

#### Passo 4: Verificar permissões RLS
Execute:
```sql
SELECT * FROM pg_policies 
WHERE tablename = 'user_terms_acceptance';
```

Deve retornar pelo menos 2 políticas (SELECT e INSERT).

### Solução Temporária (Desenvolvimento)
Se você precisa continuar desenvolvendo enquanto resolve o problema, pode temporariamente desabilitar a verificação de aceite de termos modificando `ProtectedRoute.tsx`:

```typescript
// Comentar temporariamente a verificação
// if (termsAccepted === false && location.pathname !== '/terms-of-use') {
//   return <TermsAcceptance onAccept={() => setTermsAcceptedState(true)} />;
// }
```

## Erro: "404 Not Found" para outras tabelas

Se você está vendo erros 404 para tabelas como `notificacoes` ou `insights_ia`, essas tabelas não fazem parte do setup LGPD e precisam ser criadas pelas migrations anteriores do sistema.

## Verificação Completa

Execute este script para verificar todas as tabelas LGPD:

```sql
SELECT 
  table_name,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE tablename = table_name 
      AND schemaname = 'public'
    ) THEN 'OK'
    ELSE 'SEM POLÍTICAS RLS'
  END as rls_status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
  'lgpd_incidents',
  'ropa_config',
  'lgpd_compliance_checklist',
  'lgpd_training',
  'user_terms_acceptance'
)
ORDER BY table_name;
```

Todas devem retornar "OK" no status RLS.

