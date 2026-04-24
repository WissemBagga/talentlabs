"""Génère des secrets sécurisés pour la production.

Usage :
    python scripts/gen_secrets.py

Copiez les valeurs affichées dans backend/.env sur le VPS.
"""
import secrets
import string


def gen_hex(length: int = 64) -> str:
    """Génère une chaîne hexadécimale (à utiliser pour les SECRET_KEY)."""
    return secrets.token_hex(length // 2)


def gen_password(length: int = 24) -> str:
    """Génère un mot de passe fort lisible (mix alnum + ponctuation limitée)."""
    alphabet = string.ascii_letters + string.digits + "!@#%^&*-_=+"
    # Éviter les caractères ambigus au shell : $, `, \, ', ", /, espace
    return ''.join(secrets.choice(alphabet) for _ in range(length))


if __name__ == '__main__':
    print('=' * 60)
    print('🔐 Secrets TalentLab — générés cryptographiquement')
    print('=' * 60)
    print()
    print('# Copie-colle ces lignes dans backend/.env sur le VPS :')
    print()
    print(f'SECRET_KEY={gen_hex(64)}')
    print(f'JWT_SECRET_KEY={gen_hex(64)}')
    print(f'ADMIN_PASSWORD={gen_password(24)}')
    print()
    print('=' * 60)
    print('⚠️  Notez ADMIN_PASSWORD quelque part de sûr AVANT de déployer.')
    print('    Il sera hashé en base au premier démarrage.')
    print('=' * 60)
