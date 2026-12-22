@echo off
REM 근무표 화면을 주소창 없이 전체화면으로 띄웁니다. 끄려면 Alt+F4.
REM 바탕화면 아이콘 자리를 비우려면 아래 icons=0 을 icons=5 처럼 고치세요.
setlocal
set "D=%~dp0"
set "D=%D:\=/%"
set "PAGE=file:///%D%live.html?icons=0"

set "APP=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%APP%" set "APP=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%APP%" set "APP=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%APP%" set "APP=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"

if exist "%APP%" (
  start "" "%APP%" --app="%PAGE%" --start-fullscreen
) else (
  start "" "%PAGE%"
)
