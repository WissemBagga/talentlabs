# Changelog TalentLab v3

## v3.0.1 — 20 avril 2026 (FIX login)

### 🐛 Bugs corrigés

#### Bug critique : Login échouait à cause du JWT
- **Cause** : `create_access_token(identity=user.id)` passait un `int` à Flask-JWT-Extended 4.6+
- **Fix** : converti en `str(user.id)` partout (auth.py, decorators.py)
- **Impact** : avant → tokens rejetés après login. Maintenant → login OK pour les 3 rôles.

#### Bug CORS : requêtes refusées depuis localhost
- **Cause** : config CORS ne couvrait que `http://localhost` sans port, `http://127.0.0.1` manquant
- **Fix** : ajout de tous les ports localhost courants (80, 3000, 5173) + 127.0.0.1
- **Fix** : ajout explicite `allow_headers` et `methods` pour éviter preflight OPTIONS qui échoue

#### Bug seed non-idempotent : password pas rafraîchi au redémarrage
- **Cause** : si le user existait déjà, le seed n'updatait pas son password depuis `.env`
- **Fix** : seed force maintenant `set_password()` même si l'user existe déjà
- **Impact** : tu peux changer `ADMIN_PASSWORD` dans `.env` et relancer `docker compose restart backend` pour que le changement prenne effet

#### Bug entrypoint : seed lancé avant Postgres prêt
- **Cause** : `sleep 5` puis `python seed.py` → Postgres pas encore prêt au premier boot
- **Fix** : boucle d'attente jusqu'à 60s avec `psycopg2.connect()` avant de seed

### ✅ Tests validés (20 avril 2026)

```
Test login Admin    : role=admin     ✓
Test login Fadhel   : role=supervisor ✓
Test login Wissem   : role=supervisor ✓
Test health check   : service=TalentLab API ✓
Test JWT token      : valide pour /auth/me ✓
```

### 📋 Comptes de test confirmés

```
Admin     : karim@talentlab.tn   / TalentLab2026!
Supervisor: fadhel@talentlab.tn  / Fadhel2026!
Supervisor: wissem@talentlab.tn  / Wissem2026!
```

---

## v3.0.0 — 20 avril 2026 (Release initiale)

### ✨ Stack
- Backend Flask 3 + SQLAlchemy 2 + PostgreSQL 15 + JWT
- Frontend React 18 + Vite 5 + TypeScript + Tailwind
- Docker Compose V2 + Nginx reverse proxy

### 📦 Contenu
- 27 fichiers backend Python
- 35 fichiers frontend TypeScript
- 8 blueprints API (40+ endpoints)
- 22 pages React (public, auth, subscriber, supervisor, admin)
- 16 domaines × 12 phases = 192 phases vides seedées
- 3 comptes seedés (admin + 2 superviseurs)
