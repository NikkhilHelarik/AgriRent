"""One-command database setup for AgriRent (SQLite).

    python setup_db.py            -> creates db.sqlite3 if missing, builds all tables, loads sample data
    python setup_db.py --reset    -> DELETES db.sqlite3 first, then rebuilds everything from scratch

The database is a single file (backend/db.sqlite3). Set DB_PATH to put it somewhere else.
No database server is needed.
"""
import os
import sys
import subprocess

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "agrirent.settings")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

missing = []
for mod in ("django", "rest_framework", "rest_framework_simplejwt", "corsheaders", "razorpay"):
    try:
        __import__(mod)
    except ImportError:
        missing.append(mod)
if missing:
    print("\nMissing Python packages: " + ", ".join(missing))
    print("The package install did not finish (or was cancelled with Ctrl+C).")
    print("Run this and WAIT until it prints 'Successfully installed ...':")
    print("    pip install -r requirements.txt")
    print("Then run:  python setup_db.py")
    sys.exit(1)

from django.conf import settings  # noqa: E402

DB_FILE = str(settings.DATABASES["default"]["NAME"])

print(f"[1/3] Database file: {DB_FILE}")
if "--reset" in sys.argv:
    removed = False
    for suffix in ("", "-wal", "-shm", "-journal"):
        try:
            os.remove(DB_FILE + suffix)
            removed = True
        except FileNotFoundError:
            pass
    print("      --reset given: old database deleted" if removed else "      --reset given: nothing to delete")

py = sys.executable
print("[2/3] Creating tables (migrate) ...")
subprocess.check_call([py, "manage.py", "migrate", "--noinput"], cwd=HERE)
print("[3/3] Loading sample data ...")
subprocess.check_call([py, "seed.py"], cwd=HERE)
print("\nDONE. Start the API with:  python manage.py runserver")
