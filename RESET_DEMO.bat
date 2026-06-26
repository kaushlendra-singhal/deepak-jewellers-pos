@echo off
title Reset Deepak Jewellers Demo Data
cd /d "%~dp0"
echo This will clear all bills, put every item back in stock,
echo and restart the 7-day demo clock on the next launch.
echo.
set /p ok="Type Y and press Enter to reset: "
if /I not "%ok%"=="Y" goto :end
del /q db.json 2>nul
echo.
echo Done. Demo data has been reset. Now run START_APP.bat again.
:end
echo.
pause
