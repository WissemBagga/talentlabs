-- Seed d'un projet de démo avec 2 pages explicatives + 3 screenshots
INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status, views_count, students_started, created_at, updated_at, screenshots)
VALUES (
  1, 1,
  'Audit de sécurité Web — OWASP Top 10',
  'Construis une app vulnérable volontairement, puis mène un audit complet.',
  'Ce projet te met dans les bottes d''un pentester junior. Tu construis une app vulnérable (XSS, SQLi, CSRF), puis tu rédiges le rapport d''audit pro.',
  '["Python","Flask","Burp Suite","OWASP ZAP","Docker"]',
  3, 30,
  'Ton premier audit pour un client bancaire fictif. Tu dois livrer le rapport en 2 semaines. Le client attend une analyse claire, des preuves techniques (screenshots, payloads), et des recommandations priorisées.',
  'published', 0, 0, NOW(), NOW(),
  '["https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800","https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800","https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800"]'
);

INSERT INTO explanation_pages (project_id, title, subtitle, slug, content, reading_time, emoji, "order", created_at, updated_at)
SELECT id, 'Comprendre OWASP Top 10', 'Guide débutant pour démarrer l''audit', 'comprendre-owasp-top-10',
E'# Comprendre OWASP Top 10\n\nLe **OWASP Top 10** est la liste des 10 failles web les plus critiques, mise à jour tous les 3-4 ans par la communauté OWASP.\n\n## Les 10 catégories\n\n1. **A01 - Broken Access Control** — contrôle d''accès défaillant\n2. **A02 - Cryptographic Failures** — faiblesses crypto\n3. **A03 - Injection** — SQLi, commandes, NoSQLi\n4. **A04 - Insecure Design**\n5. **A05 - Security Misconfiguration**\n6. **A06 - Vulnerable Components**\n7. **A07 - Identification & Auth Failures**\n8. **A08 - Software & Data Integrity**\n9. **A09 - Logging Failures**\n10. **A10 - Server-Side Request Forgery**\n\n## Pourquoi ce classement ?\n\n> Il s''appuie sur des **millions d''applications** testées, ce qui en fait la référence du secteur.\n\n## Code d''exemple\n\n```python\n# Mauvais (SQL injection possible)\nquery = f"SELECT * FROM users WHERE email = ''{email}''"\n\n# Bon (paramétré)\nquery = "SELECT * FROM users WHERE email = %s"\ncur.execute(query, (email,))\n```\n\n## Ressources\n\n- [Site officiel OWASP](https://owasp.org/Top10/)\n- PDF cheat sheet à télécharger\n- Vidéo explicative (30 min)',
5, E'\U0001F6E1', 1, NOW(), NOW()
FROM projets WHERE title LIKE 'Audit de sécurité Web%' LIMIT 1;

INSERT INTO explanation_pages (project_id, title, subtitle, slug, content, reading_time, emoji, "order", created_at, updated_at)
SELECT id, 'Méthodologie d''un rapport de pentest', 'Structure attendue par les clients pros', 'methodologie-rapport-pentest',
E'# Méthodologie d''un rapport de pentest\n\nUn bon rapport fait la différence entre un **pentester junior** et un **consultant qu''on rappelle**.\n\n## Structure type\n\n| Section | Longueur | Public |\n|---|---|---|\n| Résumé exécutif | 1 page | Management |\n| Portée | 1-2 pages | Tech lead |\n| Méthodologie | 2-3 pages | Équipe sécu |\n| Findings | 5-20 pages | Devs + sécu |\n| Recommandations | 2-3 pages | Tous |\n\n## Règles d''or\n\n- Toujours **preuves techniques** (screenshots, payloads)\n- **Priorité explicite** : Critique / Haute / Moyenne / Basse\n- **Remédiation concrète** avec snippets de code\n- Pas de jargon inutile\n\n### Exemple de finding\n\n```\nID : CVE-INT-2026-001\nTitre : Injection SQL dans /api/login\nSévérité : Critique\nImpact : RCE + vol de toute la base\nReproduction : [payload exacte]\nRemédiation : requêtes paramétrées (voir code)\n```\n\n> **À retenir :** un rapport bien structuré est souvent **re-lu dans 6 mois** — écris pour le futur toi.',
8, E'\U0001F4DD', 2, NOW(), NOW()
FROM projets WHERE title LIKE 'Audit de sécurité Web%' LIMIT 1;
