# TalentLab v3 — Diagnostic Windows PowerShell
# Usage : .\scripts\diagnostic.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Diagnostic TalentLab v3" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Continue"

# 1. Docker
Write-Host "[1] Docker" -ForegroundColor Yellow
try {
    $dockerVersion = docker --version
    Write-Host "  OK Docker : $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "  FAIL Docker non installe" -ForegroundColor Red
    exit 1
}

try {
    $composeVersion = docker compose version
    Write-Host "  OK Compose : $composeVersion" -ForegroundColor Green
} catch {
    Write-Host "  FAIL Docker Compose V2 manquant" -ForegroundColor Red
    exit 1
}

# 2. Containers
Write-Host ""
Write-Host "[2] Containers" -ForegroundColor Yellow
docker compose ps

# 3. Health check
Write-Host ""
Write-Host "[3] API Health" -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost/api/health" -TimeoutSec 10
    Write-Host "  OK API repond : $($health.service) / $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "  FAIL API ne repond pas" -ForegroundColor Red
    Write-Host "  Details : $_" -ForegroundColor DarkRed
}

# 4. Domaines
Write-Host ""
Write-Host "[4] Liste domaines" -ForegroundColor Yellow
try {
    $domains = Invoke-RestMethod -Uri "http://localhost/api/domains" -TimeoutSec 10
    $count = $domains.domains.Count
    if ($count -eq 16) {
        Write-Host "  OK $count domaines trouves" -ForegroundColor Green
    } else {
        Write-Host "  WARN $count domaines (attendu : 16)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  FAIL : $_" -ForegroundColor Red
}

# 5. Login Admin
Write-Host ""
Write-Host "[5] Login Admin Karim" -ForegroundColor Yellow
$body = @{
    email = "karim@talentlab.tn"
    password = "TalentLab2026!"
} | ConvertTo-Json

try {
    $resp = Invoke-RestMethod -Uri "http://localhost/api/auth/login" -Method Post -Body $body -ContentType "application/json" -TimeoutSec 10
    if ($resp.user.role -eq "admin") {
        Write-Host "  OK Login Admin : role=$($resp.user.role)" -ForegroundColor Green
    } else {
        Write-Host "  FAIL role=$($resp.user.role)" -ForegroundColor Red
    }
} catch {
    Write-Host "  FAIL Login : $_" -ForegroundColor Red
}

# 6. Login Fadhel
Write-Host ""
Write-Host "[6] Login Superviseur Fadhel" -ForegroundColor Yellow
$body = @{
    email = "fadhel@talentlab.tn"
    password = "Fadhel2026!"
} | ConvertTo-Json

try {
    $resp = Invoke-RestMethod -Uri "http://localhost/api/auth/login" -Method Post -Body $body -ContentType "application/json" -TimeoutSec 10
    Write-Host "  OK Login Fadhel : role=$($resp.user.role)" -ForegroundColor Green
} catch {
    Write-Host "  FAIL : $_" -ForegroundColor Red
}

# 7. Login Wissem
Write-Host ""
Write-Host "[7] Login Superviseur Wissem" -ForegroundColor Yellow
$body = @{
    email = "wissem@talentlab.tn"
    password = "Wissem2026!"
} | ConvertTo-Json

try {
    $resp = Invoke-RestMethod -Uri "http://localhost/api/auth/login" -Method Post -Body $body -ContentType "application/json" -TimeoutSec 10
    Write-Host "  OK Login Wissem : role=$($resp.user.role)" -ForegroundColor Green
} catch {
    Write-Host "  FAIL : $_" -ForegroundColor Red
}

# 8. Frontend
Write-Host ""
Write-Host "[8] Frontend" -ForegroundColor Yellow
try {
    $front = Invoke-WebRequest -Uri "http://localhost/" -TimeoutSec 10 -UseBasicParsing
    if ($front.StatusCode -eq 200) {
        if ($front.Content -match "TalentLab") {
            Write-Host "  OK Frontend charge (TalentLab detecte)" -ForegroundColor Green
        } else {
            Write-Host "  WARN Frontend charge mais sans TalentLab" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "  FAIL : $_" -ForegroundColor Red
}

# Resume
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Resume" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Si tous les tests sont OK :" -ForegroundColor Green
Write-Host "  -> Ouvre http://localhost dans ton navigateur"
Write-Host "  -> Connecte-toi avec :"
Write-Host "     karim@talentlab.tn / TalentLab2026!"
Write-Host ""
Write-Host "Si erreurs, logs :" -ForegroundColor Yellow
Write-Host "  docker compose logs backend"
Write-Host "  docker compose logs nginx"
