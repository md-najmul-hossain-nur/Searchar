@echo off
set PYTHONIOENCODING=utf-8
echo Starting SearchAR Fire Detection Engine...
cd /d "%~dp0"
.\.venv\Scripts\python.exe .\PythonAI\fire_detector.py
