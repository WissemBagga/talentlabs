"""Seed database — 16 domaines × 12 phases vides + admin Karim."""
import os
from app import create_app, db
from app.models.user import User
from app.models.domain import Domain
from app.models.phase import Phase
from app.models.review import Review
from app.models.offer import Offer
from app.models.company import Company
from sqlalchemy import text


DOMAINS_SEED = [
    {'name': 'Cybersécurité', 'slug': 'cybersecurite', 'icon': '🛡️',
     'stack': 'Pentest · SOC · Red/Blue Team · GRC', 'status': 'active',
     'supervisor_name_cache': 'Fadhel Soudani'},
    {'name': 'Data Science & IA', 'slug': 'data-science-ia', 'icon': '📊',
     'stack': 'Python · ML · LLM · RAG', 'status': 'active',
     'supervisor_name_cache': 'Fadhel Soudani'},
    {'name': 'Développement Web', 'slug': 'developpement-web', 'icon': '💻',
     'stack': 'React · Node · Flask · Docker', 'status': 'active',
     'supervisor_name_cache': 'Wissem Bagga'},
    {'name': 'Agents IA Autonomes', 'slug': 'agents-ia', 'icon': '🤖',
     'stack': 'Claude · LangGraph · MCP', 'status': 'active',
     'supervisor_name_cache': 'Karim Soudani'},
    {'name': 'Cloud & DevOps', 'slug': 'cloud-devops', 'icon': '☁️',
     'stack': 'AWS · Azure · Kubernetes', 'status': 'recruiting',
     'supervisor_name_cache': None},
    {'name': 'Mobile', 'slug': 'mobile', 'icon': '📱',
     'stack': 'Flutter · React Native · iOS', 'status': 'recruiting'},
    {'name': 'Blockchain & Web3', 'slug': 'blockchain', 'icon': '⛓️',
     'stack': 'Solidity · Ethereum · DeFi', 'status': 'recruiting'},
    {'name': 'IoT & Embarqués', 'slug': 'iot-embarques', 'icon': '🔌',
     'stack': 'Arduino · ESP32 · MQTT', 'status': 'recruiting'},
    {'name': 'UX / UI Design', 'slug': 'ux-ui', 'icon': '🎨',
     'stack': 'Figma · Design System', 'status': 'recruiting'},
    {'name': 'Game Development', 'slug': 'game-dev', 'icon': '🎮',
     'stack': 'Unity · Unreal · C# · Godot', 'status': 'recruiting'},
    {'name': 'Data Engineering', 'slug': 'data-engineering', 'icon': '🗄️',
     'stack': 'Spark · Airflow · Kafka', 'status': 'recruiting'},
    {'name': 'Product & UX Research', 'slug': 'product-ux', 'icon': '🔍',
     'stack': 'Interviews · A/B Tests', 'status': 'recruiting'},
    {'name': 'QA & Test Automation', 'slug': 'qa-test', 'icon': '🧪',
     'stack': 'Selenium · Cypress · Jest', 'status': 'recruiting'},
    {'name': 'Cyber Offensive', 'slug': 'cyber-offensive', 'icon': '⚔️',
     'stack': 'OSCP · Malware · Exploit', 'status': 'recruiting'},
    {'name': 'AI Engineering', 'slug': 'ai-engineering', 'icon': '⚡',
     'stack': 'MLOps · Fine-tuning · LLM Ops', 'status': 'recruiting'},
    {'name': 'FinTech & Banking', 'slug': 'fintech', 'icon': '💰',
     'stack': 'Paiement · Compliance', 'status': 'recruiting'},
]


def seed():
    app = create_app()
    with app.app_context():
        # Migration manuelle : colonnes offres_emploi
        try:
            db.session.execute(text('''
                DO $$
                BEGIN
                    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='offres_emploi') THEN
                        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='offres_emploi' AND column_name='country') THEN
                            ALTER TABLE offres_emploi ADD COLUMN country VARCHAR(10) DEFAULT 'TN';
                        END IF;
                        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='offres_emploi' AND column_name='company_id') THEN
                            ALTER TABLE offres_emploi ADD COLUMN company_id INTEGER;
                        END IF;
                    END IF;
                END$$;
            '''))
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            print(f'⚠️  Migration offers colonnes : {e}')

        db.create_all()

        # Migration : colonnes Project (specs PDF + screenshots)
        try:
            db.session.execute(text('''
                DO $$
                BEGIN
                    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='projets') THEN
                        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projets' AND column_name='specs_pdf_url') THEN
                            ALTER TABLE projets ADD COLUMN specs_pdf_url VARCHAR(500);
                        END IF;
                        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projets' AND column_name='specs_pdf_name') THEN
                            ALTER TABLE projets ADD COLUMN specs_pdf_name VARCHAR(250);
                        END IF;
                        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projets' AND column_name='specs_pdf_pages') THEN
                            ALTER TABLE projets ADD COLUMN specs_pdf_pages INTEGER;
                        END IF;
                        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projets' AND column_name='specs_pdf_size') THEN
                            ALTER TABLE projets ADD COLUMN specs_pdf_size INTEGER;
                        END IF;
                        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projets' AND column_name='specs_uploaded_at') THEN
                            ALTER TABLE projets ADD COLUMN specs_uploaded_at TIMESTAMP;
                        END IF;
                        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projets' AND column_name='specs_uploaded_by_id') THEN
                            ALTER TABLE projets ADD COLUMN specs_uploaded_by_id INTEGER REFERENCES users(id);
                        END IF;
                        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projets' AND column_name='screenshots') THEN
                            ALTER TABLE projets ADD COLUMN screenshots JSON DEFAULT '[]'::json;
                        END IF;
                    END IF;
                END$$;
            '''))
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            print(f'⚠️  Migration projets specs : {e}')

        # Indexes supplémentaires pour scale (idempotent) — offres
        try:
            db.session.execute(text('''
                CREATE INDEX IF NOT EXISTS idx_offers_type ON offres_emploi(type);
                CREATE INDEX IF NOT EXISTS idx_offers_country ON offres_emploi(country);
                CREATE INDEX IF NOT EXISTS idx_offers_active ON offres_emploi(active);
                CREATE INDEX IF NOT EXISTS idx_offers_created ON offres_emploi(created_at DESC);
                CREATE INDEX IF NOT EXISTS idx_offers_domain ON offres_emploi(domain_id);
                CREATE INDEX IF NOT EXISTS idx_offers_company ON offres_emploi(company_id);
                CREATE INDEX IF NOT EXISTS idx_offers_location ON offres_emploi(location);
            '''))
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            print(f'⚠️  Indexes offres : {e}')

        # Indexes scale : projets, CV, rapports, guides, phases, users
        try:
            db.session.execute(text('''
                -- Projets : tri par phase + status + popularité
                CREATE INDEX IF NOT EXISTS idx_projects_phase_pos ON projets(phase_id, position);
                CREATE INDEX IF NOT EXISTS idx_projects_status ON projets(status);
                CREATE INDEX IF NOT EXISTS idx_projects_difficulty ON projets(difficulty);
                CREATE INDEX IF NOT EXISTS idx_projects_views ON projets(views_count DESC);
                CREATE INDEX IF NOT EXISTS idx_projects_started ON projets(students_started DESC);
                CREATE INDEX IF NOT EXISTS idx_projects_created ON projets(created_at DESC);

                -- Phases : tri par domaine + position
                CREATE INDEX IF NOT EXISTS idx_phases_domain_pos ON phases(domain_id, position);
                CREATE INDEX IF NOT EXISTS idx_phases_status ON phases(status);

                -- CV personnels
                CREATE INDEX IF NOT EXISTS idx_cv_user ON cv_personnels(user_id);
                CREATE INDEX IF NOT EXISTS idx_cv_status ON cv_personnels(status);
                CREATE INDEX IF NOT EXISTS idx_cv_created ON cv_personnels(created_at DESC);

                -- Rapports personnels (nouvelle table)
                CREATE INDEX IF NOT EXISTS idx_reports_user ON rapports_personnels(user_id);
                CREATE INDEX IF NOT EXISTS idx_reports_status ON rapports_personnels(status);
                CREATE INDEX IF NOT EXISTS idx_reports_type ON rapports_personnels(report_type);
                CREATE INDEX IF NOT EXISTS idx_reports_created ON rapports_personnels(created_at DESC);

                -- Guides : filtrage par catégorie + position
                CREATE INDEX IF NOT EXISTS idx_guides_cat_pos ON guides(category, position);
                CREATE INDEX IF NOT EXISTS idx_guides_created ON guides(created_at DESC);

                -- Users : recherche par domaine + rôle + abonnement
                CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
                CREATE INDEX IF NOT EXISTS idx_users_domain ON users(main_domain_id);
                CREATE INDEX IF NOT EXISTS idx_users_subscription ON users(subscription_active);
                CREATE INDEX IF NOT EXISTS idx_users_active ON users(active);

                -- Domaines : recherche par slug + status (slug déjà unique mais index composite pratique)
                CREATE INDEX IF NOT EXISTS idx_domains_status ON domains(status);
                CREATE INDEX IF NOT EXISTS idx_domains_active_pos ON domains(active, position);
            '''))
            db.session.commit()
            print('✓ Indexes scale créés (projets, CV, rapports, guides, users, phases)')
        except Exception as e:
            db.session.rollback()
            print(f'⚠️  Indexes scale : {e}')

        # Indexes composites supplémentaires (scale 3000+ users / 500+ projets)
        try:
            db.session.execute(text('''
                -- Offres : liste publique triée par date filtrée active
                CREATE INDEX IF NOT EXISTS ix_offer_active_created ON offres_emploi(active, created_at DESC);
                CREATE INDEX IF NOT EXISTS ix_offer_active_domain ON offres_emploi(active, domain_id);
                CREATE INDEX IF NOT EXISTS ix_offer_active_type ON offres_emploi(active, type);
                CREATE INDEX IF NOT EXISTS ix_offer_active_country ON offres_emploi(active, country);

                -- Projets : liste phase + status publié
                CREATE INDEX IF NOT EXISTS ix_project_phase_status ON projets(phase_id, status);

                -- Reviews : homepage publiée + featured
                CREATE INDEX IF NOT EXISTS ix_review_published_created ON reviews(published, created_at DESC);
                CREATE INDEX IF NOT EXISTS ix_review_featured_published ON reviews(featured, published);

                -- Users : filtrage admin combiné domain+role+active
                CREATE INDEX IF NOT EXISTS ix_user_domain_role_active ON users(main_domain_id, role, active);
                CREATE INDEX IF NOT EXISTS ix_user_role_active ON users(role, active);
                CREATE INDEX IF NOT EXISTS ix_user_public_profile ON users(public_profile, active);

                -- CV/Reports : lecture paginée par status + created_at
                CREATE INDEX IF NOT EXISTS ix_cv_status_created ON cv_personnels(status, created_at);
                CREATE INDEX IF NOT EXISTS ix_cv_user_created ON cv_personnels(user_id, created_at DESC);
                CREATE INDEX IF NOT EXISTS ix_report_status_created ON rapports_personnels(status, created_at);
                CREATE INDEX IF NOT EXISTS ix_report_user_created ON rapports_personnels(user_id, created_at DESC);
            '''))
            db.session.commit()
            print('✓ Indexes composites scale+ créés')
        except Exception as e:
            db.session.rollback()
            print(f'⚠️  Indexes composites : {e}')

        # --- Admin Karim ---
        admin_email = app.config['ADMIN_EMAIL']
        admin_password = app.config['ADMIN_PASSWORD']
        admin = User.query.filter_by(email=admin_email).first()
        if not admin:
            admin = User(
                email=admin_email,
                first_name='Karim',
                last_name='Soudani',
                whatsapp=app.config['ADMIN_WHATSAPP'],
                role='admin',
                subscription_active=True,
                subscription_tier='admin',
                active=True,
                public_profile=True,
                bio='Fondateur TalentLab · Agents IA · Cybersécurité',
            )
            admin.set_password(admin_password)
            db.session.add(admin)
            db.session.commit()
            print(f'✓ Admin créé : {admin_email}')
        else:
            admin.set_password(admin_password)
            admin.role = 'admin'
            admin.active = True
            admin.subscription_active = True
            db.session.commit()
            print(f'• Admin existe — password rafraîchi : {admin_email}')

        # --- 16 Domaines ---
        created_domains = 0
        for pos, d in enumerate(DOMAINS_SEED, start=1):
            existing = Domain.query.filter_by(slug=d['slug']).first()
            if existing:
                continue
            domain = Domain(
                name=d['name'],
                slug=d['slug'],
                icon=d['icon'],
                stack=d['stack'],
                status=d['status'],
                supervisor_name_cache=d.get('supervisor_name_cache'),
                position=pos,
                active=True,
            )
            if d['slug'] == 'agents-ia':
                domain.supervisor_id = admin.id
            db.session.add(domain)
            created_domains += 1
        db.session.commit()
        print(f'✓ {created_domains} domaines créés')

        # --- 12 phases vides par domaine ---
        created_phases = 0
        for domain in Domain.query.all():
            existing = domain.phases.count()
            if existing >= 12:
                continue
            for i in range(existing + 1, 13):
                phase = Phase(
                    domain_id=domain.id,
                    position=i,
                    title=None,
                    subtitle=None,
                    description=None,
                    emoji='📂',
                    status='draft',
                )
                db.session.add(phase)
                created_phases += 1
        db.session.commit()
        print(f'✓ {created_phases} phases vides créées')

        # --- Superviseur Fadhel ---
        fadhel = User.query.filter_by(email='fadhel@talentlab.tn').first()
        cyber = Domain.query.filter_by(slug='cybersecurite').first()
        data_ia = Domain.query.filter_by(slug='data-science-ia').first()
        if not fadhel:
            fadhel = User(
                email='fadhel@talentlab.tn',
                first_name='Fadhel',
                last_name='Soudani',
                role='supervisor',
                main_domain_id=cyber.id if cyber else None,
                school='ENIG Gabès',
                bio='ICT Engineer · Cybersécurité · Data Science & IA',
                subscription_active=True,
                subscription_tier='supervisor',
                active=True,
                public_profile=True,
            )
            fadhel.set_password('Fadhel2026!')
            db.session.add(fadhel)
            db.session.commit()
            print('✓ Superviseur Fadhel créé')
        else:
            fadhel.set_password('Fadhel2026!')
            fadhel.role = 'supervisor'
            fadhel.active = True
            db.session.commit()
            print('• Fadhel existe — password rafraîchi')

        if cyber:
            cyber.supervisor_id = fadhel.id
            cyber.supervisor_name_cache = 'Fadhel Soudani'
        if data_ia:
            data_ia.supervisor_id = fadhel.id
            data_ia.supervisor_name_cache = 'Fadhel Soudani'
        db.session.commit()

        # --- Superviseur Wissem ---
        wissem = User.query.filter_by(email='wissem@talentlab.tn').first()
        web = Domain.query.filter_by(slug='developpement-web').first()
        if not wissem:
            wissem = User(
                email='wissem@talentlab.tn',
                first_name='Wissem',
                last_name='Bagga',
                role='supervisor',
                main_domain_id=web.id if web else None,
                bio='Full-stack Developer · React · Node',
                subscription_active=True,
                subscription_tier='supervisor',
                active=True,
                public_profile=True,
            )
            wissem.set_password('Wissem2026!')
            db.session.add(wissem)
            db.session.commit()
            print('✓ Superviseur Wissem créé')
        else:
            wissem.set_password('Wissem2026!')
            wissem.role = 'supervisor'
            wissem.active = True
            db.session.commit()
            print('• Wissem existe — password rafraîchi')

        if web:
            web.supervisor_id = wissem.id
            web.supervisor_name_cache = 'Wissem Bagga'
        db.session.commit()

        # --- Témoignages pré-approuvés ---
        reviews_seed = [
            {
                'author_name': 'Mariem K.',
                'author_title': 'Ingénieur Data · Ariana',
                'rating': 5,
                'content': "J'ai eu mon PFE chez Sofrecom avant même de soutenir. Les projets TalentLab ont fait la différence dans mon CV — le recruteur m'a demandé de montrer mes repos GitHub en entretien.",
            },
            {
                'author_name': 'Youssef B.',
                'author_title': 'Étudiant ISI · Tunis',
                'rating': 5,
                'content': "La supervision de Fadhel sur Cybersec est niveau pro. Il m'a fait passer de zéro à mon premier CTF résolu en 4 mois. Le feedback par écrit sur chaque projet, c'est en or.",
            },
            {
                'author_name': 'Sarra A.',
                'author_title': 'Dev Full-Stack · Sfax',
                'rating': 4,
                'content': "Karim m'a aidée financièrement pendant 4 mois quand mon père est tombé malade. Sans ça j'aurais lâché. Aujourd'hui j'ai un CDI à Sfax. Je n'oublierai jamais.",
            },
        ]
        created_reviews = 0
        for r in reviews_seed:
            if Review.query.filter_by(author_name=r['author_name'], content=r['content']).first():
                continue
            db.session.add(Review(
                author_name=r['author_name'],
                author_title=r['author_title'],
                rating=r['rating'],
                content=r['content'],
                published=True,
                featured=True,
            ))
            created_reviews += 1
        if created_reviews:
            db.session.commit()
            print(f'✓ {created_reviews} témoignages pré-approuvés créés')

        # --- Offres & Companies : PAS de seed fictif ---
        # Les offres réelles arrivent via :
        #   - /stages/soumettre (formulaire public sociétés)
        #   - /admin/offers (création manuelle admin)

        print('\n✅ Seed terminé.')
        print(f'   Admin   : {admin_email} / {admin_password}')
        print('   Fadhel  : fadhel@talentlab.tn / Fadhel2026!')
        print('   Wissem  : wissem@talentlab.tn / Wissem2026!')


if __name__ == '__main__':
    seed()
