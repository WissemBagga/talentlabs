#!/bin/sh
set -e

echo "============================================"
echo "🚀 TalentLab Backend - Démarrage"
echo "============================================"

# Attendre que la DB soit prête (max 60s)
echo "⏳ Attente PostgreSQL..."
for i in $(seq 1 30); do
  if python -c "import psycopg2; psycopg2.connect('$DATABASE_URL')" 2>/dev/null; then
    echo "✓ PostgreSQL prêt"
    break
  fi
  echo "  ...tentative $i/30"
  sleep 2
done

echo ""
echo "🗄️  Seed de la base..."
python seed.py || echo "⚠️  Seed a échoué (voir détail ci-dessus)"

echo ""
echo "============================================"
echo "🚀 Lancement Gunicorn sur port 5000"
echo "============================================"

# Dimensionnement scale cible (3000+ users, 500+ projets) :
# - 10 workers gthread × 8 threads = 80 requêtes simultanées par instance
# - timeout 120s (uploads PDF peuvent être lents)
# - graceful_timeout 30s pour les reloads
# - worker_connections 1000 (défaut gthread)
# Configurable via env : GUNICORN_WORKERS, GUNICORN_THREADS
WORKERS="${GUNICORN_WORKERS:-10}"
THREADS="${GUNICORN_THREADS:-8}"

exec gunicorn \
  --bind 0.0.0.0:5000 \
  --workers "$WORKERS" \
  --threads "$THREADS" \
  --worker-class gthread \
  --timeout 120 \
  --graceful-timeout 30 \
  --keep-alive 5 \
  --max-requests 2000 \
  --max-requests-jitter 100 \
  --access-logfile - \
  --error-logfile - \
  run:app
