// Static reading material. Chapter selection lives only in the current window.
const Guide472=readingGuide473(false,[
 ['검색어 정하기','만들고 싶은 것에서 검색어 찾기',`
 <p>숫자 타일을 합치는 게임을 만들어 볼까요? GitHub에는 사람들이 프로젝트의 파일과 변경 기록을 모아 둔 <strong>저장소</strong>가 있어요. 먼저 비슷한 게임을 찾아 어떤 파일로 만들었는지 살펴봅시다.</p>
 <h3>주제에 언어와 기능을 더해 보세요</h3>
 <p>‘게임’만 입력하면 종류가 너무 많아요. ‘자바스크립트 퍼즐 게임’처럼 언어와 장르를 더해 보세요. 특정 프로젝트를 알고 있다면 이름으로 찾는 게 빨라요.</p>
 <div class="sample472"><strong>따라 하기　·　2048 게임 찾기</strong>
 <ol><li>아래 버튼을 누르면 GitHub 검색에 <code>2048</code>과 언어 <code>JavaScript</code>가 채워져요.</li>
 <li><b>검색</b>을 누른 뒤 <b>gabrielecirulli / 2048</b> 카드를 선택하세요. 기본 브라우저에서 원본 저장소가 열려요.</li>
 <li>결과에 없다면 <b>초기화</b>를 누르세요. 추천 저장소에서도 같은 카드를 찾을 수 있어요.</li></ol>
 <button id="try472">2048 검색 화면 열기 →</button></div>
 <h3>한글로 찾기 어려울 때</h3>
 <p>CodeStep은 한글 원문과 사전에서 찾은 영어 키워드를 함께 검색해요. 결과가 적다면 ‘날씨 앱’을 <code>weather app</code>으로 바꾸거나 언어를 ‘모든 언어’로 넓혀 보세요. 검색어는 GitHub로 전송되니 개인 정보는 빼 주세요.</p>`],
 ...SearchText473,
 ['저장소 고르기','같은 이름의 프로젝트 중 무엇을 고를까요?',`
 <p>검색 결과에 2048이 여러 개 나온다면 이름 앞부분을 보세요. <code>gabrielecirulli/2048</code>에서 왼쪽은 소유자, 오른쪽은 저장소 이름이에요. 이 두 부분이 모두 맞아야 이 글과 같은 파일을 볼 수 있어요.</p>
 <h3>목적에 맞춰 결과 좁히기</h3>
 <p>처음에는 ‘관련도순’으로 보고, 여러 구현을 비교할 때는 ‘별 많은 순’이나 ‘최근 업데이트순’으로 바꿔 보세요. 별은 관심을 표시한 횟수예요. 실행 가능 여부나 안전성을 보장하지는 않아요.</p>
 <h3>세 곳을 먼저 확인하세요</h3>
 <ul><li><b>About</b>에서 목적과 공식 홈페이지를 확인해요. 게임을 직접 할 때와 게임 코드를 읽을 때 필요한 링크가 달라요.</li>
 <li><b>README</b>에서 내 운영체제와 언어 버전을 지원하는지 살펴봐요. 작은 예제가 있다면 시작하기 쉬워요.</li>
 <li><b>Issues</b>에서 실행 오류에 대한 질문과 답변을 찾아보세요. 오래된 예제라도 작동하는 버전을 알 수 있어요.</li></ul>
 <div class="sample472"><strong>브라우저에서 더 좁혀 찾기</strong><p>GitHub 웹사이트 검색창에 <code>2048 language:JavaScript stars:&gt;100</code>을 입력하고 <b>Repositories</b>를 선택하면 별이 100개를 넘는 JavaScript 저장소를 찾을 수 있어요. CodeStep에서는 화면의 언어와 정렬 메뉴를 사용하세요.</p></div>`],
 ['README 읽기','영어 설명에서 필요한 정보만 찾기',`
 <p>저장소 첫 화면에서 파일 목록 아래로 내려가면 보통 README가 보여요. 프로젝트를 만든 사람이 사용법을 적어 둔 안내문이에요. 처음부터 전부 번역하지 않아도 괜찮아요.</p>
 <h3>페이지에서 Ctrl + F로 찾을 단어</h3>
 <ul><li><b>Requirements</b> 또는 <b>Prerequisites</b>는 먼저 설치해야 할 도구와 버전을 알려 줘요.</li>
 <li><b>Installation</b>은 설치 방법, <b>Quick start</b>와 <b>Usage</b>는 첫 실행 방법이에요.</li>
 <li><b>Examples</b>는 입력과 결과를 비교할 수 있는 예제, <b>License</b>는 코드를 사용할 수 있는 조건이에요.</li></ul>
 <h3>2048에서는 어떤 파일을 읽을까요?</h3>
 <p>2048의 README는 짧아요. 파일 목록에서 <code>index.html</code>을 열면 화면에 표시할 제목과 아래쪽의 스크립트 목록을 볼 수 있어요. 그중 <code>js/application.js</code>가 게임을 시작하고, <code>js/game_manager.js</code>가 한 수를 진행하는 규칙을 다뤄요.</p>
 <div class="sample472"><strong>파일을 읽는 순서</strong><p>화면의 문구를 바꾸고 싶다면 HTML부터, 방향키를 눌렀을 때 동작이 궁금하다면 <code>js/keyboard_input_manager.js</code>부터 열어 보세요. 질문 하나를 정하면 읽어야 할 파일이 줄어들어요.</p></div>`],
 ['내 컴퓨터로 받기','ZIP, Git 복제, Releases 중에서 고르기',`
 <p>예제를 잠깐 고쳐 볼 때는 ZIP으로 받는 방법이 간단해요. 수정 기록을 남기며 계속 개발할 때는 Git으로 복제하면 편해요.</p>
 <h3>이번 예제는 ZIP으로 받기</h3>
 <ol><li>브라우저에서 <b>gabrielecirulli/2048</b>의 파일 목록 위에 있는 <b>Code</b>를 누르고 <b>Download ZIP</b>을 선택하세요.</li>
 <li>다운로드 폴더에서 ZIP 파일을 마우스 오른쪽 버튼으로 누르고 압축을 풀어요.</li>
 <li>압축을 푼 폴더를 열어 <code>index.html</code>, <code>js</code>, <code>style</code>이 함께 있는지 확인하세요. 폴더 전체를 유지해야 화면과 게임 규칙이 함께 작동해요.</li></ol>
 <h3>변경 기록도 필요하다면</h3>
 <p>Git이 설치된 컴퓨터에서는 작업할 폴더에서 터미널을 열고 다음 두 줄을 차례로 실행해요. ZIP을 이미 받았다면 이 단계는 건너뛰어도 돼요.</p>
 <pre>git clone https://github.com/gabrielecirulli/2048.git
cd 2048</pre>
 <h3>완성된 프로그램만 사용하려면</h3>
 <p>저장소에 <b>Releases</b>가 있다면 원하는 버전의 <b>Assets</b>에서 내 운영체제에 맞는 설치 파일을 찾아보세요. <b>Source code (zip)</b>에는 소스 파일이 들어 있어요. 설치 파일을 따로 제공하지 않는 프로젝트도 많아요.</p>`],
 ['실행하고 수정하기','내 컴퓨터에서 2048의 제목 바꾸기',`
 <p>먼저 원본이 정상적으로 실행되는지 확인해요. 그래야 나중에 문제가 생겼을 때 내가 바꾼 부분부터 살펴볼 수 있어요. 출처를 확인한 예제로만 진행하고, 모르는 설치 명령에는 관리자 권한을 주지 마세요.</p>
 <h3>한 번 실행해 보기</h3>
 <p>압축을 푼 폴더에서 <code>index.html</code>을 브라우저로 여세요. 숫자 타일이 보이고 방향키로 움직이면 성공이에요. 이 예제는 HTML과 JavaScript 파일이 함께 작동해요. 다른 프로젝트는 README의 실행 방법을 먼저 확인하세요.</p>
 <h3>한 줄만 바꾸기</h3>
 <p>원본 폴더를 복사한 뒤 복사본의 <code>index.html</code>을 텍스트 편집기로 열어요. <code>class="title"</code>을 찾아 제목 부분만 아래처럼 고쳐서 저장하세요.</p>
 <pre>&lt;h1 class="title"&gt;내 2048&lt;/h1&gt;</pre>
 <p>복사본의 HTML 파일을 브라우저에서 열고 새로고침하세요. 화면 위에 ‘내 2048’이 보이고 방향키가 그대로 작동하면 첫 수정이 끝났어요.</p>
 <div class="sample472"><strong>잘 안 될 때</strong><p>제목이 그대로면 브라우저와 편집기가 같은 파일을 열었는지 확인하세요. 화면 배치가 깨지면 <code>style</code> 폴더를, 타일이 움직이지 않으면 <code>js</code> 폴더와 브라우저 개발자 도구의 Console에서 첫 오류를 확인해요.</p></div>`],
 ['라이선스와 공유','내 프로젝트에 코드를 넣기 전에',`
 <p>누구나 볼 수 있는 저장소라도 복사와 배포가 허용되는 범위는 다를 수 있어요. 먼저 저장소의 <code>LICENSE</code>, <code>LICENSE.txt</code> 또는 README의 License 항목을 열어 보세요.</p>
 <h3>2048을 수정해 친구에게 보낸다면</h3>
 <p>이 예제의 <code>LICENSE.txt</code>에는 MIT 라이선스가 적혀 있어요. 원본 코드나 상당 부분을 포함해 공유할 때는 원래의 저작권 표시와 허가문을 함께 유지해야 해요. 수정한 폴더에 원본 라이선스 파일을 그대로 두고, README에 출처와 변경 사항을 적어 두세요.</p>
 <div class="sample472"><strong>README에 덧붙일 예시</strong><p>원본은 GitHub의 <code>gabrielecirulli/2048</code>입니다. 화면 제목을 ‘내 2048’로 변경했습니다. 원본의 MIT 라이선스는 LICENSE.txt에 포함했습니다.</p></div>
 <h3>다른 저장소에도 같은 조건이 적용될까요?</h3>
 <p>프로젝트마다 조건이 달라요. 라이선스가 없거나 허용 범위가 모호하면 복사해 배포하기 전에 작성자에게 허락을 구하세요. 이미지, 글꼴, 음악은 각각 사용 조건이 다를 수도 있어요.</p>
 <h3>원본에 개선을 제안하고 싶다면</h3>
 <p><b>CONTRIBUTING</b>에서 참여 규칙을 읽고 기존 Issues에 같은 제안이 있는지 찾아보세요. 원본을 내 계정으로 복사하는 <b>Fork</b>를 만든 뒤 별도 브랜치에서 수정하고, <b>Pull Request</b>에 수정 이유와 확인 방법을 적어요. 왼쪽의 ‘PR 실습’에서 작성 과정을 먼저 연습할 수 있어요.</p>`]
]);
const Publish473=readingGuide473(true,PublishText473);
function readingGuide473(publishing,chapters){
 const heading=publishing?'게시 가이드':'오픈소스 가이드';
 const intro=publishing?'첫 파일부터 src 폴더, 테스트, 문서까지 내 프로젝트를 GitHub에 올려 보세요.':'검색어를 좁히고 예제 코드를 찾은 뒤, 2048 게임을 내 컴퓨터에서 고쳐 보세요.';
 const destination=publishing?'githubLink':'gitSearch';
 const action=publishing?'GitHub 연동 열기':'GitHub 검색 열기';
 let current=0;
 function view(){return `<div id="guide472"><div class="heading472"><h1>${heading}</h1><button class="switch473">${publishing?'오픈소스 가이드':'게시 가이드'} →</button></div><p>${intro}</p>
 <div class="layout472"><nav id="toc472" aria-label="가이드 목차">${chapters.map(([name],i)=>`<button><span>${String(i+1).padStart(2,'0')}</span>${name}</button>`).join('')}</nav><article id="article472"></article></div></div>`}
 function show(n,focus=true){
  current=n;
  document.querySelectorAll('#toc472 button').forEach((b,i)=>{
   if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
   b.onclick=()=>show(i)
  });
  const [,title,body]=chapters[n];
  $('#article472').innerHTML=`<small>읽기　${n+1} / ${chapters.length}</small><h2 tabindex="-1">${title}</h2>${body}
   <div class="pager472">${n?'<button id="prev472">← 이전 글</button>':'<span></span>'}
    <button id="next472">${n+1<chapters.length?chapters[n+1][0]+' →':action+' →'}</button></div>`;
  if(n)$('#prev472').onclick=()=>show(n-1);
  $('#next472').onclick=()=>n+1<chapters.length?show(n+1):menuNav(destination);
  if(!publishing&&!n)$('#try472').onclick=Search471.example;
  if(publishing||SearchText473.includes(chapters[n])){
   for(const example of document.querySelectorAll(publishing?'#article472 pre[data-copy],#article472 pre[data-file]':'#article472 pre')){
    const copy=document.createElement('button');
    copy.className='copy473';copy.textContent=publishing?(example.dataset.copy||'예제 복사'):'검색식 복사';copy.setAttribute('aria-live','polite');
    copy.onclick=async()=>{
     try{await navigator.clipboard.writeText(example.textContent);copy.textContent='복사했어요'}
     catch{
      if(!example.isConnected)return;
      const selection=window.getSelection(),range=document.createRange();
      range.selectNodeContents(example);selection.removeAllRanges();selection.addRange(range);
      copy.textContent='Ctrl + C로 복사하세요'
     }
    };
    example.after(copy)
   }
  }
  if(focus){$('#article472 h2').focus({preventScroll:true});$('#guide472').scrollIntoView({block:'start'})}
 }
 function mount(){
  $('#guide472 .switch473').onclick=()=>menuNav(publishing?'gitGuide':'publishGuide');
  show(current,false)
 }
 return {view,mount}
}
