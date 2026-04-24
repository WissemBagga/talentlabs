"""Upload helpers."""
import os
import uuid
from werkzeug.utils import secure_filename
from flask import current_app


def allowed_file(filename, allowed_extensions):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions


def save_uploaded_file(file, subfolder, allowed_exts):
    """Save a file and return its public URL path."""
    if not file or not file.filename:
        return None
    if not allowed_file(file.filename, allowed_exts):
        return None
    filename = secure_filename(file.filename)
    ext = filename.rsplit('.', 1)[1].lower()
    unique_name = f"{uuid.uuid4().hex}.{ext}"
    upload_root = current_app.config['UPLOAD_FOLDER']
    target_dir = os.path.join(upload_root, subfolder)
    os.makedirs(target_dir, exist_ok=True)
    target_path = os.path.join(target_dir, unique_name)
    file.save(target_path)
    # URL publique servie par Flask via /api/files
    return f"/uploads/{subfolder}/{unique_name}"
