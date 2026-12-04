// The harness owns input and output. The editable excerpt implements the device or service callback.
(()=>{
const add=(key,project,cases)=>PROJECTS[key].push({...project,tests:cases.map(([input,output])=>({input,output}))});
add('arduino',{
 title:'가상 조도계와 LED 밝기 제어',
 goal:'loop()를 한 표본에 한 번 호출해요. analogRead(A0)으로 0~1023을 읽고 최근 3개의 중앙값을 구하세요. 3개가 모이기 전에는 밝기 0이에요. 목표 밝기는 255 − (중앙값을 4로 나눈 정수 몫)이고, 실제 밝기는 이전 출력에서 목표 쪽으로 최대 40만큼 이동해요. -1은 단선이므로 즉시 0을 출력하고 이력도 비우세요.',
 format:'입력은 조도 표본 목록이에요. 매 호출에서 analogWrite(9, 밝기)를 한 번 호출하세요. 가상 보드가 출력한 밝기를 순서대로 나열해요. 최초 밝기는 0이며 MISSING은 9번 핀 출력 누락이에요.',
 hint:'최근 표본 배열과 이전 밝기는 호출 사이에 보존하세요. 시간순 배열의 복사본만 정렬하면 다음에 제거할 표본을 알 수 있어요.',
 starter:`void loop() {
    int raw = analogRead(A0);
    // 최근 표본과 이전 출력을 보관하고 밝기를 계산하세요.
    analogWrite(9, 0);
}`,
 prefix:`#include <iostream>
#include <algorithm>
#include <array>
#include <deque>
#include <vector>
constexpr int A0 = 14;
static int reading, pwm;
int analogRead(int pin) { return pin == A0 ? reading : -1; }
void analogWrite(int pin,int value) { if(pin == 9) pwm = value; }`,
 suffix:`int main() {
    while (std::cin >> reading) {
        pwm = -1000;
        loop();
        if (pwm == -1000) std::cout << "MISSING ";
        else std::cout << pwm << ' ';
    }
}`
},[
 ['0 0 0 0 0 0 0 0 0','0 0 40 80 120 160 200 240 255'],
 ['1000 1000 0 1000 0 0','0 0 5 5 45 85'],
 ['500 500 -1 0 0 0 -1 0','0 0 0 0 0 40 0 0'],
 ['-1 1023 1023 1023','0 0 0 0'],
 ['0 0 0 0 1023 1023 1023 1023','0 0 40 80 120 80 40 0'],
 ['999 999 999 1003','0 0 6 6'],
 ['50','0']
]);
add('piCpp',{
 title:'회전 인코더의 두 채널 해석',
 goal:'회전 손잡이의 두 가상 GPIO를 읽어 위치와 잘못된 전이 횟수를 추적하세요. 두 비트 AB가 00 → 01 → 11 → 10 → 00 순서로 한 칸 움직이면 +1, 반대면 −1이에요. 같은 값은 무시하고 두 비트가 동시에 바뀌면 위치는 유지하고 오류를 1회 세세요. 오류 뒤에도 새 AB를 다음 비교의 기준으로 삼아요.',
 format:'두 자리 AB 표본마다 onEdge()를 한 번 호출해요. gpioRead(17)은 A, gpioRead(27)은 B를 정수로 반환해요. 첫 표본은 기준만 설정해요. position과 errors의 초기값은 0이며, 마지막에 가상 장치가 두 값을 차례로 출력해요.',
 hint:'AB를 2*A+B로 인코딩하고 네 상태의 순환 순번을 따로 매겨 보세요. 순번 차이를 4로 나눈 나머지가 2라면 두 비트가 바뀐 거예요.',
 starter:`int position = 0, errors = 0;
void onEdge() {
    int a = gpioRead(17), b = gpioRead(27);
    // 이전 상태는 호출 사이에도 보존하세요.
}`,
 prefix:`#include <iostream>
#include <string>
#include <array>
#include <vector>
static std::string ab;
int gpioRead(int pin) { return ab.at(pin == 17 ? 0 : 1) - '0'; }`,
 suffix:`int main() {
    while (std::cin >> ab) onEdge();
    std::cout << position << ' ' << errors;
}`
},[
 ['00 01 11 10 00','4 0'],
 ['11 01 00 10 11 01','-5 0'],
 ['10','0 0'],
 ['00 11 10 10 01 11','2 2'],
 ['11 11 01 11 10 11','0 0'],
 ['01 10 01 10','0 3'],
 ['10 00 01 00 11 01','0 1']
]);
add('pi',{
 title:'가상 GPIO로 방별 점등 시간 집계',
 goal:'방별 움직임 신호가 들어오면 해당 시각부터 hold초 동안 조명을 켜세요. 켜진 동안 다시 감지하면 마지막 감지 시각부터 hold초로 연장해요. 각 방에서 실제 켜진 시간을 중복 없이 계산하고 종료 시각 end에서 잘라 내세요. 이벤트는 시각순이며 같은 시각에 여러 개가 올 수 있어요.',
 format:'입력은 hold end 다음에 시각:방이 이어져요. 시각은 0부터 end까지의 정수, hold는 양의 정수예요. summarize(hold, end, events)는 방 이름 → 점등 초의 사전을 반환하세요. events는 (시각, 방 이름) 쌍의 목록이에요. 한 번이라도 감지한 방은 0초여도 포함해요. 가상 기록기가 이름순으로 방:초를 출력하며 방이 없으면 EMPTY예요.',
 hint:'방마다 이미 센 구간의 끝을 저장하세요. 다음 구간에서 겹치지 않는 뒷부분만 더하면 초 단위 반복이 필요 없어요.',
 starter:`def summarize(hold, end, events):
    totals = {}
    for t, room in events:
        # 방별 만료 시각과 새로 점등한 시간 계산
        pass
    return totals`,
 prefix:'from collections import defaultdict',
 suffix:`_hold, _end, *_tokens = input().split()
_events = [(int(t), room) for t, room in (token.split(':') for token in _tokens)]
_totals = summarize(int(_hold), int(_end), _events)
print(' '.join(f'{room}:{_totals[room]}' for room in sorted(_totals)) or 'EMPTY')`
},[
 ['5 20 1:a 3:a 12:a','a:12'],
 ['4 10 0:b 2:a 3:b 9:a','a:5 b:7'],
 ['3 6 0:c 0:c 3:c 6:b','b:0 c:6'],
 ['20 5 0:x 2:y 4:x','x:5 y:3'],
 ['4 30','EMPTY'],
 ['1 100 0:a 1:a 2:a 4:a 4:b','a:4 b:1'],
 ['5 40 0:a 4:a 8:a 12:a 16:a','a:21']
]);
add('piServer',{
 title:'가상 API의 동시 수정과 삭제 처리',
 goal:'장치별 설정을 버전으로 관리하세요. 처음 버전은 0이고 설정이 없어요. GET은 값이 있으면 200, 없으면 404예요. PUT과 DELETE는 요청 버전이 현재와 다르면 먼저 412를 반환하세요. 일치하는 PUT은 새 설정 생성 시 201, 기존 수정 시 200이고 값이 같아도 성공이에요. 일치하는 DELETE는 값이 있으면 204, 없으면 404예요. 성공한 변경만 버전을 1 올리며 삭제 후에도 버전을 보존해요.',
 format:'G:장치, P:장치:버전:값, D:장치:버전 순서로 요청해요. 값은 영문 소문자 단어예요. handle(method, key, expected, value)는 (상태 코드, 처리 후 버전, 현재 값) 튜플을 반환하세요. method는 GET, PUT, DELETE 중 하나이며 없는 인자와 없는 값은 None이에요. 가상 서버는 각 응답을 코드:버전:값으로 출력하고 None은 -로 표시해요.',
 hint:'사전에 버전과 값을 함께 보관하세요. 버전 불일치부터 판단하고 실패 시 기존 상태를 그대로 응답해요. 삭제해도 버전은 지우지 마세요.',
 starter:`store = {}

def handle(method, key, expected, value):
    version, current = store.get(key, (0, None))
    # 읽기와 변경을 구분하고 성공한 변경만 저장하세요.
    return 404, version, current`,
 prefix:'',
 suffix:`_results = []
for _token in input().split():
    _op, _key, *_args = _token.split(':')
    _method = {'G':'GET', 'P':'PUT', 'D':'DELETE'}[_op]
    _status, _version, _value = handle(_method, _key, int(_args[0]) if _args else None, _args[1] if len(_args) > 1 else None)
    _results.append(f"{_status}:{_version}:{'-' if _value is None else _value}")
print(*_results)`
},[
 ['G:a P:a:0:on G:a','404:0:- 201:1:on 200:1:on'],
 ['P:x:0:a P:x:0:b P:x:1:c','201:1:a 412:1:a 200:2:c'],
 ['D:x:0 D:x:8 P:x:1:on','404:0:- 412:0:- 412:0:-'],
 ['P:b:0:up D:b:1 G:b P:b:0:old P:b:2:new','201:1:up 204:2:- 404:2:- 412:2:- 201:3:new'],
 ['P:x:0:a P:y:0:b D:x:0 G:y D:x:1 D:x:2','201:1:a 201:1:b 412:1:a 200:1:b 204:2:- 404:2:-'],
 ['P:a:0:on P:a:1:on G:a','201:1:on 200:2:on 200:2:on']
]);
})();
