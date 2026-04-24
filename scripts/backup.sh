#!/bin/bash
# Backup de la base PostgreSQL TalentLab
set -e

BACKUP_DIR="./backups"
mkdir -p "$BACKUP_DIR"
DATE=$(date +%Y%m%d-%H%M%S)
FILE="$BACKUP_DIR/talentlab_db_$DATE.sql.gz"

docker compose exec -T db pg_dump -U talentlab talentlab_db | gzip > "$FILE"
echo "✅ Backup créé : $FILE"
ls -lh "$FILE"

# Garder seulement les 30 derniers
find "$BACKUP_DIR" -name "talentlab_db_*.sql.gz" -mtime +30 -delete
