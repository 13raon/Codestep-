# 소스에서 빌드하기

Debian 또는 Ubuntu 계열 Linux x86_64에서 저장소 최상위 폴더를 기준으로 실행합니다. 첫 빌드에는 인터넷 연결이 필요합니다. Windows 패키지도 Linux에서 만듭니다.

## Linux

```bash
sudo apt install build-essential python3 openjdk-17-jdk-headless curl xz-utils desktop-file-utils dpkg-dev
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
bash work/prepare-source51.sh --build
```

다른 위치에 설치한 JDK 17을 쓴다면 `JAVA_HOME`을 바꾸세요. 준비 스크립트는 Node.js 22.22.0 아카이브의 SHA-256을 확인하고 Java 도우미와 축소 런타임을 만듭니다. 결과는 `outputs/CodeStep`과 `outputs/CodeStep_5.1.0_amd64.deb`입니다. 실행 시 필요한 GTK와 WebKit 등의 의존성은 패키지에 명시되어 있습니다.

## Windows x64

위 Linux 빌드를 먼저 완료하세요. Linux JDK는 Windows JDK 17의 모듈과 호환되는 버전을 사용하세요. 원본 빌드에는 Temurin 17.0.21.1+2를 사용했습니다.

```bash
sudo apt install unzip 7zip
bash work/win/prepare.sh
```

압축 해제에는 `7z` 또는 `7zz`를 사용합니다. 스크립트는 Electron, Python, Node.js, w64devkit, Windows JDK의 해시를 확인합니다. NSIS 도구가 없다면 APT로 패키지를 받아 작업 폴더에서 풉니다. 결과는 `outputs/CodeStep-5.1.0-Setup-x64.exe`입니다.

## 검증

```bash
dpkg-deb -f outputs/CodeStep_5.1.0_amd64.deb Package Version Architecture Installed-Size
node work/espVerify51.cjs
```

두 번째 검사는 PATH에서 Node.js와 g++를 사용해 ESP32 계산식을 C++로 컴파일하고 예제 정답을 대조합니다. 내려받은 공식 설치 파일은 설치 파일 두 개와 해시 파일을 같은 폴더에 놓고 `sha256sum -c CodeStep-5.1.0-SHA256.txt`로 확인할 수 있습니다. 직접 빌드한 결과는 환경과 빌드 시각에 따라 달라질 수 있습니다.

## 파일 구조

| 경로 | 역할 |
|---|---|
| `work/app/` | 화면, 레슨, 실습, 시뮬레이터와 진도 관리 |
| `work/linux/` | GTK·WebKit 앱과 코드 실행 및 피드백 도구 |
| `work/java/` | Java 실습·디버깅 도우미 원본 |
| `work/win/` | Electron 앱, Windows용 실행 도구와 NSIS 패키지 설정 |
| `work/deps/` | 코드 분석 도구와 외부 라이선스 |
| `docs/` | 학습 안내, 스크린샷과 업데이트 계획 |
