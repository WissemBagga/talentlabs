#!/bin/bash
# Diagnostic TalentLab v3
# Usage: ./scripts/diagnostic.sh

echo "========================================"
echo "🔍 Diagnostic TalentLab v3"
echo "========================================"
echo ""

# 1. Docker
echo "=== 1. Docker ==="
if command -v docker &> /dev/null; then
    echo "✓ Docker installé : $(docker --version)"
else
    echo "❌ Docker NON installé"
    exit 1
fi

if docker compose version &> /dev/null; then
    echo "✓ Docker Compose V2 : $(docker compose version)"
else
    echo "❌ Docker Compose V2 manquant"
    exit 1
fi

# 2. Containers
echo ""
echo "=== 2. Containers ==="
docker compose ps 2>&1 || echo "❌ docker compose pas exécuté ici"

# 3. Health check API
echo ""
echo "=== 3. API Health ==="
HEALTH=$(curl -s -w "%{http_code}" -o /tmp/health.json http://localhost/api/health 2>&1)
if [ "$HEALTH" = "200" ]; then
    echo "✓ API répond"
    cat /tmp/health.json
else
    echo "❌ API ne répond pas (HTTP $HEALTH)"
fi

# 4. Test domaines
echo ""
echo "=== 4. Liste des 16 domaines ==="
DOMAINS=$(curl -s http://localhost/api/domains 2>&1)
echo "$DOMAINS" | python3 -c "import json,sys; d=json.load(sys.stdin); print(f'✓ {len(d[\"domains\"])} domaines trouvés')" 2>/dev/null || echo "❌ Pas de domaines"

# 5. Test login admin
echo ""
echo "=== 5. Test login ==="
echo "  → Admin (karim@talentlab.tn)"
ADMIN=$(curl -s -X POST http://localhost/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"karim@talentlab.tn","password":"TalentLab2026!"}')
echo "$ADMIN" | python3 -c "import json,sys; d=json.load(sys.stdin); print('  ✓ role:', d.get('user',{}).get('role', '❌ FAIL'))" 2>/dev/null || echo "  ❌ Login admin échoué"

echo "  → Superviseur (fadhel@talentlab.tn)"
FADHEL=$(curl -s -X POST http://localhost/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"fadhel@talentlab.tn","password":"Fadhel2026!"}')
echo "$FADHEL" | python3 -c "import json,sys; d=json.load(sys.stdin); print('  ✓ role:', d.get('user',{}).get('role', '❌ FAIL'))" 2>/dev/null || echo "  ❌ Login fadhel échoué"

echo "  → Superviseur (wissem@talentlab.tn)"
WISSEM=$(curl -s -X POST http://localhost/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"wissem@talentlab.tn","password":"Wissem2026!"}')
echo "$WISSEM" | python3 -c "import json,sys; d=json.load(sys.stdin); print('  ✓ role:', d.get('user',{}).get('role', '❌ FAIL'))" 2>/dev/null || echo "  ❌ Login wissem échoué"

# 6. Test Frontend
echo ""
echo "=== 6. Frontend ==="
FRONT=$(curl -s -w "%{http_code}" -o /tmp/front.html http://localhost/ 2>&1)
if [ "$FRONT" = "200" ]; then
    echo "✓ Frontend répond"
    grep -q "TalentLab" /tmp/front.html && echo "✓ HTML contient TalentLab" || echo "⚠️  Pas de TalentLab dans l'HTML"
else
    echo "❌ Frontend ne répond pas (HTTP $FRONT)"
fi

# 7. Résumé
echo ""
echo "========================================"
echo "📋 Résumé"
echo "========================================"
echo "Si tous les tests sont ✓ → Ouvre http://localhost dans ton navigateur"
echo "Et connecte-toi avec :"
echo "  karim@talentlab.tn / TalentLab2026!"
echo ""
echo "Logs en cas de problème :"
echo "  docker compose logs backend"
echo "  docker compose logs nginx"
