@echo off
cd /d "%~dp0"
echo Abra http://localhost:4173 no navegador
where py >nul 2>nul && (py -m http.server 4173) || (python -m http.server 4173)
pause
