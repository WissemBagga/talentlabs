"""Tests exhaustifs TalentLab v3 — via Flask test_client."""
import os
import sys

os.environ.setdefault('DATABASE_URL', 'sqlite:////home/claude/talentlab/backend/test.db')
os.environ.setdefault('SECRET_KEY', 'x')
os.environ.setdefault('JWT_SECRET_KEY', 'y')
os.environ.setdefault('FLASK_ENV', 'production')
os.environ.setdefault('UPLOAD_FOLDER', '/tmp/u')
os.environ.setdefault('CORS_ORIGINS', 'http://localhost')
os.environ.setdefault('ADMIN_EMAIL', 'karim@talentlab.tn')
os.environ.setdefault('ADMIN_PASSWORD', 'TalentLab2026!')
os.environ.setdefault('ADMIN_WHATSAPP', '+21620647916')

for sub in ['pdf', 'zip', 'videos', 'cv', 'images']:
    os.makedirs(f'/tmp/u/{sub}', exist_ok=True)

sys.path.insert(0, '/home/claude/talentlab/backend')

from seed import seed
seed()
print()

from app import create_app
app = create_app('production')
app.config['TESTING'] = True
client = app.test_client()


def req(method, path, data=None, token=None):
    headers = {}
    if token:
        headers['Authorization'] = f'Bearer {token}'
    if method == 'GET':
        r = client.get(path, headers=headers)
    elif method == 'POST':
        r = client.post(path, json=data, headers=headers)
    elif method == 'PATCH':
        r = client.patch(path, json=data, headers=headers)
    elif method == 'DELETE':
        r = client.delete(path, headers=headers)
    return r.status_code, (r.get_json() or {})


PASS, FAIL, errs = 0, 0, []


def test(name, cond, detail=''):
    global PASS, FAIL
    if cond:
        PASS += 1
        print(f'  OK   {name}' + (f' — {detail}' if detail else ''))
    else:
        FAIL += 1
        errs.append(name)
        print(f'  FAIL {name}' + (f' — {detail}' if detail else ''))


print('=' * 60)
print('  TESTS BACKEND TALENTLAB v3')
print('=' * 60)

# [1] PUBLIC
print('\n[1] PUBLIC ENDPOINTS')
s, r = req('GET', '/api/health')
test('GET /api/health', s == 200 and r.get('status') == 'ok')

s, r = req('GET', '/api/domains')
test('GET /api/domains', s == 200)
test('16 domaines', len(r.get('domains', [])) == 16, f"got {len(r.get('domains', []))}")
active = [d for d in r.get('domains', []) if d.get('status') == 'active']
test('4 domaines actifs', len(active) == 4, f'got {len(active)}')

s, r = req('GET', '/api/domains/cybersecurite')
test('GET cybersecurite', s == 200)
test('12 phases', len(r.get('phases', [])) == 12)

s, r = req('GET', '/api/domains/inexistant')
test('404 inexistant', s == 404)

s, r = req('GET', '/api/public/community')
test('GET /public/community', s == 200)

# [2] AUTH
print('\n[2] AUTH')
s, r = req('POST', '/api/auth/login', {'email': 'karim@talentlab.tn', 'password': 'TalentLab2026!'})
test('Login Admin Karim', s == 200 and r.get('user', {}).get('role') == 'admin')
admin_token = r.get('access_token', '')
admin_refresh = r.get('refresh_token', '')

s, r = req('POST', '/api/auth/login', {'email': 'fadhel@talentlab.tn', 'password': 'Fadhel2026!'})
test('Login Fadhel', s == 200 and r.get('user', {}).get('role') == 'supervisor')
fadhel_token = r.get('access_token', '')

s, r = req('POST', '/api/auth/login', {'email': 'wissem@talentlab.tn', 'password': 'Wissem2026!'})
test('Login Wissem', s == 200 and r.get('user', {}).get('role') == 'supervisor')

s, r = req('POST', '/api/auth/login', {'email': 'karim@talentlab.tn', 'password': 'wrong'})
test('Rejet mauvais password (401)', s == 401)

s, r = req('POST', '/api/auth/register', {
    'email': 'newuser@test.com', 'password': 'Password123!',
    'first_name': 'New', 'last_name': 'User'
})
test('Register subscriber', s == 201 and r.get('user', {}).get('role') == 'subscriber')
user_token = r.get('access_token', '')
user_id = r.get('user', {}).get('id')

s, r = req('POST', '/api/auth/register', {'email': 'x@x.com', 'password': '12'})
test('Rejet password court (400)', s == 400)

s, r = req('GET', '/api/auth/me', token=admin_token)
test('/auth/me avec token', s == 200)

s, r = req('GET', '/api/auth/me')
test('/auth/me sans token (401)', s == 401)

s, r = req('POST', '/api/auth/refresh', token=admin_refresh)
test('/auth/refresh', s == 200 and 'access_token' in r)

# [3] SÉCURITÉ
print('\n[3] SÉCURITÉ RÔLES')
s, r = req('GET', '/api/admin/stats', token=user_token)
test('Subscriber bloqué /admin/stats (403)', s == 403)

s, r = req('GET', '/api/admin/stats', token=fadhel_token)
test('Supervisor bloqué /admin/stats (403)', s == 403)

s, r = req('GET', '/api/admin/stats', token=admin_token)
test('Admin /admin/stats OK', s == 200 and 'users' in r)

s, r = req('POST', '/api/phases', {'domain_id': 1, 'title': 'X'}, token=user_token)
test('Subscriber bloqué POST /phases (403)', s == 403)

# [4] SUPERVISOR CRUD
print('\n[4] SUPERVISOR CRUD')
s, r = req('POST', '/api/phases', {
    'domain_id': 1, 'title': 'Phase Test',
    'subtitle': 'Test', 'emoji': '🔐',
    'duration_hours': 100, 'status': 'published'
}, token=fadhel_token)
test('Fadhel crée phase Cyber', s == 201)
phase_id = r.get('phase', {}).get('id')

s, r = req('POST', '/api/phases', {'domain_id': 3, 'title': 'X'}, token=fadhel_token)
test('Fadhel BLOQUÉ domaine Wissem (403)', s == 403)

s, r = req('PATCH', f'/api/phases/{phase_id}', {'title': 'Updated'}, token=fadhel_token)
test('Update phase', s == 200 and r.get('phase', {}).get('title') == 'Updated')

s, r = req('POST', f'/api/phases/{phase_id}/certifications',
          {'name': 'OSCP', 'organism': 'Offsec'}, token=fadhel_token)
test('Add certification', s == 201)

s, r = req('POST', f'/api/phases/{phase_id}/youtube',
          {'name': 'IppSec'}, token=fadhel_token)
test('Add YouTube', s == 201)

s, r = req('POST', f'/api/phases/{phase_id}/labs',
          {'name': 'HTB', 'pricing': '14€/mois'}, token=fadhel_token)
test('Add Lab', s == 201)

s, r = req('POST', '/api/projects', {
    'phase_id': phase_id, 'title': 'Projet X',
    'stack': ['Burp'], 'difficulty': 4,
    'duration_hours': 25, 'status': 'published'
}, token=fadhel_token)
test('Crée projet', s == 201)
project_id = r.get('project', {}).get('id')

s, r = req('GET', f'/api/projects/{project_id}')
test('GET projet', s == 200)

s, r = req('DELETE', f'/api/phases/{phase_id}', token=fadhel_token)
test('Delete phase (cascade)', s == 200)

# [5] ADMIN
print('\n[5] ADMIN KARIM')
s, r = req('GET', '/api/admin/users', token=admin_token)
test('Admin liste users', s == 200 and len(r.get('users', [])) >= 4)

s, r = req('POST', f'/api/admin/users/{user_id}/activate',
          {'days': 30}, token=admin_token)
test('Admin active abonnement', s == 200 and r.get('user', {}).get('subscription_active') is True)

s, r = req('POST', '/api/offers', {
    'title': 'Stage PFE', 'type': 'stage',
    'company': 'Sofrecom', 'contact_email': 'rh@sofrecom.tn',
    'domain_id': 5, 'location': 'Tunis'
}, token=admin_token)
test('Admin crée offre', s == 201)
offer_id = r.get('offer', {}).get('id')

s, r = req('GET', '/api/offers')
test('GET /offers', s == 200 and len(r.get('offers', [])) >= 1)

s, r = req('POST', f'/api/offers/{offer_id}/applied')
test('Mark applied', s == 200)

s, r = req('DELETE', f'/api/offers/{offer_id}', token=admin_token)
test('Admin delete offre', s == 200)

# RÉSUMÉ
print()
print('=' * 60)
print(f'  RÉSULTAT : {PASS} PASS / {FAIL} FAIL')
print('=' * 60)
if FAIL > 0:
    print('\nERREURS :')
    for e in errs:
        print(f'  - {e}')
    sys.exit(1)
print('\n✅ 100% DES TESTS PASSENT — BACKEND VALIDÉ')
