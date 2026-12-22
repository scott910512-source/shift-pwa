@echo off
REM ============================================================
REM  파이썬 없이 근무표를 바탕화면으로 겁니다.
REM  엣지로 화면을 찍어 PNG 로 만들고, 그 그림을 바탕화면으로 지정합니다.
REM
REM    wall.bat              지금 한 번 바탕화면 바꾸기
REM    wall.bat /install     하루 3번 + 로그온 때 자동으로
REM    wall.bat /uninstall   자동 갱신 끄기
REM ============================================================
setlocal EnableExtensions
set "SELF=%~f0"
set "SELFDIR=%~dp0"
setlocal EnableDelayedExpansion
chcp 65001 >nul 2>&1

REM ===================== 설정 =====================
REM 왼쪽에 비워 둘 바탕화면 아이콘 칸 수 (아이콘이 7줄이면 7)
set "ICONS=7"

REM 화면 크기를 못 읽었을 때 쓸 값
set "FALLBACK_W=1920"
set "FALLBACK_H=1080"
REM ================================================

set "WORK=%LOCALAPPDATA%\ShiftShot"
set "TN=ShiftShot"
if not exist "!WORK!" mkdir "!WORK!" >nul 2>&1

set "URL=https://scott910512-source.github.io/shift-pwa/desktop/live.html"
if exist "!SELFDIR!live.html" (
  set "D=!SELFDIR!"
  set "D=!D:\=/!"
  set "D=!D: =%%20!"
  set "URL=file:///!D!live.html"
)
set "URL=!URL!?icons=%ICONS%&calm=1"

if /I "%~1"=="/install"   goto install
if /I "%~1"=="/uninstall" goto uninstall
goto run

REM ---------------------------------------------- 그림 만들고 바탕화면 지정
:run
set "APP=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "!APP!" set "APP=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "!APP!" set "APP=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "!APP!" set "APP=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "!APP!" (
  echo   엣지도 크롬도 찾지 못했습니다.
  if /I not "%~1"=="/quiet" pause
  exit /b 1
)

REM 화면 크기 (전체 화면이 필요하므로 작업표시줄을 빼지 않는다)
set "SW=" & set "SH="
for /f "tokens=1,2" %%a in ('powershell -NoProfile -NonInteractive -Command "Add-Type -AssemblyName System.Windows.Forms;$r=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds;$r.Width.ToString()+[char]32+$r.Height.ToString()" 2^>nul') do (set "SW=%%a" & set "SH=%%b")
if not defined SW set "SW=%FALLBACK_W%"
if not defined SH set "SH=%FALLBACK_H%"

REM 같은 파일 이름으로 덮어쓰면 윈도우가 옛 그림을 계속 보여준다. 번갈아 쓴다.
set "IMG=!WORK!\wall_a.png"
reg query "HKCU\Control Panel\Desktop" /v Wallpaper 2>nul | find /I "wall_a.png" >nul && set "IMG=!WORK!\wall_b.png"
if exist "!IMG!" del /f /q "!IMG!" >nul 2>&1

REM 엣지가 이미 떠 있어도 되도록 전용 프로필을 쓴다
"!APP!" --headless=new --disable-gpu --disable-extensions --hide-scrollbars --user-data-dir="!WORK!\profile" --window-size=!SW!,!SH! --virtual-time-budget=10000 --screenshot="!IMG!" "!URL!" >nul 2>&1

if not exist "!IMG!" (
  echo   그림을 만들지 못했습니다. 엣지가 막혀 있을 수 있습니다.
  if /I not "%~1"=="/quiet" pause
  exit /b 1
)

reg add "HKCU\Control Panel\Desktop" /v Wallpaper      /t REG_SZ /d "!IMG!" /f >nul
reg add "HKCU\Control Panel\Desktop" /v WallpaperStyle /t REG_SZ /d 10     /f >nul
reg add "HKCU\Control Panel\Desktop" /v TileWallpaper  /t REG_SZ /d 0      /f >nul
RUNDLL32.EXE user32.dll,UpdatePerUserSystemParameters 1, True

if /I "%~1"=="/quiet" exit /b 0
echo.
echo   바탕화면을 바꿨습니다.
echo   그림: !IMG!  (!SW!x!SH!)
echo.
pause
exit /b 0

REM ---------------------------------------------- 자동 갱신 등록
:install
echo.
echo   먼저 한 번 만들어 봅니다...
call "!SELF!" /quiet
if errorlevel 1 (
  echo   실패했습니다. 위 메시지를 확인하세요.
  pause
  exit /b 1
)
echo   성공했습니다. 이제 자동 갱신을 등록합니다.
echo.
set "LOG=%TEMP%\shiftshot_task.log"
break > "!LOG!"
schtasks /Create /SC ONLOGON /TN "%TN%"      /TR "\"!SELF!\" /quiet" /RL LIMITED /DELAY 0000:30 /F >>"!LOG!" 2>&1
schtasks /Create /SC DAILY /ST 00:05 /TN "%TN%_0005" /TR "\"!SELF!\" /quiet" /RL LIMITED /F >>"!LOG!" 2>&1
schtasks /Create /SC DAILY /ST 08:00 /TN "%TN%_0800" /TR "\"!SELF!\" /quiet" /RL LIMITED /F >>"!LOG!" 2>&1
schtasks /Create /SC DAILY /ST 20:00 /TN "%TN%_2000" /TR "\"!SELF!\" /quiet" /RL LIMITED /F >>"!LOG!" 2>&1
type "!LOG!"
echo.
schtasks /Query /TN "%TN%" 2>nul
echo.
echo   등록했습니다. 로그온할 때와 00:05 / 08:00 / 20:00 에 다시 그립니다.
echo   끄려면 바탕화면-끄기.bat
echo.
pause
exit /b 0

REM ---------------------------------------------- 등록 해제
:uninstall
for %%T in ("%TN%" "%TN%_0005" "%TN%_0800" "%TN%_2000") do schtasks /Delete /TN %%T /F >nul 2>&1
echo.
echo   자동 갱신을 껐습니다. 바탕화면 그림은 그대로 남아 있습니다.
echo   (바꾸려면 개인 설정에서 다른 배경을 고르세요)
echo.
pause
exit /b 0
