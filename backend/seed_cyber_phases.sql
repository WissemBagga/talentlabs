-- Remplissage des 12 phases Cybersécurité (Fadhel Soudani - ICT Engineer)
-- Source : roadmap Cybersecurity + AI + Agentic AI 2026-2028

UPDATE phases SET
  emoji = '🧰',
  title = 'Toolbox Arsenal',
  subtitle = 'Installer et maîtriser les 116 outils de l''arsenal',
  description = E'Phase fondation (3 semaines). Tu installes et configures ton environnement complet : Kali + FlareVM + REMnux + Ubuntu Server + VirtualBox + Docker. Python 3.12, Rust, Go, C (GCC), NASM. Libs Python sécurité (Scapy, Impacket, Pwntools, Volatility). Libs Python IA (PyTorch, LangChain, LangGraph, CrewAI). Outils recon (Nmap, Masscan, Gobuster, ffuf). Exploitation (Metasploit, Burp, SQLmap, Hashcat, NetExec, Mimikatz, BloodHound). C2 & post-exploitation (Sliver, Havoc, GoPhish, SysWhispers3). SIEM (Splunk, ELK, Wazuh, Suricata, Sysmon, Sigma, YARA, MISP). Forensics (Volatility, KAPE, Wireshark, Autopsy). Malware RE (Ghidra, x64dbg, IDA Free). AI Red Teaming (PyRIT, Garak, Counterfit, ART). Cloud (Pacu, Prowler, kube-hunter).\n\n**Livrables** : 8 projets dont AI Lab Orchestrator (IaC déploie AD+ELK+Suricata+Wazuh+MISP en 1 commande), Automated Tool Updater, Lab builder documenté.',
  duration_hours = 120,
  status = 'published'
WHERE domain_id = 1 AND position = 1;

UPDATE phases SET
  emoji = '🎯',
  title = 'Pentest Pratique Direct',
  subtitle = 'Web + infra · 30 machines THM + 20 HTB + 10 VulnHub',
  description = E'Phase offensive fondamentale (Mois 1-3). Tu maîtrises OWASP Top 10 sur PortSwigger Web Security Academy (tous labs). 30 machines TryHackMe + 20 Hack The Box + 10 VulnHub résolues. Metasploitable 2+3, PrivEsc Linux/Windows, 30 hashes crackés.\n\n**Certifs visées** : ISC2 CC (gratuit), THM Jr Pentester, PortSwigger badge complet, eJPT (INE), EC-Council EHE.\n\n**Livrables** : 8 projets dont AI Pentest Report Generator (scanner → LLM → PDF niveau consulting), Real-Time Browser Shield (ML anti-phishing zero-day), Automated Recon Framework (subdomain + port scan + screenshot orchestré par agents), AI Vulnerability Explainer, Autonomous Web Fuzzer, Pentest Knowledge Graph Neo4j.',
  duration_hours = 360,
  status = 'published'
WHERE domain_id = 1 AND position = 2;

UPDATE phases SET
  emoji = '🛡️',
  title = 'SOC & Blue Team',
  subtitle = '200+ alertes triées · SIEM · IR · Forensics',
  description = E'Phase défensive (Mois 3-6). Tu déploies SOC lab complet : ELK + Splunk Free + Wazuh + Suricata IDS + MISP. Tu tries 150+ alertes LetsDefend, 50 phishing, 20 incidents CyberDefenders, Splunk BOTS v1+v2, 30 règles Sigma + 15 règles YARA. 5 dumps Volatility, 10 PCAPs d''attaques, 3 challenges Autopsy, 20 attaques MITRE ATT&CK.\n\n**Certifs visées** : LetsDefend SOC Analyst, TryHackMe SOC Level 1, Splunk Core Certified User, Fortinet NSE 1-3, EC-Council SCE, Security Blue Team Intro (toutes gratuites).\n\n**Livrables** : 8 projets dont Autonomous SOC Platform (SIEM next-gen ML ensemble), Threat Intel Fusion Engine (MISP + Neo4j + LLM), Smart Phishing Gateway, Telecom Fraud Detector (Sofrecom), Adaptive SIEM Rule Engine, AI Alert Enrichment Agent, NLP Log Analyzer, Autonomous Incident Responder.',
  duration_hours = 400,
  status = 'published'
WHERE domain_id = 1 AND position = 3;

UPDATE phases SET
  emoji = '⚔️',
  title = 'Red Team — AD, Évasion, C2',
  subtitle = 'Active Directory · AV evasion · Sliver C2',
  description = E'Phase Red Team (Mois 5-8). Tu maîtrises l''attaque Active Directory : DVAD lab, Kerberoasting, BloodHound exploitation, HTB AD track 10 boxes, THM Throwback + Attacktive Directory. Évasion AV avec 15 LOLBins testés, campagne GoPhish. Sliver C2 opérationnel.\n\n**Certifs visées** : TryHackMe Red Team Path, THM PT1 (48h exam), HTB CPTS (10j exam), CRTO (48h AD), HTB CBBH (7j web).\n\n**Livrables** : 8 projets dont Multi-Agent Red Team Swarm (5 agents LLM coopèrent : recon + web + AD + privesc + reporting), Adaptive Deception Platform (honeypots LLM), AD Attack Path Predictor (GNN sur BloodHound), C2 Traffic Generator for Blue Team, Automated Social Engineering Profiler, AI Phishing Campaign Generator, Autonomous AD Exploitation Agent, Attack Narrative Generator.',
  duration_hours = 450,
  status = 'published'
WHERE domain_id = 1 AND position = 4;

UPDATE phases SET
  emoji = '🤖',
  title = 'AI × Cybersécurité',
  subtitle = 'ML offensif + défensif · Purple Team automatisé',
  description = E'Phase IA sécurité (Mois 7-10). AI offensive : fuzzer ML, recon ML DBSCAN, payloads polymorphes LLM. AI defensive : IDS ML CIC-IDS2017, anomaly detect Sysmon, classifier malware EMBER, NER IOCs, DNS tunneling detect. Purple Team : 30 techniques Atomic Red Team, APT29 CALDERA, Detection-as-Code pySigma.\n\n**Certifs visées** : TryHackMe SAL1 (24h), HTB CDSA (7j), Kaggle competitions cyber, Activeloop Gen AI 360.\n\n**Livrables** : 6 projets dont Self-Evolving Malware Classifier (PyTorch + EMBER + MalwareBazaar API + few-shot + SHAP), Next-Gen Endpoint Sentinel (eBPF + Transformer + psutil), Predictive Threat Intel Platform (Scrapy + SpaCy + MISP), Adversarial ML Robustness Tester (ART + 20+ attaques), Federated IDS (Flower FL + gRPC conforme RGPD), DGA Detection Engine (LSTM + Scapy + Zeek).',
  duration_hours = 420,
  status = 'published'
WHERE domain_id = 1 AND position = 5;

UPDATE phases SET
  emoji = '💥',
  title = 'Advanced Red Team — Exploit Dev',
  subtitle = 'Malware C/Rust · EDR bypass · C2 custom · ADCS',
  description = E'Phase élite offensive (Mois 10-15). Malware Dev Academy, Sektor7 RED TEAM Operator. Process injection techniques, 5 shellcodes custom. Exploit dev : Corelan tutorials, ROP Emporium tous, how2heap, HEVD driver exploit. EDR Evasion : SysWhispers3, Unhook NTDLL, InlineWhispers BOF. C2 Custom : build C2 HTTP Go, DNS C2 implementation. Advanced AD : ADCS ESC1-ESC8, Azure AD exploitation, Certified Pre-Owned whitepaper.\n\n**Certifs visées** : OSCP (24h), CRTO (48h AD), OSEP (48h évasion), OSED (48h exploits), CRTP (24h AD), HTB CPTS.\n\n**Livrables** : 8 projets dont Polymorphic C2 with AI Evasion (Rust + Go + LangChain), EDR Benchmarking Platform, Autonomous Exploit Chainer (CVE knowledge graph + LangChain + Neo4j), AI Payload Obfuscator, Zero-Day Exploit Prediction (GNN + Code2Vec), AI Shellcode Generator, Neural Network Packer, AI-Driven Lateral Movement Planner.',
  duration_hours = 600,
  status = 'published'
WHERE domain_id = 1 AND position = 6;

UPDATE phases SET
  emoji = '🔍',
  title = 'Advanced DFIR & Hunting',
  subtitle = 'Memory forensics · Timeline · Threat hunting proactif',
  description = E'Phase forensique avancée (Mois 10-16). Analyse mémoire Volatility profonde, timeline plaso/log2timeline, KAPE triage. Network forensics Zeek + RITA. Hunting sur Sysmon, détection LOLBins, beaconing C2, pass-the-hash, Kerberoasting. Incident response complet avec TheHive + Cortex + Shuffle SOAR.\n\n**Certifs visées** : GCIH, GCFA (SANS), BTL1 (Security Blue Team), HTB CDSA.\n\n**Livrables** : 9 projets dont Automated Memory Forensics Pipeline, Threat Hunting Query Builder (LLM → KQL/SPL), Timeline Anomaly Detector, YARA Rule Auto-Generator, Incident Replay Engine, Purple Team Automation, Cold Case Investigator (AI + IOCs historiques), Forensic Report Auto-Generator, Attacker TTP Profiler.',
  duration_hours = 500,
  status = 'published'
WHERE domain_id = 1 AND position = 7;

UPDATE phases SET
  emoji = '🧠',
  title = 'Agentic AI — Agents Autonomes',
  subtitle = 'LangGraph · CrewAI · Agents sécurité multi-step',
  description = E'Phase agentique (Mois 14-18). Tu construis des agents autonomes pour la cybersécurité avec LangGraph (state machines), CrewAI (multi-agents), MCP (Model Context Protocol). Agents qui analysent incidents, génèrent rapports, investiguent logs, exécutent pentests partiels. Integration avec APIs réelles (VirusTotal, Shodan, MISP, TheHive, Splunk).\n\n**Certifs visées** : LangChain Academy, Activeloop Gen AI 360, Anthropic API certification.\n\n**Livrables** : 10 projets dont SOC Copilot Agent, Pentest Assistant Agent, CVE Investigator Agent, Threat Intel Analyst Agent, Phishing Response Agent, Vulnerability Prioritizer Agent, Incident Timeline Agent, Compliance Auditor Agent, Report Writer Agent, Red/Blue Coordinator Meta-Agent.',
  duration_hours = 550,
  status = 'published'
WHERE domain_id = 1 AND position = 8;

UPDATE phases SET
  emoji = '☁️',
  title = 'Expert — Cloud + Web + AI',
  subtitle = 'AWS/Azure/GCP security · Web avancé · Bug bounty',
  description = E'Phase expert tri-cloud (Mois 16-20). AWS Security Specialty, Azure AZ-500, GCP Professional Cloud Security Engineer. Outils : Pacu, CloudGoat, AzureGoat, ROADtools, Prowler, kube-hunter, kube-bench. Web avancé : GraphQL injection, JWT attacks, OAuth bypass, WebSocket attacks, SSRF avancé, Prototype pollution. Bug bounty sur HackerOne + Bugcrowd.\n\n**Certifs visées** : AWS Certified Security Specialty, Azure AZ-500, GCP Cloud Security, HTB CBBH, OSWE (Web Expert).\n\n**Livrables** : 8 projets dont Multi-Cloud CSPM Agent, Kubernetes Security Scanner IA, Bug Bounty Target Analyzer, GraphQL Security Fuzzer, OAuth Flow Tester, Cloud Config Drift Detector, Container Escape Lab, Web Attack Chain Automator.',
  duration_hours = 500,
  status = 'published'
WHERE domain_id = 1 AND position = 9;

UPDATE phases SET
  emoji = '🎓',
  title = 'AI/ML Security',
  subtitle = 'Adversarial ML · Prompt injection · LLM security · MITRE ATLAS',
  description = E'Phase recherche IA sécurité (2027 H1). Tu maîtrises les attaques contre les modèles ML/LLM : prompt injection (direct/indirect), jailbreaks, model extraction, data poisoning, membership inference, adversarial examples (FGSM, PGD, CW). Défenses : input filtering, output moderation, watermarking, differential privacy. Framework MITRE ATLAS.\n\n**Certifs visées** : Activeloop Gen AI 360, AI Red Teaming Workshops (Microsoft PyRIT), Certified AI Security Professional.\n\n**Livrables** : 8 projets dont LLM Jailbreak Benchmark, Prompt Injection Detector, Model Watermark Validator, ML Data Poisoning Simulator, Adversarial Robustness Framework, AI Supply Chain Auditor, RAG Security Scanner, LLM Guardrails Engine.',
  duration_hours = 450,
  status = 'published'
WHERE domain_id = 1 AND position = 10;

UPDATE phases SET
  emoji = '🔐',
  title = 'Post-Quantum + Zero Trust',
  subtitle = 'Crypto post-quantique · ZT Architecture · mTLS everywhere',
  description = E'Phase architecture avancée (2027 H2). Cryptographie post-quantique (Kyber, Dilithium, Falcon, SPHINCS+), migration crypto classique → PQ. Zero Trust Architecture : BeyondCorp, NIST SP 800-207, SDP, micro-segmentation, continuous verification. Identity : SAML, OIDC, FIDO2, WebAuthn, passwordless.\n\n**Certifs visées** : CISSP ISSAP, SABSA Chartered Architect, Zero Trust Certified, Cloud Security Alliance CCSK.\n\n**Livrables** : 7 projets dont PQ Crypto Migration Tool, Zero Trust Policy Generator, mTLS Everywhere Automator, Identity Federation Lab, FIDO2 Deployment Kit, Crypto Agility Framework, ZT Maturity Assessor.',
  duration_hours = 400,
  status = 'published'
WHERE domain_id = 1 AND position = 11;

UPDATE phases SET
  emoji = '🏭',
  title = 'OT/ICS + Supply Chain + DevSecOps',
  subtitle = 'SCADA · Supply chain · SBOM · CI/CD security',
  description = E'Phase industrielle (2028). OT/ICS : Modbus, DNP3, IEC 60870, SCADA (Schneider, Siemens, Rockwell), PLC security. Supply chain : SBOM (CycloneDX, SPDX), SLSA framework, sigstore/cosign, Dependency-Track, SCA. DevSecOps : SAST (Semgrep, Snyk), DAST (OWASP ZAP), IaC scanning (Checkov, tfsec), container security (Trivy, Grype), secret scanning (gitleaks, trufflehog), GitHub Actions security.\n\n**Certifs visées** : GICSP (SANS), CSSLP, DevSecOps Foundation, SLSA Level 3 practitioner.\n\n**Livrables** : 8 projets dont ICS Protocol Fuzzer, SCADA Honeypot Intelligence, SBOM Auto-Generator + Risk Scorer, Supply Chain Attack Simulator, CI/CD Security Pipeline Template, Secret Scanner Meta-Tool, IaC Policy-as-Code Framework, Container Vuln Dashboard.',
  duration_hours = 500,
  status = 'published'
WHERE domain_id = 1 AND position = 12;
