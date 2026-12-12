@echo off
cd /d "%~dp0"
.venv\Scripts\pyinstaller.exe --noconfirm --clean --windowed --name Type-Mala --add-data "web;web" launcher.py
