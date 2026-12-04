// Plain offline materials. No project is executed by opening the lesson or exporting a folder.
window.FIELDKITS=(()=>{
 const kits={};
 const py='Python 3.10 이상과 표준 라이브러리';
 const cpp='C++20을 지원하는 g++';
 const node='Node.js 22. 터미널의 node가 없으면 CodeStep에서 JavaScript 실습을 한 번 실행한 후 아래 명령의 node 대신 "$HOME/.local/share/codestep/node-22.22.0"을 사용하세요. 사용자 데이터 경로를 바꿨다면 해당 경로를 사용하세요.';
 const add=(k,title,tools,cmd,expected,steps,files)=>{
  const guide=['# '+title,'이 폴더를 편집기에서 열고 폴더 안의 터미널에서 진행하세요. 예제와 기본 검사는 출발점입니다. 아래 확장 과제는 직접 구현하고 새 테스트를 작성하세요.','## 준비물',tools,'## 기준 동작 확인','~~~sh\n'+cmd+'\n~~~',expected,'## 직접 완성할 부분',steps.map((s,i)=>(i+1)+'. '+s).join('\n'),'## 제출 전 점검','예시를 바꿔 실패를 재현한 뒤, 수정 전후 결과를 NOTES.md에 기록하세요. 앱의 최종 프로젝트 화면에는 핵심 결과를 직접 옮겨 적으세요.'].join('\n\n');
  kits[k]={steps,files:{'README.md':guide+'\n',...files,'NOTES.md':['# '+title+' 실험 기록',...steps.map((s,i)=>'## '+(i+1)+'. '+s+'\n\n- 내가 선택한 방법과 이유\n- 재현 입력 또는 명령\n- 기대한 결과와 실제 결과\n- 수정한 점과 남은 한계')].join('\n\n')+'\n'}};
 };
 const ctest='g++ -std=c++20 -Wall -Wextra check.cpp -o check && ./check';
 const cmake=name=>'cmake_minimum_required(VERSION 3.16)\nproject('+name+' LANGUAGES CXX)\nadd_executable(check check.cpp)\ntarget_compile_features(check PRIVATE cxx_std_20)\nenable_testing()\nadd_test(NAME starter COMMAND check)\n';
 add('start','내 공부 일지 만들기',py,'python3 check.py\necho "10 15 20 0 30" | python3 diary.py','첫 명령은 OK를, 둘째는 합계와 출석일 75 3을 보여 줘요. 마지막 목표는 최장 연속 기록을 덧붙여 75 3 2를 출력하는 거예요.',[
 'diary.py에서 공백으로 나눈 글자를 정수로 바꾸는 줄을 찾고 빈 입력과 음수 처리 방식을 정하세요.',
 'summary에 현재 연속 일수와 최장 일수를 저장할 변수를 추가하세요. 미달일에는 현재 일수만 0으로 바꾸세요.',
 'check.py의 기대값을 세 항목으로 바꾸고 하루만 입력한 경우와 모두 0인 경우를 추가하세요.',
 '목표가 20분일 때 같은 예시의 최장 기록이 1일인지 확인하세요.'
 ],{'diary.py':String.raw`def summary(days, goal=15):
    total = 0
    attended = 0
    for minutes in days:
        total += minutes
        if minutes >= goal:
            attended += 1
        # TODO 연속 기록도 이곳에서 갱신하세요.
    return total, attended


if __name__ == "__main__":
    days = [int(word) for word in input().split()]
    print(*summary(days))
`,'check.py':`from diary import summary

assert summary([10, 15, 20, 0, 30]) == (75, 3)
assert summary([14, 15]) == (29, 1)
assert summary([15], 20) == (15, 0)
print("OK")
`});
 add('cpp','의존성이 있는 빌드 도구',cpp+'와 선택 사항인 CMake 3.16 이상',ctest+'\n# CMake 사용 시\ncmake -S . -B build && cmake --build build && (cd build && ctest)','기본 검사에서 OK가 나와요. 간선은 선행 파일에서 그 파일을 사용하는 대상으로 향해요. 현재는 다시 빌드할 대상의 집합만 계산합니다.',[
 'fixture.txt를 읽어 그래프를 만들고 변경 파일을 인자로 받는 CLI를 작성하세요.',
 '다이아몬드 의존성에서 대상을 한 번만 처리하고 위상 순서로 출력하세요. 순환이면 해당 경로를 보고하세요.',
 '중간 산출물의 수명을 객체에 묶고 읽기 실패와 빌드 실패를 각각 시험하세요.',
 '처음부터 실행할 때와 변경분만 처리할 때의 시간을 10개와 1만 개 노드에서 비교하세요.'
 ],{'CMakeLists.txt':cmake('BuildPlan'),'fixture.txt':'common a\ncommon b\na app\nb app\n','plan.hpp':`#pragma once
#include <map>
#include <set>
#include <string>
#include <vector>

using Graph = std::map<std::string, std::vector<std::string>>;
inline std::set<std::string> affected(const Graph& g, std::string root) {
    std::vector<std::string> todo{root};
    std::set<std::string> seen;
    while (!todo.empty()) {
        auto name = todo.back();
        todo.pop_back();
        if (!seen.insert(name).second) continue;
        if (auto it = g.find(name); it != g.end())
            todo.insert(todo.end(), it->second.begin(), it->second.end());
    }
    // TODO 집합만으로는 의존성 순서를 결정할 수 없어요.
    return seen;
}
`,'check.cpp':`#include "plan.hpp"
#include <iostream>
int main() {
    Graph g{{"common", {"a","b"}}, {"a",{"app"}}, {"b",{"app"}}};
    if (affected(g,"a") != std::set<std::string>{"a","app"}) return 1;
    if (affected(g,"common").size()!=4) return 2;
    if (affected(g,"app").size()!=1) return 3;
    std::cout << "OK" << std::endl;
}
`});
 add('py','여러 CSV에서 관측 일지 만들기',py,'python3 check.py\npython3 daily.py readings.csv','OK 다음에 2026-01-02 15.0과 missing 1이 나와요. 여기서는 입력 형식이 올바른 CSV 한 개를 다룹니다.',[
 '날짜와 유한 숫자를 검사하고 잘못된 행은 파일명, 줄 번호, 원인과 함께 반환하세요.',
 '여러 파일을 읽고 관측 ID가 같은 행을 한 번만 집계하세요. 파일 순서를 바꿔 시험하세요.',
 '목록을 전부 쌓지 않는 집계와 기존 구현의 피크 메모리를 tracemalloc으로 비교하세요.',
 '패키지로 분리하고 python3 -m venv .venv로 만든 환경에서 다시 실행해 설치와 실행 절차를 적으세요.'
 ],{'readings.csv':'id,day,value\na,2026-01-02,10\nb,2026-01-02,20\nc,2026-01-03,\n','daily.py':`import csv
import sys
from collections import defaultdict


def aggregate(rows):
    groups = defaultdict(list)
    missing = 0
    for row in rows:
        if not row["value"].strip():
            missing += 1
            continue
        # TODO 변환 오류는 결측과 구분해 보고하세요.
        groups[row["day"]].append(float(row["value"]))
    return {d: sum(v) / len(v) for d, v in groups.items()}, missing


if __name__ == "__main__":
    with open(sys.argv[1], newline="", encoding="utf-8") as f:
        values, missing = aggregate(csv.DictReader(f))
    for day in sorted(values):
        print(day, values[day])
    print("missing", missing)
`,'check.py':`from daily import aggregate

assert aggregate([]) == ({}, 0)
rows = [{"day": "d", "value": x} for x in ["0", " ", "8"]]
assert aggregate(rows) == ({"d": 4.0}, 1)
print("OK")
`});
 add('js','오프라인 검색 대시보드',node,'node check.cjs','OK가 나오면 index.html을 브라우저로 열어요. 검색창에 pi를 입력하면 Raspberry Pi 한 건을 보여 줘요. 현재 목록은 고정된 로컬 자료예요.',[
 '화면 표시와 저장 모듈을 분리하고 마지막으로 성공한 검색 결과를 브라우저에 저장하세요.',
 '두 요청이 역순으로 끝나는 가짜 데이터 공급자를 만들고 마지막 검색만 유지하세요.',
 '자료 제공 중단과 복귀를 재현하고 빈 결과와 이전 결과를 명확히 구분하세요.',
 '키보드만으로 검색하고 결과 수 안내를 확인하세요. 1만 건에서 처리 시간을 측정하세요.'
 ],{'index.html':`<!doctype html>
<html lang="ko"><meta charset="utf-8"><title>내 자료 검색</title>
<main><h1>내 자료 검색</h1>
<label>검색어 <input type="search" id="term"></label>
<p aria-live="polite" id="status"></p><ul id="hits"></ul></main>
<script src="search.js"></script><script src="screen.js"></script></html>
`,'search.js':`function search(items, term) {
    const q = term.trim().toLowerCase();
    return items.filter(name => name.toLowerCase().includes(q));
}
if (typeof module !== 'undefined') module.exports = search;
`,'screen.js':`const data = ['Arduino', 'Raspberry Pi', 'JavaScript'];
const box = document.querySelector('#term');
function paint() {
    const result = search(data, box.value);
    document.querySelector('#status').textContent = result.length + '건';
    document.querySelector('#hits').replaceChildren(...result.map(text => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
    }));
}
box.addEventListener('input', paint);
paint();
// TODO 가져오는 자료와 저장한 자료를 전환하세요.
`,'check.cjs':`const assert = require('node:assert/strict');
const search = require('./search.js');
const data = ['Arduino', 'Raspberry Pi'];
assert.deepEqual(search(data, ' PI '), ['Raspberry Pi']);
assert.deepEqual(search(data, ''), data);
assert.deepEqual(search(data, 'zzz'), []);
console.log('OK');
`});
 add('ts','상태를 구분하는 주문 시스템',node+' TypeScript 컴파일러는 설치된 CodeStep의 로컬 라이브러리 또는 별도 설치한 typescript 모듈을 사용해요.','node check.cjs','엄격 타입 검사 후 예제 테스트가 통과하면 OK와 함께 build 폴더에 JavaScript와 타입 선언이 생겨요.',[
 'order.ts의 parseOrder에서 외부 JSON을 검증하고 잘못된 상태와 누락된 필드를 구분하세요.',
 '취소와 발송 이벤트를 추가한 뒤 누락한 분기가 never 검사에 걸리는지 확인하세요.',
 '허용되지 않는 상태 전이를 컴파일 오류로 검증하고 잘못된 JSON은 런타임 테스트로 분리하세요.',
 '생성된 선언 파일을 읽고 이전 사용자용 호출 예와 새 버전 변경점을 작성하세요.'
 ],{'order.ts':`export type Order = { state: "new" } | { state: "paid" };
export function parseOrder(x: unknown): Order {
    if (x && typeof x === "object" && "state" in x) {
        if (x.state === "new" || x.state === "paid") return { state: x.state };
    }
    throw new Error("invalid order");
}
export function pay(x: Extract<Order, {state: "new"}>): Order {
    return { state: "paid" };
}
export function label(x: Order): string {
    switch (x.state) {
        case "new": return "접수";
        case "paid": return "결제";
        // TODO 상태를 늘리면 이 분기도 함께 갱신하세요.
        default: { const missing: never = x; return missing; }
    }
}
`,'check.cjs':`const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const base = process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share');
let ts;
try { ts = require(path.join(base, 'codestep', 'analysis', 'typescript.js')); }
catch { ts = require('typescript'); }
const job = ts.createProgram(['order.ts', 'types-test.ts'], {
    strict: true, declaration: true, target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.CommonJS, outDir: 'build', types: [], skipLibCheck: true,
    lib: ['lib.es2022.d.ts']
});
const errors = ts.getPreEmitDiagnostics(job);
if (errors.length) {
    for (const d of errors) console.error(ts.flattenDiagnosticMessageText(d.messageText, '\\n'));
    process.exit(1);
}
assert.equal(job.emit().emitSkipped, false);
const order = require('./build/order.js');
assert.throws(() => order.parseOrder(null));
assert.throws(() => order.parseOrder({state:'unknown'}));
assert.equal(order.label(order.pay({state:'new'})), '결제');
console.log('OK');
`,'types-test.ts':`import { pay } from "./order";
pay({state: "new"});
// @ts-expect-error 이미 결제한 주문을 다시 결제할 수 없어야 해요.
pay({state: "paid"});
`});
 add('arduino','비차단 환경 제어기',cpp+'만 있으면 모의 검사를 할 수 있어요. 보드 없이 시작합니다.',ctest,'OK가 나오면 30도에서 켜기, 25도에서 끄기, 누락 시 끄기가 통과한 거예요. 환경 제어는 소프트웨어 모형으로 실험하세요.',[
 '가상 입력의 단위와 표시할 상태를 정하고 버튼과 온도, LED의 핀 배치표를 만드세요.',
 '버튼 떨림을 제거해 자동·수동 모드를 바꾸고 화면에 두 모드를 구분해 표시하세요.',
 '시간을 인자로 받는 함수를 만들고 32비트 시계가 0으로 돌아갈 때를 모의하세요.',
 '메모리 사용량과 갱신 주기를 기록하고 실제 보드에서 확인해야 하는 항목을 적으세요.'
 ],{'controller.h':`#pragma once
struct Controller {
    bool light = false;
    bool update(int celsius, bool valid) {
        if (!valid || celsius <= 25) light = false;
        else if (celsius >= 30) light = true;
        // TODO 버튼과 표시 주기를 분리하세요.
        return light;
    }
};
`,'check.cpp':`#include <iostream>
#include "controller.h"
int main() {
    Controller c;
    if (c.update(28,true)) return 1;
    if (!c.update(30,true) || !c.update(27,true)) return 2;
    if (c.update(25,true)) return 3;
    if (c.update(40,false)) return 4;
    std::cout << "OK" << std::endl;
}
`,'pins.csv':'role,simulated_input,unit\nambient,25,C\nvalid,true,boolean\nbutton,0,boolean\n'});
 add('pi','교체할 수 있는 관측 서비스',py,'python3 check.py\npython3 station.py','검사 출력은 OK예요. 실행 예시는 0초의 20도와 2초의 21도를 보관하며 1초의 누락값은 건너뛰어요.',[
 '가짜 센서를 독립 클래스로 옮기고 온도와 시각을 따로 주입하세요.',
 '유한 큐를 추가하고 저장이 수집보다 느릴 때의 손실 개수를 측정하세요.',
 '종료 요청, 장치 누락, 저장 실패를 각각 재현하고 마지막 기록을 점검하세요.',
 'SQLite로 저장을 바꾸고 재시작 전후 같은 시각과 장치의 자료가 중복되지 않는지 확인하세요.'
 ],{'station.py':`def collect(read, clock, store, count):
    for _ in range(count):
        stamp = clock()
        value = read()
        if value is not None:
            # TODO 장치가 여러 개일 때 키를 어떻게 바꿀까요?
            store.setdefault(stamp, value)


if __name__ == "__main__":
    values = iter([20, None, 21])
    store = {}
    collect(values.__next__, iter(range(3)).__next__, store, 3)
    print(store)
`,'check.py':`from station import collect

store = {}
collect(iter([0, None, 4]).__next__, iter([0, 1, 2]).__next__, store, 3)
assert store == {0: 0, 2: 4}
collect(lambda: 7, lambda: 2, store, 1)
assert store[2] == 4
print("OK")
`});
 add('piCpp','신호 이벤트 기록기',cpp+'와 선택 사항인 CMake 3.16 이상',ctest+'\n# CMake 사용 시\ncmake -S . -B build && cmake --build build && (cd build && ctest)','OK가 나오면 시간 역전 한 건과 버퍼 손실 한 건을 구분한 거예요. 이 모형은 단일 스레드로만 사용하세요.',[
 '가짜 장치와 실제 장치에 공통으로 적용할 읽기 인터페이스와 RAII 종료 동작을 작성하세요.',
 '배열을 순환 큐로 확장하고 생산자와 소비자가 안전하게 종료되는 순서를 명시하세요.',
 '가상 입력에 시간 역전과 포화, 종료 시점을 추가해 손실 건수를 검증하세요.',
 '입력 시각과 처리 완료 시각의 차이로 평균 및 최악 지연을 계산하세요.'
 ],{'CMakeLists.txt':cmake('SignalLog'),'log.hpp':`#pragma once
#include <array>
#include <cstddef>
struct Event { long stamp; int value; };
struct Log {
    std::array<Event,3> events{};
    std::size_t used = 0, lost = 0, late = 0;
    void push(Event e) {
        if (used && e.stamp < events[used-1].stamp) { ++late; return; }
        if (used == events.size()) { ++lost; return; }
        events[used++] = e;
    }
    // TODO 가장 오래된 항목을 꺼내 빈 칸을 재사용하세요.
};
`,'check.cpp':`#include <iostream>
#include "log.hpp"
int main() {
    Log log;
    for (long t : {3,1,4,5,6}) log.push({t,20});
    if (log.used != 3 || log.lost != 1 || log.late != 1) return 1;
    if (log.events[0].stamp != 3) return 2;
    std::cout << "OK" << std::endl;
}
`});
 add('piOS','복구 가능한 홈 관측소',py,'python3 check.py','검사는 임시 공간에 원본, 백업, 복원 경로를 따로 만들어요. 복원 파일을 바꿨을 때 차이를 감지하면 OK가 나와요. 예시 systemd 파일은 설치하거나 활성화하지 않습니다.',[
 'observe.service와 observe.timer를 읽고 작업 경로와 실행 계정을 표로 정리하세요.',
 '최대 보관 기간과 여유 공간 기준을 정하고 임시 폴더에서만 수집 중단과 재개를 시험하세요.',
 '여러 파일로 확대해 복원 전후 개수와 체크섬을 비교하고 걸린 시간을 기록하세요.',
 '재부팅 후 검사 목록과 복구 실패 시 이전 자료를 읽는 절차를 문서로 남기세요.'
 ],{'observe.service':`[Unit]
Description=Demo observation

[Service]
Type=oneshot
WorkingDirectory=%h/observation-demo
ExecStart=/usr/bin/python3 collect.py
`,'observe.timer':`[Unit]
Description=Demo every 5 minutes

[Timer]
OnBootSec=1min
OnUnitActiveSec=5min
Unit=observe.service

[Install]
WantedBy=timers.target
`,'collect.py':`from pathlib import Path
from hashlib import sha256


def digest(folder):
    return {p.name: sha256(p.read_bytes()).hexdigest()
            for p in folder.glob("*.csv") if p.is_file()}


def collect(folder):
    # TODO 여러 시각의 표본을 추가하세요.
    (folder / "day.csv").write_text("time,value\\n0,20\\n", encoding="utf-8")


if __name__ == "__main__":
    target = Path("samples")
    target.mkdir(exist_ok=True)
    if not (target / "day.csv").exists():
        collect(target)
`,'check.py':`from tempfile import TemporaryDirectory
from pathlib import Path
from shutil import copytree
from collect import collect, digest

with TemporaryDirectory() as tmp:
    source = Path(tmp) / "source"
    source.mkdir()
    collect(source)
    backup = copytree(source, Path(tmp) / "backup")
    restored = copytree(backup, Path(tmp) / "restored")
    assert len(digest(source)) == 1
    assert digest(source) == digest(restored)
    (restored / "day.csv").write_text("changed")
    assert digest(source) != digest(restored)
print("OK")
`});
 add('piServer','관측 API 운영',py,'python3 check.py\npython3 api.py','검사는 네트워크 없이 OK를 출력해요. 두 번째 명령은 현재 PC의 http://127.0.0.1:8765/readings 에 예제 JSON을 제공해요. 브라우저에서 확인 후 Ctrl+C로 종료하세요. 이 개발용 서버의 자료는 메모리에만 남아요.',[
 '입력 계약과 중복 ID 정책을 정하고 생성 및 기간별 조회 경로를 구현하세요.',
 'SQLite에 저장하고 같은 요청을 다시 보내거나 프로세스를 다시 시작해도 일관적인지 확인하세요.',
 '잘못된 입력과 정상 요청을 나눠 검사하고 로컬 시험 전후의 처리 시간과 오류율을 적으세요.',
 '시험 DB를 별도 폴더에 복원하고 버전 복귀 조건과 자료 확인 순서를 문서로 작성하세요.'
 ],{'api.py':`import json
from http.server import BaseHTTPRequestHandler, HTTPServer

READINGS = [{"id": 1, "minute": 0, "value": 21}]


def route(path):
    if path == "/readings":
        return 200, READINGS
    return 404, {"error": "not found"}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        status, data = route(self.path)
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    # TODO 요청 검증과 저장은 처리 함수에서 분리하세요.


if __name__ == "__main__":
    with HTTPServer(("127.0.0.1", 8765), Handler) as server:
        print("http://127.0.0.1:8765/readings")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
`,'check.py':`from api import route

code, rows = route("/readings")
assert code == 200 and rows[0]["value"] == 21
assert route("/missing")[0] == 404
print("OK")
`});
 add('github','협업 저장소의 첫 릴리스',py+'와 Git. 터미널 검사는 외부 계정 없이 작동해요.','python3 check.py\ngit --version','OK와 설치된 Git 버전이 나와요. 아래 작업은 기존 프로젝트와 분리한 새 연습 폴더에서만 진행하세요. 원격 저장소를 연결할 필요가 없어요.',[
 '새 연습 폴더에서 git init -b main으로 시작하세요. ISSUE.md를 채우고 파일을 용도별로 골라 첫 커밋을 만드세요.',
 '서로 다른 두 브랜치에서 greeting.py의 같은 줄을 수정해 병합한 뒤 두 요구 사항을 보존하세요.',
 'check.py가 실패하는 예와 수정 후 결과를 REVIEW.md에 적으세요. 리뷰를 반영해 같은 작업 브랜치에 새 커밋을 추가하세요.',
 'git log --oneline으로 이력을 검토한 뒤 연습 태그 v0.1.0을 만들고 변경 내용을 적으세요. 별도 연습 커밋은 git revert로 취소하고 이전 이력이 남는지 확인하세요.'
 ],{'greeting.py':`def greeting(name):
    # TODO 공백과 빈 이름을 어떻게 처리할지 이슈로 합의하세요.
    return "안녕, " + name
`,'check.py':`from greeting import greeting

assert greeting("봄") == "안녕, 봄"
assert greeting("여름") == "안녕, 여름"
print("OK")
`,'ISSUE.md':'# 빈 이름의 표시 방식\n\n## 재현 입력\n\n## 기대 결과\n\n## 완료 조건\n','REVIEW.md':'# 변경 검토\n\n## 변경 목적과 차이\n\n## 실패한 테스트와 원인\n\n## 수정 후 결과\n\n## 릴리스 노트와 취소 기록\n','CONTRIBUTING.md':'# 참여 방법\n\n작업 전 이슈의 완료 조건을 확인하세요. 변경을 작은 커밋으로 나누고 python3 check.py 결과를 검토 기록에 포함하세요.\n'});
 return kits
})();
