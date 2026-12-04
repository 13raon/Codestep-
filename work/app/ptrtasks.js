window.PTRTASKS = (() => {
  const prefix = '#include <iostream>\n#include <vector>\n#include <utility>\n';
  const cases = pairs => pairs.map(([input, output]) => ({input, output}));
  return [
    {
      title: '포인터로 원본 값 바꾸기',
      description: 'increment 함수 안에서 p가 가리키는 정수를 1만큼 늘리세요. p에는 항상 유효한 정수의 주소가 들어와요. 입출력과 main 함수는 채점기가 맡아요.',
      input: '정수 x가 주어져요. 범위는 -100,000부터 100,000까지예요. 채점기가 increment(&x)를 호출해요.',
      output: '함수를 호출한 뒤 채점기가 x를 출력해요. 예를 들어 x가 7이면 8이 되어야 해요.',
      starter: `void increment(int* p) {
    // TODO: p가 가리키는 값을 1 늘리세요.
}`,
      prefix,
      suffix: `int main() {
    int x;
    if (!(std::cin >> x)) return 1;
    increment(&x);
    std::cout << x << '\\n';
}`,
      tests: cases([['7','8'],['0','1'],['-1','0'],['-100000','-99999'],['100000','100001']])
    },
    {
      title: '두 주소의 값 교환하기',
      description: 'swapValues 함수에서 a와 b가 가리키는 두 정수의 값을 서로 바꾸세요. 두 주소는 서로 다르며 모두 유효해요. main 함수와 입출력은 이미 준비되어 있어요.',
      input: '한 줄에 정수 x와 y가 주어져요. 두 수 모두 -100,000 이상 100,000 이하예요. 채점기가 swapValues(&x, &y)를 호출해요.',
      output: '채점기가 바뀐 x와 y를 순서대로 출력해요. 두 값이 같을 때도 원래 값을 유지해야 해요.',
      starter: `void swapValues(int* a, int* b) {
    // TODO: 한 값을 임시 변수에 보관한 뒤 두 값을 바꾸세요.
}`,
      prefix,
      suffix: `int main() {
    int x, y;
    if (!(std::cin >> x >> y)) return 1;
    swapValues(&x, &y);
    std::cout << x << ' ' << y << '\\n';
}`,
      tests: cases([['3 8','8 3'],['-4 9','9 -4'],['0 -1','-1 0'],['5 5','5 5'],['100000 -100000','-100000 100000']])
    },
    {
      title: '포인터로 구간 합 구하기',
      description: 'rangeSum 함수에서 first부터 시작해 last 직전까지의 정수를 더해 반환하세요. last는 합에 포함하지 않아요. 두 포인터가 같다면 합은 0이에요. 입출력은 채점기가 맡아요.',
      input: '첫 줄에 원소 수 N과 구간의 시작 L, 끝 R이 주어져요. 1 ≤ N ≤ 100이고 0 ≤ L ≤ R ≤ N이에요. 둘째 줄에는 절댓값이 10억 이하인 정수 N개가 있어요. 채점기가 배열의 시작 주소에 각각 L과 R을 더해 전달해요.',
      output: '0부터 세어 L번째 이상 R번째 미만인 원소의 합을 반환하세요. 합이 int 범위를 넘을 수 있으므로 long long으로 더하세요.',
      starter: `long long rangeSum(const int* first, const int* last) {
    long long sum = 0;
    // TODO: 포인터를 한 칸씩 옮기며 last에 도달하기 전에만 값을 읽으세요.
    return sum;
}`,
      prefix,
      suffix: `int main() {
    int n, l, r;
    if (!(std::cin >> n >> l >> r)) return 1;
    std::vector<int> values(n);
    for (auto& x : values) std::cin >> x;
    std::cout << rangeSum(values.data() + l, values.data() + r) << '\\n';
}`,
      tests: cases([
        ['5 1 4\n2 4 6 8 10','18'],
        ['4 0 4\n-1 7 -5 2','3'],
        ['3 2 2\n10 20 30','0'],
        ['2 2 2\n7 9','0'],
        ['3 2 3\n15 0 -8','-8'],
        ['4 0 3\n1000000000 1000000000 1000000000 -1','3000000000']
      ])
    }
  ];
})();
