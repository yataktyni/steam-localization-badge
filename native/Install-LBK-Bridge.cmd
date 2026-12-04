@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"
if errorlevel 1 (
  echo.
  echo Installation failed. Check the message above and try again.
) else (
  echo.
  echo Done. Return to the extension settings and check the connection.
)
pause
