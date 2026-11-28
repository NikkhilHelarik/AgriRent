@echo off
REM One-click AgriRent setup (Windows). Creates the SQLite database - no database server needed.
cd /d "%~dp0backend"
if not exist venv ( python -m venv venv )
call venv\Scripts\activate
pip install -r requirements.txt
python setup_db.py %*
echo.
pause
