#!/bin/bash
# Script de inicialização do banco de dados
# Executa todas as migrations necessárias

echo "🚀 Iniciando setup do banco de dados..."
echo "═══════════════════════════════════════════════════════"

# Verificar se Supabase CLI está instalado
if ! command -v supabase &> /dev/null; then
    echo "⚠️  Supabase CLI não encontrado."
    echo ""
    echo "Instale com:"
    echo "  npm install -g supabase"
    echo ""
    echo "Ou execute manualmente no Supabase Dashboard:"
    echo "  1. Acesse: Supabase Dashboard > SQL Editor"
    echo "  2. Execute: supabase/migrations/00_SETUP_COMPLETO.sql"
    exit 1
fi

# Verificar se está linkado a um projeto
if [ ! -f "supabase/.temp/project-ref" ]; then
    echo "⚠️  Projeto Supabase não linkado."
    echo ""
    echo "Execute:"
    echo "  supabase link --project-ref seu-project-ref"
    exit 1
fi

echo "📦 Aplicando migrations..."
supabase db push

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Migrations aplicadas com sucesso!"
    echo ""
    echo "Aguarde 1-2 minutos e recarregue a aplicação."
else
    echo ""
    echo "❌ Erro ao aplicar migrations."
    echo ""
    echo "Execute manualmente no Supabase Dashboard:"
    echo "  supabase/migrations/00_SETUP_COMPLETO.sql"
fi

