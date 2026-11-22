@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo BCH Kino yukleniyor...
echo.
call npx -y wrangler@4 deploy
echo.
echo Bitti. Yukarida yazan https://bch-kino....workers.dev adresi sitenin linki.
pause
