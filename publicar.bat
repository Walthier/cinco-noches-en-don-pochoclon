@echo off
title Publicar Cinco noches en Don Pochoclon en GitHub
cd /d "%~dp0"

echo ========================================================
echo   PUBLICADOR AUTOMATICO - CINCO NOCHES EN DON POCHOCLON
echo ========================================================
echo.

set /p msg="Ingresa una descripcion del cambio (Enter para 'Actualizar juego'): "
if "%msg%"=="" set msg=Actualizar juego

echo.
echo [1/4] Guardando cambios en Git (rama main)...
git add -A
git commit -m "%msg%"
git push origin main

echo.
echo [2/4] Compilando version de produccion con Vite...
call npm.cmd run build
if errorlevel 1 (
  echo ERROR: fallo la compilacion de Vite. Se cancela la publicacion.
  pause
  exit /b 1
)

echo.
echo [3/4] Desplegando a GitHub Pages (rama gh-pages)...
cd dist
if not exist ".nojekyll" type nul > .nojekyll
copy ..\favicon.svg .\favicon.svg >nul 2>&1
git init >nul 2>&1
git checkout -b gh-pages >nul 2>&1
git add -A >nul 2>&1
git commit -m "Publicacion: %msg%" >nul 2>&1
git remote add origin https://github.com/Walthier/cinco-noches-en-don-pochoclon.git >nul 2>&1
git push -u origin gh-pages --force
if errorlevel 1 (
  cd ..
  echo ERROR: fallo al subir la rama gh-pages.
  pause
  exit /b 1
)
cd ..

echo.
echo [4/4] Limpiando carpeta temporal dist...
rmdir /s /q dist

echo.
echo ========================================================
echo   EXITO: Cinco noches en Don Pochoclon actualizado!
echo   Web en vivo: https://walthier.github.io/cinco-noches-en-don-pochoclon/
echo   Repositorio: https://github.com/Walthier/cinco-noches-en-don-pochoclon
echo ========================================================
echo.
pause
