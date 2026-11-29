@echo off
pushd "%~dp0"
set LOCALLIFT_LOCAL=1
set LOCALLIFT_DATA_DIR=%~dp0data.local
echo LocalLift: http://localhost:5000/admin
echo Nur diesen Start aufrufen. Python wird nicht mehr benoetigt.
call bun run dev --host 127.0.0.1 --port 5000 --strictPort
popd
pause