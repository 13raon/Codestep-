// The compiler sees only bundled standard definitions and a memory-backed source file.
const ts=require('./typescript.js'),fs=require('node:fs'),path=require('node:path');
const lang=process.argv[2],source=fs.readFileSync(0,'utf8'),typed=lang==='ts';
const name='/input.'+(typed?'ts':'js'), shim='/environment.d.ts';
const options={target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,checkJs:true,allowJs:true,noEmit:true,strict:typed,noUnusedLocals:true,noUnusedParameters:true,skipLibCheck:true,types:[],allowNonTsExtensions:true,moduleDetection:ts.ModuleDetectionKind.Force,lib:['lib.es2022.d.ts','lib.dom.d.ts','lib.dom.iterable.d.ts']};
const memo=new Map([[name,source],[shim,'declare const require:any, module:any, process:any, Buffer:any, exports:any, __dirname:string, __filename:string;']]);
function read(f){
 if(memo.has(f))return memo.get(f);
 if(path.dirname(f)!==__dirname||!/^lib[.\w-]*\.d\.ts$/.test(path.basename(f)))return;
 try{const data=fs.readFileSync(f,'utf8');memo.set(f,data);return data}catch{}
}
const host={getSourceFile:(f,v)=>{const s=read(f);return s===undefined?undefined:ts.createSourceFile(f,s,v,true)},getDefaultLibFileName:()=>path.join(__dirname,'lib.es2022.full.d.ts'),writeFile:()=>{},getCurrentDirectory:()=>'/',
getCanonicalFileName:f=>f,useCaseSensitiveFileNames:()=>true,getNewLine:()=>'\n',fileExists:f=>read(f)!==undefined,readFile:read,directoryExists:d=>d==='/'||d===__dirname,getDirectories:()=>[],resolveModuleNames:mods=>mods.map(()=>undefined)};
const program=ts.createProgram([name,shim],options,host),file=program.getSourceFile(name),rows=[];
function add(start,level,title,tip,raw='',example=''){if(rows.length<25)rows.push({line:file.getLineAndCharacterOfPosition(start||0).line+1,level,title,tip,raw:raw.slice(0,340),example})}
const syntax=program.getSyntacticDiagnostics(file);
for(const diag of syntax.length?syntax:program.getSemanticDiagnostics(file)){
 const msg=ts.flattenDiagnosticMessageText(diag.messageText,' ');
 let [title,tip,level]=({
  1005:['구문이 완성되지 않았어요','앞뒤 문장의 괄호와 구분자를 확인하세요.'],
  1109:['표현식이 필요해요','연산자나 대입 기호 다음에 값이 있는지 확인하세요.'],
  1128:['선언이나 문장이 필요해요','중괄호의 짝과 문장 위치를 확인하세요.'],
  2304:['정의되지 않은 이름','이름의 철자와 선언 위치, import 문을 확인하세요.'],
  2307:['모듈 정보를 찾지 못했어요','외부 패키지와 다른 파일은 분석하지 않아요. 프로젝트 안에서 모듈과 타입을 확인하세요.','warn'],
  2322:['대입할 수 없는 타입','변수의 선언 타입과 오른쪽 값의 타입을 비교하세요. 숫자라면 따옴표 없이 쓰거나 Number로 변환하세요.'],
  2339:['존재하지 않는 속성','속성 이름의 철자와 객체의 타입을 확인하세요.'],
  2345:['함수 인자의 타입이 달라요','매개변수에 맞는 값을 전달하거나 호출 전에 변환하세요.'],
  2367:['비교하는 값의 타입이 달라요','숫자와 문자열이 섞인 경우 양쪽을 같은 타입으로 맞춘 뒤 비교하세요. 숫자 3을 찾는다면 count === 3처럼 쓸 수 있어요.'],
  2451:['같은 이름의 중복 선언','같은 블록의 let이나 const 선언을 하나로 합치거나 이름을 바꾸세요.'],
  2588:['상수에 다시 대입했어요','값을 변경해야 한다면 let으로 선언하세요.'],
  2552:['비슷한 이름이 있어요','선언한 이름의 철자와 대소문자를 아래 추천 이름과 비교하세요.'],
  2551:['속성 이름 확인','아래 추천된 속성이 사용하려던 값인지 확인하세요.'],
  2554:['인자 개수 확인','함수 선언과 호출을 비교해 필수 인자를 확인하세요.'],
  6133:['쓰지 않은 선언','변수나 매개변수가 필요한지 확인하고 불필요하다면 정리하세요.','tip'],
  7006:['매개변수의 타입이 빠졌어요','함수 인자에 맞는 타입을 적으세요. 예를 들어 (count: number)로 선언할 수 있어요.'],
  18048:['값이 undefined일 수 있어요','사용 전에 값이 있는지 확인하거나 ??로 기본값을 넣으세요.']
 })[diag.code]||[syntax.length?'문법 오류':'타입과 선언 확인','아래 진단에서 언급한 기호나 타입과 주변 문맥을 비교하세요.'];
 const suggestion=msg.match(/Did you mean '([^']+)'/);
 if(suggestion&&[2551,2552].includes(diag.code))tip='철자와 대소문자를 확인하세요. 사용하려던 이름이 '+suggestion[1]+'인가요?';
 add(diag.start,level||'error',title,tip,'TS'+diag.code+' · '+msg)
}
const checker=program.getTypeChecker(),written=new Set(),advised=new Set(),K=ts.SyntaxKind;
function mark(target){
 if(ts.isIdentifier(target))written.add(checker.getSymbolAtLocation(target));
 else if(ts.isParenthesizedExpression(target)||ts.isSpreadElement(target)||ts.isSpreadAssignment(target))mark(target.expression);
 else if(ts.isArrayLiteralExpression(target))target.elements.forEach(mark);
 else if(ts.isObjectLiteralExpression(target))target.properties.forEach(mark);
 else if(ts.isShorthandPropertyAssignment(target))written.add(checker.getShorthandAssignmentValueSymbol(target));
 else if(ts.isPropertyAssignment(target))mark(target.initializer);
 else if(ts.isBinaryExpression(target)&&target.operatorToken.kind===K.EqualsToken)mark(target.left);
}
function scan(n){
 if(ts.isBinaryExpression(n)&&n.operatorToken.kind>=K.FirstAssignment&&n.operatorToken.kind<=K.LastAssignment)mark(n.left);
 if((ts.isPostfixUnaryExpression(n)||ts.isPrefixUnaryExpression(n))&&[K.PlusPlusToken,K.MinusMinusToken].includes(n.operator))mark(n.operand);
 if(ts.isForOfStatement(n)||ts.isForInStatement(n))mark(n.initializer);
 ts.forEachChild(n,scan);
}
function suggest(n,title,tip,example){
 if(advised.has(title)||!example||example.length>300)return;
 advised.add(title);add(n.getStart(),'tip',title,tip,'',example);
}
function method(n,key){
 if(!ts.isCallExpression(n)||!ts.isPropertyAccessExpression(n.expression)||n.expression.name.text!==key||n.questionDotToken||n.expression.questionDotToken||n.arguments.length!==1)return false;
 const type=checker.getTypeAtLocation(n.expression.expression);
 return checker.isArrayType(type)||checker.isTupleType(type);
}
function boolPair(n,a,b){
 if(!a||!b||![K.TrueKeyword,K.FalseKeyword].includes(a.kind)||![K.TrueKeyword,K.FalseKeyword].includes(b.kind)||a.kind===b.kind)return;
 const test=n.expression||n.condition;
 const value=a.kind===K.FalseKeyword?'!('+test.getText()+')':(checker.getTypeAtLocation(test).flags&ts.TypeFlags.BooleanLike)?test.getText():'Boolean('+test.getText()+')';
 suggest(n,'참과 거짓을 바로 반환해 보세요','두 갈래가 true와 false만 만든다면 조건식을 한 번만 적어도 결과를 알 수 있어요.',ts.isIfStatement(n)?'return '+value+';':'('+value+')');
}
function returned(n){
 if(n&&ts.isBlock(n)&&n.statements.length===1)n=n.statements[0];
 return n&&ts.isReturnStatement(n)?n.expression:null;
}
function walk(n){
 if(rows.length>=25)return;
 if(ts.isVariableDeclarationList(n)&&ts.isVariableStatement(n.parent)){
  const isVar=!(n.flags&ts.NodeFlags.BlockScoped);
  const fixed=n.declarations.every(d=>ts.isIdentifier(d.name)&&d.initializer&&!written.has(checker.getSymbolAtLocation(d.name)));
  if(isVar)suggest(n,'var의 범위를 좁혀 보세요','선언 전에 읽거나 블록 밖에서 접근하는 코드가 없다면 블록 안에서만 쓰는 변수로 만들 수 있어요. 재할당 여부에 따라 const와 let을 구분하세요.',n.getText().replace(/^var\b/,fixed?'const':'let')+';');
  else if(n.flags&ts.NodeFlags.Let&&fixed)suggest(n,'다시 대입하지 않는 변수는 const로','새 값을 대입할 계획이 없다면 const로 의도를 드러내세요. 객체나 배열의 내용은 계속 변경할 수 있어요.',n.getText().replace(/^let\b/,'const')+';');
 }
 if(ts.isPropertyAssignment(n)&&ts.isIdentifier(n.name)&&ts.isIdentifier(n.initializer)&&n.name.text===n.initializer.text&&n.name.text!=='__proto__'&&ts.isObjectLiteralExpression(n.parent)){
  suggest(n,'객체 속성 이름을 한 번만 쓰세요','속성과 변수 이름이 같으면 축약 표기로 중복을 줄일 수 있어요.','{ '+n.name.getText()+' }');
 }
 if(ts.isConditionalExpression(n))boolPair(n,n.whenTrue,n.whenFalse);
 if(ts.isIfStatement(n))boolPair(n,returned(n.thenStatement),returned(n.elseStatement));
 if(ts.isElementAccessExpression(n)&&!n.questionDotToken&&n.argumentExpression&&ts.isNumericLiteral(n.argumentExpression)&&n.argumentExpression.text==='0'&&method(n.expression,'filter')){
  const call=n.expression,fn=call.arguments[0];
  if(ts.isArrowFunction(fn)&&!ts.isBlock(fn.body)&&!fn.modifiers?.length&&
     (ts.isReturnStatement(n.parent)||ts.isVariableDeclaration(n.parent)||ts.isCallExpression(n.parent))){
   suggest(n,'첫 번째 일치 항목만 찾기','빈 칸이 없는 배열에서 비교만 한다면 find는 첫 일치에서 멈춰요. 중간 배열도 만들지 않아요. 결과가 없으면 undefined이므로 타입 검사 때도 이 경우를 처리하세요.',call.expression.expression.getText()+'.find('+fn.getText()+')');
  }
 }
 if(ts.isCallExpression(n)&&!n.questionDotToken&&ts.isPropertyAccessExpression(n.expression)&&!n.expression.questionDotToken&&n.expression.name.text==='flat'&&n.arguments.length===0&&method(n.expression.expression,'map')){
  const call=n.expression.expression,fn=call.arguments[0];
  if(ts.isArrowFunction(fn)&&ts.isArrayLiteralExpression(fn.body)){
   suggest(n,'변환한 배열을 한 단계씩 펼치기','각 항목에서 새 배열을 만들고 곧바로 한 단계만 펼친다면 flatMap으로 묶을 수 있어요. map의 결과를 담는 바깥 배열을 따로 만들지 않아요.',call.expression.expression.getText()+'.flatMap('+fn.getText()+')');
  }
 }
 if(ts.isBinaryExpression(n)&&ts.isPropertyAccessExpression(n.left)&&n.left.name.text==='length'&&ts.isNumericLiteral(n.right)&&+n.right.text===0&&[K.GreaterThanToken,K.EqualsEqualsEqualsToken,K.ExclamationEqualsEqualsToken].includes(n.operatorToken.kind)){
  const call=n.left.expression;
  if(method(call,'filter'))suggest(n,'조건에 맞는 항목이 있는지만 확인해요','검사 함수에 부수 효과가 없다면 some을 써 보세요. 첫 일치에서 멈추고 결과 배열을 만들지 않아요.',(n.operatorToken.kind===K.EqualsEqualsEqualsToken?'!':'')+call.expression.expression.getText()+'.some('+call.arguments[0].getText()+')');
 }
 if(ts.isBinaryExpression(n)&&method(n.left,'indexOf')&&ts.isPrefixUnaryExpression(n.right)&&n.right.operator===K.MinusToken&&ts.isNumericLiteral(n.right.operand)&&+n.right.operand.text===1&&[K.GreaterThanToken,K.EqualsEqualsEqualsToken,K.ExclamationEqualsEqualsToken].includes(n.operatorToken.kind)){
  suggest(n,'값이 포함되어 있는지 직접 표현해 보세요','일반 배열에서 위치가 필요 없다면 includes가 읽기 쉬워요. NaN이나 빈 슬롯을 찾을 때는 결과가 달라질 수 있어요.',(n.operatorToken.kind===K.EqualsEqualsEqualsToken?'!':'')+n.left.expression.expression.getText()+'.includes('+n.left.arguments[0].getText()+')');
 }
 if(ts.isBinaryExpression(n)){
  const op=n.operatorToken.kind;
  if([ts.SyntaxKind.EqualsEqualsToken,ts.SyntaxKind.ExclamationEqualsToken].includes(op)&&![n.left.kind,n.right.kind].includes(ts.SyntaxKind.NullKeyword))add(n.getStart(),'warn','암시적 변환이 있는 비교','타입까지 같아야 한다면 === 또는 !==를 사용하세요. 예를 들어 0 == false는 참이에요.');
  if([ts.SyntaxKind.SlashToken,ts.SyntaxKind.PercentToken].includes(op)&&ts.isNumericLiteral(n.right)&&Number(n.right.text)===0)add(n.getStart(),'warn','0으로 나누는 연산','결과가 Infinity 또는 NaN이 될 수 있어요. 먼저 분모를 확인하세요.');
 }
 if(ts.isIfStatement(n)&&ts.isBinaryExpression(n.expression)&&n.expression.operatorToken.kind===ts.SyntaxKind.EqualsToken)add(n.getStart(),'warn','조건식 안에서 값을 대입해요','비교가 목적이라면 = 대신 ===를 사용하세요.');
 if(n.kind===K.AnyKeyword){
  const id=ts.isParameter(n.parent)&&ts.isIdentifier(n.parent.name)?n.parent.name.getText():'value';
  suggest(n,'any 사용 범위 줄이기','외부에서 받은 값의 형식을 모른다면 unknown으로 두고 쓸 때 검사하세요. 문자열을 기대하는 경우의 예시예요.', 'function readText('+id+': unknown) {\n  if (typeof '+id+' === "string") return '+id+'.trim();\n  return "";\n}');
 }
 if(ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)&&n.expression.name.text==='forEach'&&n.arguments[0]?.modifiers?.some(x=>x.kind===ts.SyntaxKind.AsyncKeyword))add(n.getStart(),'warn','forEach는 비동기 작업을 기다리지 않아요','순서대로 기다리려면 for...of와 await를, 함께 기다리려면 Promise.all과 map을 고려하세요.');
 ts.forEachChild(n,walk)
}
if(!syntax.length){scan(file);walk(file)}
console.log(JSON.stringify(rows))
