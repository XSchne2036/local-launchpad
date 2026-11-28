@echo off
pushd "%~dp0"
call bun run dev --host 127.0.0.1 --port 5000
popd
pause