const Bugs44 = (() => {
  const missions = {
    "py": [
      {
        "id": "slice",
        "title": "첫 구간의 합",
        "brief": "맨 앞의 수 k는 선택할 개수입니다. 뒤에 이어지는 정수 중 처음 k개의 합을 출력하세요. k는 0 이상이고 목록 길이를 넘지 않습니다.",
        "focus": "k와 selected의 길이를 비교하세요.",
        "hint": "슬라이스의 끝 인덱스가 결과에 포함될까요?",
        "why": "시작이 0일 때 끝 경계를 k로 두면 인덱스 0부터 k−1까지 정확히 k개를 얻습니다. k가 0일 때도 빈 목록이 됩니다.",
        "entry": "main.py",
        "files": {
          "main.py": "k, *values = map(int, input().split())\nselected = values[:k + 1]\ntotal = sum(selected)\nprint(total)\n"
        },
        "points": {
          "main.py": [
            2
          ]
        },
        "tests": [
          {
            "input": "2 5 7 9\n",
            "output": "12",
            "tag": "일부만 선택"
          },
          {
            "input": "3 1 2 3\n",
            "output": "6",
            "tag": "전체 선택"
          },
          {
            "input": "0 9 8\n",
            "output": "0",
            "tag": "빈 구간"
          },
          {
            "input": "1 -4 6\n",
            "output": "-4",
            "tag": "첫 값이 음수"
          },
          {
            "input": "2 5 -5 4\n",
            "output": "0",
            "tag": "합이 0"
          },
          {
            "input": "4 9 1 3 5 -2\n",
            "output": "18",
            "tag": "마지막 제외"
          }
        ]
      },
      {
        "id": "seats",
        "title": "두 줄의 좌석표",
        "brief": "한 줄의 좌석 수 n과 예약한 열 번호 c가 주어집니다. 첫째 줄에서만 c번째 좌석을 예약한 뒤 둘째 줄의 빈자리 수를 출력하세요. 열 번호는 0부터 시작합니다.",
        "focus": "예약 전후 rows의 두 행을 비교하세요.",
        "hint": "리스트에 2를 곱하면 안쪽 리스트도 새로 만들어지는지 생각해 보세요.",
        "why": "같은 리스트를 반복하면 두 행이 같은 객체를 가리킵니다. 각 행을 별도로 생성해야 한쪽의 수정이 다른 쪽에 전파되지 않습니다.",
        "entry": "main.py",
        "files": {
          "main.py": "n, c = map(int, input().split())\nrows = [[0] * n] * 2\nrows[0][c] = 1\nfree = rows[1].count(0)\nprint(free)\n"
        },
        "points": {
          "main.py": [
            3
          ]
        },
        "tests": [
          {
            "input": "4 1\n",
            "output": "4",
            "tag": "가운데 좌석"
          },
          {
            "input": "1 0\n",
            "output": "1",
            "tag": "한 자리"
          },
          {
            "input": "3 0\n",
            "output": "3",
            "tag": "왼쪽 끝"
          },
          {
            "input": "5 4\n",
            "output": "5",
            "tag": "오른쪽 끝"
          },
          {
            "input": "6 2\n",
            "output": "6",
            "tag": "짝수 열"
          },
          {
            "input": "9 5\n",
            "output": "9",
            "tag": "홀수 열"
          }
        ]
      },
      {
        "id": "cleanup",
        "title": "누락된 영점 정리",
        "brief": "센서 측정값에서 0을 모두 제거하고 남은 정수를 원래 순서대로 공백으로 구분해 출력하세요. 유효한 값은 하나 이상입니다.",
        "focus": "values에서 0을 지운 직후 다음에 읽힐 위치를 찾으세요.",
        "hint": "순회 중인 리스트의 길이가 바뀌면 바로 뒤 원소의 위치도 바뀝니다.",
        "why": "같은 리스트를 순회하며 삭제하면 이웃한 0을 건너뜁니다. 복사본을 순회하거나 조건을 만족하는 값들로 새 목록을 구성하세요.",
        "entry": "main.py",
        "files": {
          "main.py": "values = list(map(int, input().split()))\nfor value in values:\n    if value == 0:\n        values.remove(value)\nprint(*values)\n"
        },
        "points": {
          "main.py": [
            4
          ]
        },
        "tests": [
          {
            "input": "0 0 3 5\n",
            "output": "3 5",
            "tag": "연속된 영점"
          },
          {
            "input": "1 0 2\n",
            "output": "1 2",
            "tag": "중간 영점"
          },
          {
            "input": "9 8\n",
            "output": "9 8",
            "tag": "영점 없음"
          },
          {
            "input": "-3 0 0\n",
            "output": "-3",
            "tag": "끝에 영점"
          },
          {
            "input": "0 -2 0 3\n",
            "output": "-2 3",
            "tag": "음수 보존"
          },
          {
            "input": "0 0 0 0 1\n",
            "output": "1",
            "tag": "긴 연속 구간"
          }
        ]
      }
    ],
    "cpp": [
      {
        "id": "ratio",
        "title": "진행률이 0%인 이유",
        "brief": "완료한 작업 수 done과 전체 작업 수 total이 주어집니다. 완료 비율을 백분율로 바꾸고 소수점 이하는 버려 정수로 출력하세요. 전체는 1 이상 10만 이하입니다.",
        "focus": "done과 total이 서로 다른데 percent가 어떻게 계산되는지 보세요.",
        "hint": "정수 나눗셈에서 소수 부분을 언제 잃는지 확인하세요.",
        "why": "정수끼리 먼저 나누면 1보다 작은 몫은 0이 됩니다. 입력 범위에서 안전한 100을 먼저 곱한 다음 나누면 마지막에만 소수 부분을 버립니다.",
        "entry": "main.cpp",
        "files": {
          "main.cpp": "#include <iostream>\n\nint main() {\n    int done, total;\n    std::cin >> done >> total;\n    int percent = 0;\n    percent = done / total * 100;\n    std::cout << percent << std::endl;\n    return 0;\n}\n"
        },
        "points": {
          "main.cpp": [
            7
          ]
        },
        "tests": [
          {
            "input": "3 4\n",
            "output": "75",
            "tag": "4분의 3"
          },
          {
            "input": "4 4\n",
            "output": "100",
            "tag": "모두 완료"
          },
          {
            "input": "0 1\n",
            "output": "0",
            "tag": "시작 전"
          },
          {
            "input": "2 3\n",
            "output": "66",
            "tag": "버림"
          },
          {
            "input": "1 200\n",
            "output": "0",
            "tag": "1% 미만"
          },
          {
            "input": "99999 100000\n",
            "output": "99",
            "tag": "큰 수"
          }
        ]
      },
      {
        "id": "pointer",
        "title": "바뀌지 않는 재고",
        "brief": "재고 stock과 입고 수량 amount가 주어집니다. 포인터 target을 통해 원래 재고를 늘린 뒤 stock을 출력하세요. 두 입력은 0부터 1만 사이입니다.",
        "focus": "target으로 값을 변경했을 때 stock과 copy 중 어느 값이 바뀌는지 보세요.",
        "hint": "주소를 얻은 대상이 원본 변수인지 확인하세요.",
        "why": "복사본과 원본은 별개의 메모리 공간을 사용합니다. target에 원본의 주소를 저장해야 역참조 대입의 결과가 stock에 남습니다.",
        "entry": "main.cpp",
        "files": {
          "main.cpp": "#include <iostream>\n\nint main() {\n    int stock, amount;\n    std::cin >> stock >> amount;\n    int copy = stock;\n    int* target = &copy;\n    *target += amount;\n    std::cout << stock << std::endl;\n    return 0;\n}\n"
        },
        "points": {
          "main.cpp": [
            8
          ]
        },
        "tests": [
          {
            "input": "8 3\n",
            "output": "11",
            "tag": "추가 입고"
          },
          {
            "input": "5 0\n",
            "output": "5",
            "tag": "입고 없음"
          },
          {
            "input": "0 4\n",
            "output": "4",
            "tag": "첫 입고"
          },
          {
            "input": "1 1\n",
            "output": "2",
            "tag": "같은 수"
          },
          {
            "input": "10000 10000\n",
            "output": "20000",
            "tag": "최대 수량"
          },
          {
            "input": "27 19\n",
            "output": "46",
            "tag": "두 자리 수"
          }
        ]
      },
      {
        "id": "capacity",
        "title": "창고의 총 용량",
        "brief": "상자 수 boxes와 한 상자의 용량 size를 곱해 총 용량을 출력하세요. 각 입력은 1 이상 10억 이하이고 32비트 unsigned int에 들어갑니다.",
        "focus": "두 입력의 곱을 예상하고 capacity와 비교하세요.",
        "hint": "대입할 변수의 자료형과 곱셈을 수행하는 자료형이 항상 같을까요?",
        "why": "두 피연산자가 32비트 부호 없는 정수라면 곱셈 결과는 2의 32제곱을 기준으로 돌아갑니다. 곱하기 전에 한쪽을 64비트로 확장하세요.",
        "entry": "main.cpp",
        "files": {
          "main.cpp": "#include <iostream>\n\nint main() {\n    unsigned int boxes, size;\n    std::cin >> boxes >> size;\n    unsigned long long capacity = 0;\n    capacity = boxes * size;\n    std::cout << capacity << std::endl;\n    return 0;\n}\n"
        },
        "points": {
          "main.cpp": [
            7
          ]
        },
        "tests": [
          {
            "input": "100000 100000\n",
            "output": "10000000000",
            "tag": "큰 곱"
          },
          {
            "input": "5 16\n",
            "output": "80",
            "tag": "작은 곱"
          },
          {
            "input": "65536 65536\n",
            "output": "4294967296",
            "tag": "32비트 경계"
          },
          {
            "input": "1 1000000000\n",
            "output": "1000000000",
            "tag": "한 상자"
          },
          {
            "input": "1000000000 1000000000\n",
            "output": "1000000000000000000",
            "tag": "최대 용량"
          },
          {
            "input": "90000 90001\n",
            "output": "8100090000",
            "tag": "서로 다른 수"
          }
        ]
      }
    ],
    "js": [
      {
        "id": "sum",
        "title": "이어 붙은 영수증",
        "brief": "두 상품의 정수 가격이 공백으로 구분되어 입력됩니다. 결제할 합계를 숫자로 출력하세요.",
        "focus": "a와 b의 표시 형식과 total의 자릿수를 확인하세요.",
        "hint": "split이 반환한 원소의 자료형을 확인하세요.",
        "why": "문자열에 + 를 적용하면 글자가 연결됩니다. 입력을 숫자로 변환한 뒤 더해야 두 가격의 합이 됩니다.",
        "entry": "main.js",
        "files": {
          "main.js": "const text = require('fs').readFileSync(0, 'utf8').trim();\nconst [a, b] = text.split(/\\s+/);\nconst total = a + b;\nconsole.log(total);\n"
        },
        "points": {
          "main.js": [
            3
          ]
        },
        "tests": [
          {
            "input": "12 7\n",
            "output": "19",
            "tag": "두 상품"
          },
          {
            "input": "8 0\n",
            "output": "8",
            "tag": "무료 상품"
          },
          {
            "input": "0 0\n",
            "output": "0",
            "tag": "모두 무료"
          },
          {
            "input": "1 99\n",
            "output": "100",
            "tag": "자리 올림"
          },
          {
            "input": "10 10\n",
            "output": "20",
            "tag": "같은 가격"
          },
          {
            "input": "3200 4500\n",
            "output": "7700",
            "tag": "네 자리 가격"
          }
        ]
      },
      {
        "id": "sort",
        "title": "숫자 순위표",
        "brief": "공백으로 구분된 정수 점수를 오름차순으로 정렬하여 공백으로 구분해 출력하세요. 중복 점수도 그대로 유지합니다.",
        "focus": "scores에서 2와 10의 순서가 어떻게 바뀌나요?",
        "hint": "비교 함수를 주지 않은 sort가 어떤 기준을 사용하는지 살펴보세요.",
        "why": "기본 정렬은 원소를 문자열로 바꿔 비교합니다. 두 수의 차를 반환하는 비교 함수를 전달하면 수의 크기순으로 정렬됩니다.",
        "entry": "main.js",
        "files": {
          "main.js": "const text = require('fs').readFileSync(0, 'utf8').trim();\nconst scores = text.split(/\\s+/).map(Number);\nscores.sort();\nconsole.log(scores.join(' '));\n"
        },
        "points": {
          "main.js": [
            3
          ]
        },
        "tests": [
          {
            "input": "2 10 1\n",
            "output": "1 2 10",
            "tag": "자릿수 차이"
          },
          {
            "input": "3 2 1\n",
            "output": "1 2 3",
            "tag": "역순"
          },
          {
            "input": "-1 -9 0\n",
            "output": "-9 -1 0",
            "tag": "음수"
          },
          {
            "input": "8 8 12\n",
            "output": "8 8 12",
            "tag": "중복"
          },
          {
            "input": "4\n",
            "output": "4",
            "tag": "하나"
          },
          {
            "input": "100 20 11 0\n",
            "output": "0 11 20 100",
            "tag": "세 자리 수"
          }
        ]
      },
      {
        "id": "find",
        "title": "사라진 첫 번째 회원",
        "brief": "첫 단어는 찾을 아이디이고 나머지는 회원 목록입니다. 목록에 있으면 YES, 없으면 NO를 출력하세요. 대소문자는 구분합니다.",
        "focus": "index가 0일 때 found가 어떤 값인지 확인하세요.",
        "hint": "indexOf는 첫 번째 항목과 검색 실패에 각각 어떤 수를 돌려줄까요?",
        "why": "숫자 0은 거짓으로, −1은 참으로 평가됩니다. 위치를 직접 참·거짓으로 바꾸지 말고 검색 실패 값인 −1과 비교하세요.",
        "entry": "main.js",
        "files": {
          "main.js": "const text = require('fs').readFileSync(0, 'utf8').trim();\nconst [query, ...members] = text.split(/\\s+/);\nconst index = members.indexOf(query);\nconst found = Boolean(index);\nconsole.log(found ? 'YES' : 'NO');\n"
        },
        "points": {
          "main.js": [
            4
          ]
        },
        "tests": [
          {
            "input": "kim kim lee\n",
            "output": "YES",
            "tag": "첫 회원"
          },
          {
            "input": "park kim lee\n",
            "output": "NO",
            "tag": "검색 실패"
          },
          {
            "input": "a b a\n",
            "output": "YES",
            "tag": "마지막 회원"
          },
          {
            "input": "J j\n",
            "output": "NO",
            "tag": "대소문자"
          },
          {
            "input": "x x x\n",
            "output": "YES",
            "tag": "중복 이름"
          },
          {
            "input": "b a b c\n",
            "output": "YES",
            "tag": "가운데 회원"
          }
        ]
      }
    ],
    "ts": [
      {
        "id": "zero",
        "title": "음소거 설정 복원",
        "brief": "입력은 0부터 100 사이의 음량 또는 미설정을 뜻하는 none입니다. 설정이 없을 때만 기본 음량 50을 적용해 출력하세요.",
        "focus": "saved가 0일 때 volume이 그대로 유지되는지 확인하세요.",
        "hint": "거짓으로 평가되는 값과 값이 없는 상태를 구분하는 연산자를 찾아보세요.",
        "why": "|| 는 0도 거짓으로 처리합니다. ?? 는 왼쪽이 null 또는 undefined인 경우에만 기본값을 적용합니다.",
        "entry": "main.ts",
        "files": {
          "main.ts": "import { readFileSync } from 'fs';\nconst text = readFileSync(0, 'utf8').trim();\nconst saved: number | undefined = text === 'none' ? undefined : Number(text);\nconst volume: number = saved || 50;\nconsole.log(volume);\n"
        },
        "points": {
          "main.ts": [
            4
          ]
        },
        "tests": [
          {
            "input": "0\n",
            "output": "0",
            "tag": "음소거"
          },
          {
            "input": "none\n",
            "output": "50",
            "tag": "미설정"
          },
          {
            "input": "1\n",
            "output": "1",
            "tag": "최소 양수"
          },
          {
            "input": "99\n",
            "output": "99",
            "tag": "높은 음량"
          },
          {
            "input": "50\n",
            "output": "50",
            "tag": "기본값과 동일"
          },
          {
            "input": "100\n",
            "output": "100",
            "tag": "최대 음량"
          }
        ]
      },
      {
        "id": "cast",
        "title": "타입 단언의 함정",
        "brief": "입력으로 현재 층을 나타내는 정수 하나가 들어옵니다. 한 층 올라간 결과를 정수로 출력하세요. 0층과 음수 층도 있습니다.",
        "focus": "floor의 실제 값과 next를 비교하세요.",
        "hint": "as는 실행되는 자바스크립트 코드에 어떤 연산을 남길까요?",
        "why": "타입 단언은 컴파일러에 전달되는 정보입니다. 런타임 문자열을 숫자로 바꾸려면 Number 함수를 실행해야 합니다.",
        "entry": "main.ts",
        "files": {
          "main.ts": "import { readFileSync } from 'fs';\nconst text = readFileSync(0, 'utf8').trim();\nconst floor = text as unknown as number;\nconst next: number = floor + 1;\nconsole.log(next);\n"
        },
        "points": {
          "main.ts": [
            4
          ]
        },
        "tests": [
          {
            "input": "9\n",
            "output": "10",
            "tag": "자릿수 변경"
          },
          {
            "input": "0\n",
            "output": "1",
            "tag": "0층"
          },
          {
            "input": "-1\n",
            "output": "0",
            "tag": "지하 1층"
          },
          {
            "input": "12\n",
            "output": "13",
            "tag": "두 자리"
          },
          {
            "input": "-10\n",
            "output": "-9",
            "tag": "지하층"
          },
          {
            "input": "100\n",
            "output": "101",
            "tag": "세 자리"
          }
        ]
      },
      {
        "id": "draft",
        "title": "원본을 지키는 편집기",
        "brief": "기존 글자 수와 추가할 글자 수가 주어집니다. 초안만 수정하고 원본과 초안의 글자 수를 차례로 공백으로 구분해 출력하세요.",
        "focus": "draft를 바꾼 뒤 original의 count도 바뀌는지 확인하세요.",
        "hint": "타입에 readonly를 붙이면 객체가 자동 복제될까요?",
        "why": "같은 객체에 두 이름을 붙이면 한쪽에서 변경한 내용이 다른 쪽에도 보입니다. 숫자 필드만 가진 이 객체는 펼침 문법으로 복제하면 충분합니다.",
        "entry": "main.ts",
        "files": {
          "main.ts": "import { readFileSync } from 'fs';\nconst text = readFileSync(0, 'utf8').trim();\ntype Article = { count: number };\nconst [count, extra] = text.split(/\\s+/).map(Number);\nconst original: Readonly<Article> = { count };\nconst draft: Article = original;\ndraft.count += extra;\nconsole.log(original.count, draft.count);\n"
        },
        "points": {
          "main.ts": [
            7
          ]
        },
        "tests": [
          {
            "input": "10 3\n",
            "output": "10 13",
            "tag": "내용 추가"
          },
          {
            "input": "8 0\n",
            "output": "8 8",
            "tag": "수정 없음"
          },
          {
            "input": "0 5\n",
            "output": "0 5",
            "tag": "빈 문서"
          },
          {
            "input": "1 1\n",
            "output": "1 2",
            "tag": "한 글자"
          },
          {
            "input": "90 10\n",
            "output": "90 100",
            "tag": "자리 올림"
          },
          {
            "input": "320 48\n",
            "output": "320 368",
            "tag": "긴 문서"
          }
        ]
      }
    ],
    "java": [
      {
        "id": "equals",
        "title": "같은 문자열의 두 얼굴",
        "brief": "공백으로 구분한 두 단어가 대소문자까지 같으면 SAME, 다르면 DIFF를 출력하세요.",
        "focus": "a와 b에 보이는 글자가 같은데 same은 어떤 값일까요?",
        "hint": "참조가 같은지 묻는 검사와 내용이 같은지 묻는 검사를 구분하세요.",
        "why": "문자열에 == 를 쓰면 객체의 동일성을 비교합니다. 서로 다른 객체라도 내용이 같을 때 참이 되도록 equals를 사용합니다.",
        "entry": "Main.java",
        "files": {
          "Main.java": "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        String a = in.next();\n        String b = in.next();\n        boolean same = a == b;\n        System.out.println(same ? \"SAME\" : \"DIFF\");\n    }\n}\n"
        },
        "points": {
          "Main.java": [
            8
          ]
        },
        "tests": [
          {
            "input": "cat cat\n",
            "output": "SAME",
            "tag": "같은 단어"
          },
          {
            "input": "a A\n",
            "output": "DIFF",
            "tag": "대소문자"
          },
          {
            "input": "abc ab\n",
            "output": "DIFF",
            "tag": "접두어"
          },
          {
            "input": "1 1\n",
            "output": "SAME",
            "tag": "숫자 글자"
          },
          {
            "input": "no yes\n",
            "output": "DIFF",
            "tag": "다른 단어"
          },
          {
            "input": "java17 java17\n",
            "output": "SAME",
            "tag": "문자와 숫자"
          }
        ]
      },
      {
        "id": "clock",
        "title": "자정을 넘나드는 시계",
        "brief": "현재 시각 h와 시간 이동량 delta가 정수로 주어집니다. 이동 후 시각을 0부터 23까지의 정수로 출력하세요. 이동량은 −1000부터 1000까지입니다.",
        "focus": "raw가 음수일 때 hour가 허용 범위에 드는지 확인하세요.",
        "hint": "Java의 %와 Math.floorMod가 음수에 대해 어떻게 다른지 비교하세요.",
        "why": "Java에서 %의 결과는 음수가 될 수 있습니다. 양수 24를 기준으로 floorMod를 적용하면 항상 0 이상 24 미만입니다.",
        "entry": "Main.java",
        "files": {
          "Main.java": "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        int h = in.nextInt();\n        int delta = in.nextInt();\n        int raw = h + delta;\n        int hour = raw % 24;\n        System.out.println(hour);\n    }\n}\n"
        },
        "points": {
          "Main.java": [
            9
          ]
        },
        "tests": [
          {
            "input": "1 -3\n",
            "output": "22",
            "tag": "전날"
          },
          {
            "input": "23 2\n",
            "output": "1",
            "tag": "다음 날"
          },
          {
            "input": "0 -24\n",
            "output": "0",
            "tag": "하루 전"
          },
          {
            "input": "3 -52\n",
            "output": "23",
            "tag": "여러 날 이전"
          },
          {
            "input": "11 0\n",
            "output": "11",
            "tag": "이동 없음"
          },
          {
            "input": "10 1000\n",
            "output": "2",
            "tag": "긴 이동"
          }
        ]
      },
      {
        "id": "builder",
        "title": "거꾸로 읽은 이름표",
        "brief": "영문 단어 하나를 입력받아 원래 단어와 뒤집은 단어를 공백으로 구분해 출력하세요.",
        "focus": "한 줄 실행 후 name과 reversed의 객체 번호(#)를 비교하세요.",
        "hint": "StringBuilder의 reverse는 새 객체를 만들까요?",
        "why": "reverse는 현재 버퍼를 직접 수정합니다. 복사 생성자로 새 버퍼를 만든 뒤 뒤집으면 원본을 보존할 수 있습니다.",
        "entry": "Main.java",
        "files": {
          "Main.java": "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        StringBuilder name = new StringBuilder(in.next());\n        StringBuilder reversed = name.reverse();\n        System.out.println(name + \" \" + reversed);\n    }\n}\n"
        },
        "points": {
          "Main.java": [
            7
          ]
        },
        "tests": [
          {
            "input": "Code\n",
            "output": "Code edoC",
            "tag": "대소문자 혼합"
          },
          {
            "input": "level\n",
            "output": "level level",
            "tag": "회문"
          },
          {
            "input": "q\n",
            "output": "q q",
            "tag": "한 글자"
          },
          {
            "input": "java\n",
            "output": "java avaj",
            "tag": "짝수 길이"
          },
          {
            "input": "abc\n",
            "output": "abc cba",
            "tag": "홀수 길이"
          },
          {
            "input": "SKY\n",
            "output": "SKY YKS",
            "tag": "대문자"
          }
        ]
      }
    ]
  };
  return { keys: Object.keys(missions), list: lang => Object.hasOwn(missions, lang) ? missions[lang] : [] };
})();
