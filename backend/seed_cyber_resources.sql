-- Certifs + YouTube + Labs pour les 15 phases Cyber
-- Source : roadmap Fadhel Soudani 2026-2028

DO $$
DECLARE
  p_id INTEGER;
BEGIN

-- ═══════════════════ PHASE 1 — Toolbox Arsenal ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=1;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'ISC2 CC (Certified in Cybersecurity)', 'ISC2', 'https://www.isc2.org/landing/1mcc', true, 1),
(p_id, 'EC-Council CEH Essentials', 'EC-Council', 'https://codered.eccouncil.org', true, 2),
(p_id, 'Cisco Networking Basics', 'Cisco', 'https://www.netacad.com', true, 3);
INSERT INTO youtube_channels (phase_id, name, url, description, position) VALUES
(p_id, 'NetworkChuck', 'https://youtube.com/@NetworkChuck', 'Build Your Hacking Lab', 1),
(p_id, 'David Bombal', 'https://youtube.com/@davidbombal', 'Ethical Hacking 12h', 2),
(p_id, 'HackerSploit', 'https://youtube.com/@HackerSploit', 'Kali Linux Beginners', 3),
(p_id, 'John Hammond', 'https://youtube.com/@_JohnHammond', 'Start Cyber Security', 4),
(p_id, 'Null Byte', 'https://youtube.com/@NullByteWHT', 'Top 20 Hacking Tools', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'TryHackMe', 'https://tryhackme.com', true, 1),
(p_id, 'Hack The Box', 'https://app.hackthebox.com', true, 2),
(p_id, 'HTB Academy', 'https://academy.hackthebox.com', true, 3),
(p_id, 'PortSwigger Web Security Academy', 'https://portswigger.net/web-security', true, 4),
(p_id, 'CyberDefenders', 'https://cyberdefenders.org', true, 5),
(p_id, 'LetsDefend', 'https://letsdefend.io', true, 6),
(p_id, 'VulnHub', 'https://vulnhub.com', true, 7),
(p_id, 'OverTheWire', 'https://overthewire.org', true, 8),
(p_id, 'picoCTF', 'https://picoctf.org', true, 9),
(p_id, 'MITRE CALDERA', 'https://caldera.mitre.org', true, 10),
(p_id, 'Atomic Red Team', 'https://atomicredteam.io', true, 11),
(p_id, 'CyberChef', 'https://gchq.github.io/CyberChef', true, 12),
(p_id, 'ROP Emporium', 'https://ropemporium.com', true, 13);

-- ═══════════════════ PHASE 2 — Pentest Pratique ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=2;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'ISC2 CC', 'ISC2', 'https://www.isc2.org/landing/1mcc', true, 1),
(p_id, 'TryHackMe Jr Pentester Certificate', 'TryHackMe', 'https://tryhackme.com/path/outline/jrpenetrationtester', true, 2),
(p_id, 'PortSwigger badge tous labs', 'PortSwigger', 'https://portswigger.net/web-security/all-labs', true, 3),
(p_id, 'eJPT (INE)', 'INE', 'https://ine.com/learning/certifications/internal/ejpt', false, 4),
(p_id, 'EC-Council EHE', 'EC-Council', 'https://codered.eccouncil.org', true, 5);
INSERT INTO youtube_channels (phase_id, name, url, description, position) VALUES
(p_id, 'TheCyberMentor', 'https://youtube.com/@TCMSecurityAcademy', 'Full Pentest 15h', 1),
(p_id, 'IppSec', 'https://youtube.com/@ippsec', 'HTB Walkthroughs', 2),
(p_id, 'HackerSploit', 'https://youtube.com/@HackerSploit', 'Burp Suite tutorials', 3),
(p_id, 'Null Byte', 'https://youtube.com/@NullByteWHT', 'SQLi Tutorial', 4),
(p_id, 'zSecurity', 'https://youtube.com/@zaborSecurity', 'Web Hacking', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, '30 machines TryHackMe', 'https://tryhackme.com/hacktivities', true, 1),
(p_id, '20 machines HTB', 'https://app.hackthebox.com/machines', true, 2),
(p_id, '10 machines VulnHub', 'https://vulnhub.com', true, 3),
(p_id, 'Metasploitable 2+3', 'https://sourceforge.net/projects/metasploitable', true, 4),
(p_id, 'PrivEsc Linux (THM)', 'https://tryhackme.com/room/linprivesc', true, 5),
(p_id, 'PrivEsc Windows (THM)', 'https://tryhackme.com/room/windows10privesc', true, 6),
(p_id, '30 hashes crackés', 'https://hashcat.net/wiki/doku.php?id=example_hashes', true, 7);

-- ═══════════════════ PHASE 3 — SOC & Blue Team ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=3;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'LetsDefend SOC Analyst', 'LetsDefend', 'https://app.letsdefend.io/path/soc-analyst-learning-path', true, 1),
(p_id, 'TryHackMe SOC Level 1', 'TryHackMe', 'https://tryhackme.com/path/outline/soclevel1', true, 2),
(p_id, 'Splunk Core Certified User', 'Splunk', 'https://education.splunk.com/single-subject-courses', true, 3),
(p_id, 'Fortinet NSE 1-3', 'Fortinet', 'https://training.fortinet.com', true, 4),
(p_id, 'EC-Council SCE', 'EC-Council', 'https://codered.eccouncil.org', true, 5),
(p_id, 'Security Blue Team Intro', 'Security Blue Team', 'https://securityblue.team/courses', true, 6);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'John Hammond', 'https://youtube.com/@_JohnHammond', 1),
(p_id, '13Cubed', 'https://youtube.com/@13Cubed', 2),
(p_id, 'Simply Cyber', 'https://youtube.com/@SimplyCyber', 3),
(p_id, 'MyDFIR', 'https://youtube.com/@MyDFIR', 4),
(p_id, 'LetsDefend', 'https://youtube.com/@LetsDefend', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'ELK déployé Docker', 'https://elastic.co', true, 1),
(p_id, 'Splunk Free déployé', 'https://www.splunk.com/en_us/download/splunk-free.html', true, 2),
(p_id, 'Wazuh déployé', 'https://wazuh.com', true, 3),
(p_id, 'Suricata IDS + règles', 'https://suricata.io', true, 4),
(p_id, 'MISP déployé', 'https://misp-project.org', true, 5),
(p_id, '150+ alertes LetsDefend', 'https://letsdefend.io', true, 6),
(p_id, 'Splunk BOTS v1+v2', 'https://github.com/splunk/botsv2', true, 7),
(p_id, '5 dumps Volatility', 'https://volatilityfoundation.org', true, 8),
(p_id, '20 attaques MITRE ATT&CK', 'https://attack.mitre.org', true, 9);

-- ═══════════════════ PHASE 4 — Red Team AD ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=4;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'TryHackMe Red Team Path', 'TryHackMe', 'https://tryhackme.com/path/outline/redteaming', true, 1),
(p_id, 'TryHackMe PT1 (EXAM 48h)', 'TryHackMe', 'https://tryhackme.com/r/certifications/pt1', false, 2),
(p_id, 'HTB CPTS (EXAM 10j)', 'Hack The Box', 'https://academy.hackthebox.com/preview/certifications/htb-certified-penetration-testing-specialist', false, 3),
(p_id, 'CRTO (EXAM 48h AD)', 'Zero-Point Security', 'https://training.zeropointsecurity.co.uk/courses/red-team-ops', false, 4),
(p_id, 'HTB CBBH (EXAM 7j web)', 'Hack The Box', 'https://academy.hackthebox.com/preview/certifications/htb-certified-bug-bounty-hunter', false, 5);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'TheCyberMentor', 'https://youtube.com/@TCMSecurityAcademy', 1),
(p_id, 'HackerSploit', 'https://youtube.com/@HackerSploit', 2),
(p_id, 'IppSec', 'https://youtube.com/@ippsec', 3),
(p_id, 'John Hammond', 'https://youtube.com/@_JohnHammond', 4),
(p_id, 'SANS Offensive Operations', 'https://youtube.com/@SANSOffensiveOperations', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'AD lab DVAD', 'https://github.com/safebuffer/vulnerable-AD', true, 1),
(p_id, 'HTB AD track 10 boxes', 'https://app.hackthebox.com', true, 2),
(p_id, 'THM Throwback', 'https://tryhackme.com/network/throwback', false, 3),
(p_id, 'THM Attacktive Directory', 'https://tryhackme.com/room/attacktivedirectory', true, 4),
(p_id, 'Sliver C2 déployé', 'https://github.com/BishopFox/sliver', true, 5),
(p_id, 'GoPhish campaign', 'https://getgophish.com', true, 6);

-- ═══════════════════ PHASE 5 — AI × Cybersec ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=5;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'TryHackMe SAL1 (EXAM 24h)', 'TryHackMe', 'https://tryhackme.com/r/certifications/sal1', false, 1),
(p_id, 'HTB CDSA (EXAM 7j)', 'Hack The Box', 'https://academy.hackthebox.com/preview/certifications/htb-certified-defensive-security-analyst', false, 2),
(p_id, 'Activeloop Gen AI 360', 'Activeloop', 'https://learn.activeloop.ai', true, 3),
(p_id, 'Kaggle Cyber Competitions', 'Kaggle', 'https://kaggle.com/competitions', true, 4);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'LiveOverflow', 'https://youtube.com/@LiveOverflow', 1),
(p_id, 'John Hammond', 'https://youtube.com/@_JohnHammond', 2),
(p_id, 'NetworkChuck', 'https://youtube.com/@NetworkChuck', 3),
(p_id, 'David Bombal', 'https://youtube.com/@davidbombal', 4),
(p_id, 'SANS Institute', 'https://youtube.com/@SANSInstitute', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'CIC-IDS2017 Dataset', 'https://www.unb.ca/cic/datasets/ids-2017.html', true, 1),
(p_id, 'EMBER Malware Dataset', 'https://github.com/elastic/ember', true, 2),
(p_id, 'MalwareBazaar', 'https://bazaar.abuse.ch', true, 3),
(p_id, 'Atomic Red Team 30 tests', 'https://atomicredteam.io', true, 4),
(p_id, 'APT29 CALDERA', 'https://caldera.mitre.org', true, 5);

-- ═══════════════════ PHASE 6 — Advanced Red Team ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=6;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'OSCP (EXAM 24h)', 'OffSec', 'https://www.offsec.com/courses/pen-200', false, 1),
(p_id, 'CRTO (EXAM 48h AD)', 'Zero-Point Security', 'https://training.zeropointsecurity.co.uk/courses/red-team-ops', false, 2),
(p_id, 'OSEP (EXAM 48h évasion)', 'OffSec', 'https://www.offsec.com/courses/pen-300', false, 3),
(p_id, 'OSED (EXAM 48h exploits)', 'OffSec', 'https://www.offsec.com/courses/exp-301', false, 4),
(p_id, 'CRTP (EXAM 24h AD)', 'Altered Security', 'https://www.alteredsecurity.com/adlab', false, 5),
(p_id, 'HTB CPTS (EXAM 10j)', 'Hack The Box', 'https://academy.hackthebox.com/preview/certifications', false, 6);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'SANS Offensive Operations', 'https://youtube.com/@SANSOffensiveOperations', 1),
(p_id, 'MalwareTech', 'https://youtube.com/@MalwareTechBlog', 2),
(p_id, 'Crow', 'https://youtube.com/@crow', 3),
(p_id, 'Sektor7', 'https://youtube.com/@Sektor7Net', 4),
(p_id, 'LiveOverflow', 'https://youtube.com/@LiveOverflow', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'Malware Dev Academy', 'https://malwaredev.academy', false, 1),
(p_id, 'Sektor7 RED TEAM Operator', 'https://institute.sektor7.net', false, 2),
(p_id, 'Corelan tutorials', 'https://www.corelan.be', true, 3),
(p_id, 'ROP Emporium TOUS', 'https://ropemporium.com', true, 4),
(p_id, 'how2heap', 'https://github.com/shellphish/how2heap', true, 5),
(p_id, 'HEVD driver exploit', 'https://github.com/hacksysteam/HackSysExtremeVulnerableDriver', true, 6),
(p_id, 'SysWhispers3', 'https://github.com/klezVirus/SysWhispers3', true, 7);

-- ═══════════════════ PHASE 7 — Advanced DFIR ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=7;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'GCIH (GIAC Incident Handler)', 'GIAC', 'https://www.giac.org/certifications/certified-incident-handler-gcih', false, 1),
(p_id, 'GCFA (GIAC Forensic Analyst)', 'GIAC', 'https://www.giac.org/certifications/certified-forensic-analyst-gcfa', false, 2),
(p_id, 'BTL1 (Security Blue Team)', 'Security Blue Team', 'https://securityblue.team/courses/blue-team-level-1', false, 3),
(p_id, 'HTB CDSA', 'Hack The Box', 'https://academy.hackthebox.com', false, 4);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, '13Cubed', 'https://youtube.com/@13Cubed', 1),
(p_id, 'MyDFIR', 'https://youtube.com/@MyDFIR', 2),
(p_id, 'John Hammond', 'https://youtube.com/@_JohnHammond', 3),
(p_id, 'SANS DFIR', 'https://youtube.com/@SANSInstitute', 4);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'Volatility Memory Samples', 'https://github.com/volatilityfoundation/volatility/wiki/Memory-Samples', true, 1),
(p_id, 'CyberDefenders Blue Team Labs', 'https://cyberdefenders.org', true, 2),
(p_id, 'plaso / log2timeline', 'https://github.com/log2timeline/plaso', true, 3),
(p_id, 'KAPE', 'https://www.kroll.com/en/insights/publications/cyber/kroll-artifact-parser-extractor-kape', true, 4),
(p_id, 'TheHive + Cortex', 'https://thehive-project.org', true, 5);

-- ═══════════════════ PHASE 8 — Agentic AI ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=8;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'LangChain Academy', 'LangChain', 'https://academy.langchain.com', true, 1),
(p_id, 'Activeloop Gen AI 360', 'Activeloop', 'https://learn.activeloop.ai', true, 2),
(p_id, 'Anthropic API Certification', 'Anthropic', 'https://docs.anthropic.com', true, 3);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'Sam Witteveen', 'https://youtube.com/@samwitteveen', 1),
(p_id, 'AI Jason', 'https://youtube.com/@AIJasonZ', 2),
(p_id, 'Anthropic', 'https://youtube.com/@AnthropicAI', 3),
(p_id, 'Matt Williams', 'https://youtube.com/@technovangelist', 4),
(p_id, 'David Bombal', 'https://youtube.com/@davidbombal', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'LangChain Agents + Tools', 'https://github.com/langchain-ai/langchain', true, 1),
(p_id, 'LangGraph Workflows', 'https://github.com/langchain-ai/langgraph', true, 2),
(p_id, 'CrewAI Multi-Agent', 'https://github.com/joaomdmoura/crewAI', true, 3),
(p_id, 'MCP (Model Context Protocol)', 'https://modelcontextprotocol.io', true, 4),
(p_id, 'Model Context Protocol SDK', 'https://github.com/modelcontextprotocol', true, 5);

-- ═══════════════════ PHASE 9 — Expert Cloud+Web+AI ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=9;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'OSWE (EXAM 48h whitebox web)', 'OffSec', 'https://www.offsec.com/courses/web-300', false, 1),
(p_id, 'OSEP (EXAM 48h évasion)', 'OffSec', 'https://www.offsec.com/courses/pen-300', false, 2),
(p_id, 'BTL2', 'Security Blue Team', 'https://securityblue.team/courses/blue-team-level-2', false, 3),
(p_id, 'AWS Security Specialty', 'AWS', 'https://aws.amazon.com/certification/certified-security-specialty', false, 4),
(p_id, 'CRTP', 'Altered Security', 'https://www.alteredsecurity.com/adlab', false, 5),
(p_id, 'CKS Kubernetes Security', 'Linux Foundation', 'https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist', false, 6);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'SANS Cloud Security', 'https://youtube.com/@SANSCloudSecurity', 1),
(p_id, 'Day Cyberwox', 'https://youtube.com/@DayCyberwox', 2),
(p_id, 'HackerSploit', 'https://youtube.com/@HackerSploit', 3),
(p_id, 'Computerphile', 'https://youtube.com/@Computerphile', 4),
(p_id, 'LiveOverflow', 'https://youtube.com/@LiveOverflow', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'CloudGoat AWS', 'https://github.com/RhinoSecurityLabs/cloudgoat', true, 1),
(p_id, 'AzureGoat', 'https://github.com/ine-labs/AzureGoat', true, 2),
(p_id, 'kube-hunter', 'https://github.com/aquasecurity/kube-hunter', true, 3),
(p_id, 'Pacu', 'https://github.com/RhinoSecurityLabs/pacu', true, 4),
(p_id, 'Prowler', 'https://github.com/prowler-cloud/prowler', true, 5),
(p_id, 'SSTI labs', 'https://portswigger.net/web-security', true, 6);

-- ═══════════════════ PHASE 10 — AI/ML Security ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=10;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'Activeloop Gen AI 360', 'Activeloop', 'https://learn.activeloop.ai', true, 1),
(p_id, 'AI Red Teaming Workshop (PyRIT)', 'Microsoft', 'https://github.com/Azure/PyRIT', true, 2),
(p_id, 'Certified AI Security Professional', 'SANS', 'https://www.sans.org', false, 3);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'Yannic Kilcher', 'https://youtube.com/@YannicKilcher', 1),
(p_id, 'Two Minute Papers', 'https://youtube.com/@TwoMinutePapers', 2),
(p_id, 'SANS Institute', 'https://youtube.com/@SANSInstitute', 3),
(p_id, 'Computerphile', 'https://youtube.com/@Computerphile', 4);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'PyRIT (Microsoft)', 'https://github.com/Azure/PyRIT', true, 1),
(p_id, 'Garak (Nvidia)', 'https://github.com/NVIDIA/garak', true, 2),
(p_id, 'DeepTeam', 'https://github.com/confident-ai/deepteam', true, 3),
(p_id, 'Counterfit', 'https://github.com/Azure/counterfit', true, 4),
(p_id, 'Adversarial Robustness Toolbox (IBM)', 'https://github.com/Trusted-AI/adversarial-robustness-toolbox', true, 5),
(p_id, 'MITRE ATLAS', 'https://atlas.mitre.org', true, 6);

-- ═══════════════════ PHASE 11 — Post-Quantum + Zero Trust ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=11;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'IBM Quantum Computing', 'IBM', 'https://quantum.ibm.com/learning', true, 1),
(p_id, 'NIST PQC Standards Study', 'NIST', 'https://csrc.nist.gov/projects/post-quantum-cryptography', true, 2),
(p_id, 'CISSP ISSAP', 'ISC2', 'https://www.isc2.org/certifications/issap', false, 3),
(p_id, 'Zero Trust Certified', 'Forrester / CSA', 'https://cloudsecurityalliance.org', false, 4);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'Computerphile', 'https://youtube.com/@Computerphile', 1),
(p_id, 'IBM Research', 'https://youtube.com/@IBMResearch', 2),
(p_id, 'SANS Institute', 'https://youtube.com/@SANSInstitute', 3),
(p_id, 'David Bombal', 'https://youtube.com/@davidbombal', 4),
(p_id, 'NetworkChuck', 'https://youtube.com/@NetworkChuck', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'liboqs (Open Quantum Safe)', 'https://github.com/open-quantum-safe/liboqs', true, 1),
(p_id, 'OpenZiti (ZTNA)', 'https://openziti.io', true, 2),
(p_id, 'Calico Network Policy (K8s)', 'https://www.tigera.io/project-calico', true, 3),
(p_id, 'Istio Service Mesh', 'https://istio.io', true, 4),
(p_id, 'IBM Quantum Experience', 'https://quantum.ibm.com', true, 5);

-- ═══════════════════ PHASE 12 — OT/ICS + Supply Chain + DevSecOps ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=12;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'ICS-CERT training (DHS/CISA)', 'CISA', 'https://us-cert.cisa.gov/ics/Training-Available-Through-ICS-CERT', true, 1),
(p_id, 'GICSP (GIAC ICS Security)', 'GIAC', 'https://www.giac.org/certifications/global-industrial-cyber-security-professional-gicsp', false, 2),
(p_id, 'CDP DevSecOps Professional', 'Practical DevSecOps', 'https://www.practical-devsecops.com/certified-devsecops-professional', false, 3),
(p_id, 'CKS Kubernetes Security', 'Linux Foundation', 'https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist', false, 4);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'SANS ICS', 'https://youtube.com/@SANSInstitute', 1),
(p_id, 'David Bombal', 'https://youtube.com/@davidbombal', 2),
(p_id, 'Aqua Security', 'https://youtube.com/@AquaSecTeam', 3),
(p_id, 'HackerSploit', 'https://youtube.com/@HackerSploit', 4),
(p_id, 'John Hammond', 'https://youtube.com/@_JohnHammond', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'GRFICSv2 ICS lab', 'https://github.com/Fortiphyd/GRFICSv2', true, 1),
(p_id, 'OpenPLC simulateur', 'https://openplcproject.com', true, 2),
(p_id, 'MITRE ATT&CK for ICS', 'https://attack.mitre.org/matrices/ics', true, 3),
(p_id, 'Syft + Grype', 'https://github.com/anchore/syft', true, 4),
(p_id, 'Sigstore signing', 'https://sigstore.dev', true, 5),
(p_id, 'Semgrep SAST', 'https://semgrep.dev', true, 6),
(p_id, 'HashiCorp Vault', 'https://vaultproject.io', true, 7),
(p_id, 'Falco runtime security', 'https://falco.org', true, 8);

-- ═══════════════════ PHASE 13 — GRC ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=13;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'ISO 27001 Lead Implementer', 'PECB / BSI', 'https://pecb.com/en/education-and-certification-for-individuals/iso-iec-27001', false, 1),
(p_id, 'ISO 27001 Lead Auditor', 'PECB', 'https://pecb.com', false, 2),
(p_id, 'CompTIA Security+', 'CompTIA', 'https://www.comptia.org/certifications/security', false, 3),
(p_id, 'CISM (ISACA)', 'ISACA', 'https://www.isaca.org/credentialing/cism', false, 4),
(p_id, 'CRISC (ISACA)', 'ISACA', 'https://www.isaca.org/credentialing/crisc', false, 5),
(p_id, 'NIST CSF Self-Assessment', 'NIST', 'https://csf.tools', true, 6);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'Simply Cyber (Gerald Auger)', 'https://youtube.com/@SimplyCyber', 1),
(p_id, 'SANS Institute', 'https://youtube.com/@SANSInstitute', 2),
(p_id, 'David Bombal', 'https://youtube.com/@davidbombal', 3),
(p_id, 'Infosec Institute', 'https://youtube.com/@InfosecInstitute', 4);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'NIST CSF 2.0', 'https://www.nist.gov/cyberframework', true, 1),
(p_id, 'NIST SP 800-53', 'https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final', true, 2),
(p_id, 'NIST AI RMF', 'https://www.nist.gov/itl/ai-risk-management-framework', true, 3),
(p_id, 'EBIOS Risk Manager', 'https://cyber.gouv.fr/la-methode-ebios-risk-manager', true, 4),
(p_id, 'FAIR Institute', 'https://www.fairinstitute.org', true, 5),
(p_id, 'NIS2 Directive EU 2024', 'https://digital-strategy.ec.europa.eu/en/policies/nis2-directive', true, 6);

-- ═══════════════════ PHASE 14 — Architecture + Soft Skills ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=14;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'CCSP (Cloud Security Pro)', 'ISC2', 'https://www.isc2.org/certifications/ccsp', false, 1),
(p_id, 'AWS Solutions Architect Associate', 'AWS', 'https://aws.amazon.com/certification/certified-solutions-architect-associate', false, 2),
(p_id, 'CompTIA CASP+', 'CompTIA', 'https://www.comptia.org/certifications/comptia-advanced-security-practitioner', false, 3),
(p_id, 'TOGAF', 'The Open Group', 'https://www.opengroup.org/togaf', false, 4),
(p_id, 'SANS MGT512 Security Leadership', 'SANS', 'https://www.sans.org/cyber-security-courses/security-leadership-essentials-managers', false, 5),
(p_id, 'Bug Bounty Hunter (HackerOne)', 'HackerOne', 'https://hackerone.com', true, 6);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'Simply Cyber', 'https://youtube.com/@SimplyCyber', 1),
(p_id, 'TheCyberMentor', 'https://youtube.com/@TCMSecurityAcademy', 2),
(p_id, 'SANS Cloud Security', 'https://youtube.com/@SANSCloudSecurity', 3),
(p_id, 'NetworkChuck', 'https://youtube.com/@NetworkChuck', 4);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'SABSA framework', 'https://sabsa.org', true, 1),
(p_id, 'Keycloak SSO', 'https://www.keycloak.org', true, 2),
(p_id, 'FreeIPA (MFA)', 'https://www.freeipa.org', true, 3),
(p_id, 'Borg Backup', 'https://www.borgbackup.org', true, 4),
(p_id, 'CTFtime (Top 10% national)', 'https://ctftime.org', true, 5);

-- ═══════════════════ PHASE 15 — CAPSTONE ═══════════════════
SELECT id INTO p_id FROM phases WHERE domain_id=1 AND position=15;
INSERT INTO certifications (phase_id, name, organism, url, is_free, position) VALUES
(p_id, 'CISSP (si 5+ ans XP)', 'ISC2', 'https://www.isc2.org/certifications/cissp', false, 1),
(p_id, 'GREM (Reverse Engineering Malware)', 'GIAC', 'https://www.giac.org/certifications/reverse-engineering-malware-grem', false, 2),
(p_id, 'SANS SEC595 Applied DS Cyber', 'SANS', 'https://www.sans.org/cyber-security-courses/applied-data-science-machine-learning', false, 3);
INSERT INTO youtube_channels (phase_id, name, url, position) VALUES
(p_id, 'TheCyberMentor', 'https://youtube.com/@TCMSecurityAcademy', 1),
(p_id, 'NetworkChuck', 'https://youtube.com/@NetworkChuck', 2),
(p_id, 'SANS Institute', 'https://youtube.com/@SANSInstitute', 3),
(p_id, 'David Bombal', 'https://youtube.com/@davidbombal', 4),
(p_id, 'John Hammond', 'https://youtube.com/@_JohnHammond', 5);
INSERT INTO labs (phase_id, name, url, is_free, position) VALUES
(p_id, 'Atomic Red Team', 'https://atomicredteam.io', true, 1),
(p_id, 'MITRE CALDERA', 'https://caldera.mitre.org', true, 2),
(p_id, 'RITA', 'https://github.com/activecm/rita', true, 3),
(p_id, 'Suricata + Sigma', 'https://suricata.io', true, 4),
(p_id, 'D3.js', 'https://d3js.org', true, 5);

END $$;
