set -eu
python3 work/export47.py
python3 work/build.py
d=work/debian
mkdir -p "$d"/{DEBIAN,usr/bin,usr/share/applications,usr/share/icons/hicolor/256x256/apps,usr/share/doc/codestep}
install -m755 outputs/CodeStep "$d/usr/bin/codestep"
install -m644 work/icon.png "$d/usr/share/icons/hicolor/256x256/apps/codestep.png"
cp work/deps/LICENSE "$d/usr/share/doc/codestep/Node-LICENSE"
cp work/app/*LICENSE* "$d/usr/share/doc/codestep/"
cp work/deps/ts/LICENSE.txt "$d/usr/share/doc/codestep/TypeScript-LICENSE.txt"
cp work/deps/ts/ThirdPartyNoticeText.txt work/deps/analyze/Pyflakes-LICENSE.txt "$d/usr/share/doc/codestep/"
cat > "$d/DEBIAN/control" <<'END'
Package: codestep
Version: 5.1.0
Section: education
Priority: optional
Architecture: amd64
Maintainer: CodeStep <codestep@localhost>
Depends: libc6 (>= 2.34), python3 (>= 3.10), python3-gi, gir1.2-gtk-3.0, gir1.2-webkit2-4.1 (>= 2.40), g++ (>= 11), gdb, time
Suggests: gh
Description: Korean offline programming lessons and coding practice
 Learn Python, Java, C++, JavaScript, TypeScript and Arduino with placement quizzes,
 daily goals, programming challenges and locally saved progress.
END
cat > "$d/usr/share/applications/io.codestep.Learn.desktop" <<'END'
[Desktop Entry]
Version=1.0
Type=Application
Name=CodeStep
Name[ko]=CodeStep 코딩 학습
Comment=Programming lessons and coding practice
Comment[ko]=프로그래밍과 아두이노를 매일 공부해요
Exec=/usr/bin/codestep
Icon=codestep
Terminal=false
Categories=Education;
Keywords=Python;Java;JavaScript;TypeScript;C++;Arduino;Coding;
StartupNotify=true
END
desktop-file-validate "$d/usr/share/applications/io.codestep.Learn.desktop"
sed -i "/^Architecture:/a Installed-Size: $(du -sk --apparent-size "$d/usr" | cut -f1)" "$d/DEBIAN/control"
chmod -R go-w "$d"
dpkg-deb --root-owner-group -Znone --build "$d" outputs/CodeStep_5.1.0_amd64.deb
dpkg-deb -c outputs/CodeStep_5.1.0_amd64.deb | head -24
