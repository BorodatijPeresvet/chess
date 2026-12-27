#!/bin/bash
# Ставит APK на эмулятор, запускает игру и проверяет, что она открылась. Нужны Android SDK и KVM
set -e
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
IMG='system-images;android-34;google_apis;x86_64'; mkdir -p shots
sudo chmod 666 /dev/kvm
yes | sdkmanager "$IMG" emulator > /dev/null || true
echo no | avdmanager create avd -n t -k "$IMG" -d pixel_6 --force > /dev/null
emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect > emu.log 2>&1 &
timeout 240 adb wait-for-device
timeout 240 bash -c 'until [ "$(adb shell getprop sys.boot_completed | tr -d "\r")" = 1 ]; do sleep 2; done'
# Первый запуск Chrome спрашивает согласие: на проверке пропускаем
adb shell 'echo "chrome --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line'
adb shell am set-debug-app --persistent com.android.chrome || true
adb install -r out/kletka-proba.apk
adb shell am start -W -n io.github.borodatijperesvet.chess/.LauncherActivity
for i in 1 2 3; do sleep 12; adb exec-out screencap -p > "shots/$i.png"; done
adb shell dumpsys activity activities | grep -E 'topResumedActivity|mResumedActivity' | tee shots/top.txt
adb logcat -d | grep -E 'FATAL EXCEPTION|io.github.borodatijperesvet' | tail -40 > shots/log.txt || true
! grep -q 'FATAL EXCEPTION' shots/log.txt
grep -qE 'borodatijperesvet|chrome' shots/top.txt
adb emu kill || true
