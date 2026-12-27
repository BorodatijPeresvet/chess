#!/bin/bash
# Ставит APK на эмулятор, запускает игру и проверяет, что она открылась. Нужны Android SDK и KVM
set -e
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
IMG='system-images;android-34;google_apis;x86_64'; mkdir -p shots
# avdmanager и emulator по умолчанию ищут телефон в разных папках
export ANDROID_AVD_HOME="$HOME/.android/avd"; mkdir -p "$ANDROID_AVD_HOME"
trap 'c=$?; [ $c = 0 ] || { echo "--- emulator"; grep -v SwiftShader emu.log | tail -8; adb devices; }' EXIT
sudo chmod 666 /dev/kvm
(yes || true) 2>/dev/null | sdkmanager "$IMG" emulator platform-tools | tail -3
echo no | avdmanager create avd -n t -k "$IMG" -d pixel_6 --force > /dev/null
emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect > emu.log 2>&1 &
timeout 90 adb wait-for-device
timeout 240 bash -c 'until [ "$(adb shell getprop sys.boot_completed | tr -d "\r")" = 1 ]; do sleep 2; done'
# Первый запуск Chrome спрашивает согласие: на проверке пропускаем
adb shell 'echo "chrome --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line'
adb shell am set-debug-app --persistent com.android.chrome || true
adb install -r out/kletka-proba.apk
adb shell am start -W -n io.github.borodatijperesvet.chess/.LauncherActivity
for i in 1 2 3; do sleep 12; adb exec-out screencap -p > "shots/$i.png"; done
# Уменьшенные снимки в журнал: их видно и без скачивания архива
pip install -q pillow --break-system-packages 2>/dev/null || true
python3 - <<'PY' || true
from PIL import Image
import base64, io
for i in (1, 3):
    b = io.BytesIO(); a = Image.open(f'shots/{i}.png').convert('RGB'); a.resize((360, 360 * a.height // a.width)).save(b, 'JPEG', quality=60)
    print(f'SHOT{i}:' + base64.b64encode(b.getvalue()).decode())
PY
adb shell dumpsys activity activities | grep -E 'topResumedActivity|mResumedActivity' | tee shots/top.txt
adb logcat -d -v brief > shots/all.txt
grep -E -A25 'FATAL EXCEPTION|ActivityTaskManager.*(chess|chrome)|TWA|TrustedWeb|Force finish|has died' shots/all.txt | cut -c1-260 | tail -90 | tee shots/log.txt
adb shell dumpsys package com.android.chrome | grep versionName || true
if grep -q 'FATAL EXCEPTION' shots/all.txt; then echo 'приложение упало'; exit 1; fi
grep -qE 'borodatijperesvet|chrome' shots/top.txt
adb emu kill || true
