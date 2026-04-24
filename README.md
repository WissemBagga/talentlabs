# TalentLab v3.0.1

Plateforme SaaS tunisienne pour étudiants IT. **100% Docker · React + Vite · Flask API · PostgreSQL.**

> 🔧 **v3.0.1** : fix login JWT + CORS + seed idempotent (voir CHANGELOG.md)

## ⚡ Vérification rapide après démarrage

```bash
# Lance le diagnostic (teste API + login + domaines)
./scripts/diagnostic.sh
```

Tu dois voir :
```
✓ Docker installé
✓ API répond
✓ 16 domaines trouvés
✓ role: admin       ← login Karim
✓ role: supervisor  ← login Fadhel
✓ role: supervisor  ← login Wissem
✓ Frontend répond
```

## Stack
- **Frontend** : React 18 + Vite 5 + TypeScript + TailwindCSS + React Router 6 + TanStack Query + Zustand
- **Backend** : Flask 3 + SQLAlchemy 2 + Flask-JWT-Extended + PostgreSQL 15
- **DevOps** : Docker Compose + Nginx reverse proxy
- **Design** : Style officiel TalentLab (cards blanches carrées, emoji 42px, chiffres bleu #2563EB)

## Structure
```
talentlab/
├── backend/                Flask API (26 fichiers Python)
│   ├── app/
│   │   ├── models/         7 modèles SQLAlchemy
│   │   ├── routes/         8 blueprints (auth, domains, phases, projects, offers, cv, admin, public)
│   │   └── utils/
│   ├── seed.py             16 domaines × 12 phases vides + admins seed
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/               React + Vite (30+ composants)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── public/     Landing, About, Domains, Community, FinancialAid, DomainDetail
│   │   │   ├── auth/       Login, Register
│   │   │   ├── subscriber/ Dashboard, DomainView, PhaseView, ProjectView, Offers, CVPage, Profile
│   │   │   ├── supervisor/ Dashboard, CVReview
│   │   │   └── admin/      Dashboard, Users, Content, Offers
│   │   ├── api/            axios client + endpoints
│   │   ├── store/          Zustand auth store
│   │   └── types/          TypeScript types
│   └── Dockerfile
├── nginx/                  Reverse proxy config
└── docker-compose.yml
```

## Démarrage local (Docker)

```bash
# 1. Aller dans le dossier
cd talentlab

# 2. Copier les variables
cp backend/.env.example backend/.env
# Éditer backend/.env et changer SECRET_KEY + JWT_SECRET_KEY + ADMIN_PASSWORD

# 3. Build + start
docker compose up -d --build

# 4. Vérifier les logs
docker compose logs -f backend
```

Accès :
- **Application** : http://localhost
- **API health** : http://localhost/api/health

## Comptes seedés

| Rôle | Email | Password |
|---|---|---|
| Admin (Karim) | karim@talentlab.tn | TalentLab2026! |
| Superviseur | fadhel@talentlab.tn | Fadhel2026! |
| Superviseur | wissem@talentlab.tn | Wissem2026! |

**Change ces mots de passe immédiatement en production.**

## Seed par défaut
- **16 domaines** avec leur icône emoji et stack
- **12 phases vides par domaine** = 192 phases à remplir
- **3 domaines actifs** (Cyber, Data IA, Dev Web, Agents IA)
- **12 domaines en recrutement** (Mobile, Cloud, etc.)
- **0 projet** → à ajouter via interface Superviseur ou Admin

## Déploiement sur VPS OVH (51.210.109.150)

```bash
# 1. SSH sur le VPS
ssh root@51.210.109.150

# 2. Installer Docker si besoin
curl -fsSL https://get.docker.com | sh

# 3. Cloner/uploader le projet
cd /opt
# upload talentlab.zip puis unzip

# 4. Configurer .env
cd /opt/talentlab
vim backend/.env  # secrets en prod

# 5. Lancer
docker compose up -d --build

# 6. Vérifier
docker compose ps
curl http://localhost/api/health
```

### Ajouter SSL avec Certbot

```bash
docker run --rm -v /etc/letsencrypt:/etc/letsencrypt \
  -v /var/lib/letsencrypt:/var/lib/letsencrypt \
  -p 80:80 \
  certbot/certbot certonly --standalone -d talentlab.tn -d www.talentlab.tn
```

Puis éditer `nginx/talentlab.conf` pour ajouter SSL sur le port 443.

## API Endpoints (principaux)

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PATCH /api/auth/me`

### Domains
- `GET /api/domains` — liste 16 domaines
- `GET /api/domains/:slug` — domaine + phases

### Phases (superviseur)
- `GET /api/phases/:id`
- `POST /api/phases` — ajouter phase
- `PATCH /api/phases/:id` — modifier
- `DELETE /api/phases/:id` — supprimer
- `POST /api/phases/reorder` — drag & drop
- `POST /api/phases/:id/certifications|youtube|labs`

### Projects
- `GET /api/projects/:id`
- `POST /api/projects`
- `POST /api/projects/:id/upload-pdf|upload-zip|upload-video`

### Offers
- `GET /api/offers`
- `POST /api/offers` (admin)
- `POST /api/offers/:id/applied`

### CV
- `POST /api/cv/upload`
- `GET /api/cv/to-review` (superviseur)
- `POST /api/cv/:id/feedback`
- `GET /api/cv/examples`

### Admin
- `GET /api/admin/stats`
- `GET /api/admin/users`
- `POST /api/admin/users/:id/activate` — active abonnement 30j

## Utilisation

### Abonné
1. Inscription avec domaine principal
2. Exploration des 16 domaines
3. Upload CV → feedback Superviseur sous 72h
4. Consultation offres → postulation par email direct

### Superviseur (1 par domaine)
1. Ajouter/supprimer phases de son domaine
2. Ajouter projets (titre, stack, difficulté, texte long)
3. Uploader PDF/ZIP/vidéo par projet
4. Commenter CV sous 72h

### Admin (Karim)
1. Dashboard stats (users, revenus, CV, offres)
2. Activer abonnements après paiement D17
3. Gérer users (créer/modifier/désactiver)
4. Ajouter offres d'emploi

## Design tokens
- Fond : `#F8F9FA`
- Card : `#FFFFFF` · border `1px #E5E7EB` · radius `12px` · padding `22px`
- Titre : `16px / font-weight 600 / #0A0A0A`
- Chiffres actions : `14px / 500 / #2563EB`
- Emoji : `42px` pour cards principales, `32px` sous-cards, `56px` hero

## Contact
- WhatsApp : +216 20 647 916
- Email : fadhell.soudani@gmail.com
- LinkedIn : linkedin.com/in/fadhel-soudani-961001366
