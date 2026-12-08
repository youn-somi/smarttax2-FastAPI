@echo off
chcp 65001 > nul
title 스마트택스 통합 실행기 (Frontend + Backend + AI)

:: 현재 배치 파일이 있는 폴더(smarttax2-main) 기준으로 이동
cd /d "%~dp0"

echo ==================================================
echo   스마트택스 (Frontend / Backend / AI) 실행 시작
echo ==================================================

:: 1. AI 서버 실행 (FastAPI + .venv)
echo [1/3] AI 서버 실행 중...
start "SmartTax - AI Server" cmd /k "cd /d "%~dp0ai-server" && call .venv\Scripts\activate && uvicorn main:app --reload --port 8000"

:: 2. 백엔드 실행 (Spring Boot / Gradle 기준)
echo [2/3] 백엔드 서버 실행 중...
start "SmartTax - Backend" cmd /k "cd /d "%~dp0backend" && gradlew.bat bootRun"

:: 3. 프론트엔드 실행 (Vite / React 기준)
echo [3/3] 프론트엔드 서버 실행 중...
start "SmartTax - Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

:: 서버 올라올 시간 잠깐 대기 후 브라우저 열기
timeout /t 5 /nobreak > nul
start http://localhost:5173

echo.
echo 모든 창이 실행되었습니다. (종료하려면 각 검은 창을 닫으세요)
pause