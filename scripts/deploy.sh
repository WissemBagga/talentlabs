#!/bin/bash
# TalentLab v3 — Script de déploiement VPS OVH
set -e

echo "🚀 Déploiement TalentLab v3"
echo "=========================="

# Vérifier Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé. Installation..."
    curl -fsSL https://get.docker.com | sh
fi

if ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose V2 requis"
    exit 1
fi

# Vérifier .env
if [ ! -f backend/.env ]; then
    echo "⚠️  backend/.env manquant. Copie depuis .env.example"
    cp backend/.env.example backend/.env
    echo "📝 Édite backend/.env pour définir SECRET_KEY + JWT_SECRET_KEY + ADMIN_PASSWORD"
    echo "   Puis relance ce script."
    exit 1
fi

echo "🔨 Build des containers..."
docker compose build

echo "🗄️  Démarrage de la DB..."
docker compose up -d db
sleep 10

echo "🚀 Démarrage du backend + frontend + nginx..."
docker compose up -d backend frontend nginx

echo ""
echo "⏳ Attente que tout soit prêt..."
sleep 15

echo ""
echo "✅ Vérification..."
curl -sf http://localhost/api/health && echo " Backend OK" || echo " ❌ Backend KO"

echo ""
echo "🎉 TalentLab v3 déployé !"
echo ""
echo "Accès : http://localhost"
echo "Admin : karim@talentlab.tn"
echo ""
echo "Commandes utiles :"
echo "  docker compose logs -f        # Voir les logs"
echo "  docker compose ps             # État des containers"
echo "  docker compose restart        # Redémarrer"
echo "  docker compose down           # Arrêter"
echo "  docker compose down -v        # Arrêter + supprimer DB (⚠️ perte données)"
