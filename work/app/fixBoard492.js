const FixBoard492={
 arduino:[
  ['int duty = x / 1023 * 255;','x / 1023 * 255','x * 255 / 1023','x * 255 / 1024','곱셈으로 정밀도를 유지한 다음 ADC 최댓값으로 나눠요.'],
  ['int prev = 1;\nfor (int v : samples) {\n  if (v == 0) ++count;\n  prev = v;\n}','v == 0','prev == 1 && v == 0','prev == 0 && v == 1','누르기 전에는 1, 누르는 순간에는 0이에요.'],
  ['if (temp >= H) on = true;\nelse on = false;\nseconds += on;','else on = false;','else if (temp <= L) on = false;','else if (temp < L) on = false;','L에서 이미 꺼져야 하며 두 기준 사이에서는 상태를 바꾸지 않아요.'],
  ['long long elapsed = T - S;\ncout << elapsed / P;','T - S','(T - S + 4294967296LL) % 4294967296LL','(T - S + 4294967295LL) % 4294967295LL','S와 T가 64비트 정수일 때 한 바퀴는 2의 32제곱 ms예요.']
 ],
 pi:[
  ['warnings = sum(t > H for t in temps)','t > H','t >= H','t == H','기준을 넘은 경우와 기준에 도달한 경우를 모두 세요.'],
  ['good = [x for x in readings if x != -1]\nprint(sum(good) // len(readings) if good else "NONE")','len(readings)','len(good)','len(set(good))','유효한 값이 반복되어도 각 표본은 평균에 한 번씩 포함돼요.'],
  ['latest = {}\nfor key, value in records:\n    latest.pop(key, None)\n    latest[key] = value','latest.pop(key, None)','pass','latest.clear()','기존 항목을 지우지 않고 값을 덮어써야 순서가 유지돼요. 여기서는 pass로 삭제 동작을 생략해요.'],
  ['files.append(size)\nused += size\nif used > C:\n    used -= files.popleft()','if used > C:','while used > C:','while used >= C:','용량이 정확히 차면 멈추고 초과한 동안에만 계속 삭제해요.'],
  ['if start <= end:\n    end = stop','end = stop','end = max(end, stop)','end = min(end, stop)','현재 구간과 새 구간 중 더 늦은 끝 시각이 필요해요.']
 ],
 piCpp:[
  ['unsigned int position = (F - R) * D;\ncout << position;','unsigned int','int','unsigned long long','F, R, D가 int이고 결과가 음수일 수 있으므로 부호 있는 자료형으로 저장해요.'],
  ['int bits = V & M;\ncout << bits;','cout << bits;','cout << std::bitset<8>(bits).count();','cout << std::bitset<8>(bits).size();','<bitset>의 count는 1의 개수이고 size는 전체 비트 수예요.'],
  ['int mm = T == 0 ? -1 : (T * 343) / 2000;','(T * 343)','(T * 343 + 1000)','(T * 343 + 1999)','양수 분수는 분모의 절반을 먼저 더하면 가장 가까운 정수로 반올림할 수 있어요.'],
  ['long long best = 0;\nint first = 1;\nfor (long long sum : windows) {\n  if (sum > best) best = sum;\n}','best = 0','best = windows.front()','best = windows.back() + 1','첫 구간의 합을 초기값으로 사용하면 음수만 있는 경우에도 존재하는 합 중에서 선택해요.']
 ],
 electronics:[
  ['current = (V // 1000) * 1000 // R','(V // 1000) * 1000','V','V // 1000','mV를 Ω으로 바로 나누면 mA 단위가 돼요.'],
  ['out = V * R1 // (R1 + R2)','V * R1','V * R2','V * (R1 + R2)','출력점과 접지 사이에 놓인 저항은 R2예요.'],
  ['def parallel(a, b):\n    return a * b // (a + b)','return a * b // (a + b)','return 0 if a == 0 or b == 0 else a * b // (a + b)','return a * b // (a + b) if a == b else 0','둘 다 0일 때에는 나눗셈 전에 단락 조건으로 처리하세요.'],
  ['bad = abs(x - R) * 100 >= R * P','>=','>','==','경계는 허용 범위에 들어가므로 초과한 부품만 제외해요.'],
  ['total = sum(v*i*t // 1000000 for v,i,t in rows)','sum(v*i*t // 1000000 for v,i,t in rows)','sum(v*i*t for v,i,t in rows) // 1000000','sum(v*i*t for v,i,t in rows) // 1000','nJ 단위의 합을 구한 뒤 100만으로 나누면 구간별로 버려지던 에너지가 반영돼요.']
 ],
 esp:[
  ['bool high = X * 3300 >= H * 4096;','4096','4095','4094','12비트 최댓값을 기준으로 전압의 양 끝을 대응시켜요.'],
  ['int top = (1 << B) - 1;\nint duty = top * P / 100;','top * P / 100','(top * P + 50) / 100','(top * P + 99) / 100','분모의 절반인 50을 더해 0.5부터 올려요.'],
  ['int cap = MTU - 3;\nint last = D == 0 ? 0 : D % cap;','D % cap','(D - 1) % cap + 1','(D + 1) % cap','양수인 마지막 알림의 크기 범위가 1부터 cap까지가 되도록 옮겨요.'],
  ['std::set<int> seen;\nfor (auto [id, seq] : packets) seen.insert(seq);','seen.insert(seq)','seen.insert(id * 256 + seq)','seen.insert(id + seq)','일련번호가 0부터 255이므로 송신기별로 서로 겹치지 않는 256개 구간을 만들 수 있어요.'],
  ['int cost = (size / 4 + 1) * 4 + 8;','(size / 4 + 1)','((size + 3) / 4)','(size / 4)','4의 배수가 아닌 크기에만 다음 묶음을 더해요.'],
  ['long long cost = A * I + B * J;','A * I + B * J','1LL * A * I + 1LL * B * J','1LL * (A * I + B * J)','각 곱셈을 시작할 때부터 64비트로 계산해야 중간 결과가 넘치지 않아요.']
 ]
};
