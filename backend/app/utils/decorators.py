"""Security decorators."""
from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from app.models.user import User


def role_required(*allowed_roles):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user_id = get_jwt_identity()
            # JWT identity is always a string — convert to int for DB lookup
            try:
                user_id = int(user_id)
            except (ValueError, TypeError):
                return jsonify({'error': 'Invalid token identity'}), 401
            user = User.query.get(user_id)
            if not user or not user.active:
                return jsonify({'error': 'User not found or inactive'}), 401
            if user.role not in allowed_roles:
                return jsonify({'error': 'Forbidden — insufficient role'}), 403
            return fn(current_user=user, *args, **kwargs)
        return wrapper
    return decorator


admin_required = role_required('admin')
supervisor_required = role_required('admin', 'supervisor')
subscriber_required = role_required('admin', 'supervisor', 'subscriber')


def current_user_active():
    """Helper to load the currently authenticated user."""
    user_id = get_jwt_identity()
    return User.query.get(user_id)
