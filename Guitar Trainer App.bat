@echo off
title Guitar Theory Trainer
cd /d "%~dp0"
set "EXE=%~dp0node_modules\electron\dist\electron.exe"
if exist "%EXE%" goto run
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js is needed for the desktop app. Install it from https://nodejs.org and run this again.
  pause
  exit /b 1
)
echo First run: downloading the app engine (one-off, about 100 MB)...
call npm install --no-audit --no-fund
if not exist "%EXE%" (
  echo Install failed - check your internet connection and try again.
  pause
  exit /b 1
)
echo Creating a desktop shortcut...
powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\Guitar Theory Trainer.lnk'); $s.TargetPath=$env:EXE; $s.Arguments=[char]34+'%~dp0.'+[char]34; $s.WorkingDirectory='%~dp0'; $s.Description='Guitar Theory Trainer'; $s.Save()"
:run
start "" "%EXE%" "%~dp0."
exit /b 0
