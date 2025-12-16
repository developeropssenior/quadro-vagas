# HCM Position Panorama

Sistema de gestão de quadro de lotação e vagas desenvolvido com React, TypeScript e Supabase.

## 🚀 Como rodar o projeto localmente

### Pré-requisitos

- **Node.js** (versão 18 ou superior) - [Instalar Node.js](https://nodejs.org/)
- **npm** (vem junto com o Node.js) ou **bun** (opcional)
- Conta no Supabase ou acesso às credenciais do projeto

### Passo a passo

1. **Navegue até a pasta do projeto**
   ```sh
   cd crewmate-cadre-main
   ```

2. **Instale as dependências**
   ```sh
   npm install
   ```
   ou se preferir usar bun:
   ```sh
   bun install
   ```

3. **Configure as variáveis de ambiente**
   
   Crie um arquivo `.env` na raiz do projeto (`crewmate-cadre-main/.env`) com as seguintes variáveis:
   ```env
   VITE_SUPABASE_URL=sua_url_do_supabase
   VITE_SUPABASE_PUBLISHABLE_KEY=sua_chave_publica_do_supabase
   ```
   
   > **Nota**: Você pode copiar o arquivo `.env.example` (se existir) e preencher com suas credenciais reais.

4. **Inicie o servidor de desenvolvimento**
   ```sh
   npm run dev
   ```
   
   O projeto estará disponível em: **http://localhost:8080**

### Scripts disponíveis

- `npm run dev` - Inicia o servidor de desenvolvimento na porta 8080
- `npm run build` - Cria uma build de produção
- `npm run build:dev` - Cria uma build em modo desenvolvimento
- `npm run preview` - Visualiza a build de produção localmente
- `npm run lint` - Executa o linter para verificar erros de código

## 📋 Tecnologias utilizadas

- **Vite** - Build tool e dev server
- **React 18** - Biblioteca JavaScript para interfaces
- **TypeScript** - Superset do JavaScript com tipagem estática
- **Supabase** - Backend como serviço (BaaS)
- **shadcn-ui** - Componentes UI baseados em Radix UI
- **Tailwind CSS** - Framework CSS utilitário
- **React Router** - Roteamento para aplicações React
- **React Hook Form** - Gerenciamento de formulários
- **Zod** - Validação de schemas

## 🔧 Configuração do Supabase

Este projeto utiliza Supabase como backend. Você precisará:

1. Criar um projeto no [Supabase](https://supabase.com) (ou usar um existente)
2. Obter a URL do projeto e a chave pública (anon key)
3. Configurar essas credenciais no arquivo `.env`

### Setup Automático do Banco de Dados

**Método Rápido (Recomendado):**

1. Acesse: Supabase Dashboard > SQL Editor
2. Execute o arquivo: `supabase/migrations/00_SETUP_COMPLETO.sql`
3. Aguarde 1-2 minutos
4. Recarregue a aplicação

**Método Alternativo (Supabase CLI):**

```bash
# Instalar Supabase CLI
npm install -g supabase

# Linkar ao projeto
supabase link --project-ref seu-project-ref

# Aplicar migrations
supabase db push
```

**Validação:**

```bash
npm run db:setup
```

Para mais detalhes, consulte: `docs/SETUP_INICIAL.md`

As migrations do banco de dados estão localizadas em `supabase/migrations/` e podem ser aplicadas através do Supabase CLI ou pelo painel do Supabase.

## 📁 Estrutura do projeto

```
crewmate-cadre-main/
├── src/
│   ├── components/     # Componentes React reutilizáveis
│   ├── pages/          # Páginas da aplicação
│   ├── hooks/          # Custom hooks
│   ├── integrations/   # Integrações (Supabase)
│   └── lib/            # Utilitários
├── public/             # Arquivos estáticos
├── supabase/           # Configuração e migrations do Supabase
└── package.json        # Dependências do projeto
```

## 🐛 Solução de problemas

### Erro: "Cannot find module"
Execute `npm install` novamente para garantir que todas as dependências estão instaladas.

### Erro relacionado ao Supabase
Verifique se as variáveis de ambiente `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` estão configuradas corretamente no arquivo `.env`.

### Porta 8080 já está em uso
O servidor está configurado para rodar na porta 8080. Se essa porta estiver ocupada, você pode alterar no arquivo `vite.config.ts`.

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
