// Each editor starts with a runnable but faulty program. Inputs are local examples.
(()=>{
 const task=(title,description,broken,hint,...pairs)=>({title,description,broken,hint,tests:pairs.map(([i,o])=>({input:String(i),output:String(o)}))});
 const cpp=(body)=>'#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n'+body+'\n    return 0;\n}\n';
 const node=(body,typed=false)=>'const line'+(typed?': string':'')+' = require("node:fs").readFileSync(0,"utf8").trim();\n'+body+'\n';
 window.FIX31={
 start:[
 task('붙어 버린 구슬 수','한 줄에 두 상자의 구슬 수가 공백으로 구분돼요. 두 수를 더한 정수 한 개를 출력하세요. 각 상자에는 0~99개가 있어요.',
 `a, b = input().split()
print(a + b)`,'split으로 나눈 각 값은 글자예요. 더하기 전에 양쪽 모두 정수로 바꿔 보세요.',['2 3',5],['10 5',15],['0 0',0],['99 1',100]),
 task('마지막 계단이 빠져요','정수 n이 1~100 사이로 들어와요. 1부터 n까지 모든 계단 번호를 더해 출력하세요.',
 `n = int(input())
total = 0
for step in range(1, n):
    total += step
print(total)`,'range의 두 번째 숫자는 반복에 포함되지 않아요. n이 1일 때도 확인하세요.',[3,6],[1,1],[5,15],[100,5050])],
 py:[
 task('첫 단어를 놓치는 사전','공백으로 구분한 영문 소문자 단어가 한 줄에 1~50개 주어져요. 가장 많이 나온 단어의 등장 횟수를 출력하세요.',
 `counts = {}
for word in input().split():
    counts[word] = counts.get(word, -1) + 1
print(max(counts.values()))`,'아직 한 번도 본 적이 없는 단어의 이전 횟수를 생각해 보세요.',['red blue red',2],['x',1],['a a b b a',3],['hi ok',1]),
 task('서로 붙어 버린 두 목록','한 줄에 0~99의 정수가 하나 이상 있어요. 짝수와 홀수를 별도 목록에 모은 뒤 짝수 개수, 홀수 개수 순으로 출력하세요.',
 `groups = [[]] * 2
for n in map(int, input().split()):
    groups[n % 2].append(n)
print(len(groups[0]), len(groups[1]))`,'목록을 두 번 반복하면 내부 객체는 공유돼요. 각 칸마다 새 목록을 만드세요.',['1 2 4','2 1'],['0','1 0'],['7 3 5','0 3'],['1 2 3 4','2 2'])],
 cpp:[
 task('호출 뒤 사라진 보너스','정수 점수 하나가 0~100 사이로 주어져요. bonus 함수에서 호출한 쪽의 점수를 5 증가시키고 main에서 그 결과를 출력하세요.',
 `#include <iostream>

void bonus(int score) {
    score += 5;
}
int main() {
    int score;
    std::cin >> score;
    bonus(score);
    std::cout << score;
}`,'매개변수가 값으로 전달되면 복사본이 바뀌어요. 원본을 참조로 받아 보세요.',[10,15],[0,5],[100,105],[47,52]),
 task('경계 밖을 더하는 포인터','양의 정수 N과 N개의 정수가 한 줄에 있어요. N은 1~50, 각 값은 -100~100이에요. 마지막 두 칸 0과 99는 점검용 표식이므로 합에서 제외하세요.',
 cpp(`    int n;
    cin >> n;
    vector<int> a(n+2, 0);
    for (int i=0; i<n; ++i) cin >> a[i];
    a[n+1] = 99;
    int sum = 0;
    int* end = a.data() + n + 2;
    for (int* p=a.data(); p!=end; ++p) sum += *p;
    cout << sum;`),'끝 포인터는 실제 입력 마지막 원소의 바로 다음 위치여야 해요. 표식은 입력 개수에 들어가지 않아요.',['3 1 2 3',6],['1 -8',-8],['2 0 0',0],['4 -3 1 2 7',7])],
 js:[
 task('두 자리 수가 앞에 와요','공백으로 구분한 정수 1~30개를 숫자 기준으로 오름차순 정렬해 한 줄에 출력하세요. 각 값은 -100~100이에요.',
 node(`const values = line.split(/\\s+/).map(Number);
values.sort();
console.log(values.join(" "));`),'기본 정렬은 문자열 순서를 사용해요. 비교 함수에서 두 수의 차를 반환해 보세요.',['11 2 9','2 9 11'],['-1 -12 8','-12 -1 8'],['3 3 0','0 3 3'],['8','8']),
 task('0으로 설정한 밝기가 사라져요','JSON 객체 한 줄을 읽어요. brightness가 없거나 null이면 50을, 아니면 주어진 0~100 정수 그대로를 출력하세요.',
 node(`const config = JSON.parse(line);
const level = config.brightness || 50;
console.log(level);`),'0도 거짓처럼 처리하는 연산자와 null 또는 undefined에만 반응하는 연산자를 구분하세요.',['{"brightness":0}',0],['{}',50],['{"brightness":null}',50],['{"brightness":90}',90])],
 ts:[
 task('빈 문자열도 사용자인가요?','JSON 한 줄에 문자열 또는 null이 있어요. 문자열의 양 끝 공백을 제거해 출력하고, 결과가 비었거나 null이면 guest를 출력하세요.',
 node(`const nameInput: string | null = JSON.parse(line);
const label: string = nameInput ?? "guest";
console.log(label);`,true),'선택적 호출로 문자열의 공백을 먼저 지우세요. 빈 문자열에도 기본값이 필요해요.',['"  Mina  "','Mina'],['""','guest'],['null','guest'],['"   "','guest']),
 task('실패한 요청까지 더하는 집계','JSON 배열 한 줄을 받아 ok가 참인 항목의 value 합만 출력하세요. 실패 항목의 code는 오류 번호예요. 배열 길이는 0~30이고 수는 0~999예요.',
 node(`type Reply = {ok:true, value:number} | {ok:false, code:number};
const rows: Reply[] = JSON.parse(line);
let sum = 0;
for (const row of rows) {
    sum += row.ok ? row.value : row.code;
}
console.log(sum);`,true),'판별 필드 ok가 거짓인 경로에서는 합이 바뀌지 않아야 해요.',['[{"ok":true,"value":3},{"ok":false,"code":9}]',3],['[]',0],['[{"ok":false,"code":404}]',0],['[{"ok":true,"value":1},{"ok":true,"value":8}]',9])],
 arduino:[
 task('밝기가 두 단계뿐이에요','가상 아날로그 입력 한 개를 읽어 0~1023을 0~255로 선형 변환하고 소수점 아래는 버리세요. PC에서 표준 입력으로 시험해요.',
 cpp(`    int raw;
    cin >> raw;
    int pwm = raw / 1023 * 255;
    cout << pwm;`),'정수 나눗셈에서 너무 일찍 소수 부분이 사라져요. 32비트 이상의 정수로 먼저 곱한 뒤 나누세요.',[512,127],[0,0],[1023,255],[341,85],[1022,254]),
 task('버튼 한 번에 여러 번 집계돼요','공백으로 구분한 0과 1의 모의 입력이 한 줄에 1~100개 있어요. 처음 상태는 0이고, 0에서 1로 바뀌는 순간의 수만 출력하세요.',
 cpp(`    int prev=0, value, count=0;
    while (cin >> value) {
        if (value==1) ++count;
        prev=value;
    }
    cout << count;`),'직전 상태와 지금 상태를 모두 확인한 다음 prev를 갱신하세요.',['0 1 1 0 1',2],['1 1 1',1],['0 0',0],['1 0 1 0 1',3])],
 pi:[
 task('첫 번째 센서만 읽어요','공백으로 구분한 온도 1~50개가 한 줄로 들어와요. -999는 결측이고 나머지는 -30~60의 정수예요. 정상값만 더한 합을 출력하세요.',
 `total = 0
for temp in map(int, input().split()):
    if temp == -999:
        break
    total += temp
print(total)`,'결측값 하나만 건너뛰고 뒤쪽 입력은 계속 처리해야 해요.',['12 -999 14',26],['-999 -999',0],['-4 0 2',-2],['-999 9',9]),
 task('겹친 조명 시간이 두 배예요','첫 값은 켜짐 유지 시간 d(1~60초), 이후에는 모의 움직임 감지 시각 1~50개가 시간순으로 있어요. 시각은 0~1000초이고 중복될 수 있어요. 각 시각 t에서 t+d까지 켜지며 감지 구간들의 합집합 길이를 출력하세요.',
 `d, *times = map(int, input().split())
total = end = 0
for t in times:
    total += d
    end = t + d
print(total)`,'기존 구간 끝과 현재 시작 중 더 늦은 시각부터 새 구간 끝까지의 길이만 더하세요.',['5 0 2 10',12],['3 1 1 1',3],['2 0 2 4',6],['7 10',7])],
 piCpp:[
 task('잘못 뒤집힌 입력 상태','내부 풀업이 적용된 가상 버튼은 눌렸을 때 0, 놓였을 때 1이에요. 한 줄의 0과 1 표본 1~50개 중 버튼이 눌린 표본 수를 출력하세요.',
 cpp(`    int sample, pressed=0;
    while (cin >> sample) {
        if (sample==1) ++pressed;
    }
    cout << pressed;`),'전기 신호가 낮을 때를 논리적인 누름으로 해석하세요.',['0 0 1',2],['1 1 1',0],['0',1],['1 0 1 0',2]),
 task('순환 버퍼의 합이 계속 커져요','첫 정수 k는 1~10인 창 크기예요. 이후 모의 센서 정수 표본 1~100개가 한 줄에 주어져요. 각 표본은 -100~100이에요. 마지막 k개 값의 합을 출력하세요. 표본이 부족하면 전부 더하세요.',
 cpp(`    int k, value, i=0, sum=0;
    cin >> k;
    vector<int> ring(k,0);
    while (cin >> value) {
        ring[i] = value;
        sum += value;
        i = (i+1)%k;
    }
    cout << sum;`),'덮어쓸 칸의 옛 값을 읽을 수 있는 마지막 시점이 언제인지 생각하세요.',['2 1 2 5',7],['3 2 8',10],['1 8 -2 0',0],['3 5 6 7 8 9',24])],
 piServer:[
 task('응답 코드 분류 경계','공백으로 구분한 HTTP 상태 코드 1~50개가 한 줄에 주어져요. 각 코드는 100~599예요. 200 이상 300 미만인 성공 응답 수만 출력하세요.',
 `codes = map(int, input().split())
print(sum(200 <= x <= 300 for x in codes))`,'300은 다음 분류의 시작이에요. 200과 299는 성공 범위에 포함해요.',['200 299 300 404',2],['300',0],['200 201 204',3],['199 301 500',0]),
 task('재전송된 요청의 중복 결제','모의 주문 기록을 한 줄에 공백으로 구분해 받아요. 형식은 영문ID:정수금액이고 주문은 1~50개, 금액은 0~1000이에요. 같은 ID는 처음 도착한 금액만 인정해 총액을 출력하세요.',
 `orders = {}
for item in input().split():
    key, amount = item.split(":")
    orders[key] = int(amount)
print(sum(orders.values()))`,'키가 이미 있다면 덮어쓰지 마세요. 0원도 정상 주문이므로 값의 참거짓 대신 키의 존재를 확인하세요.',['a:3 b:2 a:9',5],['x:0 x:5',0],['p:7 q:7',14],['a:3 a:3 a:3',3])]
 };
})();
