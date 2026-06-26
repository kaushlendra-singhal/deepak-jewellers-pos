@echo off
title Deepak Jewellers POS - Demo Server
cd /d "%~dp0"
echo ============================================================
echo   Deepak Jewellers and Handicrafts - POS Demo
echo ============================================================
echo Installing (first run only, please wait)...
call npm install
echo.
echo Starting the app and your public test link...
echo Look for the line:  PUBLIC LINK (open on phone)
echo Share that https link with the client. Camera scanning works on it.
echo Keep this window open while testing.  (Ctrl + C to stop.)
echo.
call npm run share
echo.
echo (The app stopped. You can close this window.)
pause
