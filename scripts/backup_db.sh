#!/bin/sh
# Backup quotidien de la DB PostgreSQL TalentLab.
# Usage (à lancer via cron sur le host OU via un conteneur dédié) :
#   ./backup_db.sh
#
# Variables d'environnement utilisées :
#   PGUSER (default: talentlab)
#   PGDATABASE (default: talentlab_db)
#   PGHOST (default: talentlab-db)
#   BACKUP_DIR (default: ./backups)
#   BACKUP_RETENTION_DAYS (default: 30)

set -e

PGUSER="${PGUSER:-talentlab}"
PGDATABASE="${PGDATABASE:-talentlab_db}"
PGHOST="${PGHOST:-talentlab-db}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION="${BACKUP_RETENTION_DAYS:-30}"

mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date -u +"%Y%m%d_%H%M%S")
FILE="$BACKUP_DIR/talentlab_${TIMESTAMP}.sql.gz"

echo "[backup] Dump -> $FILE"
docker exec "$PGHOST" pg_dump -U "$PGUSER" -d "$PGDATABASE" --no-owner --no-acl \
  | gzip -9 > "$FILE"

# Taille du backup
SIZE=$(du -h "$FILE" | cut -f1)
echo "[backup] ✓ $FILE ($SIZE)"

# Rotation : supprimer les backups > RETENTION jours
find "$BACKUP_DIR" -name 'talentlab_*.sql.gz' -type f -mtime +"$RETENTION" -delete 2>/dev/null || true
echo "[backup] Rotation : suppression > $RETENTION jours"

# Optionnel : upload vers S3 si configuré (décommenter)
# if [ -n "$S3_BUCKET" ]; then
#   aws s3 cp "$FILE" "s3://$S3_BUCKET/backups/talentlab/"
#   echo "[backup] ✓ Uploadé vers S3"
# fi
