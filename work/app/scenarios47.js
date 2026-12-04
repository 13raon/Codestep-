// Stable mission IDs are used in saved reviews. All line numbers refer to the proposed branch.
const Scenarios47=[
 {
  id:'shipping',title:'무료 배송 경계값',level:'입문',branch:'fix/shipping-threshold',
  brief:'주문 금액이 30,000원 이상이면 무료 배송입니다. 그보다 적으면 배송비 3,000원을 받습니다. 기준 금액을 주문한 고객의 신고를 확인하세요.',
  base:{'shipping.py':`def delivery_fee(amount):
    if amount > 30000:
        return 0
    return 3000`},
  head:{'shipping.py':`def delivery_fee(amount):
    if amount >= 30000:
        return 0
    return 3000`},
  focus:'기준 브랜치와 제안 브랜치에서 조건식의 기호 하나가 바뀌었습니다. 두 조건이 다른 결과를 내는 금액을 찾으세요.',
  question:'29,999원, 30,000원, 30,001원 중 이 변경으로 배송비가 달라지는 주문은 무엇인가요?',
  choices:['29,999원 주문만 달라진다.','30,000원 주문만 달라진다.','30,000원과 30,001원 주문이 달라진다.'],answer:1,
  why:'두 조건 모두 29,999원에서는 거짓이고 30,001원에서는 참입니다. 정확히 30,000원일 때만 새 조건이 참이 됩니다.',
  file:'shipping.py',line:2,hint:'금액이 기준과 같을 때 무료 배송으로 보내는 줄을 찾으세요.',
  issue:'등호가 추가돼 기준 금액도 무료 배송 범위에 포함됩니다. 아래의 두 반환값은 그대로입니다.',
  feedback:'30,000원에서도 배송비가 0원이 되고 29,999원에서는 3,000원이 유지됩니다. 주문 금액 기준을 정확히 반영해 승인합니다.',
  verdict:'approve',verdictWhy:'요구사항을 만족하고 인접한 두 금액에서도 기존 동작을 유지합니다. 이 변경에는 추가 수정이 필요하지 않습니다.',
  prTitle:'30,000원 주문에도 무료 배송 적용',
  prWhy:'기준 금액과 같은 주문에 배송비가 잘못 붙습니다.',
  prHow:'무료 배송 조건에 기준 금액과 같은 경우를 포함했습니다.',
  prTest:'29,999원, 30,000원, 30,001원 주문에서 배송비가 순서대로 3,000원, 0원, 0원인지 확인합니다.',
  solution:`def delivery_fee(amount):
    if amount >= 30000:
        return 0
    return 3000`
 },
 {
  id:'cancel',title:'취소해도 저장되는 폼',level:'입문',branch:'feat/cancel-button',
  brief:'프로필을 편집하다 취소하면 입력을 초기값으로 되돌려야 합니다. 저장을 눌렀을 때만 폼을 제출해야 하며 별도의 자바스크립트는 없습니다.',
  base:{'profile.html':`<form action="/profile" method="post">
  <input name="nickname" value="보리">
  <button type="submit">저장</button>
</form>`},
  head:{'profile.html':`<form action="/profile" method="post">
  <input name="nickname" value="보리">
  <button>취소</button>
  <button type="submit">저장</button>
</form>`},
  focus:'추가한 버튼의 글자와 브라우저가 실제로 수행하는 동작을 구분하세요.',
  question:'닉네임을 바꾼 뒤 지금 제안된 취소 버튼을 누르면 어떻게 될까요?',
  choices:['변경한 닉네임을 폼으로 제출한다.','입력값이 자동으로 보리로 돌아간다.','버튼에 이벤트가 없으므로 아무 동작도 하지 않는다.'],answer:0,
  why:'이 폼 안에서 type을 생략한 버튼은 제출 버튼으로 동작합니다. 버튼의 표시 문구는 브라우저의 기본 동작을 바꾸지 않습니다.',
  file:'profile.html',line:3,hint:'두 버튼 중 용도를 명시하지 않은 쪽을 살펴보세요.',
  issue:'취소를 눌러도 변경한 값이 제출됩니다. type="reset"을 지정하면 입력란을 처음의 값으로 되돌릴 수 있습니다.',
  feedback:'닉네임을 수정하고 취소를 눌러도 폼이 제출됩니다. 취소 버튼에 type="reset"을 지정하고, 취소 시 보리로 돌아오며 저장할 때만 제출되는지 확인해 주세요.',
  verdict:'changes',verdictWhy:'사용자가 취소한 변경이 저장될 수 있습니다. 기본 동작을 고친 후 다시 검토해야 합니다.',
  prTitle:'프로필 편집 폼에 취소 버튼 추가',
  prWhy:'이름을 수정하다가 처음 값으로 돌아갈 방법이 필요합니다.',
  prHow:'저장 버튼 앞에 취소 버튼을 추가했습니다.',
  prTest:'닉네임을 바꾼 뒤 취소하면 제출 없이 보리로 복원되는지, 저장하면 바꾼 값이 제출되는지 각각 확인합니다.',
  solution:`<form action="/profile" method="post">
  <input name="nickname" value="보리">
  <button type="reset">취소</button>
  <button type="submit">저장</button>
</form>`
 },
 {
  id:'digest',title:'요약 목록의 이름 짓기',level:'중급',branch:'feat/digest-limit',
  brief:'최신 글부터 정렬된 목록에서 최대 5개만 보여 주세요. 팀에서는 변수 이름을 더 읽기 좋게 바꾸자는 선택적 제안은 일반 의견으로 남깁니다.',
  base:{'digest.js':`function digest(posts) {
  return posts;
}`},
  head:{'digest.js':`function digest(posts) {
  const n = 5;
  return posts.slice(0, n);
}`,'README.md':'요약 화면에는 최신 글이 최대 5개 표시됩니다.'},
  focus:'새 문서에 적힌 기준과 함수의 실제 반환값을 대조하고, 동작과 가독성을 따로 판단하세요.',
  question:'글이 2개일 때와 8개일 때 요약 결과의 길이는 각각 얼마인가요?',
  choices:['5개와 5개','2개와 8개','2개와 5개'],answer:2,
  why:'slice는 끝 위치 직전까지만 잘라 냅니다. 원본이 짧으면 존재하는 항목만 반환하므로 2개짜리 목록에서 빈 항목이 생기지 않습니다.',
  file:'digest.js',line:2,hint:'표시 개수를 정하는 상수의 이름만 보고도 용도를 알 수 있을까요?',
  issue:'n은 표시 상한을 담고 있습니다. maxPosts처럼 역할을 드러내는 이름을 쓰면 숫자의 의미가 더 분명해집니다.',
  feedback:'글 수 제한은 문서와 일치합니다. 선택 사항으로, n을 maxPosts로 바꾸면 나중에 다른 제한이 생겨도 이 값이 무엇을 뜻하는지 쉽게 알 수 있겠습니다.',
  verdict:'comment',verdictWhy:'이번에는 이름에 대한 제안만 남기는 역할입니다. 요구사항은 충족하므로 수정 전까지 병합을 보류할 이유가 없습니다.',
  prTitle:'요약 화면에 최신 글 5개까지 표시',
  prWhy:'전체 글을 보여 주던 요약 목록이 너무 길어졌습니다.',
  prHow:'정렬 순서를 유지하면서 앞의 다섯 항목만 복사하고 README에도 표시 기준을 적었습니다.',
  prTest:'빈 목록과 글이 2개, 5개, 8개 있는 목록을 넣어 길이가 각각 0, 2, 5, 5이고 순서가 유지되는지 확인합니다.',
  solution:`function digest(posts) {
  const maxPosts = 5;
  return posts.slice(0, maxPosts);
}`
 },
 {
  id:'ranking',title:'순위표가 바꾼 원본',level:'중급',branch:'fix/top-three',
  brief:'점수 상위 3개를 내림차순으로 표시하고, 같은 배열을 쓰는 기록 화면에는 입력 순서를 유지해야 합니다. 테스트가 두 조건을 모두 확인하는지 살펴보세요.',
  base:{'rank.js':`function topThree(scores) {
  return scores.slice(0, 3);
}
module.exports = topThree;`},
  head:{'rank.js':`function topThree(scores) {
  return scores.sort((a, b) => b - a).slice(0, 3);
}
module.exports = topThree;`,'rank.test.js':`const assert = require("node:assert/strict");
const topThree = require("./rank");
const scores = [4, 10, 2, 7];
assert.deepEqual(topThree(scores), [10, 7, 4]);`},
  focus:'테스트가 확인하는 반환값과 함수 실행 뒤 호출자에게 남는 배열을 각각 추적하세요.',
  question:'제안된 테스트를 실행한 직후 scores에 남는 값은 무엇인가요?',
  choices:['[4, 10, 2, 7]','[10, 7, 4, 2]','[10, 7, 4]'],answer:1,
  why:'sort가 원본의 순서를 먼저 바꿉니다. 이어서 slice가 세 항목을 복사하므로 원본에는 네 점수가 정렬된 채로 남습니다.',
  file:'rank.js',line:2,hint:'정렬과 복사 중 어느 작업이 먼저 일어나는지 확인하세요.',
  issue:'첫 메서드가 원본을 변경합니다. 배열을 먼저 복사해 정렬하고 테스트에 원본 순서 검사도 추가해야 합니다.',
  feedback:'반환값 테스트는 통과하지만 scores가 [10, 7, 4, 2]로 바뀌어 기록 화면 순서가 깨집니다. 복사본을 정렬하고 호출 후 원본이 [4, 10, 2, 7]인지도 검사해 주세요.',
  verdict:'changes',verdictWhy:'정렬 결과가 맞더라도 기록 화면이 사용하는 입력 순서가 사라집니다. 명시된 두 번째 조건을 만족하도록 수정이 필요합니다.',
  prTitle:'입력 순서와 무관하게 상위 세 점수 표시',
  prWhy:'입력의 앞 세 점수를 그대로 보여 줘 늦게 등록한 높은 점수가 빠졌습니다.',
  prHow:'숫자를 내림차순으로 정렬해 세 개를 반환하고, 순서가 섞인 배열의 반환값을 검사하는 테스트를 추가했습니다.',
  prTest:'[4, 10, 2, 7]에서 반환값은 [10, 7, 4]여야 합니다. 호출 후에도 입력 배열은 [4, 10, 2, 7]인지 따로 확인합니다.',
  solution:`function topThree(scores) {
  return [...scores].sort((a, b) => b - a).slice(0, 3);
}
module.exports = topThree;`
 },
 {
  id:'volume',title:'음소거 설정 보존',level:'심화',branch:'fix/restore-muted-volume',
  brief:'사용자가 고른 음량은 0부터 100까지입니다. 설정이 없거나 null인 경우에만 기본값 50을 써야 합니다. 기존 함수와 새 테스트를 함께 검토하세요.',
  base:{'volume.ts':`export function restore(value?: number | null) {
  return value || 50;
}`,'volume.test.ts':`import { restore } from "./volume";
console.assert(restore() === 50);`},
  head:{'volume.ts':`export function restore(value?: number | null) {
  return value ?? 50;
}`,'volume.test.ts':`import { restore } from "./volume";
console.assert(restore() === 50);
console.assert(restore(null) === 50);
console.assert(restore(0) === 0);
console.assert(restore(80) === 80);`},
  focus:'함수의 기본값 적용 규칙이 달라진 이유를 추가된 입력 사례와 연결하세요.',
  question:'새 테스트 세 개 중 이전 구현에서만 실패하는 입력은 무엇인가요?',
  choices:['0','null','80'],answer:0,
  why:'기존 || 연산자는 0도 거짓으로 취급해 50을 반환했습니다. ?? 연산자는 null과 undefined에만 기본값을 적용합니다.',
  file:'volume.ts',line:2,hint:'함수 구현에서 값이 비어 있는 경우와 숫자 0을 구분하는 줄을 찾아보세요.',
  issue:'기본값을 선택하는 연산자 변경으로 음소거가 유지됩니다. 추가된 테스트는 0과 null, 일반 음량의 차이를 확인합니다.',
  feedback:'0을 저장한 경우 음소거가 유지되고 null과 누락된 값에는 50이 적용됩니다. 기존 오류를 재현하는 0도 테스트에 포함되어 있어 승인합니다.',
  verdict:'approve',verdictWhy:'정의한 입력 범위에서 기본값 규칙을 만족하고, 회귀를 막을 핵심 사례가 테스트에도 포함되어 있습니다.',
  prTitle:'저장한 음량이 0일 때 음소거 유지',
  prWhy:'앱을 다시 열면 저장해 둔 음량 0이 기본값 50으로 바뀌었습니다.',
  prHow:'기본값을 적용하는 조건을 null 또는 undefined로 한정하고, 세 가지 입력 사례를 추가했습니다.',
  prTest:'인수 생략과 null은 50, 0은 0, 80은 80으로 복원되는지 확인합니다.',
  solution:`export function restore(value?: number | null) {
  return value ?? 50;
}`
 },
 {
  id:'accuracy',title:'초록색 테스트 뒤의 평균',level:'심화',branch:'feat/weekly-accuracy',
  brief:'주간 정답률은 전체 정답 수를 전체 문항 수로 나눈 값입니다. 각 기록은 (정답 수, 문항 수) 쌍이며, 기록은 한 개 이상이고 문항 수는 항상 양수입니다.',
  base:{'report.py':`def accuracy(records):
    correct, total = records[-1]
    return correct / total`,'test_report.py':`from report import accuracy

assert accuracy([(3, 4)]) == 0.75`},
  head:{'report.py':`def accuracy(records):
    rates = [correct / total for correct, total in records]
    return sum(rates) / len(records)`,'test_report.py':`from report import accuracy

assert accuracy([(3, 4)]) == 0.75
assert accuracy([(1, 2), (2, 2)]) == 0.75`},
  focus:'추가된 테스트에서 두 기록의 문항 수가 같습니다. 문항 수가 서로 다른 사례를 직접 만들어 보세요.',
  question:'기록이 [(1, 1), (0, 9)]일 때 제안된 함수의 결과와 요구사항의 정답률은 각각 얼마인가요?',
  choices:['함수 10%, 요구사항 50%','함수 10%, 요구사항 10%','함수 50%, 요구사항 10%'],answer:2,
  why:'첫날 100%와 둘째 날 0%를 똑같이 반영하면 50%가 됩니다. 실제로 맞힌 문항은 총 10문항 중 1개이므로 주간 정답률은 10%입니다.',
  file:'report.py',line:3,hint:'최종 반환식의 분모가 세는 대상이 기록인지 문항인지 확인하세요.',
  issue:'기록 수로 나누면 문항 수가 다른 날도 가중치가 같습니다. 정답 수와 문항 수를 각각 합산한 뒤 한 번만 나누어야 합니다.',
  feedback:'[(1, 1), (0, 9)]에서 10% 대신 50%가 나옵니다. 전체 정답 수를 전체 문항 수로 나누고, 두 기록의 문항 수가 다른 이 사례를 테스트에 추가해 주세요.',
  verdict:'changes',verdictWhy:'제공된 테스트는 통과해도 실제 통계가 왜곡됩니다. 재현 가능한 반례와 기대값을 첨부해 수정을 요청해야 합니다.',
  prTitle:'한 주의 여러 학습 기록으로 정답률 계산',
  prWhy:'마지막 학습 기록만 집계해 주간 성과를 확인하기 어려웠습니다.',
  prHow:'각 기록의 정답률을 구해 평균을 내고, 문항 수가 같은 두 기록의 테스트를 추가했습니다.',
  prTest:'기존 단일 기록과 두 기록 테스트에 더해 [(1, 1), (0, 9)]의 결과가 0.1인지 확인합니다.',
  solution:`def accuracy(records):
    correct = sum(c for c, _ in records)
    total = sum(n for _, n in records)
    return correct / total`
 }
];
