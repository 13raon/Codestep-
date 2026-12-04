// Each fragment contains exactly one targeted edit. Variables refer to the exercise.
const FixCore492 = {
 start:[
  ['share = n / k\nleft = n % k','n / k','n // k','k // n','한 사람의 몫은 전체를 인원으로 나눈 정수 몫이에요.'],
  ['if read > goal:\n    print("DONE")\nelse:\n    print(goal - read)','read > goal','read >= goal','read < goal','목표와 같은 경우도 완료에 포함돼요.'],
  ['for minutes in week:\n    total += minutes\n    days += 1','days += 1','days += int(minutes > 0)','days += int(minutes == 0)','1분 이상인 날만 1을 더해야 해요.']
 ],
 cpp:[
  ['int seconds;\nstd::cin >> seconds;','int seconds','long long seconds','short seconds','100억 초를 저장하려면 일반적인 32비트 int보다 넓은 자료형이 필요해요.'],
  ['if (temp >= best) {\n    best = temp;\n    day = i + 1;\n}','temp >= best','temp > best','temp < best','같은 기온에서는 먼저 기록한 날짜를 유지해요.'],
  ['for (char c : text) {\n    if (c != last) {\n        std::cout << last << count;\n        last = c; count = 0;\n    }\n    ++count;\n}\nreturn 0;','return 0;','std::cout << last << count; return 0;','std::cout << last; return 0;','last를 첫 글자, count를 0으로 시작했다면 반복 뒤에 마지막 문자와 개수를 함께 출력해요.'],
  ['while (left <= right) {\n    auto sum = a[left] + a[right];\n    if (sum == target) break;\n    if (sum < target) ++left; else --right;\n}','left <= right','left < right','left == right','서로 다른 두 위치가 있어야 하므로 포인터가 만나기 전에 멈춰요.'],
  ['long long answer = prefix[r] - prefix[l];','prefix[l]','prefix[l - 1]','prefix[l + 1]','날짜가 1부터 시작하는 누적 합에서 첫 날짜 직전까지 뺍니다.'],
  ['// top은 마지막 여는 괄호, c는 닫는 괄호\nbool paired = true;','true',"(top == '(' && c == ')') || (top == '[' && c == ']')","top == c",'닫을 때 가장 최근의 여는 괄호와 종류가 맞는지 비교해야 해요.'],
  ['if (used + weight >= capacity) {\n    ++days; used = 0;\n}\nused += weight;','used + weight >= capacity','used + weight > capacity','used + weight < capacity','용량을 정확히 채운 짐은 오늘 실을 수 있어요.'],
  ['for (auto [u, v] : edges) {\n    adj[u].push_back(v);\n}','adj[u].push_back(v);','adj[u].push_back(v); adj[v].push_back(u);','adj[v].push_back(u);','양쪽 정류장에서 모두 이 노선을 이용할 수 있어야 해요.']
 ],
 piOS:[
  ['counts = {}\nfor s in states:\n    counts[s] = counts.get(s, 0) + 1\nprint(*counts.values())','counts = {}','counts = dict.fromkeys("RSZ", 0)','counts = dict.fromkeys("ZSR", 0)','R, S, Z 순서로 항목을 미리 넣으면 한 번도 보지 않은 상태도 0으로 출력해요.'],
  ['pages = (sum(sizes) + p - 1) // p','(sum(sizes) + p - 1) // p','sum((s + p - 1) // p for s in sizes)','sum(s // p for s in sizes)','각 요청을 독립적으로 올림한 뒤 더해야 페이지를 공유하지 않아요.'],
  ['start = end\nwaiting += start - arrival\nend = start + duration','start = end','start = max(end, arrival)','start = min(end, arrival)','CPU가 비어 있어도 도착하지 않은 작업은 시작할 수 없어요.'],
  ['remaining[i] -= quantum\nif remaining[i] >= 0:\n    ready.append(i)\nelse:\n    finished.append(i)','remaining[i] >= 0','remaining[i] > 0','remaining[i] != 0','시간 조각을 사용한 뒤 양수만 미완료로 분류해요.'],
  ['# cache는 오래된 순서의 OrderedDict\nif page in cache:\n    pass\nelse:\n    misses += 1\n    if len(cache) == capacity:\n        cache.popitem(last=False)\n    cache[page] = True','pass','cache.move_to_end(page)','cache.move_to_end(page, last=False)','다시 읽은 항목도 가장 최근 순서인 맨 뒤로 이동해야 해요.']
 ],
 piServer:[
  ['if status < 400:\n    success += 1','status < 400','200 <= status < 300','200 <= status <= 300','300부터는 성공 범위를 벗어나므로 포함하지 않아요.'],
  ['mean = sum(m for c, m in rows) // len(rows)','sum(m for c, m in rows) // len(rows)','sum(c*m for c, m in rows) // sum(c for c, m in rows)','sum(c*m for c, m in rows) // len(rows)','각 구간의 요청 수만큼 가중한 지연 합을 전체 요청 수로 나눠요.'],
  ['times.sort()\nrank = (95 * len(times) + 99) // 100\nprint(times[rank])','times[rank]','times[rank - 1]','times[rank + 1]','순위는 1부터 세지만 리스트는 0부터 시작해요.'],
  ['for i, bit in enumerate(log, 1):\n    if bit == "0":\n        length += 1\n    else:\n        if length > best:\n            best, start = length, i - length\n        length = 0','enumerate(log, 1)','enumerate(log + "1", 1)','enumerate(log + "0", 1)','마지막에 가상의 정상 표시 하나를 붙이면 끝에 남은 장애 구간까지 닫혀요.'],
  ['for i in range(n - k):\n    value = prefix[i + k] - prefix[i]','range(n - k)','range(n - k + 1)','range(1, n - k + 1)','0부터 N−K까지 모두 살펴보려면 range의 끝을 하나 늘려야 해요.'],
  ['# event는 (시각, 변화량)이고 시작은 +1, 종료는 -1\nevents.sort(key=lambda e: (e[0], -e[1]))','(e[0], -e[1])','(e[0], e[1])','(-e[0], e[1])','시간 오름차순을 유지하면서 같은 시각에는 −1을 +1보다 먼저 적용해요.']
 ],
 github:[
  ['net = abs(added - removed)','abs(added - removed)','added - removed','removed - added','추가 수에서 삭제 수를 빼면 감소한 경우 음수가 유지돼요.'],
  ['print(*sorted(set(paths)), sep="\\n")','sorted(set(paths))','dict.fromkeys(paths)','sorted(paths)','딕셔너리 키로 중복을 없애면 처음 나타난 순서를 유지해요.'],
  ['approved = sum(v == "APPROVE" for name, v in reviews)','for name, v in reviews','for v in dict(reviews).values()','for name, v in set(reviews)','이름을 키로 만들면 같은 사람의 마지막 의견만 남아요.'],
  ['# processed는 선행 조건을 충족해 실행을 마친 작업 수\nprint("READY" if processed > 0 else "CYCLE")','processed > 0','processed == n','processed < n','시작 가능한 작업이 있더라도 남은 작업에 순환이 있을 수 있어요.']
 ]
};
