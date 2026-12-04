// Standalone harnesses. Only the editable part is shown as the student's initial code.
(()=>{
const cases=(...rows)=>rows.map(([input,output])=>({input,output}));
PROJECTS.cpp.push({
 title:'이동 전용 자원 관리자',
 goal:'정수 ID 하나를 소유하는 Lease 클래스를 완성하세요. -1은 빈 상태예요. 복사를 금지하고 예외 없는 이동 생성과 이동 대입을 지원하세요. 이동 후 원본은 비우고 자기 이동은 그대로 유지하세요. 교체되거나 소멸하는 유효 ID는 제공된 release(int)로 정확히 한 번 반납하세요.',
 format:'클래스만 작성하세요. 채점기가 첫 ID로 a, 둘째 ID로 b를 만든 뒤 A는 a에 b를 이동 대입, B는 반대, T는 a를 임시 객체로 이동 생성 후 소멸, S는 a에 자기 이동, X는 예외로 범위를 종료해요. 각 연산 뒤 a와 b의 get() 값, 마지막에는 반납된 ID 순서를 기록해요. X는 상태를 기록하지 않아요.',
 hint:'std::exchange로 원본을 -1로 바꾸고 이전 값을 받아 보세요. 이동 대입 전에는 자기 자신인지 검사하고 기존 ID를 먼저 반납하세요. iostream, type_traits, utility, vector가 제공돼요.',
 prefix:`#include <iostream>
#include <type_traits>
#include <utility>
#include <vector>
static std::vector<int> returned;
void release(int id) noexcept { returned.push_back(id); }`,
 starter:`class Lease {
    int id;
public:
    explicit Lease(int initial) : id(initial) {}
    int get() const { return id; }
    // 복사 금지, 이동 생성자, 이동 대입, 소멸자를 작성하세요.
};`,
 suffix:`static_assert(!std::is_copy_constructible_v<Lease> && !std::is_copy_assignable_v<Lease>, "disable copying");
static_assert(std::is_nothrow_move_constructible_v<Lease> && std::is_nothrow_move_assignable_v<Lease>, "support noexcept moves");
int main() {
    int x, y;
    std::cin >> x >> y;
    returned.reserve(32);
    try {
        Lease a(x), b(y);
        char c;
        while (std::cin >> c) {
            if (c == 'A') a = std::move(b);
            if (c == 'B') b = std::move(a);
            if (c == 'T') { Lease tmp(std::move(a)); }
            if (c == 'S') a = std::move(a);
            if (c == 'X') throw 1;
            std::cout << a.get() << ',' << b.get() << ' ';
        }
    } catch (int) {}
    std::cout << "release";
    for (int n : returned) std::cout << ' ' << n;
}`,
 tests:cases(['4 9 A','9,-1 release 4 9'],['3 8 T','-1,8 release 3 8'],['5 2 S X','5,2 release 2 5'],['0 6 B A T','-1,0 0,-1 -1,-1 release 6 0'],['-1 7 A A','7,-1 -1,-1 release 7'],['-1 -1 T S','-1,-1 -1,-1 release'],['11 12 X','release 12 11'])
});
PROJECTS.py.push({
 title:'한 번만 읽는 계측 스트림',
 goal:'정수와 None이 섞인 단방향 반복자에서 겹치는 고정 길이 창을 만들고 각 창의 최댓값을 즉시 yield하세요. None을 만나면 창을 비워요. 다음 결과가 필요할 때까지 원본을 더 읽지 마세요. 총 시간 O(n), 보조 공간 O(width)를 목표로 하세요.',
 format:'peaks 함수만 작성하세요. 채점기는 너비, 요청 개수, 데이터 순서로 읽고 x를 None으로 바꿔요. 요청한 개수까지만 결과를 소비하고 최댓값 목록과 그때까지 실제로 읽힌 항목 수를 출력해요. 빈 결과는 NONE이에요. 너비는 1 이상이에요.',
 hint:'collections.deque에 위치와 값을 저장하세요. 창 밖의 앞 항목과 새 값보다 작거나 같은 뒤 항목을 제거하면 맨 앞이 최댓값이에요. 끊김 이후 연속 개수도 따로 세세요.',
 prefix:'from collections import deque',
 starter:`def peaks(source, width):
    # 입력을 한 번만 순회하며 완성된 창마다 yield하세요.
    pass`,
 suffix:`import sys
from itertools import islice
def _grade():
    width, limit, *raw = sys.stdin.read().split()
    used = 0
    def feed():
        nonlocal used
        for token in raw:
            used += 1
            yield None if token == 'x' else int(token)
    result = peaks(feed(), int(width))
    if iter(result) is not result:
        raise TypeError('반복자를 반환하세요.')
    out = list(islice(result, int(limit)))
    print(' '.join(map(str, out)) or 'NONE', 'read', used)
_grade()`,
 tests:cases(['3 2 1 5 2 4 9 8','5 5 read 4'],['2 4 4 x 1 1 0 x 3 9','1 1 9 read 8'],['1 3 x -4 0 -8 6','-4 0 -8 read 4'],['2 0 6 8','NONE read 0'],['3 9 7 4 x 2 1','NONE read 5'],['2 3 5 5 1 -1 8','5 5 1 read 4'],['3 4 -2 -3 -4 -5 -1 -9','-2 -3 -1 -1 read 6'])
});
PROJECTS.js.push({
 title:'실패를 격리하는 비동기 작업 풀',
 goal:'인수 없는 비동기 함수 배열 jobs와 양의 정수 limit를 받아 입력 순서대로 결과 배열을 반환하세요. 처음부터 가능한 슬롯을 모두 쓰되 한도는 넘지 마세요. 한 작업이 실패해도 해당 위치에 "ERR"를 남기고 계속하세요. 각 작업은 입력 순서로 딱 한 번씩 시작해야 해요.',
 format:'async 함수만 작성하세요. 채점기는 첫 수를 동시 실행 한도, 이후 각 정수를 작업으로 바꿔요. 음수 작업은 거절되고 나머지는 해당 수의 제곱을 반환해요. 완료 순서는 달라질 수 있어요. 결과 배열과 실제 최대 동시 실행 수를 함께 검사해요.',
 hint:'공유 인덱스를 await 전에 하나씩 차지하는 비동기 작업자를 만드세요. 개별 작업은 try/catch로 처리하고 모든 작업자의 종료를 Promise.all로 기다려요.',
 prefix:'',
 starter:`async function runPool(jobs, limit) {
    // 각 jobs[i]()의 결과를 원래 인덱스에 저장하세요.
}`,
 suffix:`(async () => {
  const [limit, ...values] = require('node:fs').readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);
  let active = 0, peak = 0, started = 0, valid = true;
  const jobs = values.map((value, index) => async () => {
    if (started++ !== index) valid = false;
    peak = Math.max(peak, ++active);
    for (let n = 0; n <= Math.abs(value) % 5; n++) await Promise.resolve();
    active--;
    if (value < 0) throw new Error("task");
    return value * value;
  });
  const result = await runPool(jobs, limit);
  console.log(valid && started === jobs.length && active === 0 ? JSON.stringify(result) + ' peak ' + peak : 'ORDER');
})().catch(() => console.log('REJECTED'));`,
 tests:cases(['2 4 0 1 -2 3','[16,0,1,"ERR",9] peak 2'],['1 -1 5 -2 0','["ERR",25,"ERR",0] peak 1'],['8 2 3','[4,9] peak 2'],['3','[] peak 0'],['3 -4 -1 -2 -3','["ERR","ERR","ERR","ERR"] peak 3'],['2 5 5 4 0','[25,25,16,0] peak 2'])
});
PROJECTS.ts.push({
 title:'타입을 보존하는 결과 변환기',
 goal:'두 제네릭 함수를 완성하세요. mapOk는 성공 값에만 변환기를 한 번 적용하고 실패는 원래 오류 그대로 전달해요. partition은 성공 값 배열과 오류 배열을 튜플로 반환하고 각각의 순서를 유지해요. 입력은 수정하지 말고 any나 타입 단언 없이 구현하세요.',
 format:'제공 타입은 type Result<T, E> = {ok:true, value:T} | {ok:false, error:E}예요. 함수 두 개만 작성하세요. 채점기는 N 모드에서 숫자를 n+1 문자열로, S 모드에서 문자열을 길이로 바꿔요. !로 시작한 입력은 실패예요. 변환된 두 배열과 호출 횟수를 검사해요.',
 hint:'ok를 기준으로 먼저 좁히면 실패 분기에는 T가 없어 그대로 반환할 수 있어요. partition 내부의 빈 배열에는 각각 T[]와 E[]를 명시하고 튜플 순서에 맞춰 반환하세요.',
 prefix:'type Result<T, E> = { ok: true, value: T } | { ok: false, error: E };',
 starter:`function mapOk<T, E, U>(x: Result<T, E>, fn: (value: T) => U): Result<U, E> {
    throw new Error("TODO");
}

function partition<T, E>(rows: readonly Result<T, E>[]): [T[], E[]] {
    throw new Error("TODO");
}`,
 suffix:`function gradeResult() {
  const data: string = require('node:fs').readFileSync(0,'utf8');
  const [mode,...tokens] = data.trim().split(/\\s+/);
  let calls = 0;
  if (mode === 'N') {
    const rows = tokens.map((token): Result<number, string> => token.startsWith('!') ? {ok:false,error:token.slice(1)} : {ok:true,value:Number(token)});
    const converted = rows.map(x => mapOk(Object.freeze(x), n => { calls++; return String(n + 1); }));
    const pair: [string[],string[]] = partition(Object.freeze(converted));
    console.log(JSON.stringify(pair), calls);
  } else {
    const rows = tokens.map((token): Result<string, number> => token.startsWith('!') ? {ok:false,error:Number(token.slice(1))} : {ok:true,value:token});
    const converted = rows.map(x => mapOk(Object.freeze(x), s => { calls++; return s.length; }));
    const pair: [number[],number[]] = partition(Object.freeze(converted));
    console.log(JSON.stringify(pair), calls);
  }
}
gradeResult();`,
 tests:cases(['N 2 !bad 0 -1','[["3","1","0"],["bad"]] 3'],['N !a !b !a','[[],["a","b","a"]] 0'],['S abc !0 x !4','[[3,1],[0,4]] 2'],['S','[[],[]] 0'],['N 4 4 1','[["5","5","2"],[]] 3'],['S !7 abc defg !2 !0 a','[[3,4,1],[7,2,0]] 3'])
});
})();
