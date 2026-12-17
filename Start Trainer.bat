@echo off
title A Minor Pentatonic Trainer
cd /d "%~dp0"
set PORT=8765
where py >nul 2>nul && (start "" http://localhost:%PORT%/index.html & py -m http.server %PORT% --bind 127.0.0.1 & goto :eof)
where python >nul 2>nul && (start "" http://localhost:%PORT%/index.html & python -m http.server %PORT% --bind 127.0.0.1 & goto :eof)
echo Python not found - opening the file directly instead.
start "" "%~dp0index.html"
