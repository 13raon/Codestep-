Target amd64-unicode
Unicode true
RequestExecutionLevel user
ManifestSupportedOS all
SetCompressor zlib
SetDatablockOptimize on
CRCCheck force
!include "MUI2.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
!include "${MANIFEST}"
!define APPDIR "$LOCALAPPDATA\Programs\CodeStep"
!define REMOVEKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\CodeStep"
Name "CodeStep 5.1.0"
Caption "CodeStep 설치"
OutFile "${BUNDLE}"
InstallDir "${APPDIR}"
BrandingText "CodeStep  ·  5.1.0"
VIProductVersion 5.1.0.0
VIAddVersionKey "ProductName" "CodeStep"
VIAddVersionKey "ProductVersion" "5.1.0"
VIAddVersionKey "FileDescription" "CodeStep 설치 프로그램 (Windows x64)"
VIAddVersionKey "FileVersion" "5.1.0"
VIAddVersionKey "LegalCopyright" "CodeStep"
!define MUI_ICON "${APPICON}"
!define MUI_UNICON "${APPICON}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "CodeStep 코딩 학습"
!define MUI_WELCOMEPAGE_TEXT "이 컴퓨터의 현재 사용자 계정에 CodeStep을 설치합니다.$\r$\n$\r$\n설치 위치$\r$\n${APPDIR}$\r$\n$\r$\n기존 CodeStep 창을 모두 닫고 다음을 누르세요. 시작 메뉴와 바탕 화면에 바로 가기를 만듭니다."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\CodeStep.exe"
!define MUI_FINISHPAGE_RUN_TEXT "CodeStep 실행"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Korean"

Function .onInit
  SetShellVarContext current
  StrCpy $INSTDIR "${APPDIR}"
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_OK|MB_ICONSTOP "Windows 10 이상 64비트 환경에서 설치해 주세요." /SD IDOK
    Abort
  ${EndIf}
  SetRegView 64
FunctionEnd

Function un.onInit
  SetShellVarContext current
  SetRegView 64
  StrCmp $INSTDIR "${APPDIR}" expected
  MessageBox MB_OK|MB_ICONSTOP "CodeStep이 설치된 원래 폴더에서 제거 프로그램을 실행하세요." /SD IDOK
  Abort
  expected:
FunctionEnd

Section "CodeStep"
  SetOutPath "$INSTDIR"
  SetOverwrite on
  !insertmacro InstallStage
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateDirectory "$SMPROGRAMS\CodeStep"
  CreateShortCut "$SMPROGRAMS\CodeStep\CodeStep.lnk" "$INSTDIR\CodeStep.exe" "" "$INSTDIR\CodeStep.exe" 0
  CreateShortCut "$SMPROGRAMS\CodeStep\CodeStep 제거.lnk" "$INSTDIR\Uninstall.exe" "" "$INSTDIR\Uninstall.exe" 0
  CreateShortCut "$DESKTOP\CodeStep.lnk" "$INSTDIR\CodeStep.exe" "" "$INSTDIR\CodeStep.exe" 0
  WriteRegStr HKCU "${REMOVEKEY}" "DisplayName" "CodeStep"
  WriteRegStr HKCU "${REMOVEKEY}" "DisplayVersion" "5.1.0"
  WriteRegStr HKCU "${REMOVEKEY}" "Publisher" "CodeStep"
  WriteRegStr HKCU "${REMOVEKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REMOVEKEY}" "DisplayIcon" '$\"$INSTDIR\CodeStep.exe$\",0'
  WriteRegStr HKCU "${REMOVEKEY}" "UninstallString" '$\"$INSTDIR\Uninstall.exe$\"'
  WriteRegStr HKCU "${REMOVEKEY}" "QuietUninstallString" '$\"$INSTDIR\Uninstall.exe$\" /S'
  WriteRegDWORD HKCU "${REMOVEKEY}" "EstimatedSize" ${SIZEKB}
  WriteRegDWORD HKCU "${REMOVEKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REMOVEKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  SetOutPath "$TEMP"
  ; Only paths recorded in the staged file list are deleted. Unknown files,
  ; progress and user-created folders are never removed recursively.
  !insertmacro RemoveStage
  Delete "$SMPROGRAMS\CodeStep\CodeStep.lnk"
  Delete "$SMPROGRAMS\CodeStep\CodeStep 제거.lnk"
  RMDir "$SMPROGRAMS\CodeStep"
  Delete "$DESKTOP\CodeStep.lnk"
  DeleteRegKey HKCU "${REMOVEKEY}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
