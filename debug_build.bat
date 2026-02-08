@echo off
cd android
if exist gradlew.bat (
  echo Found gradlew.bat
  call .\gradlew.bat app:assembleDebug --stacktrace --info > ..\build_debug.log 2>&1
) else (
  echo gradlew.bat not found in %CD% > ..\build_debug.log
)
