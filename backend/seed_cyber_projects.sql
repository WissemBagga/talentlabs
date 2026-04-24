-- Seed des ~100 projets de la roadmap Fadhel Soudani pour les 15 phases Cyber
-- Source : roadmap Cybersecurity + AI + Agentic AI 2026-2028

DO $$
DECLARE
  p_id INTEGER;
BEGIN

-- ═══════════════════════════════════════════════════════
-- PHASE 1 — Toolbox Arsenal (8 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=1;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'AI Lab Orchestrator', 'IaC qui déploie un lab cyber complet (AD+ELK+Suricata+Wazuh+MISP) en 1 commande', 'Script IaC qui déploie un lab cyber complet (AD+ELK+Suricata+Wazuh+MISP) en 1 commande, adapte la config au niveau du user. Ref : github.com/docker/compose', '["Docker","Ansible","Python","Docker Compose"]', 3, 40, 'LU / FR / CA — DevSecOps', 'published'),
(p_id, 2, 'Automated Tool Updater', 'Outil qui maintient à jour les 116 outils de l''arsenal automatiquement', 'Script Python qui scanne tous les outils installés (Nmap, Metasploit, Burp, etc.), détecte les MAJ disponibles, met à jour de manière idempotente, génère un rapport de drift.', '["Python","Bash","APT","pip","cargo"]', 2, 20, 'Usage interne — Productivité', 'published'),
(p_id, 3, 'Multi-OS Lab Builder', 'Builder de VMs Kali + FlareVM + REMnux + Ubuntu + Windows Server', 'Script Packer + Ansible qui provisionne un parc de VMs cyber prêt à l''emploi : Kali Linux, FlareVM (malware Windows), REMnux (malware Linux), Ubuntu Server, Windows Server Eval.', '["Packer","Ansible","VirtualBox","Python"]', 3, 30, 'DevSecOps / Lab management', 'published'),
(p_id, 4, 'Python Security Utils Library', 'Lib Python qui wrappe Scapy+Impacket+Pwntools+Volatility en API simple', 'Bibliothèque Python réutilisable pour les tâches cyber courantes. API unifiée pour Scapy, Impacket (SMB/Kerberos/LDAP), Pwntools (exploit dev), Volatility 3. Tests + doc Sphinx.', '["Python","Scapy","Impacket","Pwntools","Volatility"]', 3, 35, 'Productivité — tous marchés', 'published'),
(p_id, 5, 'Cloud Lab Deployer (AWS/Azure/GCP)', 'Terraform qui spin-up un lab cyber multi-cloud avec CloudGoat, AzureGoat', 'Modules Terraform qui déploient un playground cloud sécurité : CloudGoat (AWS), AzureGoat (Azure), kube-hunter playground (GKE). Auto-destruction après 4h pour éviter les coûts.', '["Terraform","AWS","Azure","GCP","Python"]', 4, 40, 'Cloud security practice', 'published'),
(p_id, 6, 'Certifications Tracker', 'Tracker des 75 certifs de la roadmap avec progression + reminders deadlines', 'App web qui suit l''avancement sur les 75 certifications cyber (ISC2 CC, eJPT, OSCP, CISSP...). Reminders deadlines, coûts, prix, ordre recommandé. Export CV automatique.', '["Python","Flask","React","PostgreSQL"]', 2, 25, 'Personal branding', 'published'),
(p_id, 7, 'CTF Platform Aggregator', 'Dashboard qui agrège TryHackMe + HTB + picoCTF + VulnHub en une vue', 'Scrape les API / RSS des plateformes CTF (TryHackMe, Hack The Box, picoCTF, VulnHub). Affiche les rooms recommandées pour ton niveau, ta progression globale, les badges débloqués.', '["Python","Scrapy","Flask","Chart.js"]', 3, 30, 'Apprentissage / gamification', 'published'),
(p_id, 8, 'Security Bookmarks Manager', 'Manager de 400+ ressources cyber (CVEs, reports, papers, repos)', 'Bookmark manager spécialisé cyber : indexe CVEs, reports APT, papers whitepapers, repos GitHub, tout taggé par domaine/TTP/difficulté. Recherche sémantique par embeddings.', '["Python","SQLite","OpenAI embeddings","Flask"]', 2, 25, 'Veille / threat intel', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 2 — Pentest Pratique Direct (8 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=2;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'AI Pentest Report Generator', 'Scanner auto → LLM génère rapport pentest niveau consulting', 'Scanner Nmap+Nikto+Nuclei auto → LLM génère rapport pentest niveau consulting (exec summary + technique + CVSS + remediation priorisée + coût) en PDF. Ref : github.com/projectdiscovery/nuclei', '["Python","Nmap","Nuclei","Groq API","ReportLab"]', 4, 45, 'EY / Sofrecom — Pentest', 'published'),
(p_id, 2, 'Real-Time Browser Shield', 'Extension navigateur qui analyse URL+DOM+SSL ML pour détecter phishing zero-day', 'Extension navigateur qui analyse URL + contenu DOM + certificat SSL en temps réel par ML embarqué, détecte phishing zero-day. Ref : github.com/nicehash/nicehash-calculator', '["Python","XGBoost","Flask","JS Extension"]', 4, 40, 'LU NC3 — Protection', 'published'),
(p_id, 3, 'Automated Recon Framework', 'Pipeline recon : subdomain + port scan + tech + screenshot orchestré par agents', 'Pipeline recon complet : subdomain enum + port scan + tech detection + screenshot + vulnerability correlation, tout orchestré par agents. Ref : github.com/owasp-amass/amass', '["Python","Amass","Nmap","httpx","Shodan API"]', 4, 50, 'Mitacs CA — Recherche', 'published'),
(p_id, 4, 'Web Vulnerability Correlator', 'Dédup + corrélation résultats de 5 scanners web + scoring unifié IA', 'Outil qui prend les résultats de 5 scanners (Burp+ZAP+Nuclei+Nikto+SQLmap), déduplique, corrèle, génère un scoring unifié et recommandations IA. Ref : github.com/projectdiscovery/nuclei', '["Python","NLP","Flask","PDF"]', 4, 40, 'EY France — Audit', 'published'),
(p_id, 5, 'Smart Wordlist Generator', 'LLM génère wordlists contextuelles basées sur OSINT de la cible', 'LLM qui génère des wordlists contextuelles pour brute force basées sur l''OSINT de la cible (noms employés, produits, dates clés, jargon métier). Ref : github.com/digininja/CeWL', '["Python","LangChain","Shodan","LinkedIn scraping"]', 4, 35, 'Red Team consulting', 'published'),
(p_id, 6, 'AI Vulnerability Explainer', 'LLM transforme CVE en explication client + PoC + impact + remediation', 'LLM qui prend une CVE ou un finding de scanner et génère une explication claire pour le client non-technique + PoC + impact business + remediation step-by-step. Ref : github.com/projectdiscovery/cvemap', '["LangChain","NVD API","Groq","Flask","PDF"]', 3, 30, 'EY / Sofrecom — Reporting', 'published'),
(p_id, 7, 'Autonomous Web Fuzzer', 'Agent IA fuzzing intelligent avec payloads contextuels', 'Agent IA qui fait du fuzzing intelligent : apprend la structure de l''app web, génère des payloads contextuels, détecte les crash/anomalies, classifie par sévérité. Ref : github.com/ffuf/ffuf', '["LangGraph","Selenium","ML","ffuf"]', 5, 55, 'LU NC3 — Web Security', 'published'),
(p_id, 8, 'Pentest Knowledge Graph', 'Neo4j qui lie vulns→exploits→mitigations→TTP ATT&CK · NL queries', 'Base de connaissances qui lie vulns→exploits→mitigations→techniques ATT&CK et permet des queries en langage naturel pour assister le pentester. Ref : github.com/neo4j/neo4j', '["Neo4j","LangChain","NVD","ExploitDB","Flask"]', 5, 50, 'Mitacs CA — Recherche', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 3 — SOC & Blue Team (8 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=3;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'Autonomous SOC Platform', 'SIEM next-gen ML ensemble · détection APT · auto-triage zero FP', 'SIEM next-gen : ingestion multi-source + ML ensemble (IF+Autoencoder+Transformer) détecte APTs + auto-triage + zero false positive mode. Ref : github.com/wazuh/wazuh', '["Python","ELK","Scikit-learn","PyTorch","Flask"]', 5, 60, 'EY — SOC Transformation', 'published'),
(p_id, 2, 'Threat Intel Fusion Engine', 'Ingère 15+ sources IOC + corrèle knowledge graph + prédit next attaque', 'Moteur qui ingère IOCs de 15+ sources temps réel, corrèle par knowledge graph, prédit prochaine action attaquant, génère IOCs prédictifs. Ref : github.com/MISP/MISP', '["Python","MISP API","Neo4j","SpaCy","Flask"]', 5, 55, 'LU CIRCL — Threat Intel', 'published'),
(p_id, 3, 'Smart Phishing Security Gateway', 'Gateway email NLP + ML anti spear-phishing zero-day', 'Gateway email : analyse headers+body+attachments+URLs par NLP contextuel, détecte spear-phishing zero-day, quarantine auto, feedback loop. Ref : github.com/emalderson/ThePhish', '["Python","SpaCy","Scikit-learn","VT API","Flask"]', 4, 45, 'Sofrecom TN — Telecom Secu', 'published'),
(p_id, 4, 'Telecom Fraud Detector', 'CDR telecom ML anti SIM swap / vishing / Wangiri temps réel', 'Système qui analyse les CDR (Call Detail Records) télécom par ML pour détecter fraude SIM swap, vishing, Wangiri, en temps réel. Ref : github.com/topics/telecom-fraud', '["Python","Spark","Scikit-learn","Grafana"]', 5, 55, 'Sofrecom TN — Telecom', 'published'),
(p_id, 5, 'Adaptive SIEM Rule Engine', 'Auto-tune règles Sigma depuis faux positifs + génère nouvelles via LLM', 'Moteur qui analyse les faux positifs du SIEM, auto-tune les règles Sigma, génère nouvelles règles basées sur le threat landscape du jour par LLM. Ref : github.com/SigmaHQ/pySigma', '["Python","pySigma","LangChain","ELK API"]', 4, 40, 'EY — Detection Eng', 'published'),
(p_id, 6, 'AI Alert Enrichment Agent', 'Agent enrichit chaque alerte (VT+Shodan+AbuseIPDB+whois+ATT&CK) en 5s', 'Agent qui prend chaque alerte SIEM et auto-enrichit avec VT+Shodan+AbuseIPDB+whois+geoloc+ATT&CK mapping en <5 secondes, décide true/false positive. Ref : github.com/langchain-ai/langchain', '["LangChain","Multi-API","ELK","Flask"]', 4, 40, 'EY — SOC Automation', 'published'),
(p_id, 7, 'NLP Log Analyzer', 'LLM comprend logs en langage naturel + query ELK/Splunk auto', 'LLM qui comprend les logs en langage naturel : tu poses une question ("qui s''est connecté hier soir?") et il query ELK/Splunk automatiquement. Ref : github.com/langchain-ai/langchain', '["LangChain","ELK API","Splunk SDK","Flask"]', 4, 35, 'Sofrecom — SOC Next-Gen', 'published'),
(p_id, 8, 'Autonomous Incident Responder', 'Agent détecte+isole+timeline+rapport IR sans humain', 'Agent multi-step qui détecte un incident → collecte evidence → isole le système → génère timeline → écrit rapport IR complet sans intervention humaine. Ref : github.com/langchain-ai/langgraph', '["LangGraph","TheHive API","Wazuh API","SOAR"]', 5, 55, 'EY — IR Automation', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 4 — Red Team AD, Évasion, C2 (8 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=4;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'Multi-Agent Red Team Swarm', '5 agents LLM coopèrent pour compromettre une infra autonome', '5 agents LLM spécialisés (recon + web + AD + privesc + reporting) coopèrent pour compromettre une infra autonome. Ref : github.com/GreyDGL/PentestGPT', '["Python","LangGraph","CrewAI","Nmap","Impacket"]', 5, 60, 'EY — Adversary Simulation', 'published'),
(p_id, 2, 'Adaptive Deception Platform', 'Honeypots LLM qui évoluent + threat intel STIX auto', 'Réseau de honeypots qui évoluent : LLM génère faux services réalistes, apprend de chaque attaquant, génère threat intel STIX auto. Ref : github.com/cowrie/cowrie', '["Python","Paramiko","Flask","Cowrie","LangChain"]', 5, 55, 'LU Fabrique Cyber — R&D', 'published'),
(p_id, 3, 'AD Attack Path Predictor', 'GNN sur BloodHound prédit top 10 chemins + plan hardening', 'Ingère BloodHound data + event logs → GNN prédit les 10 chemins d''attaque les plus probables + génère plan hardening automatique. Ref : github.com/BloodHoundAD/BloodHound', '["Python","PyTorch Geometric","BloodHound","Flask"]', 5, 50, 'Mitacs CA — Recherche IA', 'published'),
(p_id, 4, 'C2 Traffic Generator for Blue Team', 'Simule trafic C2 réaliste (HTTP/DNS/HTTPS) pour tester détection', 'Outil qui simule du trafic C2 réaliste (HTTP, DNS, HTTPS) pour tester les capacités de détection du SOC sans danger réel. Ref : github.com/BishopFox/sliver', '["Python","Scapy","C2 protocols"]', 4, 35, 'EY — Purple Team', 'published'),
(p_id, 5, 'Automated Social Engineering Profiler', 'OSINT LinkedIn/GitHub/Twitter + rapport risque SE + scénarios phishing', 'Agent OSINT qui collecte infos publiques sur une cible (LinkedIn, GitHub, Twitter) et génère un rapport de risque social engineering avec scénarios de phishing personnalisés. Ref : github.com/laramies/theHarvester', '["Python","LangChain","APIs OSINT","Flask","PDF"]', 4, 40, 'FR / LU — Pentest consulting', 'published'),
(p_id, 6, 'AI Phishing Campaign Generator', 'LLM génère emails phishing ultra-réalistes pour Purple Team', 'LLM génère des emails de phishing ultra-réalistes adaptés au contexte de l''entreprise cible pour Purple Team exercises (training only). Ref : getgophish.com', '["LangChain","GoPhish API","Company OSINT","Flask"]', 4, 35, 'EY — Purple Team', 'published'),
(p_id, 7, 'Autonomous AD Exploitation Agent', 'LangGraph enchaîne enum→Kerberoast→lateral→DCSync→Golden Ticket', 'Agent LangGraph qui enchaîne automatiquement les attaques AD : enum→Kerberoast→lateral movement→DCSync→Golden Ticket avec decision tree intelligent. Ref : github.com/langchain-ai/langgraph', '["LangGraph","Impacket","BloodHound","Rubeus"]', 5, 60, 'Mitacs CA — AD Research', 'published'),
(p_id, 8, 'Attack Narrative Generator', 'LLM observe le pentest et génère récit narratif temps réel', 'LLM qui observe l''exécution d''un pentest et génère en temps réel un récit narratif de l''attaque pour le rapport final. Ref : github.com/langchain-ai/langchain', '["LangChain","screen capture","Groq","PDF"]', 4, 35, 'FR / LU — Reporting AI', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 5 — AI × Cybersécurité (6 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=5;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'Self-Evolving Malware Classifier', 'PyTorch+EMBER+MalwareBazaar few-shot détecte zero-day + SHAP', 'Classifier qui s''améliore en continu : ingère MalwareBazaar daily + few-shot learning détecte nouvelles familles zero-day + SHAP explainability. Ref : github.com/elastic/ember', '["PyTorch","EMBER","MalwareBazaar API","Flask"]', 5, 55, 'LU LIST — Recherche', 'published'),
(p_id, 2, 'Next-Gen Endpoint Sentinel', 'Agent EDR eBPF + Transformer détecte behavioral patterns <100ms', 'Agent EDR léger eBPF : monitore syscalls+file+registry+network, Transformer détecte behavioral patterns en <100ms, auto-isolation. Ref : github.com/cilium/ebpf', '["Python","eBPF","PyTorch","psutil","Flask"]', 5, 60, 'EY — Endpoint Security', 'published'),
(p_id, 3, 'Predictive Threat Intel Platform', 'Dark web + Telegram + NLP + ML prédit campagnes AVANT qu''elles arrivent', 'Ingère dark web + paste sites + Telegram, NLP extrait IOCs + TTPs, ML prédit campagnes d''attaque AVANT qu''elles arrivent. Ref : github.com/MISP/MISP', '["Python","Scrapy","SpaCy","MISP","PostgreSQL","Flask"]', 5, 55, 'LU CIRCL — Early Warning', 'published'),
(p_id, 4, 'Adversarial ML Robustness Tester', 'Plateforme teste modèles ML contre 20+ attaques adversariales', 'Plateforme qui teste la robustesse de n''importe quel modèle ML/DL contre 20+ types d''attaques adversariales et génère rapport + recommandations hardening. Ref : github.com/Trusted-AI/adversarial-robustness-toolbox', '["Python","ART","PyTorch","Flask","PDF"]', 5, 55, 'Mitacs CA — Recherche IA', 'published'),
(p_id, 5, 'Federated IDS for Multi-Site', 'IDS distribué Federated Learning RGPD-compliant', 'IDS distribué qui entraîne un modèle partagé entre N sites sans partager les données brutes (Federated Learning) — conforme RGPD. Ref : github.com/adap/flower', '["Python","Flower FL","Scikit-learn","gRPC"]', 5, 55, 'EY / Sofrecom — Enterprise', 'published'),
(p_id, 6, 'DGA Detection Engine', 'LSTM analyse requêtes DNS temps réel bloque C2', 'Détecteur de Domain Generation Algorithms par LSTM qui analyse les requêtes DNS en temps réel et bloque les communications C2. Ref : github.com/byu-imaal/dga-detection', '["Python","LSTM","Scapy","Zeek"]', 4, 45, 'Sofrecom TN — Telecom', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 6 — Advanced Red Team (8 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=6;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'Polymorphic C2 with AI Evasion', 'Implants Rust mutent + LLM génère comm + DGA ML + anti-sandbox', 'C2 dont les implants Rust mutent à chaque exécution, LLM génère patterns de comm uniques, domain generation ML, anti-sandbox adaptatif. Ref : github.com/BishopFox/sliver', '["Rust","Go","React","AES","LangChain"]', 5, 80, 'Red Team avancé', 'published'),
(p_id, 2, 'EDR Benchmarking Platform', 'Génère 100+ variants évasion + teste 5+ EDRs parallèle', 'Génère 100+ variants de techniques d''évasion par mutation ML, teste contre 5+ EDRs en parallèle, génère matrice détection/évasion. Ref : github.com/klezVirus/SysWhispers3', '["C","Python","SysWhispers3","VMs"]', 5, 70, 'LU NC3 — Testing', 'published'),
(p_id, 3, 'Autonomous Exploit Chainer', 'Scan + knowledge graph CVEs + ML prédit chains multi-step', 'Analyse scan + knowledge graph CVEs + ML prédit chains d''exploits multi-step + simule en sandbox avant exécution + rapport impact business. Ref : github.com/projectdiscovery/cvemap', '["Python","NLP","CVE API","LangChain","Neo4j"]', 5, 70, 'Mitacs CA — Recherche', 'published'),
(p_id, 4, 'AI-Powered Payload Obfuscator', 'LLM génère N variantes sémantiquement équivalentes', 'LLM qui prend un payload et génère N variantes obfusquées sémantiquement équivalentes mais syntaxiquement différentes pour évader détection statique. Ref : github.com/topics/obfuscation', '["Python","LLM","AST manipulation","C compiler"]', 5, 55, 'FR — Red Team consulting', 'published'),
(p_id, 5, 'Zero-Day Exploit Prediction Engine', 'ML analyse patterns CVEs + GNN sur code source libs populaires', 'ML qui analyse les patterns de CVEs passées + code source des libs populaires pour prédire les prochaines vulnérabilités probables. Ref : github.com/topics/vulnerability-prediction', '["Python","GNN","Code2Vec","NVD API"]', 5, 65, 'LU Fabrique — Recherche', 'published'),
(p_id, 6, 'AI Shellcode Generator', 'LLM fine-tune génère shellcode optimisé x86/x64/ARM depuis NL', 'LLM fine-tune qui génère du shellcode optimisé pour différentes architectures (x86/x64/ARM) à partir d''une description en langage naturel. Ref : github.com/Gallopsled/pwntools', '["LLM","Assembly","encoder chain","Pwntools"]', 5, 60, 'Red Team — Exploit Dev', 'published'),
(p_id, 7, 'Neural Network Packer', 'NN apprend packer/obfusquer binaires uniquement · aucune signature', 'Réseau de neurones qui apprend à packer/obfusquer des binaires de manière unique à chaque exécution — chaque sample est différent, aucune signature possible. Ref : github.com/topics/pe-packer', '["PyTorch","PE manipulation","UPX","custom"]', 5, 65, 'LU Fabrique — Malware R&D', 'published'),
(p_id, 8, 'AI-Driven Lateral Movement Planner', 'IA plane les meilleurs chemins lateral movement dans un réseau', 'Agent IA qui analyse le réseau compromis, identifie les cibles de haute valeur, et plane les meilleurs chemins de mouvement latéral en évitant les détections.', '["Python","LangGraph","Nmap","Sliver"]', 5, 55, 'Red Team consulting', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 7 — Advanced DFIR & Hunting (9 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=7;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'AI Malware Behavior Analyzer', 'Sandbox QEMU + LangChain + YARA auto + map ATT&CK + prédit variantes', 'Analyse comportementale avancée des malwares : sandbox QEMU + LangChain analyse comportement + génère YARA auto + map ATT&CK + prédit prochaine variante. Ref : github.com/cuckoosandbox/cuckoo', '["Python","QEMU","LangChain","YARA","Flask"]', 5, 60, 'EY — Malware Analysis', 'published'),
(p_id, 2, 'Digital Twin Network Defender', 'Jumeau numérique + ML détecte déviations + prédit + auto-reconfigure FW', 'Jumeau numérique du réseau : simule trafic normal + ML détecte déviations temps réel + prédit où l''attaquant frappe ensuite + auto-reconfigure FW.', '["Python","Scapy","ML","pfSense API","Grafana"]', 5, 65, 'EY — Cyber Resilience', 'published'),
(p_id, 3, 'Threat Hunting Query Builder', 'LLM traduit questions NL → KQL/SPL pour hunting', 'LLM qui traduit des questions en langage naturel en queries KQL (Azure Sentinel) / SPL (Splunk) pour aider les threat hunters débutants.', '["LangChain","KQL","SPL","Flask"]', 4, 40, 'EY — Threat Hunting', 'published'),
(p_id, 4, 'Timeline Anomaly Detector', 'ML sur timelines plaso détecte anomalies temporelles', 'Analyse les timelines forensiques (plaso/log2timeline) et détecte les anomalies temporelles : activité à 3h, burst de fichiers, séquences suspectes.', '["Python","plaso","Scikit-learn","Pandas"]', 4, 45, 'DFIR — EY', 'published'),
(p_id, 5, 'YARA Rule Auto-Generator', 'LLM génère règles YARA depuis échantillons + validation auto', 'LLM qui ingère N samples de malware d''une famille et génère automatiquement des règles YARA robustes + validation contre faux positifs.', '["LangChain","YARA","MalwareBazaar"]', 4, 40, 'LU CIRCL — Threat Intel', 'published'),
(p_id, 6, 'Incident Replay Engine', 'Rejoue incident en simulation pour training/analyse', 'Moteur qui ingère les logs d''un incident passé et le rejoue en simulation pour training des analystes SOC ou pour analyser les erreurs.', '["Python","Docker","ELK","Flask"]', 4, 50, 'SOC training', 'published'),
(p_id, 7, 'Cold Case Investigator', 'IA + IOCs historiques résout incidents non clôturés', 'Agent IA qui reprend des incidents non résolus depuis la base IOCs historiques et tente de boucler l''enquête avec de nouveaux angles d''analyse.', '["LangGraph","MISP","Neo4j"]', 5, 55, 'DFIR — Cold Cases', 'published'),
(p_id, 8, 'Forensic Timeline Generator', 'Corrèle artefacts (registry+prefetch+event logs+browser) → timeline narrative', 'LLM qui prend TOUS les artefacts forensiques (registry, prefetch, event logs, browser history) et génère une timeline narrative lisible par un juge/avocat. Ref : github.com/log2timeline/plaso', '["LangChain","Volatility3","KAPE","plaso","PDF"]', 5, 55, 'EY — Digital Forensics', 'published'),
(p_id, 9, 'Autonomous Evidence Collector', 'Agent collecte evidences avant que l''attaquant les détruise', 'Agent qui reçoit une alerte et automatiquement collecte toutes les evidences nécessaires (memory dump, logs, network capture) avant que l''attaquant ne les détruise. Ref : github.com/langchain-ai/langgraph', '["LangGraph","SSH","WinRM","Volatility","KAPE"]', 5, 60, 'EY — Digital Forensics', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 8 — Agentic AI — Agents Autonomes (10 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=8;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'SOC Copilot Agent', 'Copilot LLM pour SOC analyst · query/triage/enrichissement', 'Agent qui assiste les SOC analysts en temps réel : triage alertes, enrichissement automatique, suggestions d''investigation, écriture rapports.', '["LangGraph","ELK API","Splunk","MISP"]', 5, 55, 'EY — SOC Automation', 'published'),
(p_id, 2, 'Pentest Assistant Agent', 'Agent guide pentester · recommande tools/techniques/ATT&CK', 'Agent LLM qui observe l''état d''un pentest et recommande en temps réel les prochains steps, outils et techniques ATT&CK à appliquer.', '["LangChain","Nmap","Metasploit","ATT&CK"]', 5, 50, 'Red Team assistant', 'published'),
(p_id, 3, 'CVE Investigator Agent', 'Agent analyse CVE + impact business + plan remediation', 'Agent qui prend une CVE, analyse son exploitabilité dans l''infra, évalue l''impact business, génère plan de remediation priorisé. Ref : github.com/projectdiscovery/cvemap', '["LangGraph","NVD","Shodan","Flask"]', 4, 45, 'EY — Vuln Management', 'published'),
(p_id, 4, 'Multi-Agent Purple Team Arena', 'Red vs Blue swarm apprennent et évoluent', 'Deux swarms agents Red vs Blue s''affrontent — le système évolue et les deux côtés apprennent. Ref : caldera.mitre.org', '["LangGraph","CALDERA","ELK","Wazuh","React"]', 5, 70, 'Mitacs CA — Multi-Agent', 'published'),
(p_id, 5, 'Phishing Response Agent', 'Agent analyse phishing + génère response + isole users compromis', 'Agent qui reçoit un signalement phishing et orchestre toute la réponse : analyse, URL scan, header analysis, quarantaine, notification users.', '["LangGraph","TheHive","M365 API"]', 4, 40, 'EY — IR Automation', 'published'),
(p_id, 6, 'Detection-as-Code Agent', 'LLM génère/update règles Sigma depuis threat intel quotidien', 'Agent qui surveille le threat landscape quotidien et génère/met à jour les règles Sigma, applique via pipeline CI/CD vers SIEM. Ref : github.com/SigmaHQ/sigma', '["LangGraph","Splunk API","ATT&CK","Sigma"]', 4, 45, 'Sofrecom — Detection Eng', 'published'),
(p_id, 7, 'Multi-LLM Cyber Reasoning System', '3 LLMs débattent pour analyser incident · attacker/defender/analyst', '3 LLMs débattent pour analyser un incident (attacker/defender/analyst mindset) — meilleur que 1 seul LLM. Ref : docs.crewai.com', '["CrewAI","3 LLM roles","ELK","Flask"]', 5, 55, 'EY — Agentic SOC v2', 'published'),
(p_id, 8, 'Agent-to-Agent Cyber Wargame', 'Arena où agents Red/Blue s''affrontent et apprennent', 'Arena où agents Red vs Blue s''affrontent en continu, utilisant l''apprentissage par renforcement pour évoluer en tactiques.', '["LangGraph","CALDERA","ELK","Wazuh","React"]', 5, 70, 'Mitacs CA — Multi-Agent', 'published'),
(p_id, 9, 'Agentic Threat Modeler', 'Agent génère threat model STRIDE complet depuis architecture', 'Agent génère threat model STRIDE complet depuis une architecture système. Ref : github.com/langchain-ai/langchain', '["LangChain","STRIDE","DFD","PDF"]', 4, 40, 'EY — Secure by Design', 'published'),
(p_id, 10, 'Self-Healing Security Orchestrator', 'Détecte dégradation + diagnostique + auto-remédie sans humain', 'Détecte dégradation sécurité, diagnostique cause root, auto-remédie sans humain. Ref : github.com/langchain-ai/langgraph', '["LangGraph","Ansible","APIs infra"]', 5, 65, 'LU — Autonomous Defense', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 9 — Expert Cloud + Web + AI (8 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=9;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'Real-Time Deepfake Defense System', 'Détecte deepfake voix+vidéo+texte IA pendant call temps réel', 'Détecte deepfake voix + vidéo + texte IA en temps réel pendant un call, score confiance, alerte user, enregistre preuves forensiques. Ref : github.com/asvspoof-challenge/2021', '["Python","Librosa","PyTorch CNN","WebSocket","React"]', 5, 65, 'EY — Anti-Fraude', 'published'),
(p_id, 2, 'Multi-Cloud Autonomous Security', 'Monitore AWS+Azure+GCP + détecte drift + auto-remediate', 'Monitore AWS+Azure+GCP continu, détecte misconfigs + drift + anomalies IAM + exfiltration ML + auto-remediate + compliance auto. Ref : github.com/prowler-cloud/prowler', '["Python","boto3","Azure SDK","Prowler","Flask"]', 5, 60, 'LU Finance — Cloud Secu', 'published'),
(p_id, 3, 'Behavioral Zero-Day Shield', 'eBPF + Transformer profile chaque process · détecte zero-day 6h avant', 'Système kernel eBPF qui profile chaque processus par Transformer, détecte déviations zero-day 6h avant exploitation, auto micro-patches. Ref : github.com/cilium/ebpf', '["C","eBPF","PyTorch","Python"]', 5, 75, 'Mitacs CA — Recherche', 'published'),
(p_id, 4, 'Financial Transaction Anomaly Detector', 'Graph ML temps réel : fraude / insider / money laundering', 'Système spécifique secteur financier LU qui détecte les transactions frauduleuses, insider trading, money laundering par graph ML temps réel. Ref : github.com/topics/fraud-detection', '["Python","PyTorch Geometric","Kafka","Neo4j"]', 5, 65, 'LU Finance — Compliance', 'published'),
(p_id, 5, 'Quantum-Safe Communication Prototype', 'PoC ML-KEM + ML-DSA chat chiffré · benchmark vs RSA/ECDSA', 'PoC de communication sécurisée post-quantique : implémentation ML-KEM + ML-DSA dans un chat chiffré + benchmark performance vs RSA/ECDSA. Ref : github.com/open-quantum-safe/liboqs', '["Python","liboqs","Flask","WebSocket"]', 5, 55, 'LU SnT — Recherche PQC', 'published'),
(p_id, 6, 'AI Cloud Misconfiguration Fixer', 'Agent scan + détecte + génère fix + applique auto', 'Agent qui scanne les configs cloud (IAM policies, S3 buckets, security groups) et non seulement détecte les problèmes mais génère et applique les fixes automatiquement. Ref : github.com/prowler-cloud/prowler', '["LangChain","boto3","Azure SDK","Terraform"]', 5, 50, 'EY — Cloud Security AI', 'published'),
(p_id, 7, 'Autonomous Container Security Agent', 'Monitor containers K8s runtime + ML + auto-kill + forensique', 'Agent qui monitore tous les containers Docker/K8s en runtime, détecte anomalies par ML, auto-kill les containers compromis, génère rapport forensique. Ref : falco.org', '["eBPF","Falco","PyTorch","K8s API","Flask"]', 5, 60, 'LU Finance — Container Sec', 'published'),
(p_id, 8, 'AI-Powered Threat Simulation Engine', 'LLM prend rapport APT → plan simulation CALDERA auto', 'Moteur qui prend un rapport APT (ex: APT29) et auto-génère un plan de simulation complet avec CALDERA, teste les défenses, génère gap analysis. Ref : caldera.mitre.org', '["LangChain","CALDERA API","ATT&CK","PDF"]', 5, 55, 'EY — Adversary Emulation', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 10 — AI/ML Security (8 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=10;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'LLM Jailbreak Benchmark', 'Benchmark 100+ techniques jailbreak sur 10+ LLMs', 'Suite de benchmark complète : 100+ techniques de jailbreak testées sur GPT/Claude/Llama/Mistral/etc. Scoring de robustesse, reporting par modèle.', '["Python","PyRIT","Garak","Flask"]', 5, 55, 'LU NC3 — LLM Security', 'published'),
(p_id, 2, 'Prompt Injection Detector', 'Filtre temps réel détecte prompt injection direct/indirect', 'Filtre temps réel qui analyse tous les inputs utilisateur avant envoi au LLM et détecte prompt injection direct + indirect (contenu web malveillant).', '["PyTorch","Transformers","Flask API"]', 4, 45, 'EY — LLM Guardrails', 'published'),
(p_id, 3, 'Model Watermark Validator', 'Watermarks + détection modèles volés/fine-tunés sans permission', 'Système de watermarking des modèles ML et détection de modèles volés ou fine-tunés sans permission.', '["PyTorch","watermarking algos","Flask"]', 5, 55, 'Mitacs CA — IP Protection', 'published'),
(p_id, 4, 'ML Data Poisoning Simulator', 'Simule + détecte data poisoning sur datasets training', 'Plateforme qui simule différents types de data poisoning (label flipping, backdoor, clean-label) sur des datasets training + détection.', '["PyTorch","Scikit-learn","Flask"]', 5, 55, 'Mitacs CA — ML Security', 'published'),
(p_id, 5, 'Adversarial Robustness Framework', 'Framework auto teste robustesse modèles vs FGSM/PGD/CW', 'Framework qui teste automatiquement la robustesse d''un modèle ML contre FGSM, PGD, CW, AutoAttack et génère recommandations hardening.', '["PyTorch","ART","Flask","PDF"]', 5, 60, 'EY — AI Audit', 'published'),
(p_id, 6, 'AI Supply Chain Auditor', 'Audit sécurité chaîne ML : datasets+modèles+libs+pickle', 'Audit sécurité complet de la chaîne de supply ML : datasets (empoisonnement?), modèles (watermarked?), libs Python (vulnérables?), fichiers pickle (RCE?).', '["Python","pypi","HuggingFace API","pickle analyzer"]', 4, 45, 'EY — ML Supply Chain', 'published'),
(p_id, 7, 'Adversarial Prompt Mutation Engine', 'Génétique + PyRIT + Garak génère milliers prompts adversariaux', 'Moteur évolutionnaire qui génère automatiquement des milliers de variantes de prompts adversariaux pour fuzzer les défenses LLM — mutation génétique + scoring. Ref : github.com/Azure/PyRIT', '["Python","genetic algorithms","PyRIT","Garak"]', 5, 60, 'LU NC3 — LLM Fuzzing', 'published'),
(p_id, 8, 'Multi-Modal AI Threat Detector', 'Détecte phishing multi-modal : texte+image+audio+deepfake', 'Détecte les menaces qui combinent texte + image + audio (ex: phishing avec deepfake vidéo + texte généré + voix clonée) — défense multi-modale. Ref : github.com/openai/CLIP', '["PyTorch","CLIP","Whisper","NLP","Flask"]', 5, 65, 'Mitacs CA — Multi-Modal', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 11 — Post-Quantum + Zero Trust (7 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=11;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'Quantum-Ready Infrastructure Analyzer', 'Scanne infra + identifie tous crypto + plan migration PQC', 'Scanne toute l''infra, identifie TOUS les algos crypto, évalue risque quantique par timeline, plan migration PQC + test régression auto. Ref : github.com/open-quantum-safe/liboqs', '["Python","OpenSSL","liboqs","Nmap","Flask"]', 5, 55, 'LU SnT — PQC', 'published'),
(p_id, 2, 'Zero Trust Policy Engine', 'Moteur ZT policies temps réel : identités+devices+contexte', 'Moteur de policies Zero Trust qui prend les identités, devices, contexte et génère des décisions d''accès dynamiques en temps réel. Ref : github.com/open-policy-agent/opa', '["Python","OPA","Keycloak","Flask"]', 5, 55, 'EY — Architecture', 'published'),
(p_id, 3, 'Crypto Agility Testing Framework', 'Framework teste capacité app à changer crypto sans downtime', 'Framework qui teste la capacité d''une application à changer d''algo crypto sans downtime — essentiel pour la transition PQC. Ref : github.com/open-quantum-safe/oqs-provider', '["Python","OpenSSL","liboqs","pytest"]', 5, 50, 'Mitacs CA — Recherche', 'published'),
(p_id, 4, 'Post-Quantum VPN Prototype', 'VPN ML-KEM + ML-DSA · benchmark vs WireGuard classique', 'PoC de VPN utilisant ML-KEM pour key exchange + ML-DSA pour authentification — benchmark performance vs WireGuard classique. Ref : github.com/open-quantum-safe/liboqs', '["Go","liboqs","WireGuard fork"]', 5, 60, 'LU Fabrique — R&D', 'published'),
(p_id, 5, 'Harvest Now Decrypt Later Detector', 'Détecte exfiltration données pour décryptage quantique futur', 'Système qui détecte si un attaquant exfiltre des données chiffrées (probablement pour décryptage quantique futur) par analyse de volume et patterns. Ref : github.com/topics/data-exfiltration', '["Python","Zeek","ML","alerting"]', 5, 55, 'FR ANSSI — Anticipation', 'published'),
(p_id, 6, 'AI-Driven Crypto Migration Planner', 'LLM analyse code source + génère plan migration PQC', 'LLM qui analyse le code source d''une application, identifie tous les appels crypto, et génère un plan de migration PQC avec le code modifié prêt à déployer. Ref : github.com/open-quantum-safe/liboqs', '["LangChain","AST parsing","liboqs","Git"]', 5, 55, 'LU SnT — Auto Migration', 'published'),
(p_id, 7, 'Quantum-Resistant Key Management', 'KMS hybride algos classiques + PQC zero downtime', 'Système de gestion de clés hybride qui supporte simultanément les algos classiques ET post-quantiques pendant la transition — zero downtime. Ref : vaultproject.io', '["Python","liboqs","HashiCorp Vault","gRPC"]', 5, 55, 'EY — Enterprise PQC', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 12 — OT/ICS + Supply Chain + DevSecOps (8 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=12;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'Industrial Digital Twin Security', 'Digital twin ICS · simule PLC/SCADA + ML détecte déviations', 'Digital twin ICS complet : simule comportement normal PLC/SCADA, ML détecte déviations temps réel, prédit défaillances, auto-isole compromis. Ref : github.com/Fortiphyd/GRFICSv2', '["Python","Scapy","ICS parsers","Scikit-learn","Grafana"]', 5, 75, 'FR / TN — Industrie', 'published'),
(p_id, 2, 'AI Supply Chain Sentinel', 'ML détecte typosquatting/confusion/updates malicieux AVANT install', 'Monitor intelligent deps : ML détecte typosquatting + dependency confusion + malicious updates AVANT install, LLM analyse code pour backdoors. Ref : github.com/anchore/syft', '["Python","PyPI/npm APIs","LLM","Sigstore","Flask"]', 5, 55, 'LU — Software Secu', 'published'),
(p_id, 3, 'Self-Healing CI/CD Security', 'Pipeline auto : SAST+DAST+SCA+fix PR auto+merge safe', 'Pipeline qui se sécurise : SAST+DAST+SCA parallèle, LLM analyse vulns, génère fix auto, crée PR, valide par tests, merge si safe — zero humain. Ref : github.com/semgrep/semgrep', '["Python","Semgrep","ZAP","LangChain","GitHub API"]', 5, 60, 'EY — DevSecOps', 'published'),
(p_id, 4, 'IoT Fleet Security Brain', 'Gère sécurité milliers IoT · scan firmware + OTA patches + isolation', 'Gère sécurité de milliers devices IoT : scan firmware auto, détect hardcoded creds, monitore comportement ML, pousse patches OTA, isole compromis. Ref : github.com/ReFirmLabs/binwalk', '["Python","Binwalk","Scikit-learn","MQTT","Flask"]', 5, 65, 'Sofrecom TN — IoT Telecom', 'published'),
(p_id, 5, 'SBOM-as-a-Service Platform', 'Génère + maintient SBOM tous projets · alerte deps compromises', 'Génère et maintient automatiquement les SBOM de tous les projets d''une entreprise, alerte si une dep est compromise, conforme NIS2 et DORA. Ref : github.com/anchore/syft', '["Python","Syft","Grype","CycloneDX","Flask","API"]', 4, 50, 'LU Finance — Compliance', 'published'),
(p_id, 6, 'AI Code Review Security Agent', 'Agent LLM review chaque PR pour vulns · comments inline + fix suggéré', 'Agent LLM qui review chaque Pull Request pour détecter des vulnérabilités de sécurité, génère des commentaires inline avec fix suggéré — intègre GitHub/GitLab. Ref : github.com/semgrep/semgrep', '["LangChain","Semgrep","GitHub API","Groq"]', 4, 45, 'EY — DevSecOps AI', 'published'),
(p_id, 7, 'Intelligent OT Protocol Analyzer', 'ML comprend Modbus/DNP3/OPC-UA · détecte commandes anormales', 'ML qui comprend les protocoles industriels (Modbus/DNP3/OPC-UA) et détecte les commandes anormales qui pourraient endommager des équipements physiques. Ref : github.com/topics/modbus-tcp', '["PyTorch","Scapy","protocol parsers","Grafana"]', 5, 60, 'Sofrecom TN — OT Security', 'published'),
(p_id, 8, 'AI-Powered Dependency Risk Scorer', 'Scoring risque chaque dep : âge + mainteneurs + CVEs + activité', 'Scoring de risque de chaque dépendance logicielle basé sur : âge, mainteneurs, historique CVEs, activité repo, code quality — prédit les prochaines compromissions. Ref : github.com/topics/dependency-analysis', '["ML","GitHub API","NVD","PyPI/npm APIs","Flask"]', 4, 50, 'LU — Supply Chain AI', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 13 — GRC (8 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=13;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'AI Compliance Autopilot', 'Scan infra + mappe ISO/NIST/NIS2/SOC2 + gaps ML + evidence auditeurs', 'Scanne infra continu → mappe auto ISO27001+NIST+NIS2+SOC2 → détecte gaps ML → prédit risques audit → génère evidence auto pour auditeurs. Ref : github.com/topics/compliance-automation', '["Python","Flask","React","SSH","API SIEM","PDF"]', 5, 65, 'EY — GRC', 'published'),
(p_id, 2, 'AI Architecture Generator', 'LLM génère archi sécurisée complète depuis cahier des charges', 'LLM qui prend un cahier des charges business et génère architecture sécurisée complète : diagrammes, FW rules, IAM policies, PKI, backup, DR plan. Ref : github.com/mingrammer/diagrams', '["Python","Flask","draw.io API","React","PDF"]', 5, 60, 'FR / LU — Architecture', 'published'),
(p_id, 3, 'Continuous Security Posture AI', 'Agent 24/7 scan AD+FW+cloud+endpoints + CIS/ISO27001 + tickets', 'Agent 24/7 scanne AD+FW+cloud+endpoints, compare vs CIS+ISO27001 temps réel, détecte régressions <1h, auto-génère tickets remediation priorisés. Ref : github.com/topics/security-audit', '["Python","SSH","WinRM","CIS parsers","Flask"]', 5, 60, 'EY — Continuous Audit', 'published'),
(p_id, 4, 'NIS2 Compliance Dashboard', 'Dashboard NIS2 · track conformité + rapports régulateurs auto', 'Dashboard spécifique NIS2 (directive EU 2024) : mappe les exigences, track conformité par entité, génère rapports pour régulateurs auto. Ref : digital-strategy.ec.europa.eu/en/policies/nis2-directive', '["Python","Flask","React","PostgreSQL","PDF"]', 4, 55, 'LU / FR — Réglementation', 'published'),
(p_id, 5, 'Adaptive Security Training Platform', 'LLM génère phishing simulations par employé · prédit qui sera ciblé', 'LLM génère phishing simulations personnalisées par employé (langue, contexte métier, niveau), mesure risque humain ML, prédit qui sera ciblé. Ref : getgophish.com', '["Python","Flask","GoPhish API","LangChain","React"]', 4, 50, 'Sofrecom / EY — Awareness', 'published'),
(p_id, 6, 'AI Risk Quantification Engine', 'Traduit risques cyber en $ avec FAIR + Monte Carlo + rapports board', 'Agent qui traduit les risques cyber en valeur monétaire ($) avec la méthodologie FAIR, génère des rapports pour le board qui montrent le ROI de chaque investissement sécurité. Ref : fairinstitute.org', '["LangChain","FAIR model","Monte Carlo","PDF"]', 5, 55, 'EY — Cyber Risk Finance', 'published'),
(p_id, 7, 'Automated Board Report Generator', 'LLM prend toutes métriques sécu + génère rapport exec 1 page/mois', 'LLM qui prend toutes les métriques sécurité (SIEM, vulns, incidents, compliance) et génère automatiquement un rapport exécutif 1-page pour le board chaque mois. Ref : github.com/langchain-ai/langchain', '["LangChain","multi-API","Plotly","PDF"]', 4, 40, 'EY — CISO Reporting', 'published'),
(p_id, 8, 'AI Regulatory Change Monitor', 'Agent monitore changements réglementaires + impacts entreprise', 'Agent qui monitore les changements réglementaires (NIS2, DORA, EU AI Act, RGPD) et auto-génère les impacts sur l''entreprise + plan de mise en conformité. Ref : github.com/langchain-ai/langchain', '["LangChain","web scraping","NLP","alerting"]', 4, 45, 'LU / FR — Legal Tech', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 14 — Security Architecture + Soft Skills (3 projets)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=14;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'Secure Infrastructure Designer', 'Génère archi sécurisée complète depuis cahier des charges', 'Outil qui prend un cahier des charges (nombre users, services, budget) et génère une architecture sécurisée complète avec diagrammes, liste de contrôles, et estimation coûts.', '["Python","Flask","draw.io API","React","PDF"]', 5, 60, 'FR / LU — Architecture', 'published'),
(p_id, 2, 'Automated Compliance Checker', 'Scan infra + vérifie CIS + ISO27001 + gap analysis + remediation', 'Scanne une infra (AD, firewall, configs, SIEM) et vérifie la conformité avec CIS Benchmarks + ISO 27001 Annex A, génère gap analysis + plan remediation.', '["Python","SSH","WinRM","CIS parsers","Flask","PDF"]', 5, 55, 'EY — Continuous Audit', 'published'),
(p_id, 3, 'Security Awareness Platform', 'Plateforme formation sécu + phishing simulation + gamification RH', 'Plateforme de formation sécu pour employés : phishing simulation + quiz + score + rapport RH + gamification.', '["Python","Flask","GoPhish API","React","PostgreSQL"]', 3, 40, 'EY / Sofrecom — Training', 'published');


-- ═══════════════════════════════════════════════════════
-- PHASE 15 — CAPSTONE (5 composants + 1 intégration)
-- ═══════════════════════════════════════════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=15;

INSERT INTO projets (phase_id, position, title, short_description, full_description, stack, difficulty, duration_hours, professional_context, status)
VALUES
(p_id, 1, 'SIEM ML Auto-Tuning', 'Module SIEM ensemble ML + auto-calibration + zero FP mode', 'Module SIEM avec ML ensemble qui s''auto-calibre, détecte APTs, zero false positive mode.', '["ELK","Scikit-learn","Autoencoder","Transformer"]', 5, 80, 'Portfolio ultime', 'published'),
(p_id, 2, 'IDS Comportemental eBPF', 'IDS kernel-level profile process · détecte zero-day par déviation', 'Module IDS kernel-level qui profile processus et détecte zero-day par déviation comportementale.', '["C","eBPF","PyTorch","Suricata"]', 5, 100, 'Portfolio ultime', 'published'),
(p_id, 3, 'Swarm Agents Cyber Defense', 'Orchestration multi-agents 24/7 : hunter/responder/analyst/reporter', 'Orchestration multi-agents : hunter + responder + analyst + reporter coopèrent 24/7 via message bus.', '["LangGraph","CrewAI","APIs"]', 5, 120, 'Portfolio ultime', 'published'),
(p_id, 4, 'Digital Twin + Self-Healing', 'Jumeau numérique réseau + auto-reconfiguration FW + rollback', 'Jumeau numérique réseau + auto-reconfiguration firewall + rollback si attaque détectée.', '["Scapy","D3.js","pfSense API","Docker"]', 5, 90, 'Portfolio ultime', 'published'),
(p_id, 5, 'CAPSTONE INTEGRATION — Autonomous Cyber Defense System', 'TOUT INTÉGRÉ · le projet portfolio qui n''existe nulle part', 'TOUT INTÉGRÉ : SIEM ML + IDS eBPF + swarm agents IA + digital twin + self-healing + compliance auto NIS2/ISO27001 + dashboard React temps réel + Docker Compose. LE projet portfolio qui n''existe dans aucun cursus, aucune université, aucun bootcamp. Ref : github.com/langchain-ai/langgraph', '["PyTorch","LangGraph","ELK","Suricata","React","Docker"]', 5, 200, 'Portfolio ultime — TOUS marchés', 'published');

END $$;
