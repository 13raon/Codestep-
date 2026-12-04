"""Build a flat project in a fresh directory using CodeStep's existing process limits.

The host obtains the same user consent as for practice runs. Local code is trusted,
not sandboxed. The engine never executes a shell or a learner-supplied build script.
"""
import os
from pathlib import Path
import re
import shutil
import tempfile

_EXTENSIONS = {
    'py': ('py',), 'cpp': ('cpp', 'h', 'hpp'), 'js': ('js', 'mjs', 'cjs'),
    'ts': ('ts',), 'java': ('java',),
}
_NAME = re.compile(r'([A-Za-z_][A-Za-z0-9_-]{0,47})\.([a-z]+)')
_RESERVED = re.compile(r'(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])', re.I)


def validate(req):
    if not isinstance(req, dict):
        return '프로젝트 정보를 확인하세요.'
    lang, files, entry = (req.get(key) for key in ('lang', 'files', 'entry'))
    if not isinstance(lang, str) or lang not in _EXTENSIONS:
        return '프로젝트에서 지원하지 않는 언어예요.'
    if not isinstance(files, dict) or not 1 <= len(files) <= 20:
        return '프로젝트에는 파일이 1~20개 있어야 해요.'
    if not isinstance(entry, str) or entry not in files:
        return '시작 파일이 없어요. 실행할 파일을 선택하세요.'
    seen = set()
    total = 0
    for name, src in files.items():
        match = _NAME.fullmatch(name) if isinstance(name, str) else None
        if not match or _RESERVED.fullmatch(match[1]) or match[2] not in _EXTENSIONS[lang]:
            return '파일 이름과 확장자를 확인하세요. 영문자나 밑줄로 시작하고 폴더 경로는 제외하세요.'
        if name.lower() in seen:
            return '대소문자만 다른 파일은 함께 사용할 수 없어요.'
        seen.add(name.lower())
        if not isinstance(src, str) or len(src) > 64000:
            return f'{name} 내용을 확인하세요. 한 파일은 최대 64,000자예요.'
        total += len(src)
    if total > 256000:
        return '한 프로젝트의 코드는 총 256,000자까지 사용할 수 있어요.'
    if lang == 'cpp' and not entry.endswith('.cpp'):
        return 'C++ 시작 파일은 .cpp 파일로 지정하세요.'
    if not isinstance(req.get('input', ''), str) or len(req.get('input', '')) > 64000:
        return '표준 입력은 64,000자까지 사용할 수 있어요.'
    if 'inputs40' in req:
        tests = req['inputs40']
        if (not isinstance(tests, list) or not 1 <= len(tests) <= 16
                or any(not isinstance(t, str) or len(t) > 64000 for t in tests)
                or sum(map(len, tests)) > 256000 or req.get('build') is True):
            return '채점 입력은 1~16건, 각각 64,000자, 합계 256,000자까지 지원해요.'
    return None


def write_files(req, folder):
    """Call after validate, on a new temporary directory."""
    for name, source in req['files'].items():
        with (Path(folder) / name).open('x', encoding='utf-8', newline='\n') as f:
            f.write(source)


# Use the packaged compiler API so TS imports, diagnostics and emitted code all
# refer to the same project. Keep node globals separate from learner files.
_TS_TYPES = """
declare const require: any, module: any, exports: any, process: any, Buffer: any;
declare const __dirname: string, __filename: string;
declare module 'fs' { export function readFileSync(path: string | number, encoding: string): string; }
declare module 'node:fs' { export * from 'fs'; }
"""
_TSC = r"""
const ts = require(process.argv[1]);
const options = {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
  moduleResolution: ts.ModuleResolutionKind.Node10, types: [], strict: true,
  skipLibCheck: true, esModuleInterop: true, rewriteRelativeImportExtensions: true,
  noEmitOnError: true, forceConsistentCasingInFileNames: true
};
const program = ts.createProgram(process.argv.slice(2), options);
const emit = program.emit();
if (emit.emitSkipped) {
  const errors = ts.getPreEmitDiagnostics(program).concat(emit.diagnostics);
  const host = { getCanonicalFileName: s=>s, getCurrentDirectory: process.cwd, getNewLine: ()=>'\n' };
  console.error(ts.formatDiagnostics(ts.sortAndDeduplicateDiagnostics(errors).slice(0,12), host));
  process.exitCode = 1;
}
"""
_PY_CHECK = """import sys
for name in sys.argv[1:]:
    with open(name, 'rb') as src:
        compile(src.read(), name, 'exec')
"""
# Both isolated CPython and Windows embedded Python omit the script directory.
_PY_RUN = """import os, runpy, sys
sys.path.insert(0, os.getcwd())
del sys.argv[0]
runpy.run_path(sys.argv[0], run_name='__main__')
"""


def run(req, execute, paths):
    issue = validate(req)
    if issue:
        return {'status': 'error', 'output': issue}
    lang, files, entry = req['lang'], req['files'], req['entry']
    check_only = req.get('build') is True
    key = {'js': 'node', 'ts': 'node', 'py': 'python'}.get(lang, lang)
    if not paths.get(key):
        return {'status': 'missing', 'output': '실행 도구를 찾지 못했어요. 설치 상태를 확인하세요.'}
    tool = str(paths[key])
    suffix = '.exe' if os.name == 'nt' else ''
    try:
        with tempfile.TemporaryDirectory(prefix='codestep37-', ignore_cleanup_errors=True) as folder:
            root = Path(folder)
            write_files(req, folder)
            builds = []
            if lang == 'cpp':
                sources = [entry] + [f for f in files if f != entry and f.endswith('.cpp')]
                exe = 'solution' + suffix
                builds.append([tool, '-std=c++20', '-O2', '-fmax-errors=5',
                               '-fdiagnostics-color=never', '-finput-charset=UTF-8',
                               '-fexec-charset=UTF-8', *sources, '-o', exe])
                argv = [str(root / exe)]
            elif lang == 'java':
                java = Path(tool) / 'bin'
                builds.append([str(java / ('javac' + suffix)), '-J-Xmx192m',
                               '-J-Duser.language=en', '-J-Dfile.encoding=UTF-8',
                               '-encoding', 'UTF-8', '-proc:none', '-g', '-d', '.', *files])
                argv = [str(java / ('java' + suffix)), '-Xmx160m', '-Dfile.encoding=UTF-8',
                        '-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8',
                        '-cp', '.', Path(entry).stem]
            elif lang == 'py':
                cmd = [tool, '-I', '-B', '-X', 'utf8', '-c']
                if check_only:
                    builds.append([*cmd, _PY_CHECK, *files])
                argv = [*cmd, _PY_RUN, entry]
            elif lang == 'ts':
                compiler = Path(paths['check']).resolve() / 'typescript.js'
                (root / '.codestep.d.ts').write_text(_TS_TYPES, encoding='utf-8')
                builds.append([tool, '--no-warnings', '-e', _TSC, str(compiler),
                               '.codestep.d.ts', *files])
                argv = [tool, '--no-warnings', Path(entry).stem + '.js']
            else:
                if check_only:
                    builds.extend([tool, '--no-warnings', '--check', name] for name in files)
                argv = [tool, '--no-warnings', entry]
            for cmd in builds:
                result = execute(cmd, folder, '', build=True)
                if result['status'] != 'ok':
                    return result
            if lang == 'java' and not (root / (Path(entry).stem + '.class')).is_file():
                return {'status': 'error', 'output': '시작 파일과 같은 이름의 클래스를 패키지 선언 없이 작성하세요.'}
            if check_only:
                label = '문법 검사' if lang in ('py', 'js') else '빌드'
                return {'status': 'ok', 'output': f'{label} 성공 · 파일 {len(files)}개 · {entry}'}
            if 'inputs40' in req:
                # A submission can write files. Start every test from the same compiled snapshot.
                rows = []
                for data in req['inputs40']:
                    with tempfile.TemporaryDirectory(prefix='codestep40-', ignore_cleanup_errors=True) as tmp:
                        shutil.copytree(folder, tmp, dirs_exist_ok=True)
                        command = [str(Path(tmp)/exe)] if lang == 'cpp' else argv
                        rows.append(execute(command, tmp, data))
                return {'status': 'batch', 'rows': rows}
            return execute(argv, folder, req.get('input', ''))
    except (OSError, UnicodeError) as err:
        return {'status': 'error', 'output': '실행 환경을 준비하지 못했어요. ' + str(err)[:400]}
