@echo off
echo ========================================
echo GREEN CLOUD ANALYTICS PLATFORM
echo ========================================
echo.

echo 1. Verificando Node.js...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERRO] Node.js nao encontrado!
    echo [INFO] Instale Node.js em: https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js encontrado
node --version
npm --version

echo.
echo 2. Iniciando Backend (Porta 3001)...
cd /d "%~dp0backend"
if not exist node_modules (
    echo [INFO] Instalando dependencias do backend...
    npm install
)

echo [INFO] Iniciando servidor backend...
start "Green Cloud Backend" cmd /k "npm start"

echo.
echo 3. Aguardando backend iniciar...
timeout /t 5 /nobreak >nul

echo.
echo 4. Iniciando Frontend...
cd /d "%~dp0"
start "Green Cloud Frontend" cmd /k "python -m http.server 8080"

echo.
echo ========================================
echo SERVICOS INICIADOS!
echo ========================================
echo.
echo Frontend: http://localhost:8080
echo Backend:  http://localhost:3001
echo.
echo Acesse http://localhost:8080 no navegador
echo.
pause
