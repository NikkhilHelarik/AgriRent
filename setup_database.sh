#!/usr/bin/env bash
# One-click AgriRent setup (Linux/Mac). Creates the SQLite database - no database server needed.
set -e
cd "$(dirname "$0")/backend"
[ -d venv ] || python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python setup_db.py "$@"
