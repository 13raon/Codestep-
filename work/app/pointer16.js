// Each task is graded by compiling student code and observing the harness output.
window.POINTER16=(()=>{
 const common=`#include <iostream>
#include <cstddef>
#include <string>
#include <vector>
#include <utility>
#include <memory>
#include <algorithm>
`;
 const tasks=[];
 function add(title,description,input,output,hint,pairs,starter,main,types=''){
  const t={title,description,input,output,hint,tests:pairs.map(([i,o])=>({input:String(i),output:String(o)}))};
  if(starter)Object.assign(t,{starter,prefix:common+types,suffix:'int main(){\n    '+main+'\n}'});
  tasks.push(t);
 }
 add('메모리 · 저장 공간 계산기',
 '한 묶음에 8칸이 있는 unsigned char 배열을 사용해요. bytesFor 함수에서 sizeof block으로 한 묶음의 바이트 수를 읽고 전체 필요한 바이트 수를 반환하세요. 같은 모양의 묶음을 여러 개 저장하는 상황이에요.',
 '묶음 수 n 한 개. 0 이상 1,000 이하예요.',
 '필요한 총 바이트 수를 정수로 출력해요.',
 'sizeof는 바이트 단위예요. unsigned char 한 칸은 1바이트이고 배열 전체에는 모든 칸이 포함돼요.',
 [[3,24],[0,0],[1,8],[12,96],[1000,8000]],
 `std::size_t bytesFor(std::size_t n) {
    unsigned char block[8]{};
    // 한 묶음의 크기에 묶음 수를 곱하세요.
    return 0;
}`,
 'std::size_t n; std::cin>>n; std::cout<<bytesFor(n);');
 add('변수 저장 · 바뀌기 전 값 보관',
 '두 온도계 중 하나의 기록을 보정해요. corrected 함수 안에서 입력값을 새 정수 변수에 복사한 다음 복사본에만 delta를 더해 반환하세요. 호출자는 처음 읽은 원본을 별도로 보관해요.',
 '정수 원본 온도와 보정량. 각각 -100에서 100까지예요.',
 '채점기가 원본 온도와 보정한 값을 차례로 출력해요.',
 'int copy=reading; 으로 값을 복사하면 복사본을 바꾸어도 원래 값은 남아요.',
 [['15 -3','15 12'],['0 9','0 9'],['-5 -4','-5 -9'],['100 0','100 100']],
 `int corrected(int reading, int delta) {
    // 별도 변수에 복사하고 보정하세요.
    return reading;
}`,
 'int x,d; std::cin>>x>>d; int y=corrected(x,d); std::cout<<x<<" "<<y;');
 add('주소 판별 · 같은 칸인가요?',
 '두 메모리 칸에 같은 숫자가 들어 있어도 서로 다른 칸일 수 있어요. sameCell에서 두 포인터가 정확히 같은 칸을 가리킬 때만 true를 반환하세요. 포인터는 모두 유효해요.',
 '두 칸의 정수 값과 두 탐침의 칸 번호 i, j가 주어져요. 번호는 0 또는 1이에요.',
 '채점기가 같은 칸이면 SAME, 다른 칸이면 DIFFERENT를 출력해요.',
 'a와 b는 위치이고 *a와 *b는 그 안의 값이에요. 어떤 것을 비교할지 생각하세요.',
 [['7 7 0 1','DIFFERENT'],['4 9 1 1','SAME'],['0 0 0 0','SAME'],['8 6 1 0','DIFFERENT']],
 `bool sameCell(const int* a, const int* b) {
    return false; // 주소 두 개를 비교하는 식으로 바꾸세요.
}`,
 'int cell[2],i,j; std::cin>>cell[0]>>cell[1]>>i>>j; std::cout<<(sameCell(cell+i,cell+j)?"SAME":"DIFFERENT");');
 add('주소 연산자 · 작은 쪽 선택',
 '작은 수가 담긴 원본 변수의 주소를 choose에 반환하도록 작성하세요. 동점이면 왼쪽을 골라요. 매개변수 int&는 원본 변수의 다른 이름이므로 그 앞에 &를 붙이면 원본 주소를 얻어요.',
 '왼쪽과 오른쪽의 정수 두 개. 각 값은 -999에서 999까지예요.',
 '반환 주소에 따라 LEFT 또는 RIGHT가 출력돼요. 어느 쪽 주소도 아니면 INVALID예요.',
 '값을 비교한 뒤 &left 또는 &right를 반환하세요. 새 지역 변수를 만들 필요가 없어요.',
 [['3 8','LEFT'],['9 2','RIGHT'],['4 4','LEFT'],['-2 -6','RIGHT']],
 `int* choose(int& left, int& right) {
    // 작은 쪽의 주소를 반환합니다.
    return nullptr;
}`,
 'int a,b; std::cin>>a>>b; int* p=choose(a,b); std::cout<<(p==&a?"LEFT":p==&b?"RIGHT":"INVALID");');
 add('포인터 초기화 · 빈 연결 만들기',
 '정수 주소를 담는 포인터 p를 nullptr로 초기화하세요. mode가 1이면 first의 주소, 2이면 second의 주소를 대입해요. 0이면 초기 상태를 유지하고 마지막에 p를 반환하세요.',
 '모드 0, 1, 2 중 하나와 두 정수 값이 순서대로 주어져요.',
 '채점기는 반환된 주소가 비어 있으면 NONE, 첫째나 둘째 변수라면 A 또는 B를 표시해요.',
 'int* p=nullptr; 로 출발하세요. p에 주소를 대입하는 동안 *p로 값에 접근하지 않아요.',
 [['0 4 9','NONE'],['1 8 8','A'],['2 8 8','B'],['0 0 0','NONE'],['2 -1 3','B']],
 `int* connect(int mode, int& first, int& second) {
    // p를 선언하고 모드에 따라 연결하세요.
    return nullptr;
}`,
 'int m,a,b; std::cin>>m>>a>>b; int* p=connect(m,a,b); std::cout<<(!p?"NONE":p==&a?"A":p==&b?"B":"INVALID");');
 add('역참조 · 두 측정값의 차이',
 '센서 값을 읽기만 하는 두 포인터를 받아 새 값에서 이전 값을 뺀 변화량을 반환하세요. 두 포인터는 유효하고 값은 바꾸면 안 돼요.',
 '이전 측정값과 새 측정값. 각각 -10,000 이상 10,000 이하의 정수예요.',
 '부호를 유지한 변화량 하나를 출력해요.',
 '주소를 빼면 안 돼요. *before와 *after로 읽은 두 정수의 차를 구하세요.',
 [['10 4',-6],['-2 3',5],['7 7',0],['-8 -10',-2]],
 `int change(const int* before, const int* after) {
    return 0;
}`,
 'int a,b; std::cin>>a>>b; std::cout<<change(&a,&b);');
 add('포인터 추적 · 두 화살표의 이동',
 '메모리 그림은 p → A, q → B에서 시작해요. 명령 A와 B는 p만 그 칸으로 옮겨요. C는 q에 현재 p의 주소값을 복사하고 S는 두 화살표의 위치를 맞바꿔요. 매 명령 직후 p와 q가 가리키는 칸 이름을 두 글자로 기록하세요.',
 'A, B, C, S로 이루어진 길이 1~30의 명령 문자열이에요. 칸의 값은 서로 같을 수 있어요.',
 '화살표 쌍을 시간순으로 공백으로 구분하세요. 예를 들어 CB면 AA AB가 아니라 AA BA예요.',
 'q=p는 현재 주소를 한 번 복사해요. 이후 p를 옮겨도 q는 그대로예요. p==&a인지 검사하면 칸 이름을 알 수 있어요.',
 [['CB','AA BA'],['S','BA'],['BCAS','BB BB AB BA'],['ABSA','AB BB BB AB'],['CSBSA','AA AA BA AB AB']],
 `std::string trace(const std::string& commands) {
    int a=0,b=0;
    int* p=&a;
    int* q=&b;
    std::string result;
    for(char cmd: commands) {
        // 화살표를 옮긴 뒤 두 위치를 result에 기록하세요.
    }
    return result;
}`,
 'std::string s; std::cin>>s; std::cout<<trace(s);');
 add('원본 수정 · 포인트 이동',
 'movePoints에서 첫 잔액이 충분할 때만 from에서 amount를 빼고 to에 더하세요. 부족하면 두 값 모두 유지해요. 두 포인터는 서로 다른 유효한 정수를 가리켜요.',
 '출발 잔액, 도착 잔액, 옮길 양이 주어져요. 모두 0 이상 10,000 이하인 정수예요.',
 '호출 뒤 두 잔액을 출발, 도착 순서로 출력해요.',
 '먼저 *from을 검사하고 부족하면 바로 반환하세요. 두 위치의 합이 보존되는지 확인해요.',
 [['8 1 3','5 4'],['5 2 5','0 7'],['4 9 6','4 9'],['0 0 0','0 0'],['10 3 0','10 3']],
 `void movePoints(int* from, int* to, int amount) {
    // 호출한 쪽의 두 잔액을 수정하세요.
}`,
 'int a,b,n; std::cin>>a>>b>>n; movePoints(&a,&b,n); std::cout<<a<<" "<<b;');
 add('배열 경계 · 첫 이상값 위치',
 '포인터 first부터 last 직전까지 순회해 기준을 처음 초과하는 원소의 주소를 반환하세요. 발견하지 못하면 last를 반환해요. last는 끝 경계이므로 절대 역참조하지 마세요.',
 '원소 수 N, 정수 기준값, 이어서 N개의 정수예요. N은 0~30, 나머지 값은 -100~100이에요.',
 '채점기는 찾은 위치를 0부터 센 인덱스로, 못 찾으면 N으로 표시해요. 허용한 범위 밖의 주소는 INVALID예요.',
 '비어 있는 범위라면 처음부터 first==last예요. p!=last를 만족하는 동안만 *p를 읽어요.',
 [['5 3 3 2 8 4 5',2],['0 9',0],['3 7 7 7 6',3],['3 -4 -3 0 1',0],['4 0 -2 -1 0 1',3]],
 `const int* firstAbove(const int* first, const int* last, int limit) {
    return last;
}`,
 'int n,k,a[30]{}; std::cin>>n>>k; for(int i=0;i<n;i++)std::cin>>a[i]; const int* r=firstAbove(a,a+n,k); for(int i=0;i<=n;++i)if(r==a+i){std::cout<<i;return 0;}std::cout<<"INVALID";');
 add('이중 포인터 · 연결 대상 교체',
 '포인터 자체의 주소 slot을 받았어요. replacement가 비어 있으면 연결을 해제하세요. 그렇지 않으면 현재 연결이 없거나 새 값이 더 클 때만 연결 대상을 교체하세요. 기존 숫자는 바꾸지 않아요.',
 '초기 연결 여부 0/1, 후보 유무 0/1, 원래 값, 후보 값의 순서예요. 값은 -100에서 100까지예요. slot 자체는 유효해요.',
 '채점기는 최종 연결 NONE, OLD, NEW 중 하나와 원래 두 숫자를 순서대로 출력해요.',
 '*slot은 호출자가 가진 int*이고 **slot은 그 정수예요. 두 번째 역참조 전에는 연결이 비었는지 확인하세요.',
 [['1 1 2 8','NEW 2 8'],['1 1 5 5','OLD 5 5'],['1 0 2 0','NONE 2 0'],['0 1 7 -3','NEW 7 -3'],['0 0 1 2','NONE 1 2'],['1 1 8 7','OLD 8 7']],
 `void replaceIfBetter(int** slot, int* replacement) {
}`,
 'int i,j,a,b; std::cin>>i>>j>>a>>b; int* p=i?&a:nullptr; replaceIfBetter(&p,j?&b:nullptr); std::cout<<(!p?"NONE":p==&a?"OLD":p==&b?"NEW":"INVALID")<<" "<<a<<" "<<b;');
 add('동적 할당 · 크기를 정하는 배열',
 '실행할 때 전달된 n으로 int 배열을 new[]로 할당하고 i번 칸에 (i+1)의 제곱을 저장하세요. 완성된 배열의 합을 구한 뒤 delete[]로 정리하고 합을 반환하세요. 이 과제의 채점기는 합을 확인하므로 실제 할당과 해제의 짝은 직접 점검하세요.',
 '정수 n 한 개. 1부터 100까지예요.',
 '1의 제곱부터 n의 제곱까지 모두 더한 정수를 출력해요.',
 '배열의 할당과 정리를 같은 함수에 두세요. 합계는 별도 정수에 저장하고 정리한 배열을 다시 읽지 마세요.',
 [[3,14],[1,1],[5,55],[10,385],[100,338350]],
 `int squareSum(int n) {
    // 할당 → 모든 칸 채우기 → 합계 계산 → 배열 정리
    return 0;
}`,
 'int n; std::cin>>n; std::cout<<squareSum(n);');
 add('수명 추적 · 실패 경로에서도 정리',
 '채점기가 제공하는 Probe는 생성할 때 살아 있는 객체 수를 1 늘리고 소멸할 때 1 줄여요. 정수 목록을 앞에서부터 읽고 값 하나마다 Probe 한 개를 만들어 누적하세요. 음수가 나오면 그 값에서도 Probe를 만들되 합에 넣지 말고 즉시 멈추세요. 동시에 한 개만 살아 있어야 해요.',
 'N과 정수 N개가 주어져요. N은 0~30, 값은 -100~100이에요. Probe는 인자 없이 생성해요.',
 '채점기가 반환 합계, 생성 횟수, 동시에 살아 있던 최대 개수, 함수 종료 뒤 살아 있는 개수를 차례로 출력해요.',
 '반복문 몸체 안에 Probe probe;를 선언하면 break와 return에서도 자동으로 정리돼요. 생성 직후 음수 여부를 검사하세요.',
 [['4 3 7 -1 9','10 3 1 0'],['1 -5','0 1 1 0'],['0','0 0 0 0'],['4 1 0 1 3','5 4 1 0'],['3 8 9 -1','17 3 1 0']],
 `int inspect(const std::vector<int>& values) {
    return 0;
}`,
 'int n; std::cin>>n; std::vector<int> v(n); for(auto& x:v)std::cin>>x; int r=inspect(v); std::cout<<r<<" "<<Probe::made<<" "<<Probe::peak<<" "<<Probe::live;',
 `struct Probe {
    static inline int made=0,live=0,peak=0;
    Probe(){++made; peak=std::max(peak,++live);}
    Probe(const Probe&)=delete;
    Probe& operator=(const Probe&)=delete;
    ~Probe(){--live;}
};`);
 add('스마트 포인터 · 더 큰 값 인수',
 '두 unique_ptr 중 더 큰 값을 가진 쪽의 소유권을 반환값으로 옮기세요. 값이 같으면 a를 우선해요. 하나만 있으면 그것을, 둘 다 비어 있으면 빈 포인터를 반환하세요. 선택하지 않은 쪽은 유지하세요.',
 '두 토큰이 주어져요. X는 빈 포인터, 그 외에는 -100부터 100까지의 정수예요.',
 '채점기는 반환된 소유자, 남은 a, 남은 b 순서로 값 또는 X를 출력해요.',
 '비어 있는지 먼저 검사하세요. std::move(a)를 반환하면 a는 빈 상태가 돼요. 정수 사본을 새로 만들 필요가 없어요.',
 [['4 9','9 4 X'],['2 2','2 X 2'],['X -3','-3 X X'],['7 X','7 X X'],['X X','X X X'],['5 1','5 X 1']],
 `std::unique_ptr<int> take(std::unique_ptr<int>& a, std::unique_ptr<int>& b) {
    return nullptr;
}`,
 'std::string x,y;std::cin>>x>>y;auto a=readPtr(x),b=readPtr(y);auto r=take(a,b);std::cout<<show(r)<<" "<<show(a)<<" "<<show(b);',
 `using Owner=std::unique_ptr<int>;
Owner readPtr(const std::string& s){return s=="X"?nullptr:std::make_unique<int>(std::stoi(s));}
std::string show(const Owner& p){return p?std::to_string(*p):"X";}`);
 add('디버깅 · 마지막 원소가 사라져요',
 'readAt은 잘못된 인덱스나 빈 연결에는 -1을, 유효한 위치에는 해당 값을 돌려줘야 해요. 시작 코드에서 마지막 위치가 누락되고 매번 첫 항목만 읽히는 두 오류를 고치세요. 잘못된 주소를 먼저 만들거나 읽지 마세요.',
 'N, 인덱스 i, 원소 N개가 주어져요. N은 0~30, i는 -2~32, 원소는 0~100이에요. 빈 배열에서는 data가 nullptr예요.',
 '읽은 값 또는 -1을 출력해요.',
 '유효 범위는 0 이상 n 미만이에요. 경계를 먼저 확인한 뒤 data[i] 또는 *(data+i)를 읽으세요.',
 [['3 2 8 4 9',9],['0 0',-1],['2 -1 3 5',-1],['2 2 3 5',-1],['1 0 0',0],['4 1 2 8 7 3',8]],
 `int readAt(const int* data, int n, int i) {
    if (!data || i < 0 || i >= n - 1) return -1;
    return *data;
}`,
 'int n,i;std::cin>>n>>i;std::vector<int> v(n);for(int& x:v)std::cin>>x;std::cout<<readAt(n?v.data():nullptr,n,i);');
 add('자료구조 · 연결 스택 구현',
 '제공된 Node는 정수 value와 다음 노드를 소유하는 std::unique_ptr<Node> next를 가져요. push는 새 노드를 맨 위에 놓고 pop은 맨 위 노드를 제거하면서 값을 반환하세요. 비어 있으면 -1을 반환해요. 채점기가 top 소유자를 관리하고 명령을 호출해요.',
 '명령 수 N(1~30) 다음에 명령이 이어져요. 0~99는 push할 값, -1은 pop 명령이에요. pop이 한 번 이상 있어요.',
 '각 pop의 반환값을 실행 순서대로 공백으로 구분해 출력해요.',
 'push에서는 이전 top을 새 노드의 next로 옮기세요. pop에서는 이전 top을 임시 소유자로 분리한 뒤 그 next를 새 top으로 옮기세요.',
 [['5 4 8 -1 -1 -1','8 4 -1'],['1 -1','-1'],['4 0 -1 7 -1','0 7'],['7 1 2 -1 3 -1 -1 6','2 3 1'],['3 -1 5 -1','-1 5']],
 `void push(std::unique_ptr<Node>& top, int x) {
}
int pop(std::unique_ptr<Node>& top) {
    return -1;
}`,
 'int n;std::cin>>n;std::unique_ptr<Node> top;while(n--){int cmd;std::cin>>cmd;if(cmd<0)std::cout<<pop(top)<<" ";else push(top,cmd);}',
 `struct Node {
    int value;
    std::unique_ptr<Node> next;
    explicit Node(int x):value(x){}
};`);
 add('종합 프로젝트 · 연결 대기열',
 '전체 C++ 프로그램을 작성하세요. 요청이 들어온 순서대로 처리하고 처리 전 취소도 지원하는 대기열이에요. ADD x는 뒤에 x를 추가하고 NEXT는 앞 항목을 꺼내 값을 출력해요. 비었으면 -1을 출력하세요. CANCEL x는 앞에서 가장 먼저 만난 x 한 개를 삭제하며 없으면 아무 일도 하지 않아요. 마지막에 남은 개수를 출력하세요. 연결 노드와 스마트 포인터를 직접 써 보세요. 자동 채점은 입출력을 비교하므로 소유권과 해제 경로는 직접 점검하세요.',
 '첫 정수는 명령 수 N(1~100)이에요. 그 뒤에 N개 명령이 공백으로 이어져요. 요청 번호 x는 0~99이며 중복될 수 있어요.',
 '각 NEXT의 결과를 순서대로 출력한 뒤 마지막에 남은 개수를 추가하세요. 모든 숫자를 공백으로 구분하세요.',
 '머리는 첫 노드를 소유하고 꼬리는 마지막 노드를 빌려 볼 수 있어요. 가운데와 마지막 노드 삭제, 빈 대기열에서 다시 추가하는 경우를 별도로 시험하세요. std::unique_ptr에는 <memory>가 필요해요.',
 [['6 ADD 7 ADD 9 CANCEL 7 NEXT NEXT ADD 4','9 -1 1'],['3 NEXT NEXT NEXT','-1 -1 -1 0'],['7 ADD 3 ADD 2 ADD 3 CANCEL 3 NEXT NEXT NEXT','2 3 -1 0'],['6 ADD 4 CANCEL 4 ADD 8 ADD 9 CANCEL 9 NEXT','8 0'],['4 CANCEL 2 ADD 0 ADD 1 CANCEL 5','2'],['8 ADD 6 ADD 2 ADD 1 CANCEL 2 ADD 5 NEXT NEXT NEXT','6 1 5 0']]);
 return tasks;
})();
