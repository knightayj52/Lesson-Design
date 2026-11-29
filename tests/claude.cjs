// Run with: node tests/claude.cjs (no dependencies or API key) — Claude 선택 기능 회귀 테스트, 가짜 fetch 사용
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const stored=new Map(),storage={getItem:k=>stored.has(k)?stored.get(k):null,setItem:(k,v)=>stored.set(k,String(v)),removeItem:k=>stored.delete(k)};
const calls=[];let responder=()=>({status:500,body:{}});
const fetchFake=async(url,o)=>{const c={url,headers:o.headers,body:JSON.parse(o.body)};calls.push(c);const r=await responder(c,calls.length);return {status:r.status,text:async()=>JSON.stringify(r.body)};};
const win={localStorage:storage,dispatchEvent(){},addEventListener(){}};
const context={console,window:win,document:{},fetch:fetchFake,setTimeout:(f,ms)=>setTimeout(f,ms>1000?0:ms),clearTimeout,AbortController,CustomEvent:function(n,d){this.type=n;this.detail=d&&d.detail;},Promise,JSON,Math,Date,Error};
vm.createContext(context);
let src=fs.readFileSync(path.join(root,'app.js'),'utf8');const tail='\n})();';assert.ok(src.trimEnd().endsWith('})();'));
src=src.trimEnd().slice(0,-5)+'\nwindow.__t={callGemini:callGemini,saveUserApiKey:saveUserApiKey,getAiSettings:getAiSettings,saveAiModel:saveAiModel,clearUserApiKey:clearUserApiKey};'+tail;
vm.runInContext(src,context);const T=win.__t;
const ok=text=>({status:200,body:{type:'message',model:'claude-sonnet-5-5',content:[{type:'thinking',thinking:'(생각)'},{type:'text',text}],stop_reason:'end_turn'}});
const err=(status,message)=>({status,body:{type:'error',error:{type:'x',message}}});
const gemOk=text=>({status:200,body:{candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}});
const plain=v=>JSON.parse(JSON.stringify(v));
(async()=>{
  let s=T.getAiSettings();
  assert.equal(s.provider,'gemini');assert.equal(s.model,'gemini-3.5-flash');assert.deepEqual(plain(s.keys),{gemini:false,claude:false});
  assert.deepEqual(plain(s.models.filter(m=>m.provider==='claude').map(m=>m.id)),['claude-sonnet-5-5','claude-haiku-5-5','claude-opus-5-5']);
  assert.equal(s.models.filter(m=>m.provider==='gemini').length,5);
  console.log('PASS default is Gemini and the model list carries both providers');

  responder=()=>ok('{"ok":true}');
  s=await T.saveUserApiKey('sk-ant-test-key-00000000','claude-sonnet-5-5');
  assert.equal(calls[0].url,'https://api.anthropic.com/v1/messages');
  assert.equal(calls[0].headers['x-api-key'],'sk-ant-test-key-00000000');assert.equal(calls[0].headers['anthropic-version'],'2023-06-01');assert.equal(calls[0].headers['anthropic-dangerous-direct-browser-access'],'true');
  for(const k of ['temperature','top_p','thinking'])assert.equal(k in calls[0].body,false);
  assert.equal(s.provider,'claude');assert.equal(s.status,'verified');assert.equal(s.hasKey,true);
  assert.equal(stored.get('cbil_claude_key_v1'),'sk-ant-test-key-00000000');assert.equal(stored.has('cbil_gemini_key_v1'),false);
  console.log('PASS saving a key with a Claude model tests Claude and stores the key separately');

  calls.length=0;responder=()=>ok('```json\n{"candidates":[{"name":"변화"}]}\n```');
  const schema={type:'OBJECT',properties:{candidates:{type:'ARRAY'}}};
  assert.deepEqual(plain(await T.callGemini('렌즈를 제안해',schema)),{candidates:[{name:'변화'}]});
  const sent=calls[0].body;assert.equal(sent.model,'claude-sonnet-5-5');assert.ok(sent.max_tokens>=20000);
  assert.match(sent.messages[0].content,/^렌즈를 제안해/);assert.match(sent.messages[0].content,/JSON만 출력/);assert.ok(sent.messages[0].content.includes(JSON.stringify(schema)));
  responder=()=>ok('결과입니다.\n{"a":1}\n이상입니다.');assert.deepEqual(plain(await T.callGemini('x')),{a:1});
  console.log('PASS Claude call sends prompt, JSON rule and schema, and reads fenced or wrapped JSON');

  calls.length=0;responder=(c,n)=>n===1?err(429,'rate limited'):ok('{"a":2}');
  assert.deepEqual(plain(await T.callGemini('x')),{a:2});assert.equal(calls.length,2);
  calls.length=0;responder=(c,n)=>n===1?err(529,'Overloaded'):ok('{"a":3}');
  assert.deepEqual(plain(await T.callGemini('x')),{a:3});assert.equal(calls.length,2);
  calls.length=0;responder=()=>err(400,'Your credit balance is too low to access the Anthropic API.');
  await assert.rejects(T.callGemini('x'),/크레딧이 부족합니다/);assert.equal(calls.length,1);assert.equal(T.getAiSettings().status,'error');
  responder=()=>err(401,'invalid x-api-key');await assert.rejects(T.callGemini('x'),/Claude API 키와 선택한 모델을 확인/);
  console.log('PASS rate limit and overload retry once; no credit and bad key fail at once with a Korean message');

  // Gemini로 되돌리기: 키가 따로라서 Claude 키는 남고, Gemini 키가 없으면 미연결
  s=T.saveAiModel('gemini-3.8-flash');assert.equal(s.provider,'gemini');assert.equal(s.hasKey,false);assert.equal(s.status,'missing');assert.deepEqual(plain(s.keys),{gemini:false,claude:true});
  await assert.rejects(T.callGemini('x'),/AI가 아직 연결되지 않았어요/);
  calls.length=0;responder=()=>gemOk('{"ok":true}');
  s=await T.saveUserApiKey('AIza-test-gemini-key-0000','gemini-3.8-flash');
  assert.match(calls[0].url,/generativelanguage\.googleapis\.com.*gemini-3\.8-flash/);assert.equal(s.status,'verified');
  assert.equal(stored.get('cbil_gemini_key_v1'),'AIza-test-gemini-key-0000');assert.equal(stored.get('cbil_claude_key_v1'),'sk-ant-test-key-00000000');
  calls.length=0;responder=()=>ok('{"ok":true}');
  s=await T.saveUserApiKey('','claude-opus-5-5');   // 키 칸을 비워 두면 저장된 Claude 키로 확인
  assert.equal(calls[0].headers['x-api-key'],'sk-ant-test-key-00000000');assert.equal(calls[0].body.model,'claude-opus-5-5');assert.equal(s.model,'claude-opus-5-5');
  await T.clearUserApiKey();assert.equal(stored.has('cbil_claude_key_v1'),false);assert.equal(stored.get('cbil_gemini_key_v1'),'AIza-test-gemini-key-0000');
  console.log('PASS switching back and forth keeps each key in its own slot; deleting removes only the active one');
})().catch(e=>{console.error(e);process.exit(1);});
