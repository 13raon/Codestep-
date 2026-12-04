#!/usr/bin/env bash
# Run after work/prepare-source51.sh --build on Linux x86_64.
set -euo pipefail
cd "$(dirname "$0")"
: "${JAVA_HOME:?Set JAVA_HOME to the full Linux JDK 17}"
test -f ../kits31.json && test -f ../java/JavaSteps.class || { echo 'Build Linux first'; exit 1; }
mkdir -p downloads
fetch(){
  local dest=$1 hash=$2 url=$3
  if [[ ! -f "$dest" ]];then
    curl -fL --proto '=https' --proto-redir '=https' --retry 3 "$url" -o "$dest.part"
    printf '%s  %s\n' "$hash" "$dest.part" | sha256sum -c -
    mv "$dest.part" "$dest"
  fi
  printf '%s  %s\n' "$hash" "$dest" | sha256sum -c -
}
fetch downloads/electron.zip e7677a96d51a3c6f4eb6b3d9fc68600f50720e31b9d9ce2f5afab1bbe091348d https://github.com/electron/electron/releases/download/v45.6.1/electron-v45.6.1-win32-x64.zip
fetch downloads/python.zip 4acbed6dd1c744b0376e3b1cf57ce906f9dc9e95e68824584c8099a63025a3c3 https://www.python.org/ftp/python/3.12.10/python-3.12.10-embed-amd64.zip
fetch downloads/node.exe bae898add4643fcf890a83ad8ae56e20dce7e781cab161a53991ceba70c99ffb https://nodejs.org/dist/v22.22.0/win-x64/node.exe
fetch downloads/w64.7z.exe 54c2bb9962e8a30c8270e34c5efc3d5fee579f53087fa7d435b95fbba2af7b2b https://github.com/skeeto/w64devkit/releases/download/v2.11.0/w64devkit-x64-2.11.0.7z.exe
fetch ../java/win.zip eafba0944f777abdc74d5aad16049c9b5a1275b6ce99e2939ba9f7f3e6f08c87 'https://github.com/adoptium/temurin17-binaries/releases/download/jdk-17.0.21.1%2B2/OpenJDK17U-jdk_x64_windows_hotspot_17.0.21.1_2.zip'
if [[ ! -d downloads/w64devkit ]];then
  seven=$(command -v 7z || command -v 7zz)
  "$seven" x -y -odownloads downloads/w64.7z.exe
fi
if [[ ! -d ../java/rt-win ]];then
  unzip -qo ../java/win.zip '*/jmods/*' -d ../java/windows
  jmods=(../java/windows/*/jmods)
  "$JAVA_HOME/bin/jlink" --module-path "${jmods[0]}" --add-modules java.se,jdk.compiler,jdk.jdi,jdk.jdwp.agent,jdk.httpserver,jdk.charsets,jdk.crypto.ec,jdk.unsupported,jdk.zipfs,jdk.localedata --strip-debug --no-header-files --no-man-pages --compress=2 --include-locales=ko,en --output ../java/rt-win
fi
python3 stage.py
bash nsis.sh
