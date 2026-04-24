# 📋 TalentLab v3 — Rapport de tests

_Généré le 2026-04-20 21:16:57_

_Base URL : http://localhost:5555_

---
## 🔵 SECTION 1 — SEED & DÉMARRAGE

### TEST 1.1 : Seed de la DB
```
Commande : python seed.py
Output :
✓ Admin créé : karim@talentlab.tn
✓ 16 domaines créés
✓ 192 phases vides créées
✓ Superviseur Fadhel créé
✓ Superviseur Wissem créé

✅ Seed terminé.
   Admin   : karim@talentlab.tn / TalentLab2026!
   Fadhel  : fadhel@talentlab.tn / Fadhel2026!
   Wissem  : wissem@talentlab.tn / Wissem2026!

```

**Résultat : ✅ PASS**

### TEST 1.2 : Seed idempotent (2e lancement)
```
Commande : python seed.py (2e fois)
• Admin existe — password rafraîchi : karim@talentlab.tn
✓ 0 domaines créés
✓ 0 phases vides créées
• Fadhel existe — password rafraîchi
• Wissem existe — password rafraîchi

✅ Seed terminé.
   Admin   : karim@talentlab.tn / TalentLab2026!
   Fadhel  : fadhel@talentlab.tn / Fadhel2026!
   Wissem  : wissem@talentlab.tn / Wissem2026!

```

**Résultat : ✅ PASS**

### TEST 1.3 : Démarrage Flask sur port 5555
```
Commande : python -c 'from app import create_app; app=create_app(); app.run(port=5555)'
Flask lancé en background (PID: 91)
```

---
## 🟢 SECTION 2 — HEALTH CHECKS


### TEST : 2.1 - Health check API
```
Expected status : 200
Actual status   : 200
Response body   : {"service": "TalentLab API", "status": "ok"}
```
✓ Check passed: service key
✓ Check passed: status ok

**Résultat : ✅ PASS**

---
## 🔑 SECTION 3 — AUTHENTIFICATION


### TEST : 3.1 - Login Admin Karim
```
Expected status : 200
Actual status   : 200
Response body   : {"access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTc3NjcxOTgyOCwianRpIjoiMmVjM2FlZjYtNWQ2Mi00ZDVmLWFlMmUtNzUxZDc0YzkwZGNkIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjEiLCJuYmYiOjE3NzY3MTk4MjgsImNzcmYiOiI0NmQ1NTE3NS0wNzExLTQ2NzktOWQ1MS1jMjA3MmE0NmEyOGIiLCJleHAiOjE3NzY3MjM0Mjh9.UrOICRnO0yb-IZqZE5yq3jGPBfuCsaytfFEf82hIUyA", "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
```
✓ Check passed: role admin
✓ Check passed: has access_token
✓ Check passed: has refresh_token

**Résultat : ✅ PASS**

### TEST : 3.2 - Login Superviseur Fadhel
```
Expected status : 200
Actual status   : 200
Response body   : {"access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTc3NjcxOTgyOCwianRpIjoiOWUzMmFlOWQtMTlhZS00NTY1LWFkNjYtODkxZDJjMDUyNjg3IiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIiLCJuYmYiOjE3NzY3MTk4MjgsImNzcmYiOiIwNWRjYzk4Yi04YTdjLTQ0NTctYjUyNi05NTQxNDJhYzQ4ZGUiLCJleHAiOjE3NzY3MjM0Mjh9.Qrmi83yye_miLIZj4GuOaiy6z5Qj9QmwtlOA-ZXENSY", "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
```
✓ Check passed: role supervisor

**Résultat : ✅ PASS**

### TEST : 3.3 - Login Superviseur Wissem
```
Expected status : 200
Actual status   : 200
Response body   : {"access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTc3NjcxOTgyOCwianRpIjoiNTBlNzFiNTMtMTMyMy00MTliLTk3NWEtYWI1NjUwM2E4NzM1IiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjMiLCJuYmYiOjE3NzY3MTk4MjgsImNzcmYiOiIxNjQ3NmEzYi04ZjM4LTQzZDItYjUzMC1iYzc3NjQyODM4OGQiLCJleHAiOjE3NzY3MjM0Mjh9.-Zd4mtc8sipXGdqIEO7hQjZC83ulPP8TymoArCMg11c", "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
```
✓ Check passed: role supervisor

**Résultat : ✅ PASS**

### TEST : 3.4 - /auth/me avec token admin
```
Expected status : 200
Actual status   : 200
Response body   : {"user": {"active": true, "avatar_url": null, "bio": "Fondateur TalentLab · Agents IA · Cybersécurité", "city": null, "created_at": "2026-04-20T21:17:00.602517", "email": "karim@talentlab.tn", "first_name": "Karim", "full_name": "Karim Soudani", "github_url": null, "id": 1, "last_name": "Soudani", "linkedin_url": null, "main_domain": null, "main_domain_id": null, "phone": null, "public_profile": t
```
✓ Check passed: email correct
✓ Check passed: role correct

**Résultat : ✅ PASS**

### TEST : 3.5 - /auth/refresh
```
Expected status : 200
Actual status   : 200
Response body   : {"access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTc3NjcxOTgyOCwianRpIjoiMGEzMjJkYTktM2QwYi00NTE3LThhZjctNjJkYjAyZTRlZDE1IiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjEiLCJuYmYiOjE3NzY3MTk4MjgsImNzcmYiOiIzMzhmZTg0My1kYjFkLTRmYWItOWE2Zi00NDQ2YTJlNmFlZTIiLCJleHAiOjE3NzY3MjM0Mjh9.XDYY3JVRP0h6OtEPGuxJGfbxESX4t7kmGZnYrxxlDfc"}
```
✓ Check passed: new access_token

**Résultat : ✅ PASS**

### TEST : 3.6 - Register nouveau subscriber
```
Expected status : 201
Actual status   : 201
Response body   : {"access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTc3NjcxOTgyOSwianRpIjoiNjAwZTJhNmEtMTBhYS00NmNkLWE0YTEtMmE2YWVmMzY3MGMyIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjQiLCJuYmYiOjE3NzY3MTk4MjksImNzcmYiOiI3MGUzYmNkZi0wODg4LTQ2YWItODBlNS04ZjVjMjgyYWY4MWIiLCJleHAiOjE3NzY3MjM0Mjl9.ZrbnTrVO8cN0-xCfeSun_GAD6C_ZpAdi6FOwNF90BeY", "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
```
✓ Check passed: role subscriber
✓ Check passed: has tokens

**Résultat : ✅ PASS**

---
## 🛡️  SECTION 4 — AUTORISATIONS (RBAC)


### TEST : 4.1 - Subscriber sur /admin/stats → 403
```
Expected status : 403
Actual status   : 403
Response body   : {"error": "Forbidden — insufficient role"}
```

**Résultat : ✅ PASS**

### TEST : 4.2 - Superviseur sur /admin/stats → 403
```
Expected status : 403
Actual status   : 403
Response body   : {"error": "Forbidden — insufficient role"}
```

**Résultat : ✅ PASS**

### TEST : 4.3 - Admin sur /admin/stats → 200
```
Expected status : 200
Actual status   : 200
Response body   : {"business": {"active_offers": 0, "pending_cvs": 0, "revenue_month_tnd": 0}, "content": {"domains": 16, "phases": 192, "projects": 0, "published_projects": 0}, "users": {"active_subs": 0, "new_week": 4, "pending": 1, "subscribers": 1, "supervisors": 2, "total": 4}}
```
✓ Check passed: users data
✓ Check passed: content data
✓ Check passed: business data

**Résultat : ✅ PASS**

### TEST : 4.4 - Requête sans token → 401
```
Expected status : 401
Actual status   : 401
Response body   : {"error": "Authorization required"}
```

**Résultat : ✅ PASS**

### TEST : 4.5 - Token invalide → 401 ou 422
```
Expected status : 401
Actual status   : 401
Response body   : {"error": "Invalid token"}
```

**Résultat : ✅ PASS**

---
## 📊 SECTION 5 — ENDPOINTS MÉTIER


### TEST : 5.1 - GET /api/domains (public) → 16 domaines
```
Expected status : 200
Actual status   : 200
Response body   : {"domains": [{"active": true, "description": null, "icon": "🛡️", "id": 1, "members_count": 0, "name": "Cybersécurité", "phases_count": 12, "position": 1, "projects_count": 0, "slug": "cybersecurite", "stack": "Pentest · SOC · Red/Blue Team · GRC", "status": "active", "supervisor_id": 2, "supervisor_name": "Fadhel Soudani"}, {"active": true, "description": null, "icon": "📊", "id": 2, "members_count
```
✓ Check passed: 16 domaines
✓ Check passed: a Cybersécurité
✓ Check passed: a Agents IA

**Résultat : ✅ PASS**

### TEST : 5.2 - GET /api/domains/cybersecurite → 12 phases
```
Expected status : 200
Actual status   : 200
Response body   : {"domain": {"active": true, "description": null, "icon": "🛡️", "id": 1, "members_count": 0, "name": "Cybersécurité", "phases_count": 12, "position": 1, "projects_count": 0, "slug": "cybersecurite", "stack": "Pentest · SOC · Red/Blue Team · GRC", "status": "active", "supervisor_id": 2, "supervisor_name": "Fadhel Soudani"}, "phases": [{"certifications_count": 0, "description": null, "domain_id": 1, 
```
✓ Check passed: domain présent
✓ Check passed: 12 phases
✓ Check passed: phases ordonnées

**Résultat : ✅ PASS**

### TEST : 5.3 - GET /api/domains/inexistant → 404
```
Expected status : 404
Actual status   : 404
Response body   : {"error": "Domaine introuvable"}
```

**Résultat : ✅ PASS**

### TEST : 5.4 - /api/admin/stats → données cohérentes
```
Expected status : 200
Actual status   : 200
Response body   : {"business": {"active_offers": 0, "pending_cvs": 0, "revenue_month_tnd": 0}, "content": {"domains": 16, "phases": 192, "projects": 0, "published_projects": 0}, "users": {"active_subs": 0, "new_week": 4, "pending": 1, "subscribers": 1, "supervisors": 2, "total": 4}}
```
✓ Check passed: domains=16
✓ Check passed: phases=192
✓ Check passed: users >= 4

**Résultat : ✅ PASS**

### TEST : 5.5 - GET /api/offers (vide au seed)
```
Expected status : 200
Actual status   : 200
Response body   : {"offers": []}
```
✓ Check passed: liste présente

**Résultat : ✅ PASS**

### TEST : 5.6 - POST /api/offers (admin crée offre)
```
Expected status : 201
Actual status   : 201
Response body   : {"offer": {"active": true, "applications_count": 0, "closing_date": null, "company": "BIAT", "competencies": [], "contact_email": "rh@biat.tn", "contact_name": "Mme Aida", "contact_title": null, "created_at": "2026-04-20T21:17:09.733328", "description": "Stage sur la mise en place d'un SOC", "domain": null, "domain_id": null, "duration": "6 mois", "email_body_template": null, "email_subject_templa
```
✓ Check passed: offer créée

**Résultat : ✅ PASS**

### TEST : 5.7 - Subscriber crée offre → 403
```
Expected status : 403
Actual status   : 403
Response body   : {"error": "Forbidden — insufficient role"}
```

**Résultat : ✅ PASS**

### TEST : 5.8 - Admin supprime offre
```
Expected status : 200
Actual status   : 200
Response body   : {"ok": true}
```

**Résultat : ✅ PASS**

---
## ⚠️  SECTION 6 — EDGE CASES


### TEST : 6.1 - Login mauvais password → 401
```
Expected status : 401
Actual status   : 401
Response body   : {"error": "Email ou mot de passe incorrect"}
```
✓ Check passed: message error

**Résultat : ✅ PASS**

### TEST : 6.2 - Register email déjà utilisé → 409
```
Expected status : 409
Actual status   : 409
Response body   : {"error": "Cet email est déjà utilisé"}
```

**Résultat : ✅ PASS**

### TEST : 6.3 - Register password court → 400
```
Expected status : 400
Actual status   : 400
Response body   : {"error": "Mot de passe min 8 caractères"}
```

**Résultat : ✅ PASS**

### TEST : 6.4 - Register sans email → 400
```
Expected status : 400
Actual status   : 400
Response body   : {"error": "Email et mot de passe requis"}
```

**Résultat : ✅ PASS**

---
## 🎨 SECTION 7 — FRONTEND BUILD

### TEST 7.1 : TypeScript compilation
```
Commande : npx tsc --noEmit -p .
Return code : 0
```

**Résultat : ✅ PASS**

---
## 🏁 FIN DES TESTS
