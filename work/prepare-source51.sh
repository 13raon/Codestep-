#!/usr/bin/env bash
# Linux x86_64 source bootstrap. Run with --build to also create the .deb.
set -euo pipefail
cd "$(dirname -- "${BASH_SOURCE[0]}")/.."
if (( $# > 1 )) || [[ "${1:-}" != "" && "$1" != "--build" ]]; then
  echo 'Usage: bash work/prepare-source51.sh [--build]' >&2
  exit 2
fi
if [[ $(uname -sm) != "Linux x86_64" ]]; then
  echo 'Linux x86_64 is required for this build.' >&2
  exit 1
fi
jdk=${JAVA_HOME:-}
if [[ -z "$jdk" && -x work/java/jdk/bin/javac ]]; then jdk=$PWD/work/java/jdk; fi
if [[ -z "$jdk" ]] && command -v javac >/dev/null; then
  jdk=$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")
fi
if [[ -z "$jdk" || ! -x "$jdk/bin/jlink" || ! -f "$jdk/jmods/java.base.jmod" ]] ||
   ! "$jdk/bin/javac" -version 2>&1 | grep -Eq '^javac 17([. ]|$)'; then
  echo 'Set JAVA_HOME to a full JDK 17 with jlink and jmods.' >&2
  exit 1
fi
mkdir -p work/deps outputs
tmp=$(mktemp -d "$PWD/work/.prepare51.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
node=node-v22.22.0-linux-x64
archive=work/deps/$node.tar.xz
sha=9aa8e9d2298ab68c600bd6fb86a6c13bce11a4eca1ba9b39d79fa021755d7c37
verify() { printf '%s  %s\n' "$sha" "$1" | sha256sum -c -; }
if [[ -f "$archive" ]]; then
  verify "$archive"
else
  curl --fail --location --proto '=https' --proto-redir '=https' --retry 3 \
    "https://nodejs.org/dist/v22.22.0/$node.tar.xz" -o "$tmp/node.tar.xz"
  verify "$tmp/node.tar.xz"
  mv "$tmp/node.tar.xz" "$archive"
fi
"$jdk/bin/javac" -encoding UTF-8 -d "$tmp" work/java/{Debug41,JavaSteps}.java
modules=java.se,jdk.compiler,jdk.jdi,jdk.jdwp.agent,jdk.httpserver,jdk.charsets,jdk.crypto.ec,jdk.unsupported,jdk.zipfs,jdk.localedata
"$jdk/bin/jlink" --module-path "$jdk/jmods" --add-modules "$modules" \
  --strip-debug --no-header-files --no-man-pages --compress=2 --include-locales=ko,en \
  --output "$tmp/runtime"
tar czf "$tmp/jre33.tar.gz" -C "$tmp/runtime" .
mv "$tmp"/*.class "$tmp/jre33.tar.gz" work/java/
if [[ "${1:-}" == "--build" ]]; then
  tar xJf "$archive" -C "$tmp" "$node/bin/node"
  PATH="$tmp/$node/bin:$PATH" bash work/package.sh
fi
