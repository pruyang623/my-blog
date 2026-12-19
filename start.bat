@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo My Blog 서버를 시작합니다. 종료하려면 이 창을 닫으세요.
start "" http://localhost:8000
where python >nul 2>nul && (python -m http.server 8000 & goto :eof)
where py >nul 2>nul && (py -m http.server 8000 & goto :eof)
echo.
echo [오류] Python이 설치되어 있지 않습니다. https://www.python.org 에서 설치해 주세요.
pause
