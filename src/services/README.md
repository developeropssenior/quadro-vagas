# Serviços do Sistema

Este diretório contém todos os serviços do sistema, organizados em duas categorias principais:

## Platform Services (`platform/`)

Serviços que integram com a Senior X Platform. Atualmente implementados como mocks, mas preparados para substituição fácil pela implementação real.

### auth.service.ts
- Autenticação de usuários
- Gerenciamento de sessão e tokens
- Métodos: `signIn`, `signUp`, `signOut`, `getAccessToken`, `refreshToken`

### authorization.service.ts
- Verificação de roles e permissões granulares
- Mapeamento de permissões por role
- Métodos: `hasRole`, `hasPermission`, `checkPermission`, `getUserRoles`

### notifications.service.ts
- Envio de notificações multicanal (email, SMS, in-app, push)
- Persistência no Supabase
- Métodos: `sendEmail`, `sendSMS`, `sendInApp`, `sendPush`, `markAsRead`

## Supabase Services (`supabase/`)

Serviços que interagem diretamente com o banco de dados Supabase.

### postos.service.ts
- CRUD completo de postos de trabalho
- Cálculo de vagas (previstas, efetivas, reservadas)
- Queries otimizadas com joins

### propostas.service.ts
- CRUD de propostas
- Gerenciamento completo de workflow (3 níveis + RH)
- Aplicação de mudanças no quadro após aprovação
- Integração com notificações

### normalizacoes.service.ts
- Execução de normalizações (diária ou por competência)
- Sincronização de quadro previsto ↔ efetivo
- Histórico e detalhes de normalizações

### analytics.service.ts
- Cálculo de KPIs do dashboard
- Conformidade PcD (Lei 8.213)
- Previsões de demanda
- Ocupação por cargo

### auditoria.service.ts
- Consulta de histórico de auditoria
- Filtros avançados
- Exportação de dados

## Uso

```typescript
// Importar serviços Platform
import { authService, authorizationService, notificationsService } from '@/services/platform';

// Importar serviços Supabase
import { postosService, propostasService } from '@/services/supabase';

// Usar hooks (recomendado)
import { usePostos, usePropostas } from '@/hooks';
```

## Substituição por Implementação Real

Para substituir os serviços mockados por implementação real da Platform X:

1. Criar nova classe implementando a interface (ex: `RealAuthService implements IAuthService`)
2. Fazer chamadas HTTP para as APIs da Platform X
3. Substituir a exportação no arquivo de serviço:
   ```typescript
   export const authService: IAuthService = new RealAuthService();
   ```

