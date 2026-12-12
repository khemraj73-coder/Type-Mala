@echo off
cd /d "%~dp0"
.venv\Scripts\pyinstaller.exe --noconfirm --clean --windowed --name Type-Mala --paths src --collect-all webview --add-data "web;web" launcher.py
