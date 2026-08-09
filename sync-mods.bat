@echo off
rem Adventure Epoch mod sync (auto-downloads its tools on first run)
cd /d %~dp0
if not exist packwiz-installer-bootstrap.jar curl -fsSLo packwiz-installer-bootstrap.jar http://34.146.77.27/tools/packwiz-installer-bootstrap.jar
if not exist packwiz-installer.jar curl -fsSLo packwiz-installer.jar http://34.146.77.27/tools/packwiz-installer.jar
java -jar packwiz-installer-bootstrap.jar --bootstrap-no-update http://34.146.77.27/pack/pack.toml
if errorlevel 1 pause
