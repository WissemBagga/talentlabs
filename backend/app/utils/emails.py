"""Service email — envoie via SMTP si configuré, sinon no-op (logs seulement)."""
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


def _smtp_configured():
    return bool(os.getenv('SMTP_HOST') and os.getenv('SMTP_USER') and os.getenv('SMTP_PASS'))


def send_email(to, subject, html_body, text_body=None):
    """Envoie un email. Retourne True si envoyé, False si SMTP pas configuré.

    Variables d'env requises :
      - SMTP_HOST (ex: smtp.brevo.com)
      - SMTP_PORT (ex: 587)
      - SMTP_USER
      - SMTP_PASS
      - SMTP_FROM (ex: "TalentLab <no-reply@talentlab.tn>")
    """
    if not _smtp_configured():
        print(f'[EMAIL MOCK] to={to} subject="{subject}" (SMTP non configuré)')
        return False

    host = os.getenv('SMTP_HOST')
    port = int(os.getenv('SMTP_PORT', '587'))
    user = os.getenv('SMTP_USER')
    password = os.getenv('SMTP_PASS')
    sender = os.getenv('SMTP_FROM', 'TalentLab <no-reply@talentlab.tn>')

    msg = MIMEMultipart('alternative')
    msg['Subject'] = subject
    msg['From'] = sender
    msg['To'] = to
    if text_body:
        msg.attach(MIMEText(text_body, 'plain', 'utf-8'))
    msg.attach(MIMEText(html_body, 'html', 'utf-8'))

    try:
        with smtplib.SMTP(host, port, timeout=15) as smtp:
            smtp.starttls()
            smtp.login(user, password)
            smtp.sendmail(sender, [to], msg.as_string())
        print(f'✓ Email envoyé à {to} : {subject}')
        return True
    except Exception as e:
        print(f'⚠️  Erreur envoi email à {to}: {e}')
        return False


# ═══════════════════════════════════════════════════
# TEMPLATES
# ═══════════════════════════════════════════════════

def _wrap(title, inner_html, cta_url=None, cta_label=None):
    """Wrapper HTML commun (design TalentLab)."""
    cta = f'''
    <a href="{cta_url}" style="display:inline-block;padding:12px 24px;background:#0A0A0A;color:#fff;
       text-decoration:none;border-radius:8px;font-weight:500;margin:16px 0;">{cta_label}</a>
    ''' if cta_url and cta_label else ''
    return f'''<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="font-family:-apple-system,Segoe UI,sans-serif;margin:0;background:#F8F9FA;padding:24px;color:#0A0A0A;">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;">
    <div style="padding:24px 32px;border-bottom:1px solid #E5E7EB;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div style="width:28px;height:28px;background:#0A0A0A;border-radius:6px;display:inline-block;"></div>
        <strong style="font-size:16px;">TalentLab</strong>
      </div>
    </div>
    <div style="padding:28px 32px;">
      <h1 style="font-size:20px;margin:0 0 12px;color:#0A0A0A;">{title}</h1>
      <div style="font-size:14px;line-height:1.6;color:#525252;">
        {inner_html}
        {cta}
      </div>
    </div>
    <div style="padding:16px 32px;background:#F8F9FA;border-top:1px solid #E5E7EB;font-size:12px;color:#737373;">
      TalentLab · 🇹🇳 Par un étudiant tunisien, pour les étudiants tunisiens.<br>
      <a href="https://wa.me/21620647916" style="color:#2563EB;">WhatsApp Karim</a>
    </div>
  </div>
</body></html>'''


def send_welcome(user_email, full_name):
    html = _wrap(
        f'Bienvenue {full_name} 👋',
        '<p>Ton compte TalentLab est créé. Tu peux maintenant explorer tes 16 domaines IT et commencer à construire ton portfolio.</p>',
        cta_url='https://talentlab.tn/dashboard',
        cta_label='Accéder à mon dashboard',
    )
    return send_email(user_email, 'Bienvenue sur TalentLab', html)


def send_review_approved(user_email, full_name):
    html = _wrap(
        'Ton commentaire est publié ✓',
        f'<p>Salut {full_name}, merci pour ton retour ! Ton commentaire vient d\'être approuvé et il est maintenant visible sur la page d\'accueil TalentLab.</p>',
        cta_url='https://talentlab.tn/',
        cta_label='Voir la landing',
    )
    return send_email(user_email, '✓ Ton commentaire TalentLab est publié', html)


def send_new_offer_match(user_email, full_name, offer_title, offer_company, offer_id):
    html = _wrap(
        f'Nouvelle offre dans ton domaine 💼',
        f'<p>Salut {full_name}, une nouvelle offre matche ton profil :</p>'
        f'<p><strong>{offer_title}</strong> chez {offer_company}</p>',
        cta_url=f'https://talentlab.tn/stages/{offer_id}',
        cta_label="Voir l'offre",
    )
    return send_email(user_email, f'Nouvelle offre : {offer_title}', html)


def send_cv_feedback(user_email, full_name, note, feedback_text):
    html = _wrap(
        f'Feedback de ton superviseur 📄',
        f'<p>Salut {full_name}, ton superviseur vient de noter ton CV :</p>'
        f'<p style="font-size:24px;color:#2563EB;"><strong>{note}/100</strong></p>'
        f'<p><em>{feedback_text[:500]}{"..." if len(feedback_text or "")>500 else ""}</em></p>',
        cta_url='https://talentlab.tn/dashboard/cv',
        cta_label='Voir le feedback complet',
    )
    return send_email(user_email, f'Ton CV noté {note}/100', html)


def send_password_reset(user_email, full_name, reset_link):
    html = _wrap(
        f'Réinitialiser ton mot de passe',
        f'<p>Salut {full_name}, quelqu\'un (probablement toi) a demandé une réinitialisation de mot de passe. Le lien expire dans 1h.</p>'
        f'<p>Si ce n\'est pas toi, ignore cet email.</p>',
        cta_url=reset_link,
        cta_label='Réinitialiser mon mot de passe',
    )
    return send_email(user_email, 'Réinitialiser ton mot de passe TalentLab', html)
