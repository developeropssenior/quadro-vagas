# API Calls - Platform Authorization

## Registro de Recursos (saveResources)

Este documento contém exemplos de chamadas para a API `saveResources` da Platform Authorization para registrar os recursos do Sistema de Gestão de Quadro de Lotação.

### Endpoint
```
POST https://platform.senior.com.br/t/{tenant}/senior/platform/authorization/services/saveResources
```

### Headers
```
Authorization: Bearer {ACCESS_TOKEN}
Content-Type: application/json
```

---

## 1. Chamada Completa - Registro de Todos os Recursos

### Request Body
```json
{
  "domain": "hcm",
  "domainLabel": "HCM - Human Capital Management",
  "domainDescription": "Domínio de Gestão de Capital Humano",
  "service": "quadro-vagas",
  "label": "Sistema de Gestão de Quadro de Lotação",
  "description": "Sistema para gerenciamento de vagas, colaboradores e recursos humanos com conformidade legal",
  "resources": [
    {
      "name": "dashboard",
      "label": "Dashboard",
      "description": "Dashboard executivo com KPIs e indicadores",
      "URI": "res://senior.com.br/hcm/quadro-vagas/dashboard",
      "actions": [
        {
          "name": "Visualizar",
          "label": "Visualizar Dashboard"
        },
        {
          "name": "Visualizar Completo",
          "label": "Visualizar Dashboard Completo (RH/Admin)"
        },
        {
          "name": "Visualizar Resumo",
          "label": "Visualizar Resumo do Dashboard"
        }
      ]
    },
    {
      "name": "quadro",
      "label": "Quadro de Lotação",
      "description": "Gestão do quadro de vagas e postos de trabalho",
      "URI": "res://senior.com.br/hcm/quadro-vagas/quadro",
      "actions": [
        {
          "name": "Visualizar",
          "label": "Visualizar Quadro"
        },
        {
          "name": "Criar",
          "label": "Criar Vagas/Postos"
        },
        {
          "name": "Atualizar",
          "label": "Atualizar Vagas/Postos"
        },
        {
          "name": "Excluir",
          "label": "Excluir Vagas/Postos"
        },
        {
          "name": "Listar",
          "label": "Listar Quadro"
        },
        {
          "name": "Gerenciar Completo",
          "label": "Gerenciamento Completo (RH/Admin)"
        }
      ]
    },
    {
      "name": "normalizacao",
      "label": "Normalização",
      "description": "Sincronização entre quadro previsto e efetivo",
      "URI": "res://senior.com.br/hcm/quadro-vagas/normalizacao",
      "actions": [
        {
          "name": "Visualizar",
          "label": "Visualizar Normalizações"
        },
        {
          "name": "Criar",
          "label": "Criar Normalização"
        },
        {
          "name": "Executar",
          "label": "Executar Normalização"
        },
        {
          "name": "Listar",
          "label": "Listar Normalizações"
        },
        {
          "name": "Gerenciar Completo",
          "label": "Gerenciamento Completo de Normalizações"
        }
      ]
    },
    {
      "name": "propostas",
      "label": "Propostas de Alteração",
      "description": "Fluxo de aprovação de alterações no quadro",
      "URI": "res://senior.com.br/hcm/quadro-vagas/propostas",
      "actions": [
        {
          "name": "Visualizar",
          "label": "Visualizar Propostas"
        },
        {
          "name": "Criar",
          "label": "Criar Proposta"
        },
        {
          "name": "Atualizar",
          "label": "Atualizar Proposta"
        },
        {
          "name": "Aprovar Nivel 1",
          "label": "Aprovar Nível 1 (Gerente)"
        },
        {
          "name": "Aprovar Nivel 2",
          "label": "Aprovar Nível 2 (Diretor)"
        },
        {
          "name": "Aprovar Nivel 3",
          "label": "Aprovar Nível 3 (Executivo)"
        },
        {
          "name": "Aprovar RH",
          "label": "Aprovação Final (RH)"
        },
        {
          "name": "Rejeitar",
          "label": "Rejeitar Proposta"
        },
        {
          "name": "Efetivar",
          "label": "Efetivar Proposta"
        },
        {
          "name": "Listar",
          "label": "Listar Propostas"
        }
      ]
    },
    {
      "name": "analytics",
      "label": "Analytics",
      "description": "Análises e insights do quadro de vagas",
      "URI": "res://senior.com.br/hcm/quadro-vagas/analytics",
      "actions": [
        {
          "name": "Visualizar",
          "label": "Visualizar Analytics"
        },
        {
          "name": "Visualizar Completo",
          "label": "Visualizar Analytics Completo"
        },
        {
          "name": "Visualizar Limitado",
          "label": "Visualizar Analytics Limitado"
        },
        {
          "name": "Exportar",
          "label": "Exportar Dados"
        }
      ]
    },
    {
      "name": "users",
      "label": "Gerenciamento de Usuários",
      "description": "Administração de usuários e permissões",
      "master": true,
      "URI": "res://senior.com.br/hcm/quadro-vagas/users",
      "actions": [
        {
          "name": "Visualizar",
          "label": "Visualizar Usuários"
        },
        {
          "name": "Criar",
          "label": "Criar Usuário"
        },
        {
          "name": "Atualizar",
          "label": "Atualizar Usuário"
        },
        {
          "name": "Excluir",
          "label": "Excluir Usuário"
        },
        {
          "name": "Gerenciar Permissões",
          "label": "Gerenciar Permissões de Usuários"
        }
      ]
    },
    {
      "name": "config",
      "label": "Configurações",
      "description": "Configurações gerais do sistema",
      "master": true,
      "URI": "res://senior.com.br/hcm/quadro-vagas/config",
      "actions": [
        {
          "name": "Visualizar",
          "label": "Visualizar Configurações"
        },
        {
          "name": "Atualizar",
          "label": "Atualizar Configurações"
        },
        {
          "name": "Gerenciar Completo",
          "label": "Gerenciamento Completo de Configurações"
        }
      ]
    },
    {
      "name": "audit",
      "label": "Auditoria",
      "description": "Logs de auditoria e rastreabilidade",
      "URI": "res://senior.com.br/hcm/quadro-vagas/audit",
      "actions": [
        {
          "name": "Visualizar",
          "label": "Visualizar Logs de Auditoria"
        },
        {
          "name": "Exportar",
          "label": "Exportar Logs"
        }
      ]
    },
    {
      "name": "integration",
      "label": "Monitoramento de Integração",
      "description": "Monitoramento e configuração de integrações",
      "master": true,
      "URI": "res://senior.com.br/hcm/quadro-vagas/integration",
      "actions": [
        {
          "name": "Visualizar",
          "label": "Visualizar Integrações"
        },
        {
          "name": "Configurar",
          "label": "Configurar Integrações"
        },
        {
          "name": "Executar",
          "label": "Executar Sincronização"
        }
      ]
    }
  ]
}
```

---

## 2. Exemplo de Resposta (Success)

```json
{
  "status": "success",
  "message": "Resources registered successfully",
  "data": {
    "domain": "hcm",
    "service": "quadro-vagas",
    "resourcesCount": 9,
    "actionsCount": 52
  }
}
```

---

## 3. Mapeamento de Permissões por Persona

### 3.1 Gerente de RH (ROLE_RH_MANAGER)

**Permissões:**
- Dashboard: `Visualizar Completo`
- Quadro: `Gerenciar Completo`
- Normalização: `Gerenciar Completo`
- Propostas: `Aprovar RH`, `Efetivar`
- Analytics: `Visualizar Completo`, `Exportar`
- Users: Todas as ações
- Config: `Gerenciar Completo`
- Audit: `Visualizar`, `Exportar`
- Integration: Todas as ações

**Exemplo de atribuição de role:**
```json
{
  "username": "gerente.rh@company.com",
  "roles": ["ROLE_RH_MANAGER"],
  "permissions": [
    "res://senior.com.br/hcm/quadro-vagas/dashboard:Visualizar Completo",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Gerenciar Completo",
    "res://senior.com.br/hcm/quadro-vagas/normalizacao:Gerenciar Completo",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Aprovar RH",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Efetivar",
    "res://senior.com.br/hcm/quadro-vagas/analytics:Visualizar Completo",
    "res://senior.com.br/hcm/quadro-vagas/users:*",
    "res://senior.com.br/hcm/quadro-vagas/config:Gerenciar Completo",
    "res://senior.com.br/hcm/quadro-vagas/audit:*",
    "res://senior.com.br/hcm/quadro-vagas/integration:*"
  ]
}
```

---

### 3.2 Coordenador de Área (ROLE_COORDINATOR)

**Permissões:**
- Dashboard: `Visualizar Resumo`
- Quadro: `Visualizar`, `Listar`
- Normalização: ❌ Sem acesso
- Propostas: `Criar`, `Visualizar`, `Listar`
- Analytics: `Visualizar Limitado`

**Exemplo de atribuição de role:**
```json
{
  "username": "coordenador@company.com",
  "roles": ["ROLE_COORDINATOR"],
  "permissions": [
    "res://senior.com.br/hcm/quadro-vagas/dashboard:Visualizar Resumo",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Visualizar",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Listar",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Criar",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Visualizar",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Listar",
    "res://senior.com.br/hcm/quadro-vagas/analytics:Visualizar Limitado"
  ]
}
```

---

### 3.3 Diretor/Gerente (ROLE_MANAGER / ROLE_DIRECTOR)

**Permissões:**
- Dashboard: `Visualizar`
- Quadro: `Visualizar`, `Criar`, `Listar`
- Normalização: `Visualizar`
- Propostas: `Criar`, `Aprovar Nivel 1` (Gerente) ou `Aprovar Nivel 2` (Diretor)
- Analytics: `Visualizar`

**Exemplo de atribuição de role (Gerente):**
```json
{
  "username": "gerente@company.com",
  "roles": ["ROLE_MANAGER"],
  "permissions": [
    "res://senior.com.br/hcm/quadro-vagas/dashboard:Visualizar",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Visualizar",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Criar",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Listar",
    "res://senior.com.br/hcm/quadro-vagas/normalizacao:Visualizar",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Criar",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Aprovar Nivel 1",
    "res://senior.com.br/hcm/quadro-vagas/analytics:Visualizar"
  ]
}
```

**Exemplo de atribuição de role (Diretor):**
```json
{
  "username": "diretor@company.com",
  "roles": ["ROLE_DIRECTOR"],
  "permissions": [
    "res://senior.com.br/hcm/quadro-vagas/dashboard:Visualizar",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Visualizar",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Criar",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Listar",
    "res://senior.com.br/hcm/quadro-vagas/normalizacao:Visualizar",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Criar",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Aprovar Nivel 2",
    "res://senior.com.br/hcm/quadro-vagas/analytics:Visualizar"
  ]
}
```

---

### 3.4 Analista de RH (ROLE_HR_ANALYST)

**Permissões:**
- Dashboard: `Visualizar Completo`
- Quadro: `Gerenciar Completo`
- Normalização: `Gerenciar Completo`
- Propostas: `Visualizar`, `Listar`
- Analytics: `Visualizar Completo`, `Exportar`
- Audit: `Visualizar`, `Exportar`

**Exemplo de atribuição de role:**
```json
{
  "username": "analista.rh@company.com",
  "roles": ["ROLE_HR_ANALYST"],
  "permissions": [
    "res://senior.com.br/hcm/quadro-vagas/dashboard:Visualizar Completo",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Gerenciar Completo",
    "res://senior.com.br/hcm/quadro-vagas/normalizacao:Gerenciar Completo",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Visualizar",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Listar",
    "res://senior.com.br/hcm/quadro-vagas/analytics:Visualizar Completo",
    "res://senior.com.br/hcm/quadro-vagas/analytics:Exportar",
    "res://senior.com.br/hcm/quadro-vagas/audit:Visualizar",
    "res://senior.com.br/hcm/quadro-vagas/audit:Exportar"
  ]
}
```

---

## 4. Como Usar

### Passo 1: Registrar os Recursos
Execute a chamada POST para `saveResources` com o JSON completo acima.

### Passo 2: Criar Roles
Crie roles customizadas na Platform Authorization para cada persona.

### Passo 3: Atribuir Permissões
Associe as permissões apropriadas a cada role conforme os exemplos acima.

### Passo 4: Atribuir Usuários às Roles
Atribua usuários às roles através da interface de administração ou API.

---

## 5. Comandos cURL de Exemplo

### Registrar Recursos (Sintaxe Correta da API)
```bash
curl -X POST \
  'https://platform.senior.com.br/t/hackathon-quadro-vagasinterno/senior/platform/authorization/services/saveResources' \
  -H 'Authorization: Bearer {ACCESS_TOKEN}' \
  -H 'Content-Type: application/json' \
  -d @save-resources-request.json
```

**Nota:** Use o arquivo `save-resources-request.json` que segue a sintaxe correta da API com `uri`, `domainName`, `serviceName` e ações com propriedades `master`, `hasAttributes` e `locked`.

### Verificar Permissão
```bash
curl -X POST \
  'https://platform.senior.com.br/t/hackathon-quadro-vagasinterno/senior/platform/authorization/services/checkPermission' \
  -H 'Authorization: Bearer {ACCESS_TOKEN}' \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "gerente.rh@company.com",
    "resource": "res://senior.com.br/hcm/quadro-vagas/propostas",
    "action": "Aprovar RH"
  }'
```

---

## 6. Mapeamento de Permissões de Administração

Cada recurso possui uma ação especial **"Administrar"** com `master: true` que concede acesso total:

| Recurso | URI | Ação Master |
|---------|-----|-------------|
| Dashboard | `res://senior.com.br/hcm/quadro-vagas/dashboard` | `Administrar` |
| Quadro de Lotação | `res://senior.com.br/hcm/quadro-vagas/quadro` | `Administrar` |
| Propostas | `res://senior.com.br/hcm/quadro-vagas/propostas` | `Administrar` |
| Normalização | `res://senior.com.br/hcm/quadro-vagas/normalizacao` | `Administrar` |
| Analytics | `res://senior.com.br/hcm/quadro-vagas/analytics` | `Administrar` |
| Integração | `res://senior.com.br/hcm/quadro-vagas/integration` | `Administrar` |
| Usuários | `res://senior.com.br/hcm/quadro-vagas/users` | `Administrar` |
| Configurações | `res://senior.com.br/hcm/quadro-vagas/config` | `Administrar` |
| Auditoria | `res://senior.com.br/hcm/quadro-vagas/audit` | `Administrar` |

### Atribuir Permissão de Administrador
Para dar acesso total de administração a um usuário:

```json
{
  "username": "admin@company.com",
  "permissions": [
    "res://senior.com.br/hcm/quadro-vagas/dashboard:Administrar",
    "res://senior.com.br/hcm/quadro-vagas/quadro:Administrar",
    "res://senior.com.br/hcm/quadro-vagas/propostas:Administrar",
    "res://senior.com.br/hcm/quadro-vagas/normalizacao:Administrar",
    "res://senior.com.br/hcm/quadro-vagas/analytics:Administrar",
    "res://senior.com.br/hcm/quadro-vagas/integration:Administrar",
    "res://senior.com.br/hcm/quadro-vagas/users:Administrar",
    "res://senior.com.br/hcm/quadro-vagas/config:Administrar",
    "res://senior.com.br/hcm/quadro-vagas/audit:Administrar"
  ]
}
```

---

## 7. Referências

- **API Documentation:** https://dev.senior.com.br/api_publica/platform_authorization/
- **Tenant:** hackathon-quadro-vagasinterno
- **Domain:** hcm
- **Service:** quadro-vagas
- **Base URL:** https://platform.senior.com.br/t/hackathon-quadro-vagasinterno/senior/platform/authorization/
- **Arquivo Request:** [save-resources-request.json](./save-resources-request.json)
