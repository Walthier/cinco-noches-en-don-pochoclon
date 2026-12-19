@echo off
title Servidor - Cinco noches en Don Pochoclon
cd /d "%~dp0"

if not exist "node_modules" (
  echo Instalando dependencias por primera vez...
  call npm.cmd install
  if errorlevel 1 (
    echo Error al instalar dependencias.
    pause
    exit /b 1
  )
)

echo Iniciando servidor Vite de Cinco noches en Don Pochoclon...
call npm.cmd run dev -- --open
pause
