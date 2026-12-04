// Each fragment isolates one bug in the matching CasesWeb492 assignment.
const FixWeb492={
 js:[
  ['const total = h * 60 + m + d;\nconst hour = Math.floor(total / 60);','Math.floor(total / 60)','Math.floor(total / 60) % 24','Math.floor(total / 60) % 60','총 시간을 시로 바꾼 뒤 24시간마다 0으로 돌아오게 해요.'],
  ['const seen = new Set(tags);\nconst out = [...seen].map(t => t.toLowerCase());','new Set(tags)','new Set(tags.map(t => t.toLowerCase()))','new Set(tags.sort())','대소문자가 달라도 같은 태그라면 Set에 들어갈 때 이미 같은 값이어야 해요.'],
  ['let total = 0;\nfor (const [p, n] of items) {\n  total += p * n;\n  if (total < 30000) total += 3000;\n}','  if (total < 30000) total += 3000;\n}','}\nif (total < 30000) total += 3000;','  if (total <= 30000) total += 3000;\n}','상품 금액을 모두 합한 다음 배송비를 한 번만 결정해요.'],
  ['let winner = "", best = 0;\nfor (const [id, n] of counts) {\n  if (n >= best) { winner = id; best = n; }\n}','n >= best','n > best','n === best','처음 등장한 순서대로 저장된 Map에서 동점은 기존 곡을 유지해야 해요.'],
  ['if (op === "ADD") {\n  words.push(word);\n  redo.slice(0, 0);\n}','redo.slice(0, 0)','redo.length = 0','redo.reverse()','slice는 원래 배열에 영향을 주지 않아요. 새 입력이 들어오면 취소한 단어를 모두 지워요.'],
  ['let sum = scores.slice(0, k).reduce((a, b) => a + b, 0);\nlet best = 0;','let best = 0','let best = sum','let best = Math.abs(sum)','모든 합이 음수일 때도 실제 구간 중 하나가 답이 되어야 해요.']
 ],
 ts:[
  ['const values: (number | null)[] = [0, 3, null];\nconst valid = values.filter(v => Boolean(v));','Boolean(v)','v !== null','v !== 0','0은 유효한 점수이므로 누락 표시인 null만 제외해요.'],
  ['const out = new Set<string>();\nlet failed = 0;\nfor (const id of borrowRequests) {\n  out.add(id);\n  if (!out.has(id)) failed++;\n}','out.add(id);\n  if (!out.has(id)) failed++;','if (out.has(id)) failed++;\n  else out.add(id);','if (!out.has(id)) failed++;\n  out.add(id);','대여 요청이 들어온 시점의 상태를 기준으로 검사해야 해요.'],
  ['function twiceTriangle(base: number, height: number) {\n  return Math.floor(base * height / 2) * 2;\n}','Math.floor(base * height / 2) * 2','base * height','Math.ceil(base * height / 2) * 2','삼각형 넓이의 두 배는 밑변과 높이의 곱이므로 반올림이 필요 없어요.'],
  ['let end: number = current.end;\nif (next.start <= end) {\n  end = next.end;\n}','end = next.end','end = Math.max(end, next.end)','end = Math.min(end, next.end)','새 구간이 안쪽에 있더라도 기존의 끝을 유지해야 해요.'],
  ['function result(processed: number, n: number, steps: number) {\n  return processed > 0 ? steps : -1;\n}','processed > 0','processed === n','processed <= n','모든 작업을 처리한 경우에만 단계 수를 반환할 수 있어요.']
 ],
 java:[
  ['int price = 1000000, count = 100000;\nlong amount = price * count;','price * count','(long) price * count','(long) (price * count)','곱셈 전에 피연산자 하나를 long으로 변환해야 큰 곱이 보존돼요.'],
  ['boolean leap = year % 4 == 0;','year % 4 == 0','year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)','year % 4 == 0 && year % 100 != 0','100의 배수 중 400의 배수는 다시 윤년으로 인정해야 해요.'],
  ['// 반복이 끝나고 마지막 구간 prev, count가 남아 있어요.\nSystem.out.println(out);','println(out)','println(out.append(prev).append(count))','println(out.append(count).append(prev))','마지막 구간도 앞 구간과 같은 문자, 횟수 순서로 추가해요.'],
  ['Deque<Integer> q = new ArrayDeque<>();\nq.addLast(7);\nq.addLast(9);\nq.pollLast();','q.pollLast()','q.pollFirst()','q.peekFirst()','앞에서 확인만 하면 주문이 남아요. 맨 앞 주문을 꺼내야 해요.'],
  ['Comparator<Player> rule = Comparator.comparingInt(Player::score)\n    .thenComparingInt(Player::time).reversed()\n    .thenComparing(Player::name);','.thenComparingInt(Player::time).reversed()','.reversed().thenComparingInt(Player::time)','.thenComparingInt(Player::time)','점수 비교만 먼저 뒤집고 시간과 이름은 오름차순으로 연결해요.'],
  ['// i는 고객 좌표 이상인 첫 인덱스이며 없을 때는 n이에요.\nif (i >= 0 && i <= n) {\n  compare(stores[i - 1], stores[i]);\n}','i >= 0 && i <= n','i > 0 && i < n','i > 0 || i < n','두 후보를 동시에 읽으려면 i가 1 이상이며 n보다 작아야 해요. 양 끝은 별도로 처리하세요.']
 ],
 py:[
  ['values = input().split()\nprint(int(max(values)) - int(min(values)))','input().split()','list(map(int, input().split()))','sorted(input().split())','숫자로 변환한 자료를 비교해야 12가 9보다 크게 판정돼요.'],
  ['text = input().lower().strip()\nprint("YES" if text == text[::-1] else "NO")','.strip()','.replace(" ", "")','.lstrip()','문장 중간에 있는 공백도 제거한 뒤 뒤집어 비교해요.'],
  ['stock = {}\nfor name, delta in records:\n    stock[name] = delta','= delta','= stock.get(name, 0) + delta','= stock.get(name, 0) - delta','재료가 처음 나타나면 0에서 시작하고 기존 수량에 이번 변화를 더해요.'],
  ['run = best = 1\nfor a, b in zip(values, values[1:]):\n    run = run + 1 if b >= a else 1\n    best = max(best, run)','b >= a','b > a','b < a','같은 수는 새 구간의 시작이므로 엄격한 증가만 인정해요.'],
  ['# ch는 닫는 괄호이고 pairs는 닫는 괄호를 여는 괄호에 연결해요.\nif pairs[ch] in stack:\n    stack.pop()\nelse:\n    valid = False','pairs[ch] in stack','stack and stack[-1] == pairs[ch]','stack and stack[0] == pairs[ch]','아무 위치에든 같은 괄호가 있으면 되는 것이 아니라 가장 최근에 열린 괄호와 일치해야 해요.'],
  ['# dp에는 더 작은 금액의 최소 개수가 저장돼요.\nchoices = [c for c in coins if c <= amount]\nif choices:\n    dp[amount] = 1 + dp[amount - max(choices)]','dp[amount - max(choices)]','min(dp[amount - c] for c in choices)','dp[amount - min(choices)]','가능한 마지막 동전을 모두 고려해야 해요. 만들 수 없는 금액의 초기값은 무한대로 둬요.'],
  ['dist = [[-1] * cols for _ in range(rows)]\ndist[0][0] = 1\nqueue.append((0, 0))','dist[0][0] = 1','dist[0][0] = 0','dist[0][0] = -1','시작점까지는 이동하지 않았으므로 거리는 0이에요. -1은 미방문 칸에만 남겨요.']
 ]
};
