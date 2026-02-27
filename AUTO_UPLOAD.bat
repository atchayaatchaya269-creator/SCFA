@echo off
SET GIT_PATH="C:\Program Files\Git\cmd\git.exe"
IF NOT EXIST %GIT_PATH% (
    SET GIT_PATH=git
)

echo ---------------------------------------------------
echo Smart Customer Feedback Analyzer - Auto Upload
echo ---------------------------------------------------
echo.

echo [1/4] Initializing Git...
%GIT_PATH% init

echo [1.5/4] Configuring identity...
%GIT_PATH% config user.email "atchaya@example.com"
%GIT_PATH% config user.name "Atchaya"

echo [2/4] Staging files...
%GIT_PATH% add .

echo [3/4] Committing changes...
%GIT_PATH% commit -m "Initial commit: Smart Customer Feedback Analyzer"

echo [4/4] Linking to GitHub...
%GIT_PATH% branch -M main
%GIT_PATH% remote remove origin >nul 2>&1
%GIT_PATH% remote add origin https://github.com/atchayaatchaya269-creator/SCFA.git

echo.
echo ========================================================
echo ACTION REQUIRED:
echo A GitHub login window will pop up.
echo 1. Click "Sign in with your browser".
echo 2. Click "Authorize" in your browser.
echo ========================================================
echo.

%GIT_PATH% push -u origin main

echo.
echo Done! If you saw "Everything up-to-date", your project is live.
pause
