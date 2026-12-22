@echo off
setlocal EnableExtensions
REM 경로는 지연확장을 켜기 전에 잡아 둔다 (폴더 이름에 ! 가 있어도 안 깨지게)
set "SELF=%~f0"
set "SELFDIR=%~dp0"
setlocal EnableDelayedExpansion
chcp 65001 >nul 2>&1

REM ===================== 설정 =====================
REM 왼쪽에 비워 둘 폭(픽셀). 바탕화면 아이콘 한 칸이 약 76px 입니다.
REM   5칸=380  6칸=456  7칸=532  8칸=608
REM   0 으로 두면 화면 전체(전체화면)로 띄웁니다.
set "GUTTER=532"

REM 화면 크기를 못 읽었을 때 쓸 값 (1920x1080 에서 작업표시줄 48 뺀 값)
set "FALLBACK_W=1920"
set "FALLBACK_H=1032"
REM ================================================

set "TN=ShiftLive"
set "PROFILE=%LOCALAPPDATA%\ShiftLive"
set "URL=https://scott910512-source.github.io/shift-pwa/desktop/live.html?icons=0&calm=1"

REM 같은 폴더에 live.html 이 있으면 그걸 먼저 쓴다 (사내망에서 깃허브가 막힐 때)
if exist "!SELFDIR!live.html" (
  set "D=!SELFDIR!"
  set "D=!D:\=/!"
  set "D=!D: =%%20!"
  set "URL=file:///!D!live.html?icons=0&calm=1"
)

if /I "%~1"=="/install"   goto install
if /I "%~1"=="/uninstall" goto uninstall
if /I "%~1"=="/?"         goto help
goto run

REM ---------------------------------------------- 실행
:run
set "APP=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "!APP!" set "APP=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "!APP!" set "APP=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "!APP!" set "APP=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "!APP!" (
  start "" "!URL!"
  goto :eof
)

REM 전용 프로필을 쓴다. 안 그러면 엣지가 이미 떠 있을 때 창 위치 설정이 무시된다.
if "%GUTTER%"=="0" (
  start "" "!APP!" --user-data-dir="%PROFILE%" --app="!URL!" --start-fullscreen
  goto :eof
)

REM 작업표시줄을 뺀 실제 쓸 수 있는 화면 크기. 막히면 아래 기본값으로 넘어간다.
set "SW=" & set "SH=" & set "SY="
for /f "tokens=1,2,3" %%a in ('powershell -NoProfile -NonInteractive -Command "Add-Type -AssemblyName System.Windows.Forms;$r=[System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea;$r.Width.ToString()+[char]32+$r.Height.ToString()+[char]32+$r.Y.ToString()" 2^>nul') do (set "SW=%%a" & set "SH=%%b" & set "SY=%%c")
if not defined SW set "SW=%FALLBACK_W%"
if not defined SH set "SH=%FALLBACK_H%"
if not defined SY set "SY=0"

REM 아이콘 자리가 너무 넓으면 창이 화면 밖으로 나간다. 자리 쪽을 줄인다.
set /a "GW=%GUTTER%"
set /a "WW=!SW! - !GW!"
if !WW! LSS 700 (
  set /a "GW=!SW! - 700"
  set /a "WW=700"
)
if !GW! LSS 0 set "GW=0"

start "" "!APP!" --user-data-dir="%PROFILE%" --app="!URL!" --window-position=!GW!,!SY! --window-size=!WW!,!SH!
goto :eof

REM ---------------------------------------------- 로그온 자동 실행 등록
:install
set "LOG=%TEMP%\shiftlive_task.log"
REM /DELAY 20초 — 바탕화면이 다 뜨기 전에 실행하면 창 크기가 엉킨다
schtasks /Create /SC ONLOGON /TN "%TN%" /TR "\"!SELF!\"" /RL LIMITED /DELAY 0000:20 /F >"!LOG!" 2>&1
set "RC=%ERRORLEVEL%"
type "!LOG!"
if not "!RC!"=="0" (
  echo.
  echo   작업 스케줄러 등록에 실패했습니다. 정책으로 막혔을 수 있습니다.
  echo   위에 나온 메시지를 보시고, 대신 이 방법을 쓰세요.
  echo.
  echo     Win + R  ^>  shell:startup  ^>  엔터
  echo     열린 폴더에 이 live.bat 의 바로 가기를 넣으세요.
  echo.
  pause
  goto :eof
)
echo.
echo   등록했습니다. 로그온하고 20초 뒤에 근무표 화면이 뜹니다.
echo   작업 이름: %TN%
echo   끄려면:    live.bat /uninstall
echo.
schtasks /Query /TN "%TN%" 2>nul
echo.
pause
goto :eof

REM ---------------------------------------------- 등록 해제
:uninstall
schtasks /Delete /TN "%TN%" /F
echo.
pause
goto :eof

:help
echo.
echo   live.bat              지금 띄우기
echo   live.bat /install     로그온할 때 자동으로 뜨게 등록
echo   live.bat /uninstall   자동 실행 끄기
echo.
echo   왼쪽 아이콘 자리는 이 파일 위쪽 GUTTER 값으로 조절합니다.
echo   아이콘 7칸이면 532, 5칸이면 380, 안 비우려면 0.
echo.
pause
goto :eof
