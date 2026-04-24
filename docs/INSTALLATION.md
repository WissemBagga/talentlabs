# Guide d'installation TalentLab v3

## Option 1 — Démarrage rapide local (5 minutes)

### Prérequis
- Docker Desktop (Windows/Mac) ou Docker Engine (Linux)
- Docker Compose V2 (inclus dans Docker Desktop)

### Étapes
```bash
# 1. Extraire le ZIP
unzip talentlab-v3.zip
cd talentlab

# 2. Configurer les secrets
cp backend/.env.example backend/.env
# Éditer backend/.env :
#   - SECRET_KEY=<nouvelle random>
#   - JWT_SECRET_KEY=<nouvelle random différente>
#   - ADMIN_PASSWORD=<nouveau mot de passe fort>

# 3. Lancer tout
docker compose up -d --build

# 4. Attendre ~1 minute, puis ouvrir
# http://localhost
```

**C'est tout.** La DB est créée, seedée (16 domaines × 12 phases vides), les 3 comptes admin sont créés.

## Option 2 — Déploiement VPS OVH (production)

### Prérequis VPS
- Ubuntu 22.04 LTS ou plus récent
- 2 GB RAM minimum (4 GB recommandé)
- 20 GB disque
- Ports 80 et 443 ouverts

### Étapes complètes

```bash
# 1. SSH sur le VPS
ssh root@51.210.109.150

# 2. Installer Docker
curl -fsSL https://get.docker.com | sh
systemctl enable docker

# 3. Uploader le code
# Depuis ta machine locale :
scp talentlab-v3.zip root@51.210.109.150:/opt/

# Sur le VPS :
cd /opt
unzip talentlab-v3.zip
cd talentlab

# 4. Configurer secrets en production
nano backend/.env
# ⚠️  CHANGE ABSOLUMENT :
#    SECRET_KEY = $(openssl rand -hex 32)
#    JWT_SECRET_KEY = $(openssl rand -hex 32)
#    ADMIN_PASSWORD = un mot de passe fort

# 5. Lancer
./scripts/deploy.sh

# 6. Vérifier
docker compose ps
curl http://localhost/api/health
```

### Ajouter un domaine (talentlab.tn)

1. **DNS** : fais pointer `talentlab.tn` et `www.talentlab.tn` vers `51.210.109.150`

2. **SSL avec Certbot** :
```bash
# Arrêter nginx container temporairement
docker compose stop nginx

# Générer le certificat
docker run --rm -p 80:80 \
  -v /etc/letsencrypt:/etc/letsencrypt \
  certbot/certbot certonly --standalone \
  -d talentlab.tn -d www.talentlab.tn \
  --agree-tos -m fadhell.soudani@gmail.com --non-interactive

# Éditer nginx/talentlab.conf pour ajouter SSL (voir SSL_CONFIG.md)
# Redémarrer
docker compose up -d
```

3. **Renouvellement auto SSL** (cron) :
```bash
# Ajouter dans /etc/crontab
0 3 * * * root docker run --rm -v /etc/letsencrypt:/etc/letsencrypt -p 80:80 certbot/certbot renew --quiet && docker compose restart nginx
```

### Backup DB automatique

```bash
# Ajouter dans /etc/crontab
0 2 * * * root cd /opt/talentlab && ./scripts/backup.sh
```

## Après installation

### 1. Se connecter en tant qu'Admin
- URL : http://localhost (ou https://talentlab.tn)
- Email : `karim@talentlab.tn`
- Password : celui défini dans .env

### 2. Vérifier les 16 domaines
Dashboard Admin → Contenu → doit afficher les 16 domaines

### 3. Ajouter ton premier Superviseur
Dashboard Admin → Users → Ajouter utilisateur
- Rôle : `supervisor`
- Email + mot de passe
- Domaine principal

### 4. Le Superviseur remplit les phases
Connexion Superviseur → Dashboard → Voir son domaine → Remplir les 12 phases vides

### 5. Ajouter les premières offres
Dashboard Admin → Offres → "+ Ajouter une offre"

## Commandes utiles

```bash
# Voir les logs
docker compose logs -f

# Logs d'un service spécifique
docker compose logs -f backend

# Redémarrer un service
docker compose restart backend

# Entrer dans le container backend
docker compose exec backend bash

# Lancer un seed manuel
docker compose exec backend python seed.py

# Arrêter tout
docker compose down

# Arrêter ET supprimer la DB (⚠️ perte de données)
docker compose down -v

# Reconstruire après changement de code
docker compose build
docker compose up -d

# Stats des ressources
docker stats
```

## Troubleshooting

### "Port 80 already in use"
```bash
# Trouver qui utilise le port 80
sudo lsof -i :80
# Arrêter le service (souvent Apache/nginx système)
sudo systemctl stop apache2 nginx
```

### Backend ne démarre pas
```bash
docker compose logs backend
# Vérifier surtout que DATABASE_URL pointe vers "db" (pas localhost)
```

### "DB connection refused"
```bash
# Attendre que Postgres soit prêt
docker compose logs db
# Si nécessaire, redémarrer
docker compose restart backend
```

### Frontend montre page blanche
```bash
# Vérifier build frontend
docker compose logs frontend
# Vérifier que nginx proxy fonctionne
curl -I http://localhost/
```

## Support
WhatsApp Karim : +216 20 647 916
