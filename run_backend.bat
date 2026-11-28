@echo off
REM Starts the AgriRent API on http://localhost:8000
cd /d "%~dp0backend"
call venv\Scripts\activate
python manage.py runserver
pause
