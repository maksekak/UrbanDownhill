@echo off
setlocal
cd /d "%~dp0" || exit /b 1
if not exist "audio-source\" mkdir "audio-source" || exit /b 1
rem Bike freewheel 1.wav by donkpow, CC0. Public MP3 preview.
rem https://freesound.org/people/donkpow/sounds/161966/
set "out=audio-source\bike-freewheel-161966.mp3"
if exist "%out%" goto done
set "part=%out%.%RANDOM%.part"
for %%Q in (hq lq) do (
  curl.exe -fL --proto "=https" --retry 2 --connect-timeout 15 --max-time 180 -o "%part%" "https://cdn.freesound.org/previews/161/161966_2284406-%%Q.mp3"
  if not errorlevel 1 (
    powershell.exe -NoProfile -NonInteractive -Command "$s=[IO.File]::OpenRead($env:part); try { $a=$s.ReadByte(); $b=$s.ReadByte(); $c=$s.ReadByte(); if ($s.Length -lt 10000 -or !(($a -eq 73 -and $b -eq 68 -and $c -eq 51) -or ($a -eq 255 -and ($b -band 224) -eq 224))) { exit 1 } } finally { $s.Dispose() }"
    if not errorlevel 1 (
      move /-Y "%part%" "%out%" <nul && goto done
    )
  )
)
if exist "%part%" del "%part%"
echo ERROR: download failed. Source: https://freesound.org/people/donkpow/sounds/161966/
pause
exit /b 1
:done
echo OK: %out%
pause
exit /b 0
