-- Ajouter les phases 13, 14, 15 pour atteindre les 15 phases de la roadmap Fadhel

-- Phase 13 : GRC (PH12 de la roadmap)
INSERT INTO phases (domain_id, position, emoji, title, subtitle, description, duration_hours, status, created_at, updated_at)
VALUES (
  1, 13, '📋',
  'GRC — Gouvernance, Risques & Conformité',
  '40% du travail d''un ingénieur cyber · Parallèle dès PH1',
  E'Sans GRC, tu es technicien, pas ingénieur. Phase parallèle à suivre dès le début.\n\n**ISO 27001** : comprendre structure (clauses 4-10), écrire PSSI complète, analyse de risques ISO 27005 (EBIOS RM), rédiger SOA, simuler audit interne, mettre en place SMSI.\n\n**NIST Cybersecurity Framework** : NIST CSF 2.0 (6 fonctions), NIST SP 800-53 (20 familles), NIST AI RMF, mapper infra réelle sur NIST CSF.\n\n**Réglementations** : RGPD/GDPR, NIS2 Directive (EU 2024), PCI-DSS v4.0, SOC 2 Type II, EU AI Act.\n\n**Analyse de risques** : EBIOS Risk Manager (5 analyses), FAIR, Threat modeling STRIDE (5 apps), PASTA (3 systèmes), Risk register.\n\n**Certifs visées** : ISO 27001 Lead Implementer + Lead Auditor (PECB/BSI), CompTIA Security+, CISM (ISACA), CRISC (ISACA), NIST CSF self-assessment.\n\n**Livrables** : 8 projets dont AI Compliance Autopilot (scan infra → mappe ISO/NIST/NIS2/SOC2 → détecte gaps ML), AI Architecture Generator (LLM → archi sécurisée complète + diagrammes + FW rules + IAM + PKI + DR plan), Continuous Security Posture AI, NIS2 Compliance Dashboard, Adaptive Security Training Platform, AI Risk Quantification Engine (FAIR + Monte Carlo), Automated Board Report Generator, AI Regulatory Change Monitor.',
  400, 'published', NOW(), NOW()
);

-- Phase 14 : Security Architecture + Soft Skills (PH13 + PH14 de la roadmap)
INSERT INTO phases (domain_id, position, emoji, title, subtitle, description, duration_hours, status, created_at, updated_at)
VALUES (
  1, 14, '🏗️',
  'Security Architecture + Soft Skills',
  'Concevoir des systèmes · Communication · Leadership',
  E'Ce qui sépare un pentester d''un ingénieur : concevoir, communiquer, diriger.\n\n**Network Architecture** : architecture réseau segmentée (DMZ, VLANs, FW), implémenter DMZ complète (web+app+db), PKI (CA interne + TLS), VPN site-to-site + remote access, WAF ModSecurity, DLP, CASB, proxy Squid.\n\n**IAM** : architecture RBAC/ABAC/least privilege, SSO (SAML + OIDC) avec Keycloak, MFA sur toute l''infra (FreeIPA), PAM, Conditional Access (Azure AD).\n\n**Résilience** : BCP/DRP complet, backup 3-2-1 (Borg + rsync + cloud), DR test simulation, calculs RPO/RTO.\n\n**Secure by Design** : SABSA framework, 10 Security Design Patterns, Secure SDLC (OWASP SAMM), data classification.\n\n**Soft Skills** : 5 rapports executive summary, traduire finding → risque business (FAIR), présenter pentest à un CEO, 3 budgets sécurité, Security KPI dashboard, 10 writeups CTF publiés, 3 talks techniques (meetup/conf), diriger un IR, mentorer un junior, 20 sources threat intel quotidiennes, contribuer à 3 projets OSS, 10 CTF en équipe, 5 rapports bug bounty.\n\n**Certifs visées** : CCSP (ISC2), AWS Solutions Architect Associate, CompTIA CASP+, TOGAF, SANS MGT512 Security Leadership, Bug Bounty Hunter HackerOne.\n\n**Livrables** : Secure Infrastructure Designer (LLM → archi complète depuis cahier des charges), Automated Compliance Checker (CIS + ISO27001 + gap analysis + remediation), Security Awareness Platform (phishing sim + quiz + gamification RH).',
  450, 'published', NOW(), NOW()
);

-- Phase 15 : CAPSTONE — Autonomous Cyber Defense System (PH15 de la roadmap)
INSERT INTO phases (domain_id, position, emoji, title, subtitle, description, duration_hours, status, created_at, updated_at)
VALUES (
  1, 15, '🏆',
  'CAPSTONE — Autonomous Cyber Defense System',
  'Le portfolio ultime 2028 · LE projet qui n''existe nulle part',
  E'Le projet final. Un système de défense complet piloté par agents IA. LE portfolio qui te distingue face à EY / Sofrecom / CIRCL LU / Mitacs CA / ANSSI FR.\n\n**Composants à maîtriser** :\n- SIEM ML (ELK + Scikit-learn ensemble + Autoencoder + Transformer) avec auto-calibration\n- IDS intelligent kernel-level (Suricata + eBPF + PyTorch) profile processus et détecte zero-day par déviation\n- Threat hunting agent (LangGraph) queries intelligentes SIEM\n- IR agent (TheHive API) collecte evidence auto\n- C2 detection (RITA) + détection comportementale\n- Multi-agent orchestration (LangGraph + CrewAI) : hunter + responder + analyst + reporter 24/7\n- Dashboard React + D3.js temps réel\n- Deploy Docker Compose en 1 commande\n\n**Validation** :\n- Test vs 20 attaques APT (Atomic Red Team + CALDERA)\n- Red team le propre système\n- Compliance auto NIS2 + ISO27001\n\n**Certifs expert visées** : CISSP (si 5+ ans XP), GREM (reverse engineering malware), SANS SEC595 Applied DS for Cybersecurity.\n\n**5 composants + 1 intégration finale** :\n1. **SIEM ML Auto-Tuning** : ELK + Scikit-learn + Autoencoder + Transformer (zero false positive mode)\n2. **IDS Comportemental eBPF** : C + eBPF + PyTorch + Suricata kernel-level zero-day detection\n3. **Swarm Agents Cyber Defense** : LangGraph + CrewAI — hunter/responder/analyst/reporter via message bus\n4. **Digital Twin + Self-Healing** : Scapy + D3.js + pfSense API + Docker — simulation + auto-reconfiguration\n5. **CAPSTONE INTEGRATION** : TOUT INTÉGRÉ — SIEM ML + IDS eBPF + swarm agents + digital twin + self-healing + compliance auto NIS2/ISO27001 + dashboard React temps réel + Docker Compose. Stack : PyTorch + LangGraph + ELK + Suricata + React + Docker. LE projet portfolio qui n''existe dans aucun cursus, aucune université, aucun bootcamp.',
  800, 'published', NOW(), NOW()
);
