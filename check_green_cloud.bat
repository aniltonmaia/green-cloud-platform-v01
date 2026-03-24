@echo off
echo ========================================
echo VERIFICACAO - GREEN CLOUD PLATFORM
echo ========================================
echo.

echo 1. Verificando Node.js...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERRO] Node.js nao encontrado
) else (
    echo [OK] Node.js: 
    node --version
)

echo.
echo 2. Verificando arquivos do projeto...
if exist "index.html" (
    echo [OK] Frontend HTML encontrado
) else (
    echo [ERRO] Frontend nao encontrado
)

if exist "backend\server.js" (
    echo [OK] Backend encontrado
) else (
    echo [ERRO] Backend nao encontrado
)

if exist "backend\package.json" (
    echo [OK] Package.json do backend encontrado
) else (
    echo [ERRO] Package.json do backend nao encontrado
)

echo.
echo 3. Verificando processos...
tasklist | findstr "node.exe"
if %ERRORLEVEL% NEQ 0 (
    echo [INFO] Nenhum processo Node.js rodando
) else (
    echo [OK] Processos Node.js encontrados
)

echo.
echo 4. Verificando portas...
echo Porta 8080 (Frontend):
netstat -ano | findstr :8080

echo.
echo Porta 3001 (Backend):
netstat -ano | findstr :3001

echo.
echo 5. Testando conectividade...
curl -s http://localhost:8080 | findstr "html" && echo [OK] Frontend respondendo || echo [ERRO] Frontend nao responde
curl -s http://localhost:3001/api/organizations && echo [OK] Backend respondendo || echo [ERRO] Backend nao responde

echo.
echo ========================================
echo RESUMO
echo ========================================
echo.
echo Frontend: http://localhost:8080
echo Backend:  http://localhost:3001
echo Documentacao: README.md
echo.
pause
