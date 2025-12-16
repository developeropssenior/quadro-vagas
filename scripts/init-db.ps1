# Script PowerShell para inicialização do banco de dados
# Executa todas as migrations necessárias

Write-Host "🚀 Iniciando setup do banco de dados..." -ForegroundColor Blue
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Blue

# Verificar se Supabase CLI está instalado
$supabaseInstalled = Get-Command supabase -ErrorAction SilentlyContinue

if (-not $supabaseInstalled) {
    Write-Host "⚠️  Supabase CLI não encontrado." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Instale com:" -ForegroundColor Yellow
    Write-Host "  npm install -g supabase" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Ou execute manualmente no Supabase Dashboard:" -ForegroundColor Yellow
    Write-Host "  1. Acesse: Supabase Dashboard > SQL Editor" -ForegroundColor Cyan
    Write-Host "  2. Execute: supabase/migrations/00_SETUP_COMPLETO.sql" -ForegroundColor Cyan
    exit 1
}

# Verificar se está linkado a um projeto
if (-not (Test-Path "supabase\.temp\project-ref")) {
    Write-Host "⚠️  Projeto Supabase não linkado." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Execute:" -ForegroundColor Yellow
    Write-Host "  supabase link --project-ref seu-project-ref" -ForegroundColor Cyan
    exit 1
}

Write-Host "📦 Aplicando migrations..." -ForegroundColor Blue
supabase db push

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Migrations aplicadas com sucesso!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Aguarde 1-2 minutos e recarregue a aplicação." -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "❌ Erro ao aplicar migrations." -ForegroundColor Red
    Write-Host ""
    Write-Host "Execute manualmente no Supabase Dashboard:" -ForegroundColor Yellow
    Write-Host "  supabase/migrations/00_SETUP_COMPLETO.sql" -ForegroundColor Cyan
}

