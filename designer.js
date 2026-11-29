(function(){
  'use strict';

  var STEPS = [
    { key:'standards', label:'성취기준' }, { key:'concept', label:'개념 추출' },
    { key:'general', label:'일반화' }, { key:'questions', label:'탐구 질문' },
    { key:'grasps', label:'수행평가' }, { key:'flow', label:'수업 흐름' },
    { key:'strategy', label:'활동 전략' }, { key:'review', label:'검토·완성' }
  ];
  var CONCEPT_MINI = ['개념적 렌즈','단원명','핵심 아이디어','스트랜드','스트랜드별 관련 개념','예상 선개념'];

  var initData = null, allStandards = [], selectedByCode = {}, currentStep = 0, maxStep = 0;
  var tonghapData = null, tonghapUnit = null; // 통합교과 단원 캐시·현재 선택
  var designState = {
    gradeBand:'', subject:'', selectedStandards:[], tonghap:null,
    concept:{ lens:null, title:null, coreIdea:null, strands:[], strandConcepts:{}, preconceptions:[] },
    generalizations:[],
    questions:{ byGen:[], debatable:[], metacognitive:[] },
    grasps:null,
    rafts:null, assessFramework:'grasps',
    flow:{ byStrand: [] },
    flowSequence:null,
    strategies:{ engage:[], focus:[], investigate:[], organize:[], generalize:[], transfer:[], reflect:[] },
    strategyOverrides:{},
    review:null
  };
  // 개념 추출 미니플로 상태
  var conceptMini = 0;
  var lensCandidates = null, lensSelection = [], conceptBasis = '';
  var titleCandidates = null, titleSelection = null, titleBasis = '';
  var coreIdeaCandidates = null, coreIdeaSelection = null, coreIdeaBasis = '';
  var officialIdeas = null, officialIdeasBasis = '';
  var strandCandidates = null, strandSel = {}, customStrands = [], strandBasis = '';
  var kwCandidates = null, kwSel = {}, customKw = {}, kwBasis = '';
  var preconCandidates = null, preconSel = {}, customPrecons = [], preconBasis = '';
  var genCandidates = null, genSel = {}, customGens = {}, genBasis = '';
  var qCandidates = null, qBasis = '';
  var qSel = {};
  var customQs = {};
  var graspsData = null, graspsBasis = '', graspsMini = 0, graspsScenarioIdx = null;
  var graspsDraft = null, graspsDraftSource = '';
  var cpSel = {}, customCps = [];
  var GRASPS_MINI = ['과제 시나리오','요소 다듬기','형성평가 체크포인트'];
  var GFIELDS = [
    { key:'goal', label:'G · 목표 (Goal)' },
    { key:'role', label:'R · 역할 (Role)' },
    { key:'audience', label:'A · 청중 (Audience)' },
    { key:'situation', label:'S · 상황 (Situation)' },
    { key:'product', label:'P · 결과물 (Product)' },
    { key:'standard', label:'S · 기준 (Standard · 지식/기능/태도)' }
  ];
  var raftsData=null, raftsBasis='', raftsScenarioIdx=null;
  var raftsDraft=null, raftsDraftSource='';
  var RAFTS_MINI=['과제 시나리오','요소·루브릭 다듬기','형성평가 체크포인트'];
  var RFIELDS=[{key:'role',label:'R · 역할 (Role)'},{key:'audience',label:'A · 독자 (Audience)'},{key:'format',label:'F · 형식 (Format)'},{key:'topic',label:'T · 주제 (Topic)'},{key:'strongVerb',label:'S · 핵심 동사 (Strong Verb)'}];
  var flowCandidates = {}, flowBasis = '';
  var flowSel = {};
  var customFlow = {};
  var flowMini = 0, flowSeq = null, seqInsertAt = null, flowTab = 0, seqStrand = 0;
  var stCandidates = null, stBasis = '', stExpanded = {};
  var stSel = {};
  var customSt = {};
  var rvData = null, rvBasis = '', rvMini = 0;
  var expInfo = { docId:'', docUrl:'', pdfUrl:'' };
  var ovSelIdx = null, ovDraft = '', ovDraftSource = '';
  // [교사 성찰] French & Marschall(2017) '수업 전' 성찰 질문 중 단원 설계에 핵심적인 것만 발셱. AI 제안 없이 교사가 직접 답함.
  var REFLECT_Q = [
    '이 단원의 주제가 학생들에게 흥미로울 것이라고 생각하는 이유는 무엇인가요?',
    '학생들이 이 주제에 대해 이미 알고 있는 것, 그리고 가질 법한 오개념은 무엇인가요?',
    '개념적 렌즈를 통해 학생의 호기심을 자극하거나 시너지 사고(사실↔개념)에 불을 지필 수 있는 지점은 어디인가요?',
    '언어 전반에 걸쳐 이해를 촉진하고, 주요 어휘를 명확히 하며, 언어 습득을 위한 비계를 설정하고 있나요?',
    '학습자가 스스로 목표를 세우고 학습을 성찰하도록 어떻게 권한을 줄 수 있나요?',
    '일반화와 전이를 극대화하기 위해, 어떤 핵심 패턴이나 개념적 관계를 강조해야 하나요?'
  ];
  var reflectAns = {}; // { 0:'답', 1:'답', ... }
  var CHECK_ITEMS = [
    { id:'precon', label:'선개념 — 오개념을 끌어내고 다루는가' },
    { id:'frame', label:'개념 틀 — 사실이 일반화에 연결되는가' },
    { id:'retrieval', label:'인출·간격 — 떠올리게 하고 간격을 두는가' },
    { id:'load', label:'인지부하 — 학년 수준의 비계가 있는가' },
    { id:'metacog', label:'메타인지 — 목표 설정·성찰 기회가 있는가' },
    { id:'assess', label:'평가 정합성 — 형성·최종 평가가 정렬되는가' },
    { id:'transfer', label:'전이 — 새로운 맥락 적용 과제가 있는가' },
    { id:'phases', label:'7단계 완결성 — 일곱 단계가 모두 있는가' },
    { id:'genquality', label:'일반화 품질 — 현재 시제·전이 가능한가' },
    { id:'realism', label:'현실성 — 단원 기간 안에 소화 가능한가' }
  ];
  var CHECK_STEP = { genquality:2, retrieval:4, assess:4, transfer:4, precon:5, frame:5, load:5, metacog:5, phases:5, realism:5 };
  function fKey_(si,fk){ return si+':'+fk; }
  function flowStrands_(){ return (designState.concept && designState.concept.strands)?designState.concept.strands:[]; }
  function strandShort_(si){ return 'S'+(si+1); }
  function scClass_(si){ return 'sc'+(si%6); }
  function showConfirm_(title, bodyHtml, yesLabel, noLabel, onYes){
    var mask=document.getElementById('confirmMask');
    document.getElementById('confirmTitle').textContent=title||'확인';
    document.getElementById('confirmBody').innerHTML=bodyHtml||'';
    var y=document.getElementById('confirmYes'), n=document.getElementById('confirmNo');
    y.textContent=yesLabel||'진행'; n.textContent=noLabel||'돌아가기';
    y.onclick=function(){ mask.style.display='none'; if(onYes) onYes(); };
    n.onclick=function(){ mask.style.display='none'; };
    mask.onclick=function(e){ if(e.target===mask) mask.style.display='none'; };
    mask.style.display='flex';
  }
  function defaultFlowSeq_(){
    var a=[], bs=(designState.flow&&designState.flow.byStrand)?designState.flow.byStrand:[];
    if(bs.length){
      for(var b=0;b<bs.length;b++){ for(var i=0;i<FPHASES.length;i++){ if((bs[b][FPHASES[i].key]||[]).length) a.push(fKey_(b,FPHASES[i].key)); } }
      return a;
    }
    var ss=flowStrands_();
    for(var s2=0;s2<ss.length;s2++){ for(var j=0;j<FPHASES.length;j++) a.push(fKey_(s2,FPHASES[j].key)); }
    return a;
  }
  function phaseLabel_(key){ for(var i=0;i<FPHASES.length;i++){ if(FPHASES[i].key===key) return FPHASES[i].label; } return key; }
  function seqLabel_(item){
    var p=String(item).split(':');
    if(p.length<2) return phaseLabel_(item);
    return strandShort_(parseInt(p[0],10))+'·'+phaseLabel_(p[1]);
  }
  function seqMissing_(){
    var miss=[], bs=(designState.flow&&designState.flow.byStrand)?designState.flow.byStrand:[];
    if(!bs.length){
      var ss=flowStrands_();
      for(var si=0;si<ss.length;si++){ for(var i=0;i<FPHASES.length;i++){ var k0=fKey_(si,FPHASES[i].key), f0=false; if(flowSeq){ for(var z0=0;z0<flowSeq.length;z0++){ if(flowSeq[z0]===k0){ f0=true; break; } } } if(!f0) miss.push(k0); } }
      return miss;
    }
    for(var b=0;b<bs.length;b++){
      for(var t=0;t<FPHASES.length;t++){
        if(!(bs[b][FPHASES[t].key]||[]).length) continue; // 비운 칸은 순서에서도 요구하지 않음
        var k=fKey_(b,FPHASES[t].key), found=false;
        if(flowSeq){ for(var z=0;z<flowSeq.length;z++){ if(flowSeq[z]===k){ found=true; break; } } }
        if(!found) miss.push(k);
      }
    }
    return miss;
  }
  var FPHASES = [
    { key:'engage', label:'관계 맺기', hint:'주제에 마음을 붙이는 도입 — 관심·사전지식을 끌어내고 학생의 질문이 생기게 · 1~2개 권장' },
    { key:'focus', label:'집중하기', hint:'개념 형성 — 렌즈와 주요 개념의 공통 이해를 만들고 오개념을 정면으로 다룸 · 1~2개 권장' },
    { key:'investigate', label:'조사하기', hint:'사실적 사례·기능 조사 — 사례를 바꿔 조직 및 정리하기와 한 묶음으로 반복 가능 · 1~3개 권장' },
    { key:'organize', label:'조직 및 정리하기', hint:'조사한 것을 정리 — 그래픽 조직자로 패턴을 드러내고 인지부하를 낮춤 · 1~2개 권장' },
    { key:'generalize', label:'일반화하기', hint:'학생이 패턴에서 일반화를 스스로 도출 — 탐구의 심장 · 1~2개 권장' },
    { key:'transfer', label:'전이하기', hint:'새로운 맥락에 적용·검증 — 마지막 스트랜드에서는 GRASPS 실행과 연결 · 1~2개 권장' },
    { key:'reflect', label:'성찰하기', hint:'생각의 변화 확인·내면화 — 별도 단계이자 전 과정에 스며듦 · 1~2개 권장' }
  ];
  function emptyFlowObj_(){ var o={}; for(var i=0;i<FPHASES.length;i++) o[FPHASES[i].key]=[]; return o; }
  function emptyFlowSel_(){ var o={}; for(var i=0;i<FPHASES.length;i++) o[FPHASES[i].key]={}; return o; }
  function strandFlowComplete_(entry){ for(var i=0;i<FPHASES.length;i++){ var a=entry[FPHASES[i].key]; if(!a || !a.length) return false; } return true; }
  function flowComplete_(s){ for(var i=0;i<FPHASES.length;i++){ var a=s&&s[FPHASES[i].key]; if(!a || !a.length) return false; } return true; }
  // 단원 수준(하드): 일곱 단계가 적어도 한 스트랜드에는 있어야 함
  function flowUnitComplete_(s){
    if(!s || !s.byStrand || !s.byStrand.length) return false;
    for(var t=0;t<FPHASES.length;t++){
      var fk=FPHASES[t].key, found=false;
      for(var b=0;b<s.byStrand.length;b++){ if((s.byStrand[b][fk]||[]).length){ found=true; break; } }
      if(!found) return false;
    }
    return true;
  }
  function flowMissingUnit_(s){
    var miss=[];
    for(var t=0;t<FPHASES.length;t++){
      var fk=FPHASES[t].key, found=false;
      if(s&&s.byStrand){ for(var b=0;b<s.byStrand.length;b++){ if((s.byStrand[b][fk]||[]).length){ found=true; break; } } }
      if(!found) miss.push(FPHASES[t].label);
    }
    return miss;
  }
  function flowStrandGaps_(s){
    var gaps=[];
    if(!s||!s.byStrand) return gaps;
    for(var b=0;b<s.byStrand.length;b++){
      for(var t=0;t<FPHASES.length;t++){ if(!(s.byStrand[b][FPHASES[t].key]||[]).length) gaps.push(strandShort_(b)+'·'+FPHASES[t].label); }
    }
    return gaps;
  }
  function strandPhaseCount_(si){
    var n=0,k; for(var t=0;t<FPHASES.length;t++){ var m=flowSel[fKey_(si,FPHASES[t].key)]||{}, any=false; for(k in m){ if(m.hasOwnProperty(k)){ any=true; break; } } if(any) n++; } return n;
  }
  function flowComboHasSel_(item){
    var pr=String(item).split(':'); if(pr.length<2) return false;
    var si=parseInt(pr[0],10), fk=pr[1];
    var bs=(designState.flow&&designState.flow.byStrand)?designState.flow.byStrand:[];
    return !!(bs[si] && (bs[si][fk]||[]).length);
  }
  var QTYPES = [
    { key:'factual', label:'사실적 질문', hint:'내용 자체를 묻는 질문 · 3~5개 권장' },
    { key:'conceptual', label:'개념적 질문', hint:'개념 사이의 관계를 묻는, 다른 상황에도 통하는 질문 · 3~5개 권장' },
    { key:'debatable', label:'논쟁적 질문', hint:'정답이 하나가 아니어서 입장과 근거를 요구하는 질문 · 1~2개 권장' },
    { key:'metacognitive', label:'메타인지 질문', hint:'학생이 자기 생각과 배움을 점검하는 질문 · 1~2개 권장' }
  ];

  var el = {};

  document.addEventListener('DOMContentLoaded', function(){
    el.stepper=document.getElementById('stepper');
    el.bandSel=document.getElementById('bandSelect'); el.subjSel=document.getElementById('subjectSelect');
    el.areaSel=document.getElementById('areaSelect'); el.areaWrap=document.getElementById('areaWrap');
    el.subjDetailSel=document.getElementById('subjDetailSelect'); el.subjDetailWrap=document.getElementById('subjDetailWrap'); // [v2.5] 과목 필터
    el.unitSel=document.getElementById('unitSelect'); el.unitWrap=document.getElementById('unitWrap'); el.tonghapInfo=document.getElementById('tonghapInfo');
    el.basket=document.getElementById('basket'); el.basketWrap=document.getElementById('basketWrap');
    el.list=document.getElementById('stdList'); el.listWrap=document.getElementById('stdListWrap');
    el.count=document.getElementById('selCount'); el.nextBtn=document.getElementById('nextBtn');
    el.conceptBody=document.getElementById('conceptBody'); el.conceptPrev=document.getElementById('conceptPrev'); el.conceptNext=document.getElementById('conceptNext');
    el.generalBody=document.getElementById('generalBody'); el.generalPrev=document.getElementById('generalPrev'); el.generalNext=document.getElementById('generalNext');
    el.questionsBody=document.getElementById('questionsBody'); el.questionsPrev=document.getElementById('questionsPrev'); el.questionsNext=document.getElementById('questionsNext');
    el.graspsBody=document.getElementById('graspsBody'); el.graspsPrev=document.getElementById('graspsPrev'); el.graspsNext=document.getElementById('graspsNext');
    el.flowBody=document.getElementById('flowBody'); el.flowPrev=document.getElementById('flowPrev'); el.flowNext=document.getElementById('flowNext');
    el.stBody=document.getElementById('stBody'); el.stPrev=document.getElementById('stPrev'); el.stNext=document.getElementById('stNext');
    el.rvBody=document.getElementById('rvBody'); el.rvPrev=document.getElementById('rvPrev'); el.rvNext=document.getElementById('rvNext');
    el.backBtn=document.getElementById('backBtn'); el.phNext=document.getElementById('phNextBtn');
    el.summaryAside=document.getElementById('summaryAside'); el.summaryBody=document.getElementById('summaryBody');
    el.layout=document.getElementById('layout');
    buildStepper(); bindEvents(); bindStudio_(); loadInit();
  });

  // ── 유틸 ──
  function show(n){ if(n) n.style.display=''; }
  function hide(n){ if(n) n.style.display='none'; }
  function esc(s){ s=(s==null)?'':String(s); return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function closestClass(node, cls){ while(node && node.nodeType===1){ if(node.classList && node.classList.contains(cls)) return node; node=node.parentNode; } return null; }
  function setLoading(on, msg){ document.getElementById('overlayMsg').textContent=msg||'불러오는 중…'; document.getElementById('overlay').style.display=on?'flex':'none'; }
  function toast(msg, isErr){ var t=document.getElementById('toast'); t.textContent=msg; t.className='toast show'+(isErr?' error':''); setTimeout(function(){ t.className='toast'; }, isErr?8000:4200); }

  // ── 스텝퍼 ──
  function buildStepper(){
    var html='';
    for(var i=0;i<STEPS.length;i++){
      html+='<button type="button" class="step" data-i="'+i+'"><span class="step-dot">'+(i+1)+'</span><span class="step-label">'+esc(STEPS[i].label)+'</span></button>';
      if(i<STEPS.length-1) html+='<span class="step-line"></span>';
    }
    el.stepper.innerHTML=html; updateStepper();
  }
  function updateStepper(){
    var steps=el.stepper.querySelectorAll('.step');
    for(var i=0;i<steps.length;i++){
      var idx=parseInt(steps[i].getAttribute('data-i'),10);
      steps[i].className='step'+(idx===currentStep?' active':'')+(idx<currentStep?' done':'')+((idx>currentStep && idx<=maxStep)?' reach':'');
      steps[i].disabled=idx>maxStep;
      if(idx===currentStep) steps[i].setAttribute('aria-current','step'); else steps[i].removeAttribute('aria-current');
      steps[i].querySelector('.step-dot').innerHTML=(idx<currentStep)?'✓':(idx+1);
    }
  }

  // ── 초기 로드 ──
  function loadInit(){
    setLoading(true,'성취기준 자료를 준비하는 중…');
    google.script.run.withSuccessHandler(onInit)
      .withFailureHandler(function(err){ setLoading(false); toast('초기 데이터를 불러오지 못했습니다: '+err.message, true); })
      .getInitData();
  }
  function onInit(data){
    initData=data;
    var opts='<option value="">학년군 선택</option>';
    for(var i=0;i<data.gradeBands.length;i++) opts+='<option value="'+esc(data.gradeBands[i])+'">'+esc(data.gradeBands[i])+'</option>';
    el.bandSel.innerHTML=opts; el.bandSel.disabled=false; setLoading(false);
    migrateOldSnap_();
    maybeOfferRestore_(); document.getElementById('welcomeResume').hidden=!loadSnapshot_();
  }

  // ── 이벤트 ──
  function bindEvents(){
    el.bandSel.addEventListener('change', onBandChange);
    el.subjSel.addEventListener('change', onSubjectChange);
    el.areaSel.addEventListener('change', renderList);
    el.subjDetailSel.addEventListener('change', onSubjDetailChange); // [v2.5] 과목 필터
    el.unitSel.addEventListener('change', onUnitChange);
    el.basket.addEventListener('click', function(e){ var t=e.target; if(t && t.classList && t.classList.contains('bk-x')){ delete selectedByCode[t.getAttribute('data-code')]; renderBasket_(); renderList(); updateCount(); } });
    el.nextBtn.addEventListener('click', goNext);
    el.backBtn.addEventListener('click', function(){ goToStep(currentStep-1); });
    el.phNext.addEventListener('click', function(){ goToStep(currentStep+1); });
    el.conceptPrev.addEventListener('click', goConceptPrev);
    el.conceptNext.addEventListener('click', goConceptNext);
    el.generalPrev.addEventListener('click', function(){ goToStep(1); });
    el.generalNext.addEventListener('click', goGeneralNext);
    el.questionsPrev.addEventListener('click', function(){ goToStep(2); });
    el.questionsNext.addEventListener('click', goQuestionsNext);
    el.graspsPrev.addEventListener('click', goGraspsPrev);
    el.graspsNext.addEventListener('click', goGraspsNext);
    el.flowPrev.addEventListener('click', goFlowPrev);
    el.flowNext.addEventListener('click', goFlowNext);
    el.stPrev.addEventListener('click', function(){ goToStep(5); });
    el.stNext.addEventListener('click', goStNext);
    el.rvPrev.addEventListener('click', goRvPrev);
    el.rvNext.addEventListener('click', goRvNext);
    document.getElementById('summaryToggle').addEventListener('click', toggleSummary);
    document.getElementById('restoreYes').addEventListener('click', restoreLocal_);
    document.getElementById('restoreNo').addEventListener('click', function(){ newUnit_(); hide(document.getElementById('restoreBar')); });
    document.getElementById('archiveBtn').addEventListener('click', openArchive_);
    document.getElementById('arcClose').addEventListener('click', function(){ hide(document.getElementById('arcOverlay')); });
    document.getElementById('arcNew').addEventListener('click', newUnit_);
    document.getElementById('arcBody').addEventListener('click', function(e){
      var o=closestClass(e.target,'arc-open'); if(o){ switchUnit_(o.getAttribute('data-id')); return; }
      var dl=closestClass(e.target,'arc-del'); if(dl){ deleteUnit_(dl.getAttribute('data-id')); return; }
    });
    document.getElementById('themeBtn').addEventListener('click', function(){ renderTheme_(); show(document.getElementById('thmOverlay')); });
    document.getElementById('thmClose').addEventListener('click', function(){ hide(document.getElementById('thmOverlay')); });
    document.getElementById('thmBody').addEventListener('click', function(e){
      var it=closestClass(e.target,'thm-item');
      if(it){ applyTheme_(it.getAttribute('data-id')); renderTheme_(); }
    });
    document.getElementById('keyBtn').addEventListener('click', openKey_);
    document.getElementById('keyClose').addEventListener('click', function(){ hide(document.getElementById('keyOverlay')); });
    document.getElementById('keyBody').addEventListener('click', function(e){
      if(e.target.id==='keySave'){ doSaveKey(); return; }
      if(e.target.id==='keyDel'){ doDelKey(); return; }
      if(e.target.id==='modelSave'){doSaveModel_();return;}
    });
    applyTheme_(currentThemeId_());
    window.addEventListener('cbil-ai-state',function(e){updateAiStatus_(e.detail);});
    window.addEventListener('storage',function(){refreshAiStatus_();});
    refreshAiStatus_();

    el.stepper.addEventListener('click', function(e){
      var st=closestClass(e.target,'step'); if(!st) return;
      var idx=parseInt(st.getAttribute('data-i'),10);
      if(idx===currentStep || idx>maxStep) return;
      if(leaveGuard_()) return;
      if(idx<currentStep){ goToStep(idx); return; }
      var bad=firstInvalidStep_(idx);
      if(bad!==null && bad<idx){
        toast('이전 단계가 바뀌어 「'+STEPS[bad].label+'」 단계를 먼저 확정해야 해요. 그 단계로 이동합니다.', true);
        goToStep(bad); return;
      }
      goToStep(idx);
    });

    // 성취기준 목록 (step 0)
    el.list.addEventListener('change', function(e){
      var cb=e.target;
      if(cb && cb.classList && cb.classList.contains('std-check')) applyCheck(cb.getAttribute('data-code'), cb.checked);
    });
    el.list.addEventListener('click', function(e){
      var toggle=closestClass(e.target,'std-levels-toggle');
      if(toggle){ var row=closestClass(toggle,'std'); var lv=row.querySelector('.std-levels'); var open=lv.style.display!=='none';
        lv.style.display=open?'none':'block'; toggle.textContent=open?'성취수준 보기':'성취수준 접기'; return; }
      if(e.target.classList && e.target.classList.contains('std-check')) return;
      var r=closestClass(e.target,'std');
      if(r){ var box=r.querySelector('.std-check'); box.checked=!box.checked; applyCheck(box.getAttribute('data-code'), box.checked); }
    });

    // 개념 추출 본문 (옵션 카드: 렌즈·단원명 공용)
    el.conceptBody.addEventListener('click', function(e){
      if(closestClass(e.target,'lens-regen')){ lensCandidates=null; lensSelection=[]; renderLens(); return; }
      if(closestClass(e.target,'title-regen')){ titleCandidates=null; titleSelection=null; renderTitles(); return; }
      if(closestClass(e.target,'idea-regen')){ coreIdeaCandidates=null; coreIdeaSelection=null; renderCoreIdeas(); return; }
      if(closestClass(e.target,'strand-regen')){
        strandCandidates=null;
        var keep={}; for(var ki=0;ki<customStrands.length;ki++){ if(strandSel[customStrands[ki].name]) keep[customStrands[ki].name]=true; }
        strandSel=keep;
        renderStrands(); return;
      }
      if(e.target.id==='strandAddBtn'){ addCustomStrand(); return; }
      if(closestClass(e.target,'precon-regen')){
        preconCandidates=null;
        var keep2={}; for(var pi=0;pi<customPrecons.length;pi++){ if(preconSel[customPrecons[pi].name]) keep2[customPrecons[pi].name]=true; }
        preconSel=keep2;
        renderPrecons(); return;
      }
      if(e.target.id==='preconAddBtn'){ addCustomPrecon(); return; }
      if(closestClass(e.target,'kw-regen')){ kwCandidates=null; renderKw(); return; }
      if(e.target.id && e.target.id.indexOf('kwAdd_')===0){ addCustomKw(e.target.getAttribute('data-strand')); return; }
      if(e.target.id==='lensCustomInput' || e.target.id==='titleCustomInput' || e.target.id==='ideaCustomInput' || e.target.id==='strandCustomInput' || e.target.id==='preconCustomInput' || (e.target.id && e.target.id.indexOf('kwInput_')===0)) return;
      if(closestClass(e.target,'lens-custom')){ selectLens('custom'); return; }
      if(closestClass(e.target,'title-custom')){ selectTitle('custom'); return; }
      if(closestClass(e.target,'idea-custom')){ selectCoreIdea('custom'); return; }
      if(closestClass(e.target,'strand-custom')){ var sfi=document.getElementById('strandCustomInput'); if(sfi) sfi.focus(); return; }
      if(closestClass(e.target,'precon-custom')){ var pfi=document.getElementById('preconCustomInput'); if(pfi) pfi.focus(); return; }
      var kgc=closestClass(e.target,'kw-custom'); if(kgc){ var kfi=document.getElementById('kwInput_'+strandIndex_(kgc.getAttribute('data-strand'))); if(kfi) kfi.focus(); return; }
      var lc=closestClass(e.target,'lens-card'); if(lc){ selectLens(parseInt(lc.getAttribute('data-i'),10)); return; }
      var tc=closestClass(e.target,'title-card'); if(tc){ selectTitle(parseInt(tc.getAttribute('data-i'),10)); return; }
      var ic=closestClass(e.target,'idea-card'); if(ic){ selectCoreIdea(parseInt(ic.getAttribute('data-i'),10)); return; }
      var sc=closestClass(e.target,'strand-card'); if(sc){ toggleStrand(sc); return; }
      var pc=closestClass(e.target,'precon-card'); if(pc){ togglePrecon(pc); return; }
      var kc2=closestClass(e.target,'kw-card'); if(kc2){ toggleKw(kc2); return; }
    });
    el.conceptBody.addEventListener('input', function(e){
      if(e.target.id==='lensCustomInput') onLensCustomInput_();
      if(e.target.id==='titleCustomInput') selectTitle('custom');
      if(e.target.id==='ideaCustomInput') selectCoreIdea('custom');
    });
    el.conceptBody.addEventListener('keydown', function(e){
      if(e.target.id==='strandCustomInput' && (e.key==='Enter' || e.keyCode===13)){ e.preventDefault(); addCustomStrand(); }
      if(e.target.id==='preconCustomInput' && (e.key==='Enter' || e.keyCode===13)){ e.preventDefault(); addCustomPrecon(); }
      if(e.target.id && e.target.id.indexOf('kwInput_')===0 && (e.key==='Enter' || e.keyCode===13)){ e.preventDefault(); addCustomKw(e.target.getAttribute('data-strand')); }
    });

    // 일반화(2단계) 본문
    el.generalBody.addEventListener('click', function(e){
      if(closestClass(e.target,'gen-regen')){
        genCandidates=null;
        var keepG={};
        for(var ck in customGens){ if(customGens.hasOwnProperty(ck)){ var ca=customGens[ck]; for(var gi=0;gi<ca.length;gi++){ var kk=kwKey_(ck,ca[gi].name); if(genSel[kk]) keepG[kk]=true; } } }
        genSel=keepG;
        renderGeneral(); return;
      }
      if(e.target.id && e.target.id.indexOf('genAdd_')===0){ addCustomGen(e.target.getAttribute('data-group')); return; }
      if(e.target.id && e.target.id.indexOf('genInput_')===0) return;
      var gcu=closestClass(e.target,'gen-custom'); if(gcu){ var gfi=document.getElementById('genInput_'+genGroupIndex_(gcu.getAttribute('data-group'))); if(gfi) gfi.focus(); return; }
      var gc=closestClass(e.target,'gen-card'); if(gc){ toggleGen(gc); return; }
    });
    el.generalBody.addEventListener('keydown', function(e){
      if(e.target.id && e.target.id.indexOf('genInput_')===0 && (e.key==='Enter' || e.keyCode===13)){ e.preventDefault(); addCustomGen(e.target.getAttribute('data-group')); }
    });

    // 탐구 질문(3단계) 본문
    el.questionsBody.addEventListener('click', function(e){
      if(closestClass(e.target,'q-regen')){
        qCandidates=null;
        var keepQ={};
        for(var ck in customQs){ if(customQs.hasOwnProperty(ck)){ var ca=customQs[ck]; for(var qi=0;qi<ca.length;qi++){ var kk=kwKey_(ck,ca[qi]); if(qSel[kk]) keepQ[kk]=true; } } }
        qSel=keepQ;
        renderQuestions(); return;
      }
      var ab=closestClass(e.target,'q-add-btn');
      if(ab){ addCustomQ(ab.getAttribute('data-group')); return; }
      if(e.target.classList && e.target.classList.contains('q-add-input')) return;
      var qc=closestClass(e.target,'q-card'); if(qc){ toggleQ(qc); return; }
    });
    el.questionsBody.addEventListener('keydown', function(e){
      if(e.target.classList && e.target.classList.contains('q-add-input') && (e.key==='Enter' || e.keyCode===13)){
        e.preventDefault(); addCustomQ(e.target.getAttribute('data-group'));
      }
    });

    // 수행평가(4단계) 본문
    el.graspsBody.addEventListener('click', function(e){
      if(closestClass(e.target,'af-btn')){ switchAssessFramework_(e.target.getAttribute('data-fw')); return; }
      if(closestClass(e.target,'rafts-regen')){
        raftsData=null; raftsScenarioIdx=null; raftsDraft=null; raftsDraftSource='';
        cpSel={}; customCps=[];
        renderRaftsScenarios(); return;
      }
      var rsc=closestClass(e.target,'rsc-card'); if(rsc){ selectRaftsScenario(parseInt(rsc.getAttribute('data-i'),10)); return; }
      if(closestClass(e.target,'grasps-regen')){
        graspsData=null; graspsScenarioIdx=null; graspsDraft=null; graspsDraftSource='';
        cpSel={}; customCps=[];
        renderGraspsScenarios(); return;
      }
      if(e.target.id==='cpAddBtn'){ addCustomCp(); return; }
      if(e.target.id==='cpAddInput') return;
      if(closestClass(e.target,'cp-custom')){ var cfi=document.getElementById('cpAddInput'); if(cfi) cfi.focus(); return; }
      var gsc=closestClass(e.target,'gsc-card'); if(gsc){ selectGraspsScenario(parseInt(gsc.getAttribute('data-i'),10)); return; }
      var cpc=closestClass(e.target,'cp-card'); if(cpc){ toggleCp(cpc); return; }
    });
    el.graspsBody.addEventListener('keydown', function(e){
      if(e.target.id==='cpAddInput' && (e.key==='Enter' || e.keyCode===13)){ e.preventDefault(); addCustomCp(); }
    });
    el.graspsBody.addEventListener('input', function(e){
      if(graspsDraft){
        if(e.target.id==='gsTitleInput'){ graspsDraft.title=e.target.value; updateGraspsNav(); return; }
        if(e.target.classList && e.target.classList.contains('g-edit')){
          graspsDraft[e.target.getAttribute('data-key')]=e.target.value; updateGraspsNav(); return;
        }
      }
      if(raftsDraft){
        if(e.target.id==='rfTitleInput'){ raftsDraft.title=e.target.value; updateGraspsNav(); return; }
        if(e.target.classList && e.target.classList.contains('r-edit')){
          raftsDraft[e.target.getAttribute('data-key')]=e.target.value; updateGraspsNav(); return;
        }
        if(e.target.classList && e.target.classList.contains('r-task')){
          raftsDraft.task=e.target.value; updateGraspsNav(); return;
        }
        if(e.target.classList && e.target.classList.contains('r-rubric')){
          var ri=parseInt(e.target.getAttribute('data-ri'),10), rk=e.target.getAttribute('data-rk');
          if(raftsDraft.rubric && raftsDraft.rubric[ri]){ raftsDraft.rubric[ri][rk]=e.target.value; updateGraspsNav(); }
          return;
        }
      }
    });

    // 수업 흐름(5단계) 본문
    el.flowBody.addEventListener('click', function(e){
      var ftab=closestClass(e.target,'fl-tab');
      if(ftab){
        flowTab=parseInt(ftab.getAttribute('data-si'),10)||0;
        if(flowCandidates.hasOwnProperty(fKey_(flowTab,FPHASES[0].key))) renderFlowCards();
        else fetchFlowStrand_(flowTab);
        return;
      }
      if(e.target.id==='flFetchBtn'){ fetchFlowStrand_(flowTab); return; }
      if(closestClass(e.target,'fl-regen')){
        var keepF={};
        for(var kk in flowSel){ if(flowSel.hasOwnProperty(kk) && kk.indexOf(flowTab+':')!==0) keepF[kk]=flowSel[kk]; }
        for(var t=0;t<FPHASES.length;t++){
          var key=fKey_(flowTab,FPHASES[t].key), arr=customFlow[key]||[];
          delete flowCandidates[key];
          for(var fi=0;fi<arr.length;fi++){ if(flowSel[key] && flowSel[key][arr[fi].name]){ if(!keepF[key]) keepF[key]={}; keepF[key][arr[fi].name]=true; } }
        }
        flowSel=keepF;
        fetchFlowStrand_(flowTab); return;
      }
      var fab=closestClass(e.target,'fl-add-btn');
      if(fab){ addCustomFl(parseInt(fab.getAttribute('data-si'),10), fab.getAttribute('data-phase')); return; }
      if(e.target.classList && e.target.classList.contains('fl-add-input')) return;
      var sqg=closestClass(e.target,'seq-gap');
      if(sqg){ seqInsertAt=parseInt(sqg.getAttribute('data-pos'),10); renderFlowSeq(); return; }
      var sqc=closestClass(e.target,'seq-chip');
      if(sqc){
        var si=parseInt(sqc.getAttribute('data-i'),10);
        if(flowSeq && si>=0 && si<flowSeq.length){
          flowSeq.splice(si,1);
          if(seqInsertAt!==null && seqInsertAt>si) seqInsertAt--;
          renderFlowSeq();
        }
        return;
      }
      var sst=closestClass(e.target,'seq-strand');
      if(sst){ seqStrand=parseInt(sst.getAttribute('data-si'),10)||0; renderFlowSeq(); return; }
      var sqa=closestClass(e.target,'seq-add');
      if(sqa){
        var addKey=sqa.getAttribute('data-key');
        if(!flowComboHasSel_(addKey)){ toast('이 스트랜드의 이 단계에는 고른 활동이 없어요. 1/2에서 먼저 활동을 골라 주세요.', true); return; }
        if(!flowSeq) flowSeq=[];
        var cap=FPHASES.length*flowStrands_().length+14; if(cap>60) cap=60;
        if(flowSeq.length>=cap){ toast('전개 순서는 '+cap+'개까지만 담을 수 있어요.', true); return; }
        var ip=(seqInsertAt===null || seqInsertAt<0 || seqInsertAt>flowSeq.length)?flowSeq.length:seqInsertAt;
        flowSeq.splice(ip,0,addKey);
        seqInsertAt=ip+1;
        renderFlowSeq(); return;
      }
      if(e.target.id==='seqDefaultBtn'){ flowSeq=defaultFlowSeq_(); seqInsertAt=flowSeq.length; renderFlowSeq(); return; }
      if(e.target.id==='seqClearBtn'){ flowSeq=[]; seqInsertAt=0; renderFlowSeq(); return; }
      var fc=closestClass(e.target,'fl-card'); if(fc){ toggleFl(fc); return; }
    });
    el.flowBody.addEventListener('keydown', function(e){
      if(e.target.classList && e.target.classList.contains('fl-add-input') && (e.key==='Enter' || e.keyCode===13)){
        e.preventDefault(); addCustomFl(parseInt(e.target.getAttribute('data-si'),10), e.target.getAttribute('data-phase'));
      }
    });

    // 활동 전략(6단계) 본문
    el.stBody.addEventListener('click', function(e){
      if(closestClass(e.target,'st-regen')){
        stCandidates=null;
        var keepS={};
        for(var gk in customSt){ if(customSt.hasOwnProperty(gk)){ var ca=customSt[gk]; for(var ci=0;ci<ca.length;ci++){ var kk=kwKey_(gk,ca[ci].name); if(stSel[kk]) keepS[kk]=true; } } }
        stSel=keepS;
        renderStrategy(); return;
      }
      var sexp=closestClass(e.target,'st-expand');
      if(sexp){ var ph=sexp.getAttribute('data-phase'); stExpanded[ph]=!stExpanded[ph]; renderStrategyCards(); return; }
      var sab=closestClass(e.target,'st-add-btn');
      if(sab){ addCustomSt(sab.getAttribute('data-group')); return; }
      if(e.target.classList && e.target.classList.contains('st-add-input')) return;
      var sc=closestClass(e.target,'st-card'); if(sc){ toggleSt(sc); return; }
    });
    el.stBody.addEventListener('keydown', function(e){
      if(e.target.classList && e.target.classList.contains('st-add-input') && (e.key==='Enter' || e.keyCode===13)){
        e.preventDefault(); addCustomSt(e.target.getAttribute('data-group'));
      }
    });

    // 검토·완성(7단계) 본문
    el.rvBody.addEventListener('click', function(e){
      if(closestClass(e.target,'rv-regen')){
        rvData=null; renderReview(); return;
      }
      if(e.target.id==='exportDocsBtn'){ doExportDocs(); return; }
      if(e.target.id==='exportPdfBtn'){ doExportPdf(); return; }
      var cj=closestClass(e.target,'chk-jump');
      if(cj){ goToStep(parseInt(cj.getAttribute('data-step'),10)); return; }
      var oc=closestClass(e.target,'ov-card');
      if(oc){ selectOv(parseInt(oc.getAttribute('data-i'),10)); return; }
    });
    el.rvBody.addEventListener('input', function(e){
      if(e.target.id==='ovDraftTa'){ ovDraft=e.target.value; updateRvNav(); }
      if(e.target.classList && e.target.classList.contains('refl-ta')){ reflectAns[e.target.getAttribute('data-i')]=e.target.value; saveLocal_(); }
    });
  }

  // ── STEP 0 ──
  // 통합교과(1~2학년군): 바·슬·즐 교과를 화면에서 하나의 「통합교과」로 묶는다.
  var TONGHAP_SUBJECTS=['바른 생활','슬기로운 생활','즐거운 생활'];
  function isTonghapSubjectName_(s){ for(var i=0;i<TONGHAP_SUBJECTS.length;i++){ if(s===TONGHAP_SUBJECTS[i]) return true; } return false; }
  function subjectsForBand_(band){
    var subs=(initData&&initData.subjectsByBand[band])||[]; var out=[], added=false;
    for(var i=0;i<subs.length;i++){
      if(isTonghapSubjectName_(subs[i])){ if(!added){ out.push('통합교과'); added=true; } }
      else out.push(subs[i]);
    }
    return out;
  }
  function onBandChange(){
    var band=el.bandSel.value; selectedByCode={}; tonghapUnit=null;
    el.subjSel.innerHTML='<option value="">교과 선택</option>'; el.subjSel.disabled=!band;
    hide(el.areaWrap); hide(el.unitWrap); hide(el.tonghapInfo); hide(el.listWrap); allStandards=[];
    hide(el.subjDetailWrap); el.subjDetailSel.innerHTML='<option value="">전체 과목</option>'; // [v2.5]
    renderBasket_(); // 학년군을 바꾸면 바구니를 비운다(새 설계)
    if(!band) return;
    var subs=subjectsForBand_(band); var opts='<option value="">교과 선택</option>';
    for(var i=0;i<subs.length;i++) opts+='<option value="'+esc(subs[i])+'">'+esc(subs[i])+'</option>';
    el.subjSel.innerHTML=opts;
  }
  function onSubjectChange(){
    var band=el.bandSel.value, subj=el.subjSel.value;
    hide(el.areaWrap); hide(el.unitWrap); hide(el.tonghapInfo); hide(el.listWrap); allStandards=[];
    hide(el.subjDetailWrap); el.subjDetailSel.innerHTML='<option value="">전체 과목</option>'; // [v2.5]
    // 교과를 바꿔도 바구니는 유지(교과 융합). tonghapUnit도 유지 → 통합교과로 돌아오면 그 단원을 다시 보여줌.
    if(!band||!subj){ renderBasket_(); return; }
    if(subj==='통합교과'){ el.areaSel.value=''; enterTonghap_(); return; }
    setLoading(true, subj+' 성취기준을 불러오는 중…');
    google.script.run.withSuccessHandler(onStandards)
      .withFailureHandler(function(err){ setLoading(false); toast('성취기준을 불러오지 못했습니다: '+err.message, true); })
      .getStandards(band, subj);
  }
  // 통합교과: 단원(주제) 드롭다운 흐름 (단원 = 바·슬·즐 3개 묶음)
  function enterTonghap_(){
    if(tonghapData){ fillUnitSelect_(); return; }
    setLoading(true,'통합교과 단원을 불러오는 중…');
    google.script.run.withSuccessHandler(function(data){ tonghapData=data||{units:[]}; setLoading(false); fillUnitSelect_(); })
      .withFailureHandler(function(err){ setLoading(false); toast('통합교과 단원을 불러오지 못했습니다: '+err.message, true); })
      .getTonghapData();
  }
  function fillUnitSelect_(){
    var units=(tonghapData&&tonghapData.units)||[]; var groups={}, gorder=[];
    for(var i=0;i<units.length;i++){
      var u=units[i]; var g=u.grade+'학년 '+u.term+'학기';
      if(!groups[g]){ groups[g]=[]; gorder.push(g); } groups[g].push(u);
    }
    var html='<option value="">단원(주제) 선택</option>';
    for(var k=0;k<gorder.length;k++){
      html+='<optgroup label="'+esc(gorder[k])+'">'; var arr=groups[gorder[k]];
      for(var j=0;j<arr.length;j++){
        var u2=arr[j]; var lbl=u2.unit+(u2.month?(' ('+u2.month+'월'+(u2.fix?' '+u2.fix:'')+')'):'');
        html+='<option value="'+esc(u2.unit)+'">'+esc(lbl)+'</option>';
      }
      html+='</optgroup>';
    }
    el.unitSel.innerHTML=html; show(el.unitWrap);
    // 이미 고른 단원이 있으면(다른 교과 갔다 돌아온 경우) 그 단원을 다시 표시 — 바구니는 그대로
    if(tonghapUnit){ el.unitSel.value=tonghapUnit.unit; showTonghapUnitView_(tonghapUnit); renderList(); }
    renderBasket_();
  }
  function findTonghapUnit_(name){
    var units=(tonghapData&&tonghapData.units)||[];
    for(var i=0;i<units.length;i++){ if(units[i].unit===name) return units[i]; }
    return null;
  }
  // 단원의 성취기준을 출처 꼬리표와 함께 목록(allStandards)에 올린다. 바구니는 건드리지 않음.
  function showTonghapUnitView_(u){
    allStandards=[];
    for(var j=0;j<u.standards.length;j++){
      var s=u.standards[j];
      s.subject='통합교과'; s.unit=u.unit; s.gradeBand=el.bandSel.value; s.area=u.area;
      allStandards.push(s);
    }
    renderTonghapInfo_(u); show(el.listWrap);
  }
  function onUnitChange(){
    var name=el.unitSel.value;
    if(!name){ tonghapUnit=null; hide(el.listWrap); hide(el.tonghapInfo); renderBasket_(); updateCount(); return; }
    var u=findTonghapUnit_(name);
    if(!u){ tonghapUnit=null; hide(el.listWrap); hide(el.tonghapInfo); renderBasket_(); updateCount(); return; }
    selectedByCode={}; tonghapUnit=u;          // 단원 바꾸기 = 새 설계 → 바구니 비우고 이 단원으로
    showTonghapUnitView_(u);                    // 목록·정보 표시(+출처 꼬리표)
    for(var j=0;j<allStandards.length;j++) selectedByCode[allStandards[j].code]=allStandards[j]; // 기본 전체 담기
    renderList(); renderBasket_();
  }
  // 선택 바구니: 교과·단원을 넘나들며 고른 성취기준을 출처별로 모아 보여주고 ✕로 뺀다.
  function renderBasket_(){
    if(!el.basket) return;
    var arr=selectedList();
    var cnt=document.getElementById('basketCount'); if(cnt) cnt.textContent=arr.length;
    if(!arr.length){ el.basket.innerHTML=''; hide(el.basketWrap); return; }
    var groups={}, order=[];
    for(var i=0;i<arr.length;i++){
      var s=arr[i];
      var label=s.subject?(s.unit?(s.subject+' · '+s.unit):s.subject):'기타';
      if(!groups[label]){ groups[label]=[]; order.push(label); }
      groups[label].push(s);
    }
    var itemS='display:flex;align-items:flex-start;gap:8px;padding:6px 0';
    var codeS='flex:0 0 auto;font-weight:600;color:var(--accent);font-size:13px;min-width:70px';
    var stmtS='flex:1 1 auto;font-size:13px;color:var(--ink);line-height:1.45';
    var xS='flex:0 0 auto;border:none;background:none;color:var(--ink-soft);font-size:15px;cursor:pointer;padding:0 2px;line-height:1.3';
    var glabelS='font-size:12px;font-weight:600;color:var(--ink-soft);margin:10px 0 2px';
    var html='';
    for(var k=0;k<order.length;k++){
      html+='<div style="'+glabelS+'">'+esc(order[k])+'</div>';
      var g=groups[order[k]];
      for(var j=0;j<g.length;j++){
        html+='<div style="'+itemS+'"><span style="'+codeS+'">'+esc(g[j].code)+'</span>'
          +'<span style="'+stmtS+'">'+esc(g[j].statement)+'</span>'
          +'<button type="button" class="bk-x" data-code="'+esc(g[j].code)+'" title="빼기" style="'+xS+'">✕</button></div>';
      }
    }
    el.basket.innerHTML=html; show(el.basketWrap);
  }
  function renderTonghapInfo_(u){
    if(!u || !el.tonghapInfo){ if(el.tonghapInfo) hide(el.tonghapInfo); return; }
    var box='border:1px solid var(--line);background:var(--surface);border-radius:10px;padding:10px 12px;margin:10px 0 4px;font-size:13px;line-height:1.55;color:var(--ink)';
    var row='display:flex;gap:8px;margin:2px 0';
    var key='flex:0 0 80px;color:var(--ink-soft);font-weight:600';
    var note='margin-top:6px;color:var(--ink-soft);font-size:12px';
    el.tonghapInfo.setAttribute('style', box);
    el.tonghapInfo.innerHTML=
       '<div style="'+row+'"><span style="'+key+'">영역</span><span>'+esc(u.area||'')+'</span></div>'
     + '<div style="'+row+'"><span style="'+key+'">핵심 아이디어</span><span>'+esc(u.bigIdea||'')+'</span></div>'
     + '<div style="'+note+'">이 단원은 바·슬·즐 성취기준을 하나의 주제로 통합합니다. 세 가지가 기본으로 선택돼 있어요.</div>';
  }
  function onStandards(list){
    allStandards=list||[]; setLoading(false);
    buildSubjDetailOptions_();   // [v2.5] 「과목」 값이 있을 때만 과목 드롭다운 표시
    rebuildAreaOptions_();       // [v2.5] 영역 목록은 현재 과목 필터 기준으로 구성
    show(el.areaWrap); show(el.listWrap); renderList(); renderBasket_();
  }
  // [v2.5] 과목 드롭다운 채우기 — subjectDetail 값이 하나도 없으면(초등 등) 숨긴 채 둔다
  function buildSubjDetailOptions_(){
    var seen={}, names=[], i;
    for(i=0;i<allStandards.length;i++){ var d=allStandards[i].subjectDetail||''; if(d && !seen[d]){ seen[d]=true; names.push(d); } }
    if(!names.length){ hide(el.subjDetailWrap); el.subjDetailSel.innerHTML='<option value="">전체 과목</option>'; return; }
    names.sort();
    var opts='<option value="">전체 과목</option>';
    for(i=0;i<names.length;i++) opts+='<option value="'+esc(names[i])+'">'+esc(names[i])+'</option>';
    el.subjDetailSel.innerHTML=opts; el.subjDetailSel.value='';
    show(el.subjDetailWrap);
  }
  // [v2.5] 현재 과목 필터를 통과한 성취기준 부분집합
  function detailFiltered_(){
    var v=el.subjDetailSel?el.subjDetailSel.value:'';
    if(!v) return allStandards;
    var out=[]; for(var i=0;i<allStandards.length;i++){ if((allStandards[i].subjectDetail||'')===v) out.push(allStandards[i]); }
    return out;
  }
  // [v2.5] 영역 드롭다운을 과목 필터 기준으로 다시 구성(가능하면 기존 선택 유지)
  function rebuildAreaOptions_(){
    var base=detailFiltered_(); var seen={}, areas=[], i;
    for(i=0;i<base.length;i++){ var a=base[i].area; if(a && !seen[a]){ seen[a]=true; areas.push(a); } }
    var opts='<option value="">전체 영역</option>';
    for(i=0;i<areas.length;i++) opts+='<option value="'+esc(areas[i])+'">'+esc(areas[i])+'</option>';
    var keep=el.areaSel.value;
    el.areaSel.innerHTML=opts;
    el.areaSel.value=keep;
    if(el.areaSel.value!==keep) el.areaSel.value='';
  }
  // [v2.5] 과목 변경 → 영역 목록 갱신 + 목록 다시 그림 (선택·바구니는 코드 기준이라 유지됨)
  function onSubjDetailChange(){ rebuildAreaOptions_(); renderList(); }
  function renderList(){
    var areaFilter=el.areaSel.value; var html='', n=0;
    var search=document.getElementById('standardSearch').value.trim().toLowerCase(), only=document.getElementById('selectedOnly').checked;
    var sdFilter=el.subjDetailSel?el.subjDetailSel.value:''; // [v2.5]
    for(var i=0;i<allStandards.length;i++){
      var s=allStandards[i];
      if(sdFilter && (s.subjectDetail||'')!==sdFilter) continue; // [v2.5] 과목 필터
      if(areaFilter && s.area!==areaFilter) continue;
      if(search && (s.code+' '+s.statement+' '+s.area).toLowerCase().indexOf(search)===-1) continue;
      if(only && !selectedByCode[s.code]) continue; n++;
      var on=!!selectedByCode[s.code];
      html+='<div class="std'+(on?' is-selected':'')+'" data-code="'+esc(s.code)+'">'
        +'<input type="checkbox" class="std-check" aria-label="'+esc(s.code+' '+s.statement)+'" data-code="'+esc(s.code)+'"'+(on?' checked':'')+'>'
        +'<div class="std-body"><div class="std-top"><span class="std-code">'+esc(s.code)+'</span>'
        +(s.subjectDetail?'<span class="std-area">'+esc(s.subjectDetail)+'</span>':'') // [v2.5] 과목 꼬리표
        +(s.area?'<span class="std-area">'+esc(s.area)+'</span>':'')+'</div>'
        +'<div class="std-statement">'+esc(s.statement)+'</div>'
        +'<button type="button" class="std-levels-toggle">성취수준 보기</button>'
        +'<div class="std-levels" style="display:none">'
        // [v2.5] 중·고 5단계(D 값 존재)면 A~E 라벨만, 초등 3단계면 기존 상·중·하 표기 유지
        +(s.levelD
          ? '<div class="lvl"><span class="lvl-tag a">A</span><span>'+esc(s.levelA)+'</span></div>'
           +'<div class="lvl"><span class="lvl-tag b">B</span><span>'+esc(s.levelB)+'</span></div>'
           +'<div class="lvl"><span class="lvl-tag c">C</span><span>'+esc(s.levelC)+'</span></div>'
           +'<div class="lvl"><span class="lvl-tag d">D</span><span>'+esc(s.levelD)+'</span></div>'
           +(s.levelE?'<div class="lvl"><span class="lvl-tag e">E</span><span>'+esc(s.levelE)+'</span></div>':'')
          : '<div class="lvl"><span class="lvl-tag a">A 상</span><span>'+esc(s.levelA)+'</span></div>'
           +'<div class="lvl"><span class="lvl-tag b">B 중</span><span>'+esc(s.levelB)+'</span></div>'
           +'<div class="lvl"><span class="lvl-tag c">C 하</span><span>'+esc(s.levelC)+'</span></div>')
        +'</div></div></div>';
    }
    el.list.innerHTML=(n===0)?'<div class="empty">표시할 성취기준이 없습니다.</div>':html; updateCount();
  }
  function applyCheck(code, on){
    if(on){ var found=null; for(var i=0;i<allStandards.length;i++){ if(allStandards[i].code===code){ found=allStandards[i]; break; } } if(found) selectedByCode[code]=found; }
    else delete selectedByCode[code];
    var rows=el.list.querySelectorAll('.std');
    for(var r=0;r<rows.length;r++){ if(rows[r].getAttribute('data-code')===code){ rows[r].className='std'+(on?' is-selected':''); break; } }
    updateCount(); renderBasket_(); saveLocal_();
  }
  function selectedList(){ var arr=[]; for(var k in selectedByCode){ if(selectedByCode.hasOwnProperty(k)) arr.push(selectedByCode[k]); } return arr; }
  function updateCount(){ var c=selectedList().length; el.count.textContent=c+'개 선택됨'; el.nextBtn.disabled=(c===0); }
  function goNext(){
    var sel=selectedList();
    if(!sel.length){ toast('성취기준을 1개 이상 선택하세요.', true); return; }
    designState.gradeBand=el.bandSel.value;
    // 선택한 성취기준의 출처로 교과 표기를 만든다(교과 융합 지원)
    var labels=[], seen={}, tUnit=null;
    for(var i=0;i<sel.length;i++){
      var s=sel[i];
      var lab=s.subject?(s.unit?(s.subject+' · '+s.unit):s.subject):'';
      if(lab && !seen[lab]){ seen[lab]=true; labels.push(lab); }
      if(s.subject==='통합교과' && s.unit && !tUnit) tUnit=s;
    }
    designState.subject = (labels.length<=1) ? (labels.length?labels[0]:el.subjSel.value) : ('교과 융합 · '+labels.join(' + '));
    designState.tonghap = tUnit ? { unit:tUnit.unit, area:tUnit.area||'' } : null;
    designState.selectedStandards=sel;
    conceptMini=0;
    goToStep(1);
  }

  // ── 네비게이션 ──
  function goToStep(n){
    enterWorkspace_(); clearRequestError_();
    if(n<0 || n>=STEPS.length) return;
    currentStep=n; if(n>maxStep) maxStep=n;
    updateStepper(); renderPanel(); window.scrollTo(0,0); saveLocal_();
  }
  function j_(x){ try{ return JSON.stringify(x); }catch(err){ return ''; } }
  function anyPhase_(obj){
    if(!obj || !obj.byStrand) return false;
    for(var b=0;b<obj.byStrand.length;b++){
      for(var i=0;i<FPHASES.length;i++){ var a=obj.byStrand[b][FPHASES[i].key]; if(a && a.length) return true; }
    }
    return false;
  }
  // 떠나는 단계에 "확정하지 않은 변경"이 있는지(확정본과 현재 화면 선택의 차이)
  function stepDirty_(s){
    if(s===2) return designState.generalizations.length>0 && j_(selectedGens_())!==j_(designState.generalizations);
    if(s===3) return !!designState.questions && j_(selectedQs_())!==j_(designState.questions);
    if(s===4){ var _ao=assessObj_(); return !!_ao && graspsMini===2 && j_(selectedCps_())!==j_(_ao.checkpoints||[]); }
    if(s===5){
      if(flowMini===0) return anyPhase_(designState.flow) && j_(selectedFlow_())!==j_(designState.flow);
      return !!(designState.flowSequence && designState.flowSequence.length) && !!flowSeq && j_(flowSeq)!==j_(designState.flowSequence);
    }
    if(s===6) return flowComplete_(designState.strategies) && j_(selectedSt_())!==j_({common:designState.strategies,overrides:designState.strategyOverrides||{}});
    return false;
  }
  function leaveGuard_(){
    if(!stepDirty_(currentStep)) return false;
    return !window.confirm('확정하지 않은 변경이 있어요.\n저장하지 않고 이동할까요? (이동하면 마지막 확정본이 유지됩니다)');
  }
  // 앞으로 점프할 때, 목적지까지의 단계들이 여전히 유효한지 검사 → 첫 무효 단계 반환
  function firstInvalidStep_(target){
    if(target>=2 && (conceptBasis!==standardsSig_() || !lensList_().length || !designState.concept.title || !designState.concept.coreIdea)) return 1;
    if(target>=3 && (genBasis!==genBasisStr_() || !designState.generalizations.length)) return 2;
    if(target>=4 && (qBasis!==qBasisStr_() || !designState.questions)) return 3;
    if(target>=5){ var _ab=(assessFw_()==='rafts')?raftsBasis:graspsBasis; if(_ab!==graspsBasisStr_() || !assessObj_()) return 4; }
    if(target>=6 && (flowBasis!==flowBasisStr_() || !flowUnitComplete_(designState.flow||{}) || !(designState.flowSequence && designState.flowSequence.length))) return 5;
    if(target>=7 && (stBasis!==stBasisStr_() || !flowComplete_(designState.strategies||{}))) return 6;
    return null;
  }
  // 확정 후 스마트 복귀: 보완하러 돌아온 경우, 유효한 가장 먼 단계(보통 검토·완성)로 되돌아간다
  function confirmAdvance_(next){
    if(maxStep>next){
      var bad=firstInvalidStep_(maxStep);
      if(bad===null || bad>=maxStep){
        toast('변경이 반영되었습니다. 「'+STEPS[maxStep].label+'」 단계로 돌아갑니다.');
        goToStep(maxStep); return;
      }
      if(bad===next){
        toast('변경의 영향으로 「'+STEPS[next].label+'」 단계를 다시 확정해야 해요. 확정하면 「'+STEPS[maxStep].label+'」 단계로 자동 복귀합니다.');
        goToStep(next); return;
      }
      toast('이전 변경으로 「'+STEPS[bad].label+'」 단계를 다시 확정해야 해요. 그 단계로 이동합니다.');
      goToStep(bad); return;
    }
    goToStep(next);
  }
  function renderPanel(){
    if(currentStep===0){ el.layout.classList.add('no-summary'); hide(el.summaryAside); }
    else { el.layout.classList.remove('no-summary'); show(el.summaryAside); renderSummary(); }
    var pStd=document.getElementById('panel-standards'), pCon=document.getElementById('panel-concept'), pGen=document.getElementById('panel-general'), pQst=document.getElementById('panel-questions'), pGrp=document.getElementById('panel-grasps'), pFlw=document.getElementById('panel-flow'), pStr=document.getElementById('panel-strategy'), pRev=document.getElementById('panel-review'), pPh=document.getElementById('panel-placeholder');
    hide(pStd); hide(pCon); hide(pGen); hide(pQst); hide(pGrp); hide(pFlw); hide(pStr); hide(pRev); hide(pPh);
    if(currentStep===0){ show(pStd); return; }
    if(currentStep===1){ show(pCon); renderConcept(); return; }
    if(currentStep===2){ show(pGen); renderGeneral(); return; }
    if(currentStep===3){ show(pQst); renderQuestions(); return; }
    if(currentStep===4){ show(pGrp); renderGrasps(); return; }
    if(currentStep===5){ show(pFlw); renderFlow(); return; }
    if(currentStep===6){ show(pStr); renderStrategy(); return; }
    if(currentStep===7){ show(pRev); renderReview(); return; }
    show(pPh);
    document.getElementById('ph-title').textContent=currentStep+'단계 · '+STEPS[currentStep].label;
    el.phNext.disabled=(currentStep>=STEPS.length-1);
  }

  // ── 개념 추출 (STEP 1) 공통 ──
  function renderConcept(){
    document.getElementById('conceptProgress').textContent='개념 추출 · '+(conceptMini+1)+'/'+CONCEPT_MINI.length+' · '+CONCEPT_MINI[conceptMini];
    if(conceptMini===0) renderLens();
    else if(conceptMini===1) renderTitles();
    else if(conceptMini===2) renderCoreIdeas();
    else if(conceptMini===3) renderStrands();
    else if(conceptMini===4) renderKw();
    else if(conceptMini===5) renderPrecons();
    else renderConceptPlaceholder(conceptMini);
  }
  function conceptContext_(){
    var stds=[]; for(var i=0;i<designState.selectedStandards.length;i++){ var s=designState.selectedStandards[i]; stds.push({code:s.code, statement:s.statement, subject:(s.subject||'')+(s.unit?(' · '+s.unit):'')}); }
    return { gradeBand:designState.gradeBand, subject:designState.subject, standards:stds, teachingContext:Object.assign({},designState.teachingContext||{},{rubricFocus:rubricFocus_()}) };
  }
  function conceptContextWithLens_(){
    var ctx=conceptContext_();
    ctx.lens={ name:lensName_() };
    return ctx;
  }
  function conceptContextFull_(){
    var ctx=conceptContextWithLens_();
    ctx.title=designState.concept.title?designState.concept.title.title:'';
    return ctx;
  }
  function conceptContextAll_(){
    var ctx=conceptContextFull_();
    ctx.coreIdea=designState.concept.coreIdea?designState.concept.coreIdea.statement:'';
    return ctx;
  }
  function conceptContextWithStrands_(){
    var ctx=conceptContextAll_();
    var names=[]; for(var i=0;i<designState.concept.strands.length;i++) names.push(designState.concept.strands[i].name);
    ctx.strands=names;
    ctx.strandConcepts=designState.concept.strandConcepts||{};
    return ctx;
  }
  function fullContext_(){
    var ctx=conceptContextWithStrands_();
    var ps=[]; for(var i=0;i<designState.concept.preconceptions.length;i++) ps.push(designState.concept.preconceptions[i].name);
    ctx.preconceptions=ps;
    return ctx;
  }
  function contextWithGens_(){
    var ctx=fullContext_();
    var gs=[], gd=[];
    for(var i=0;i<designState.generalizations.length;i++){
      var g=designState.generalizations[i];
      gs.push(g.name);
      gd.push({ statement:g.name, strand:g.strand||'' });
    }
    ctx.generalizations=gs;
    ctx.generalizationsDetailed=gd;
    return ctx;
  }
  function gensSig_(){ var names=[]; for(var i=0;i<designState.generalizations.length;i++){ var g=designState.generalizations[i]; names.push((g.strand||'')+'@'+g.name); } return names.join('|'); }
  function graspsSig_(){
    var c=assessCore_(), o=assessObj_();
    if(!c) return '';
    var cps=[]; if(o && o.checkpoints){ for(var i=0;i<o.checkpoints.length;i++) cps.push(o.checkpoints[i].name); }
    return assessFw_()+'|'+(c.title||'')+'|'+(c.product||'')+'|'+cps.join(',');
  }
  function graspsCoreSig_(){
    var c=assessCore_();
    if(!c) return '';
    return assessFw_()+'|'+(c.title||'')+'|'+(c.product||'');
  }
  function contextForFlow_(){
    var ctx=contextWithGens_();
    var c=assessCore_(), o=assessObj_();
    ctx.assessFramework=assessFw_();
    ctx.grasps=c?{ title:c.title, product:c.product }:null;
    var cps=[]; if(o && o.checkpoints){ for(var i=0;i<o.checkpoints.length;i++) cps.push(o.checkpoints[i].name); }
    ctx.checkpoints=cps;
    return ctx;
  }
  function flowSig_(){
    var parts=[], bs=(designState.flow && designState.flow.byStrand)?designState.flow.byStrand:[];
    for(var b=0;b<bs.length;b++){
      for(var t=0;t<FPHASES.length;t++){
        var fk=FPHASES[t].key, arr=bs[b][fk]||[];
        var names=[]; for(var i=0;i<arr.length;i++) names.push(arr[i].name);
        parts.push(b+':'+fk+':'+names.join(','));
      }
    }
    return parts.join('|');
  }
  function contextForStrategies_(){
    var ctx=contextForFlow_();
    var fl={}, bs=(designState.flow && designState.flow.byStrand)?designState.flow.byStrand:[];
    for(var t=0;t<FPHASES.length;t++){
      var fk=FPHASES[t].key, names=[];
      for(var b=0;b<bs.length;b++){
        var arr=bs[b][fk]||[];
        for(var i=0;i<arr.length;i++) names.push(arr[i].name);
      }
      fl[fk]=names;
    }
    ctx.flow=fl;
    return ctx;
  }
  function qSig_(){
    var q=designState.questions, parts=[], i, b;
    if(q && q.byGen){ for(i=0;i<q.byGen.length;i++){ b=q.byGen[i]; parts.push(b.gen+'>'+(b.factual||[]).join(',')+'>'+(b.conceptForm||[]).join(',')+'>'+(b.conceptual||[]).join(',')); } }
    if(q){ parts=parts.concat(q.debatable||[], q.metacognitive||[]); }
    return parts.join('|');
  }
  function stSig_(){
    var parts=[], t, i;
    for(t=0;t<FPHASES.length;t++){
      var fk=FPHASES[t].key, arr=(designState.strategies && designState.strategies[fk])?designState.strategies[fk]:[];
      var names=[]; for(i=0;i<arr.length;i++) names.push(arr[i].name);
      parts.push('c:'+fk+':'+names.join(','));
    }
    var ov=designState.strategyOverrides||{};
    for(var k in ov){ if(ov.hasOwnProperty(k)){ var on=[]; for(i=0;i<ov[k].length;i++) on.push(ov[k][i].name); parts.push('o:'+k+':'+on.join(',')); } }
    return parts.join('|');
  }
  function seqSig_(){ return (designState.flowSequence||[]).join('>'); }
  function reviewBasis_(){ return flowBasisStr_()+'|'+graspsSig_()+'|'+qSig_()+'|'+flowSig_()+'|'+stSig_()+'|'+seqSig_()+(designState.lessonPlan&&designState.lessonPlan.length?'|'+j_(designState.lessonPlan):''); }
  function genBasisStr_(){ return standardsSig_()+'|'+lensName_()+'|'+titleText_()+'|'+coreIdeaText_()+'|'+strandsSig_()+'|'+kwSig_()+'|'+preconsSig_(); }
  function qBasisStr_(){ return genBasisStr_()+'|'+gensSig_(); }
  function graspsBasisStr_(){ return qBasisStr_(); }
  function stBasisStr_(){ return flowBasisStr_()+'|'+flowSig_(); }
  function contextForReview_(){
    var ctx=contextForStrategies_();
    ctx.questions=designState.questions;
    var st={};
    for(var t=0;t<FPHASES.length;t++){
      var fk=FPHASES[t].key, arr=(designState.strategies && designState.strategies[fk])?designState.strategies[fk]:[];
      var names=[]; for(var i=0;i<arr.length;i++) names.push(arr[i].name);
      st[fk]=names;
    }
    ctx.strategies=st;
    var seq=[];
    if(designState.flowSequence){ for(var s=0;s<designState.flowSequence.length;s++) seq.push(seqLabel_(designState.flowSequence[s])); }
    ctx.sequence=seq; ctx.lessonPlan=designState.lessonPlan||[];
    var c=assessCore_();
    ctx.assessFramework=assessFw_();
    ctx.grasps=c?{ title:c.title, product:c.product, standard:c.standard }:null;
    return ctx;
  }
  function standardsSig_(){ var arr=[]; for(var i=0;i<designState.selectedStandards.length;i++) arr.push(designState.selectedStandards[i].code); arr.sort(); var c=designState.teachingContext; return arr.join('|')+(c && (c.totalLessons||c.lessonMinutes||c.classContext||c.rubricFocus==='inquiry')?'|'+j_(c):''); }
  function lensList_(){ var l=designState.concept.lens; if(!l) return []; if(typeof l.length==='number') return l; return l.name?[l]:[]; } // 배열·구버전 단일 객체·null 모두 허용
  function lensName_(){ var a=lensList_(), ns=[]; for(var i=0;i<a.length;i++) ns.push(a[i].name); return ns.join(' · '); }
  function lensNotes_(){ var a=lensList_(), ns=[]; for(var i=0;i<a.length;i++){ if(a[i].rationale && a[i].rationale!=='(직접 입력)') ns.push((a.length>1?a[i].name+': ':'')+a[i].rationale); } return ns.join(' / '); }
  function titleText_(){ return designState.concept.title?designState.concept.title.title:''; }
  function coreIdeaText_(){ return designState.concept.coreIdea?designState.concept.coreIdea.statement:''; }
  function strandsSig_(){ var names=[]; for(var i=0;i<designState.concept.strands.length;i++) names.push(designState.concept.strands[i].name); return names.join('|'); }
  function preconsSig_(){ var names=[]; for(var i=0;i<designState.concept.preconceptions.length;i++) names.push(designState.concept.preconceptions[i].name); return names.join('|'); }

  function updateConceptNav(){
    var last=(conceptMini>=CONCEPT_MINI.length-1);
    el.conceptNext.textContent=last?'개념 추출 완료 →':'다음 →';
    if(conceptMini===0) el.conceptNext.disabled=(lensSelection.length===0);
    else if(conceptMini===1) el.conceptNext.disabled=!titleSelection;
    else if(conceptMini===2) el.conceptNext.disabled=!coreIdeaSelection;
    else if(conceptMini===3) el.conceptNext.disabled=(selectedStrands_().length===0);
    else if(conceptMini===4) el.conceptNext.disabled=!kwAllStrandsCovered_();
    else if(conceptMini===5) el.conceptNext.disabled=(selectedPrecons_().length===0);
    else el.conceptNext.disabled=false;
    saveLocal_();
  }
  function goConceptNext(){
    if(conceptMini===0){
      if(!lensSelection.length){ toast('렌즈를 1개 이상 고르거나 직접 입력하세요.', true); return; }
      designState.concept.lens=lensSelection.slice(); renderSummary();
    } else if(conceptMini===1){
      if(!titleSelection){ toast('단원명을 하나 고르거나 직접 입력하세요.', true); return; }
      designState.concept.title=titleSelection; renderSummary();
    } else if(conceptMini===2){
      if(!coreIdeaSelection){ toast('핵심 아이디어를 하나 고르거나 직접 입력하세요.', true); return; }
      designState.concept.coreIdea=coreIdeaSelection; renderSummary();
    } else if(conceptMini===3){
      var ss=selectedStrands_();
      if(!ss.length){ toast('스트랜드를 1개 이상 고르거나 추가하세요.', true); return; }
      designState.concept.strands=ss; renderSummary();
    } else if(conceptMini===4){
      if(!kwAllStrandsCovered_()){ toast('스트랜드마다 관련 개념을 1개 이상 고르거나 추가하세요.', true); return; }
      designState.concept.strandConcepts=selectedKwMap_(); renderSummary();
    } else if(conceptMini===5){
      var pp=selectedPrecons_();
      if(!pp.length){ toast('예상 선개념·오개념을 1개 이상 고르거나 추가하세요.', true); return; }
      designState.concept.preconceptions=pp; renderSummary();
    }
    if(conceptMini<CONCEPT_MINI.length-1){ conceptMini++; renderConcept(); window.scrollTo(0,0); }
    else goToStep(2);
  }
  function goConceptPrev(){
    if(conceptMini>0){ conceptMini--; renderConcept(); window.scrollTo(0,0); }
    else goToStep(0);
  }

  // ── 1-ⓐ 개념적 렌즈 ──
  function renderLens(){
    var sig=standardsSig_();
    if(!lensCandidates || conceptBasis!==sig){
      if(conceptBasis!==sig){ // 성취기준이 바뀌면 개념 추출 선택을 초기화
        designState.concept={ lens:null, title:null, coreIdea:null, strands:[], strandConcepts:{}, preconceptions:[] };
        designState.generalizations=[];
        designState.questions={ factual:[], conceptual:[], debatable:[], metacognitive:[] };
        designState.grasps=null;
        designState.rafts=null;
        designState.flow={ byStrand: [] };
        designState.flowSequence=null;
        lensSelection=[]; titleSelection=null; titleCandidates=null; coreIdeaSelection=null; coreIdeaCandidates=null; strandCandidates=null; strandSel={}; customStrands=[]; kwCandidates=null; kwSel={}; customKw={}; kwBasis=''; preconCandidates=null; preconSel={}; customPrecons=[]; genCandidates=null; genSel={}; customGens={};
        qCandidates=null; qSel={}; customQs={};
        graspsData=null; graspsScenarioIdx=null; graspsDraft=null; graspsDraftSource=''; cpSel={}; customCps=[]; graspsMini=0;
        raftsData=null; raftsBasis=''; raftsScenarioIdx=null; raftsDraft=null; raftsDraftSource='';
        flowCandidates={}; flowBasis=''; flowSel={}; customFlow={}; flowMini=0; flowSeq=null; seqInsertAt=null; flowTab=0; seqStrand=0;
        stCandidates=null; stBasis=''; stSel={}; customSt={}; stExpanded={};
        designState.strategies=emptyFlowObj_();
        rvData=null; rvBasis=''; rvMini=0; ovSelIdx=null; ovDraft=''; ovDraftSource=''; reflectAns={};
        designState.review=null;
        expInfo={ docId:'', docUrl:'', pdfUrl:'' };
        maxStep=currentStep;
        renderSummary();
      }
      conceptBasis=sig;
      setLoading(true,'성취기준에 맞는 개념적 렌즈를 제안받는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          lensCandidates=(res && res.lenses) ? res.lenses : [];
          if(!lensCandidates.length) toast('렌즈 후보를 받지 못했어요. 다시 시도해 주세요.', true);
          renderLensCards();
        })
        .withFailureHandler(function(err){ setLoading(false); lensCandidates=[]; renderLensCards(); requestError_(err); })
        .generateLenses(conceptContext_());
      return;
    }
    renderLensCards();
  }
  function renderLensCards(){
    if(!savedDrafts_ && (!lensSelection || !lensSelection.length) && lensList_().length) lensSelection=lensList_().slice();
    if(!lensSelection) lensSelection=[];
    var html='<h2>이 단원을 꿰뚫을 \'개념적 렌즈\'를 골라요</h2>'
      +'<p class="lead">개념적 렌즈는 여러 사실을 하나로 묶어 일반화를 이끄는 상위 개념이에요. <b>여러 개를 골라도 됩니다</b> — 보통 1개로 초점을 잡고, 교과 융합 등에서는 1~2개를 결합해요. 직접 입력도 가능합니다.</p>'
      +'<div class="opt-cards">';
    for(var i=0;i<lensCandidates.length;i++){
      var c=lensCandidates[i];
      var sel=lensHasName_(c.name)?' sel':'';
      html+='<div class="opt-card lens-card'+sel+'" data-i="'+i+'"><div class="opt-name">'+esc(c.name)+'</div><div class="opt-note">'+esc(c.rationale)+'</div></div>';
    }
    var customNames=[]; for(var j=0;j<lensSelection.length;j++){ if(lensSelection[j].rationale==='(직접 입력)') customNames.push(lensSelection[j].name); }
    var customVal=customNames.join(' · ');
    html+='<div class="opt-card opt-custom lens-custom'+(customVal?' sel':'')+'" data-i="custom"><div class="opt-name">직접 입력</div>'
      +'<input type="text" id="lensCustomInput" placeholder="예: 상호작용, 지속과 변화 (여러 개는 쉼표로)" value="'+esc(customVal)+'"></div>';
    html+='</div><button type="button" class="opt-regen lens-regen" id="lensRegen">다른 렌즈로 다시 제안받기</button>';
    el.conceptBody.innerHTML=html; updateConceptNav();
  }
  function lensHasName_(name){ for(var i=0;i<lensSelection.length;i++){ if(lensSelection[i].name===name) return true; } return false; }
  function lensRemoveName_(name){ for(var i=lensSelection.length-1;i>=0;i--){ if(lensSelection[i].name===name) lensSelection.splice(i,1); } }
  function selectLens(which){
    if(which==='custom'){ var lci=document.getElementById('lensCustomInput'); if(lci) lci.focus(); return; }
    var c=lensCandidates[which]; if(!c) return;
    if(lensHasName_(c.name)) lensRemoveName_(c.name);          // 다시 누르면 해제 (토글)
    else lensSelection.push({ name:c.name, rationale:c.rationale });
    var card=el.conceptBody.querySelector('.lens-card[data-i="'+which+'"]');
    if(card){ if(lensHasName_(c.name)) card.classList.add('sel'); else card.classList.remove('sel'); }
    updateConceptNav();
  }
  // 직접 입력: 쉼표/가운뎃점으로 여러 렌즈 입력 가능. 후보 카드 선택은 그대로 두고 (직접 입력) 항목만 갱신.
  function onLensCustomInput_(){
    var inp=document.getElementById('lensCustomInput'); if(!inp) return;
    var raw=inp.value||'';
    for(var i=lensSelection.length-1;i>=0;i--){ if(lensSelection[i].rationale==='(직접 입력)') lensSelection.splice(i,1); }
    var parts=raw.split(/[,·]/);
    for(var p=0;p<parts.length;p++){ var nm=parts[p].replace(/^\s+|\s+$/g,''); if(nm && !lensHasName_(nm)) lensSelection.push({ name:nm, rationale:'(직접 입력)' }); }
    var cc=el.conceptBody.querySelector('.lens-custom'); if(cc){ if(raw.replace(/^\s+|\s+$/g,'')) cc.classList.add('sel'); else cc.classList.remove('sel'); }
    updateConceptNav();
  }

  // ── 1-ⓑ 단원명 ──
  function renderTitles(){
    var basis=standardsSig_()+'|'+lensName_();
    if(!titleCandidates || titleBasis!==basis){
      if(titleBasis!==basis){ designState.concept.title=null; titleSelection=null; renderSummary(); }
      titleBasis=basis;
      setLoading(true,'단원명을 제안받는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          titleCandidates=(res && res.titles) ? res.titles : [];
          if(!titleCandidates.length) toast('단원명 후보를 받지 못했어요. 다시 시도해 주세요.', true);
          renderTitleCards();
        })
        .withFailureHandler(function(err){ setLoading(false); titleCandidates=[]; renderTitleCards(); requestError_(err); })
        .generateTitles(conceptContextWithLens_());
      return;
    }
    renderTitleCards();
  }
  function renderTitleCards(){
    if(!savedDrafts_ && !titleSelection && designState.concept.title) titleSelection=designState.concept.title;
    var html='<h2>단원명을 정해요</h2>'
      +'<p class="lead">개념적 렌즈 \''+esc(lensName_())+'\'에 맞춰, 호기심을 자극하는 단원명을 정해 보세요. AI 후보가 있으면 고르거나 직접 적어도 됩니다.</p>'
      +'<div class="opt-cards">';
    for(var i=0;i<titleCandidates.length;i++){
      var c=titleCandidates[i];
      var sel=(titleSelection && titleSelection.title===c.title)?' sel':'';
      html+='<div class="opt-card title-card'+sel+'" data-i="'+i+'"><div class="opt-name">'+esc(c.title)+'</div><div class="opt-note">'+esc(c.note)+'</div></div>';
    }
    var customVal=(titleSelection && titleSelection.note==='(직접 입력)')?titleSelection.title:'';
    html+='<div class="opt-card opt-custom title-custom'+(customVal?' sel':'')+'" data-i="custom"><div class="opt-name">직접 입력</div>'
      +'<input type="text" id="titleCustomInput" placeholder="단원명을 직접 입력" value="'+esc(customVal)+'"></div>';
    html+='</div><button type="button" class="opt-regen title-regen" id="titleRegen">다른 단원명으로 다시 제안받기</button>';
    el.conceptBody.innerHTML=html; updateConceptNav();
  }
  function selectTitle(which){
    titleSelection=null;
    var cards=el.conceptBody.querySelectorAll('.opt-card');
    for(var i=0;i<cards.length;i++) cards[i].classList.remove('sel');
    if(which==='custom'){
      var v=(document.getElementById('titleCustomInput').value||'').trim();
      if(v){ titleSelection={ title:v, note:'(직접 입력)' }; var cc=el.conceptBody.querySelector('.title-custom'); if(cc) cc.classList.add('sel'); }
      var inp=document.getElementById('titleCustomInput'); if(inp) inp.focus();
    } else {
      var c=titleCandidates[which];
      if(c){ titleSelection={ title:c.title, note:c.note }; }
      var card=el.conceptBody.querySelector('.title-card[data-i="'+which+'"]'); if(card) card.classList.add('sel');
    }
    updateConceptNav();
  }

  // ── 1-ⓒ 핵심 아이디어 ──
  function renderCoreIdeas(){
    var basis=standardsSig_()+'|'+lensName_()+'|'+titleText_();
    if(!coreIdeaCandidates || coreIdeaBasis!==basis){
      if(coreIdeaBasis!==basis){ designState.concept.coreIdea=null; coreIdeaSelection=null; renderSummary(); }
      coreIdeaBasis=basis;
      setLoading(true,'교육과정 원문을 확인하는 중…');
      // 공식 핵심 아이디어 원문 조회(API 호출 아님) → 그 근거로 후보 생성
      fetchOfficialIdeas_(function(){
        setLoading(true,'핵심 아이디어를 제안받는 중…');
        var ctx=conceptContextFull_();
        ctx.officialCoreIdeas=officialIdeas||[];
        ctx.preconceptions=preconStatements_();
        google.script.run.withSuccessHandler(function(res){
            setLoading(false);
            coreIdeaCandidates=(res && res.coreIdeas) ? res.coreIdeas : [];
            if(!coreIdeaCandidates.length) toast('핵심 아이디어 후보를 받지 못했어요. 다시 시도해 주세요.', true);
            renderCoreIdeaCards();
          })
          .withFailureHandler(function(err){ setLoading(false); coreIdeaCandidates=[]; renderCoreIdeaCards(); requestError_(err); })
          .generateCoreIdeas(ctx);
      });
      return;
    }
    renderCoreIdeaCards();
  }
  /** 선택 성취기준의 (교과×영역) 공식 핵심 아이디어 원문 — 데이터 조회라 호출 예산과 무관 */
  function fetchOfficialIdeas_(done){
    var sig=standardsSig_();
    if(officialIdeas && officialIdeasBasis===sig){ done(); return; }
    google.script.run.withSuccessHandler(function(list){
        officialIdeas=list||[]; officialIdeasBasis=sig; done();
      })
      .withFailureHandler(function(){ officialIdeas=[]; officialIdeasBasis=sig; done(); })
      .getOfficialCoreIdeas(designState.selectedStandards);
  }
  function preconStatements_(){
    var out=[], sel=selectedPrecons_();
    for(var i=0;i<sel.length;i++) out.push(sel[i].name+(sel[i].note?' — '+sel[i].note:''));
    return out;
  }
  /** 교육과정 원문 카드(수정 불가 영역) */
  function officialIdeasHtml_(){
    if(!officialIdeas || !officialIdeas.length) return '';
    var h='<div class="ci-official"><div class="ci-off-head">📘 2022 개정 교육과정 핵심 아이디어 <span class="ci-off-tag">원문 그대로</span></div>';
    for(var i=0;i<officialIdeas.length;i++){
      var e=officialIdeas[i];
      h+='<div class="ci-off-block"><div class="ci-off-area">'+esc(e.subject)+' · '+esc(e.domain)+' 영역'
        +(e.appliesTo?'<span class="ci-off-scope">적용 '+esc(e.appliesTo)+'</span>':'')+'</div><ul class="ci-off-list">';
      for(var j=0;j<e.ideas.length;j++) h+='<li>'+esc(e.ideas[j].text)+'</li>';
      h+='</ul></div>';
    }
    h+='<div class="ci-off-note">여러 학년군에 걸친 진술이에요. 아래 후보는 이 원문을 <b>우리 학년·이 단원 수준으로 다시 세운 것</b>이며, 공식 문서에 그대로 옮겨 쓰는 문장이 아닙니다.</div></div>';
    return h;
  }
  function renderCoreIdeaCards(){
    if(!savedDrafts_ && !coreIdeaSelection && designState.concept.coreIdea) coreIdeaSelection=designState.concept.coreIdea;
    var hasOff=(officialIdeas && officialIdeas.length);
    var html='<h2>이 단원의 \'핵심 아이디어\'를 정해요</h2>'
      +'<p class="lead">'+(hasOff
        ? '교육과정 원문을 먼저 확인하고, 그것을 <b>우리 학년 수준으로 다시 세운</b> 후보를 제안했어요 — 하나를 고르거나 직접 적어도 됩니다.'
        : '핵심 아이디어는 학생이 이 단원에서 도달할 가장 중요한 일반화예요. 렌즈 \''+esc(lensName_())+'\'를 담아 제안했어요 — 하나를 고르거나 직접 적어도 됩니다.')+'</p>'
      +officialIdeasHtml_()
      +(hasOff?'<div class="ci-sub">이 단원의 핵심 아이디어 후보</div>':'')
      +'<div class="opt-cards">';
    for(var i=0;i<coreIdeaCandidates.length;i++){
      var c=coreIdeaCandidates[i];
      var sel=(coreIdeaSelection && coreIdeaSelection.statement===c.statement)?' sel':'';
      var srcTag=(c.sourceId)?'<span class="ci-src">원문 '+esc(c.sourceId)+' 근거</span>':'';
      html+='<div class="opt-card idea-card'+sel+'" data-i="'+i+'"><div class="opt-name">'+esc(c.statement)+'</div><div class="opt-note">'+esc(c.note)+srcTag+'</div></div>';
    }
    var customVal=(coreIdeaSelection && coreIdeaSelection.note==='(직접 입력)')?coreIdeaSelection.statement:'';
    html+='<div class="opt-card opt-custom idea-custom'+(customVal?' sel':'')+'" data-i="custom"><div class="opt-name">직접 입력</div>'
      +'<textarea id="ideaCustomInput" rows="2" placeholder="핵심 아이디어를 직접 입력 (예: 사회의 모습은 시간이 흐르며 변화하고, 그 흔적은 오늘의 삶에 남는다)">'+esc(customVal)+'</textarea></div>';
    html+='</div><button type="button" class="opt-regen idea-regen" id="ideaRegen">다른 핵심 아이디어로 다시 제안받기</button>';
    el.conceptBody.innerHTML=html; updateConceptNav();
  }
  function selectCoreIdea(which){
    coreIdeaSelection=null;
    var cards=el.conceptBody.querySelectorAll('.opt-card');
    for(var i=0;i<cards.length;i++) cards[i].classList.remove('sel');
    if(which==='custom'){
      var v=(document.getElementById('ideaCustomInput').value||'').trim();
      if(v){ coreIdeaSelection={ statement:v, note:'(직접 입력)' }; var cc=el.conceptBody.querySelector('.idea-custom'); if(cc) cc.classList.add('sel'); }
      var inp=document.getElementById('ideaCustomInput'); if(inp) inp.focus();
    } else {
      var c=coreIdeaCandidates[which];
      if(c){ coreIdeaSelection={ statement:c.statement, note:c.note }; }
      var card=el.conceptBody.querySelector('.idea-card[data-i="'+which+'"]'); if(card) card.classList.add('sel');
    }
    updateConceptNav();
  }

  // ── 1-ⓓ 스트랜드 (다중 선택) ──
  function objEmpty_(o){ for(var k in o){ if(o.hasOwnProperty(k)) return false; } return true; }
  function strandInList_(arr, name){ if(!arr) return false; for(var i=0;i<arr.length;i++){ if(arr[i].name===name) return true; } return false; }
  function selectedStrands_(){
    var out=[], i, c;
    if(strandCandidates){ for(i=0;i<strandCandidates.length;i++){ c=strandCandidates[i]; if(strandSel[c.name]) out.push({name:c.name, note:c.note}); } }
    for(i=0;i<customStrands.length;i++){ c=customStrands[i]; if(strandSel[c.name]) out.push({name:c.name, note:c.note}); }
    return out;
  }
  function renderStrands(){
    var basis=standardsSig_()+'|'+lensName_()+'|'+titleText_()+'|'+coreIdeaText_();
    if(!strandCandidates || strandBasis!==basis){
      if(strandBasis!==basis){ designState.concept.strands=[]; strandSel={}; customStrands=[]; renderSummary(); }
      strandBasis=basis;
      setLoading(true,'스트랜드를 제안받는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          strandCandidates=(res && res.strands) ? res.strands : [];
          if(!strandCandidates.length) toast('스트랜드 후보를 받지 못했어요. 다시 시도해 주세요.', true);
          renderStrandCards();
        })
        .withFailureHandler(function(err){ setLoading(false); strandCandidates=[]; renderStrandCards(); requestError_(err); })
        .generateStrands(conceptContextAll_());
      return;
    }
    renderStrandCards();
  }
  function renderStrandCards(){
    // 저장된 선택 복원(되돌아왔을 때)
    if(designState.concept.strands.length && !savedDrafts_ && objEmpty_(strandSel)){
      for(var k=0;k<designState.concept.strands.length;k++){
        var sv=designState.concept.strands[k];
        strandSel[sv.name]=true;
        if(!strandInList_(strandCandidates, sv.name) && !strandInList_(customStrands, sv.name)) customStrands.push(sv);
      }
    }
    var html='<h2>단원을 \'스트랜드\'로 나눠요</h2>'
      +'<p class="lead">스트랜드는 단원을 다루기 쉬운 묶음으로 나누는 소재·차원이에요. 여러 개를 골라도 됩니다(3~4개 권장). 직접 추가도 돼요.</p>'
      +'<div class="opt-cards">';
    for(var i=0;i<strandCandidates.length;i++){
      var c=strandCandidates[i];
      html+='<div class="opt-card strand-card'+(strandSel[c.name]?' sel':'')+'" data-name="'+esc(c.name)+'"><div class="opt-name">'+esc(c.name)+'</div><div class="opt-note">'+esc(c.note)+'</div></div>';
    }
    for(var j=0;j<customStrands.length;j++){
      var cu=customStrands[j];
      html+='<div class="opt-card strand-card'+(strandSel[cu.name]?' sel':'')+'" data-name="'+esc(cu.name)+'"><div class="opt-name">'+esc(cu.name)+'</div><div class="opt-note">(직접 추가)</div></div>';
    }
    html+='<div class="opt-card opt-custom strand-custom"><div class="opt-name">직접 추가</div>'
      +'<div class="strand-add-row"><input type="text" id="strandCustomInput" placeholder="예: 과거를 아는 방법">'
      +'<button type="button" class="btn btn-ghost" id="strandAddBtn">추가</button></div></div>';
    html+='</div><button type="button" class="opt-regen strand-regen" id="strandRegen">다른 스트랜드로 다시 제안받기</button>';
    el.conceptBody.innerHTML=html; updateConceptNav();
  }
  function toggleStrand(card){
    var name=card.getAttribute('data-name');
    if(strandSel[name]){ delete strandSel[name]; card.classList.remove('sel'); }
    else { strandSel[name]=true; card.classList.add('sel'); }
    updateConceptNav();
  }
  function addCustomStrand(){
    var inp=document.getElementById('strandCustomInput');
    if(!inp) return;
    var v=(inp.value||'').trim();
    if(!v){ toast('추가할 스트랜드 이름을 입력하세요.', true); return; }
    if(strandInList_(strandCandidates, v) || strandInList_(customStrands, v)){
      strandSel[v]=true; toast('이미 목록에 있어 선택만 했어요.');
    } else {
      customStrands.push({ name:v, note:'(직접 추가)' });
      strandSel[v]=true;
    }
    renderStrandCards();
  }

  // ── 1-ⓔ 스트랜드별 관련 개념 (다중 선택) ──
  function kwKey_(strand, concept){ return strand+'\u0001'+concept; }
  function strandIndex_(name){ var ss=designState.concept.strands; for(var i=0;i<ss.length;i++){ if(ss[i].name===name) return i; } return -1; }
  function kwListFor_(strand){
    var out=[], seen={}, i, c;
    var cand=(kwCandidates && kwCandidates[strand]) ? kwCandidates[strand] : [];
    for(i=0;i<cand.length;i++){ c=cand[i]; if(!seen[c]){ seen[c]=true; out.push(c); } }
    var cu=(customKw && customKw[strand]) ? customKw[strand] : [];
    for(i=0;i<cu.length;i++){ c=cu[i]; if(!seen[c]){ seen[c]=true; out.push(c); } }
    return out;
  }
  function selectedKwMap_(){
    var map={}, strands=designState.concept.strands, s, list, picked, i, j;
    for(i=0;i<strands.length;i++){
      s=strands[i].name; list=kwListFor_(s); picked=[];
      for(j=0;j<list.length;j++){ if(kwSel[kwKey_(s,list[j])]) picked.push(list[j]); }
      if(picked.length) map[s]=picked;
    }
    return map;
  }
  function kwAllStrandsCovered_(){
    var strands=designState.concept.strands, s, list, ok, i, j;
    if(!strands.length) return false;
    for(i=0;i<strands.length;i++){
      s=strands[i].name; list=kwListFor_(s); ok=false;
      for(j=0;j<list.length;j++){ if(kwSel[kwKey_(s,list[j])]){ ok=true; break; } }
      if(!ok) return false;
    }
    return true;
  }
  function kwSig_(){
    var sc=designState.concept.strandConcepts||{}, keys=[], k;
    for(k in sc){ if(sc.hasOwnProperty(k)) keys.push(k+':'+sc[k].join(',')); }
    keys.sort();
    return keys.join('|');
  }
  function renderKw(){
    var basis=standardsSig_()+'|'+lensName_()+'|'+titleText_()+'|'+coreIdeaText_()+'|'+strandsSig_();
    if(!kwCandidates || kwBasis!==basis){
      if(kwBasis!==basis){ designState.concept.strandConcepts={}; kwSel={}; customKw={}; renderSummary(); }
      kwBasis=basis;
      setLoading(true,'스트랜드별 관련 개념을 제안받는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          kwCandidates=(res && res.byStrand) ? res.byStrand : {};
          if(objEmpty_(kwCandidates)) toast('관련 개념 후보를 받지 못했어요. 다시 시도해 주세요.', true);
          renderKwCards();
        })
        .withFailureHandler(function(err){ setLoading(false); kwCandidates={}; renderKwCards(); requestError_(err); })
        .generateStrandConcepts(conceptContextWithStrands_());
      return;
    }
    renderKwCards();
  }
  function renderKwCards(){
    // 저장된 선택 복원(되돌아왔을 때)
    if(!objEmpty_(designState.concept.strandConcepts) && !savedDrafts_ && objEmpty_(kwSel)){
      var sc=designState.concept.strandConcepts, kk, arr, n, z;
      for(kk in sc){ if(sc.hasOwnProperty(kk)){ arr=sc[kk];
        for(n=0;n<arr.length;n++){
          kwSel[kwKey_(kk,arr[n])]=true;
          var inCand=false, cc=(kwCandidates&&kwCandidates[kk])?kwCandidates[kk]:[]; for(z=0;z<cc.length;z++){ if(cc[z]===arr[n]){ inCand=true; break; } }
          if(!inCand){ if(!customKw[kk]) customKw[kk]=[]; var inCu=false; for(z=0;z<customKw[kk].length;z++){ if(customKw[kk][z]===arr[n]){ inCu=true; break; } } if(!inCu) customKw[kk].push(arr[n]); }
        }
      } }
    }
    var strands=designState.concept.strands;
    var html='<h2>스트랜드마다 \'관련 개념\'을 골라요</h2>'
      +'<p class="lead">각 스트랜드 안에서 학생이 배울 개념들이에요. 이 개념들이 다음 단계 일반화 문장의 재료가 됩니다. 스트랜드마다 1개 이상 골라주세요.</p>';
    for(var i=0;i<strands.length;i++){
      var s=strands[i].name, list=kwListFor_(s);
      html+='<div class="kw-group"><h3 class="kw-head">'+esc(s)+'</h3><div class="opt-cards">';
      for(var j=0;j<list.length;j++){
        var c=list[j];
        html+='<div class="opt-card kw-card'+(kwSel[kwKey_(s,c)]?' sel':'')+'" data-strand="'+esc(s)+'" data-kw="'+esc(c)+'"><div class="opt-name">'+esc(c)+'</div></div>';
      }
      html+='<div class="opt-card opt-custom kw-custom" data-strand="'+esc(s)+'"><div class="opt-name">직접 추가</div>'
        +'<div class="strand-add-row"><input type="text" id="kwInput_'+i+'" data-strand="'+esc(s)+'" placeholder="예: 변화">'
        +'<button type="button" class="btn btn-ghost" id="kwAdd_'+i+'" data-strand="'+esc(s)+'">추가</button></div></div>';
      html+='</div></div>';
    }
    html+='<button type="button" class="opt-regen kw-regen" id="kwRegen">다른 관련 개념으로 다시 제안받기</button>';
    el.conceptBody.innerHTML=html; updateConceptNav();
  }
  function toggleKw(card){
    var s=card.getAttribute('data-strand'), c=card.getAttribute('data-kw'), key=kwKey_(s,c);
    if(kwSel[key]){ delete kwSel[key]; card.classList.remove('sel'); }
    else { kwSel[key]=true; card.classList.add('sel'); }
    updateConceptNav();
  }
  function addCustomKw(strand){
    if(!strand) return;
    var inp=document.getElementById('kwInput_'+strandIndex_(strand));
    if(!inp) return;
    var v=(inp.value||'').trim();
    if(!v){ toast('추가할 개념을 입력하세요.', true); return; }
    if(!customKw[strand]) customKw[strand]=[];
    var list=kwListFor_(strand), exists=false, z; for(z=0;z<list.length;z++){ if(list[z]===v){ exists=true; break; } }
    if(!exists) customKw[strand].push(v);
    kwSel[kwKey_(strand,v)]=true;
    inp.value='';
    renderKwCards();
  }

  // ── 1-ⓕ 예상 선개념·오개념 (다중 선택) ──
  function selectedPrecons_(){
    var out=[], i, c;
    if(preconCandidates){ for(i=0;i<preconCandidates.length;i++){ c=preconCandidates[i]; if(preconSel[c.name]) out.push({name:c.name, note:c.note}); } }
    for(i=0;i<customPrecons.length;i++){ c=customPrecons[i]; if(preconSel[c.name]) out.push({name:c.name, note:c.note}); }
    return out;
  }
  function renderPrecons(){
    var basis=standardsSig_()+'|'+lensName_()+'|'+titleText_()+'|'+coreIdeaText_()+'|'+strandsSig_();
    if(!preconCandidates || preconBasis!==basis){
      if(preconBasis!==basis){ designState.concept.preconceptions=[]; preconSel={}; customPrecons=[]; renderSummary(); }
      preconBasis=basis;
      setLoading(true,'예상 선개념·오개념을 제안받는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          var arr=(res && res.preconceptions) ? res.preconceptions : [];
          preconCandidates=[];
          for(var i=0;i<arr.length;i++){ preconCandidates.push({ name:arr[i].statement, note:arr[i].note }); }
          if(!preconCandidates.length) toast('선개념 후보를 받지 못했어요. 다시 시도해 주세요.', true);
          renderPreconCards();
        })
        .withFailureHandler(function(err){ setLoading(false); preconCandidates=[]; renderPreconCards(); requestError_(err); })
        .generatePreconceptions(conceptContextWithStrands_());
      return;
    }
    renderPreconCards();
  }
  function renderPreconCards(){
    // 저장된 선택 복원(되돌아왔을 때)
    if(designState.concept.preconceptions.length && !savedDrafts_ && objEmpty_(preconSel)){
      for(var k=0;k<designState.concept.preconceptions.length;k++){
        var pv=designState.concept.preconceptions[k];
        preconSel[pv.name]=true;
        if(!strandInList_(preconCandidates, pv.name) && !strandInList_(customPrecons, pv.name)) customPrecons.push(pv);
      }
    }
    var html='<h2>학생들의 \'예상 선개념·오개념\'을 짚어요</h2>'
      +'<p class="lead">학생은 백지가 아니라 이미 가진 생각 위에서 배워요. 이 단원에서 만날 법한 생각들을 골라두면, 수업 흐름에서 이를 끌어내어 다루는 활동을 설계할 수 있어요. 여러 개 선택 가능합니다.</p>'
      +'<div class="opt-cards">';
    for(var i=0;i<preconCandidates.length;i++){
      var c=preconCandidates[i];
      html+='<div class="opt-card precon-card'+(preconSel[c.name]?' sel':'')+'" data-name="'+esc(c.name)+'"><div class="opt-name">'+esc(c.name)+'</div><div class="opt-note">'+esc(c.note)+'</div></div>';
    }
    for(var j=0;j<customPrecons.length;j++){
      var cu=customPrecons[j];
      html+='<div class="opt-card precon-card'+(preconSel[cu.name]?' sel':'')+'" data-name="'+esc(cu.name)+'"><div class="opt-name">'+esc(cu.name)+'</div><div class="opt-note">(직접 추가)</div></div>';
    }
    html+='<div class="opt-card opt-custom precon-custom"><div class="opt-name">직접 추가</div>'
      +'<div class="strand-add-row"><input type="text" id="preconCustomInput" placeholder="예: 옛날 일은 나와 상관없다고 생각한다">'
      +'<button type="button" class="btn btn-ghost" id="preconAddBtn">추가</button></div></div>';
    html+='</div><button type="button" class="opt-regen precon-regen" id="preconRegen">다른 선개념으로 다시 제안받기</button>';
    el.conceptBody.innerHTML=html; updateConceptNav();
  }
  function togglePrecon(card){
    var name=card.getAttribute('data-name');
    if(preconSel[name]){ delete preconSel[name]; card.classList.remove('sel'); }
    else { preconSel[name]=true; card.classList.add('sel'); }
    updateConceptNav();
  }
  function addCustomPrecon(){
    var inp=document.getElementById('preconCustomInput');
    if(!inp) return;
    var v=(inp.value||'').trim();
    if(!v){ toast('추가할 선개념·오개념을 입력하세요.', true); return; }
    if(strandInList_(preconCandidates, v) || strandInList_(customPrecons, v)){
      preconSel[v]=true; toast('이미 목록에 있어 선택만 했어요.');
    } else {
      customPrecons.push({ name:v, note:'(직접 추가)' });
      preconSel[v]=true;
    }
    renderPreconCards();
  }

  // ── 2단계: 일반화 (스트랜드별 + 렌즈 차원, 다중 선택) ──
  var GEN_LENS_KEY='__lens__';
  function genGroups_(){
    var out=[], ss=designState.concept.strands;
    for(var i=0;i<ss.length;i++) out.push({ key:ss[i].name, label:ss[i].name });
    out.push({ key:GEN_LENS_KEY, label:'개념적 렌즈 차원'+(lensName_()?' — '+lensName_():'') });
    return out;
  }
  function genGroupIndex_(key){ var gs=genGroups_(); for(var i=0;i<gs.length;i++){ if(gs[i].key===key) return i; } return -1; }
  function genListFor_(key){
    var out=[], seen={}, i, c;
    var cand=(genCandidates && genCandidates[key])?genCandidates[key]:[];
    for(i=0;i<cand.length;i++){ c=cand[i]; if(!seen[c.name]){ seen[c.name]=true; out.push(c); } }
    var cu=(customGens && customGens[key])?customGens[key]:[];
    for(i=0;i<cu.length;i++){ c=cu[i]; if(!seen[c.name]){ seen[c.name]=true; out.push(c); } }
    return out;
  }
  function selectedGens_(){
    var out=[], gs=genGroups_(), g, list, i, j;
    for(i=0;i<gs.length;i++){ g=gs[i]; list=genListFor_(g.key);
      for(j=0;j<list.length;j++){ if(genSel[kwKey_(g.key,list[j].name)]) out.push({ name:list[j].name, note:list[j].note, strand:(g.key===GEN_LENS_KEY?'렌즈':g.key) }); }
    }
    return out;
  }
  function genGroupsCovered_(){
    var gs=genGroups_(), g, list, ok, i, j;
    if(!gs.length) return false;
    for(i=0;i<gs.length;i++){ g=gs[i]; list=genListFor_(g.key); ok=false;
      for(j=0;j<list.length;j++){ if(genSel[kwKey_(g.key,list[j].name)]){ ok=true; break; } }
      if(!ok) return false;
    }
    return true;
  }
  function updateGeneralNav(){
    el.generalNext.disabled=!genGroupsCovered_();
    saveLocal_();
  }
  function renderGeneral(){
    var basis=genBasisStr_();
    if(!genCandidates || genBasis!==basis){
      if(genBasis!==basis){ designState.generalizations=[]; genSel={}; customGens={}; renderSummary(); }
      genBasis=basis;
      setLoading(true,'스트랜드별 일반화 문장을 제안받는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          genCandidates={};
          var bs=(res && res.byStrand)?res.byStrand:{}, k, arr, i;
          for(k in bs){ if(bs.hasOwnProperty(k)){ arr=bs[k]; genCandidates[k]=[];
            for(i=0;i<arr.length;i++) genCandidates[k].push({ name:arr[i].statement, note:arr[i].note });
          } }
          var ls=(res && res.lens)?res.lens:[];
          genCandidates[GEN_LENS_KEY]=[];
          for(i=0;i<ls.length;i++) genCandidates[GEN_LENS_KEY].push({ name:ls[i].statement, note:ls[i].note });
          if(objEmpty_(genCandidates)) toast('일반화 후보를 받지 못했어요. 다시 시도해 주세요.', true);
          renderGenCards();
        })
        .withFailureHandler(function(err){ setLoading(false); genCandidates={}; renderGenCards(); requestError_(err); })
        .generateGeneralizations(fullContext_());
      return;
    }
    renderGenCards();
  }
  function renderGenCards(){
    // 저장된 선택 복원(되돌아왔을 때)
    if(designState.generalizations.length && !savedDrafts_ && objEmpty_(genSel)){
      for(var k=0;k<designState.generalizations.length;k++){
        var gv=designState.generalizations[k];
        var gkey=(gv.strand && gv.strand!=='렌즈')?gv.strand:GEN_LENS_KEY;
        genSel[kwKey_(gkey,gv.name)]=true;
        var cand=(genCandidates&&genCandidates[gkey])?genCandidates[gkey]:[], inC=false, z;
        for(z=0;z<cand.length;z++){ if(cand[z].name===gv.name){ inC=true; break; } }
        if(!inC){ if(!customGens[gkey]) customGens[gkey]=[]; var inU=false; for(z=0;z<customGens[gkey].length;z++){ if(customGens[gkey][z].name===gv.name){ inU=true; break; } } if(!inU) customGens[gkey].push({ name:gv.name, note:gv.note||'(직접 추가)' }); }
      }
    }
    var gs=genGroups_();
    var html='<h2>스트랜드마다 \'일반화\' 문장을 골라요</h2>'
      +'<p class="lead">일반화는 두 개 이상의 개념 사이 관계를 서술하는, 시간과 상황을 넘어 참인 문장이에요. 각 스트랜드의 관련 개념을 재료로 만든 후보입니다. <b>스트랜드마다 1개 이상</b>, 그리고 단원 전체를 관통하는 <b>렌즈 차원에서 1개 이상</b> 골라주세요(단원 합계 5~9개 권장).</p>';
    for(var gi=0;gi<gs.length;gi++){
      var g=gs[gi], list=genListFor_(g.key);
      html+='<div class="kw-group"><h3 class="kw-head">'+esc(g.label)+'</h3><div class="opt-cards">';
      for(var i=0;i<list.length;i++){
        var c=list[i];
        html+='<div class="opt-card gen-card'+(genSel[kwKey_(g.key,c.name)]?' sel':'')+'" data-group="'+esc(g.key)+'" data-name="'+esc(c.name)+'"><div class="opt-name">'+esc(c.name)+'</div><div class="opt-note">'+esc(c.note||'')+'</div></div>';
      }
      html+='<div class="opt-card opt-custom gen-custom" data-group="'+esc(g.key)+'"><div class="opt-name">직접 추가</div>'
        +'<div class="strand-add-row"><input type="text" id="genInput_'+gi+'" data-group="'+esc(g.key)+'" placeholder="예: 정확한 기록은 결과의 증거가 된다">'
        +'<button type="button" class="btn btn-ghost" id="genAdd_'+gi+'" data-group="'+esc(g.key)+'">추가</button></div></div>';
      html+='</div></div>';
    }
    html+='<button type="button" class="opt-regen gen-regen" id="genRegen">다른 일반화로 다시 제안받기</button>';
    el.generalBody.innerHTML=html; updateGeneralNav();
  }
  function toggleGen(card){
    var g=card.getAttribute('data-group'), name=card.getAttribute('data-name'), key=kwKey_(g,name);
    if(genSel[key]){ delete genSel[key]; card.classList.remove('sel'); }
    else { genSel[key]=true; card.classList.add('sel'); }
    updateGeneralNav();
  }
  function addCustomGen(groupKey){
    if(!groupKey) return;
    var inp=document.getElementById('genInput_'+genGroupIndex_(groupKey));
    if(!inp) return;
    var v=(inp.value||'').trim();
    if(!v){ toast('추가할 일반화 문장을 입력하세요.', true); return; }
    var list=genListFor_(groupKey), exists=false, z; for(z=0;z<list.length;z++){ if(list[z].name===v){ exists=true; break; } }
    if(!exists){ if(!customGens[groupKey]) customGens[groupKey]=[]; customGens[groupKey].push({ name:v, note:'(직접 추가)' }); }
    genSel[kwKey_(groupKey,v)]=true;
    inp.value='';
    renderGenCards();
  }
  function goGeneralNext(){
    if(!genGroupsCovered_()){ toast('스트랜드마다, 그리고 렌즈 차원에서 일반화를 1개 이상 고르거나 추가하세요.', true); return; }
    designState.generalizations=selectedGens_(); renderSummary();
    confirmAdvance_(3);
  }

  // ── 3단계: 탐구 질문 (유형별 다중 선택) ──
  // ── 3단계: 탐구 질문 (일반화별 세트 + 단원 수준, 다중 선택) ──
  function qtypeMeta_(key){ for(var i=0;i<QTYPES.length;i++){ if(QTYPES[i].key===key) return QTYPES[i]; } return { key:key, label:key, hint:'' }; }
  function qListFor_(key){
    var out=[], seen={}, i, c;
    var cand=(qCandidates && qCandidates[key])?qCandidates[key]:[];
    for(i=0;i<cand.length;i++){ c=cand[i]; if(!seen[c]){ seen[c]=true; out.push(c); } }
    var cu=(customQs && customQs[key])?customQs[key]:[];
    for(i=0;i<cu.length;i++){ c=cu[i]; if(!seen[c]){ seen[c]=true; out.push(c); } }
    return out;
  }
  function qPicked_(key){
    var list=qListFor_(key), out=[], j;
    for(j=0;j<list.length;j++){ if(qSel[kwKey_(key,list[j])]) out.push(list[j]); }
    return out;
  }
  function selectedQs_(){
    var gens=designState.generalizations, byGen=[], i;
    for(i=0;i<gens.length;i++){
      byGen.push({ gen:gens[i].name, strand:gens[i].strand||'', factual:qPicked_('g'+i+':factual'), conceptForm:qPicked_('g'+i+':conceptForm'), conceptual:qPicked_('g'+i+':conceptual') });
    }
    return { byGen:byGen, debatable:qPicked_('u:debatable'), metacognitive:qPicked_('u:metacognitive') };
  }
  function qAllCovered_(){
    var gens=designState.generalizations, i;
    if(!gens.length) return false;
    for(i=0;i<gens.length;i++){
      // 개념 형성 질문은 '권장'이라 진행을 막지 않는다(안내 문구로만 권장). 하드 필수는 사실적·개념적.
      if(!qPicked_('g'+i+':factual').length || !qPicked_('g'+i+':conceptual').length) return false;
    }
    return qPicked_('u:debatable').length>0 && qPicked_('u:metacognitive').length>0;
  }
  function updateQuestionsNav(){
    el.questionsNext.disabled=!qAllCovered_();
    saveLocal_();
  }
  function renderQuestions(){
    var basis=qBasisStr_();
    if(!qCandidates || qBasis!==basis){
      if(qBasis!==basis){
        designState.questions={ byGen:[], debatable:[], metacognitive:[] };
        qSel={};
        customQs={};
        renderSummary();
      }
      qBasis=basis;
      setLoading(true,'일반화별 질문 세트를 제안받는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          qCandidates={};
          var bg=(res && res.byGen)?res.byGen:[], i2, e2, gi;
          for(i2=0;i2<bg.length;i2++){ e2=bg[i2]; gi=(e2.index||0)-1; if(gi<0) continue;
            qCandidates['g'+gi+':factual']=e2.factual||[];
            qCandidates['g'+gi+':conceptForm']=e2.conceptForm||[]; // [개념형성] 개념적 질문에 선행하는 단계
            qCandidates['g'+gi+':conceptual']=e2.conceptual||[];
          }
          qCandidates['u:debatable']=(res && res.debatable)?res.debatable:[];
          qCandidates['u:metacognitive']=(res && res.metacognitive)?res.metacognitive:[];
          if(objEmpty_(qCandidates)) toast('질문 후보를 받지 못했어요. 다시 시도해 주세요.', true);
          renderQCards();
        })
        .withFailureHandler(function(err){ setLoading(false); qCandidates={}; renderQCards(); requestError_(err); })
        .generateQuestions(contextWithGens_());
      return;
    }
    renderQCards();
  }
  function renderQCards(){
    // 저장된 선택 복원(되돌아왔을 때)
    var saved=designState.questions;
    if(saved && saved.byGen && !savedDrafts_ && objEmpty_(qSel)){
      var gens0=designState.generalizations, gi0, sv, tt, arr, n, key, list, inL, z;
      var types=['factual','conceptForm','conceptual'];
      for(gi0=0;gi0<saved.byGen.length && gi0<gens0.length;gi0++){
        sv=saved.byGen[gi0];
        if(!sv || sv.gen!==gens0[gi0].name) continue;
        for(tt=0;tt<types.length;tt++){
          key='g'+gi0+':'+types[tt]; arr=sv[types[tt]]||[];
          for(n=0;n<arr.length;n++){
            qSel[kwKey_(key,arr[n])]=true;
            list=(qCandidates&&qCandidates[key])?qCandidates[key]:[]; inL=false;
            for(z=0;z<list.length;z++){ if(list[z]===arr[n]){ inL=true; break; } }
            if(!inL){ if(!customQs[key]) customQs[key]=[]; if(customQs[key].indexOf(arr[n])===-1) customQs[key].push(arr[n]); }
          }
        }
      }
      var ukeys=['u:debatable','u:metacognitive'], usrc=['debatable','metacognitive'], uu;
      for(uu=0;uu<2;uu++){
        key=ukeys[uu]; arr=saved[usrc[uu]]||[];
        for(n=0;n<arr.length;n++){
          qSel[kwKey_(key,arr[n])]=true;
          list=(qCandidates&&qCandidates[key])?qCandidates[key]:[]; inL=false;
          for(z=0;z<list.length;z++){ if(list[z]===arr[n]){ inL=true; break; } }
          if(!inL){ if(!customQs[key]) customQs[key]=[]; if(customQs[key].indexOf(arr[n])===-1) customQs[key].push(arr[n]); }
        }
      }
    }
    var gens=designState.generalizations;
    function subBlock(key, label, opts){
      opts=opts||{};
      var list=qListFor_(key), h='', i;
      var picked=qPicked_(key).length;
      var recBadge=opts.recommend?'<span class="q-sub-rec">권장</span>':'';
      h+='<div class="q-sub">'+esc(label)+recBadge+'</div>';
      if(opts.hint) h+='<div class="q-cf-hint" data-hint-group="'+esc(key)+'"'+(picked?' style="display:none"':'')+'>'+esc(opts.hint)+'</div>'; // 고르면 숨김, 모두 해제하면 다시 표시
      h+='<div class="opt-cards">';
      for(i=0;i<list.length;i++){
        h+='<div class="opt-card q-card'+(qSel[kwKey_(key,list[i])]?' sel':'')+'" data-group="'+esc(key)+'" data-name="'+esc(list[i])+'"><div class="opt-name q-name">'+esc(list[i])+'</div></div>';
      }
      h+='<div class="opt-card opt-custom q-custom"><div class="strand-add-row"><input type="text" class="q-add-input" data-group="'+esc(key)+'" placeholder="직접 추가">'
        +'<button type="button" class="btn btn-ghost q-add-btn" data-group="'+esc(key)+'">추가</button></div></div>';
      h+='</div>';
      return h;
    }
    var html='<h2>일반화마다 \'질문 세트\'를 골라요</h2>'
      +'<p class="lead">질문은 학생을 사실에서 개념으로, 개념에서 그 일반화로 안내하는 길이에요. <b>일반화마다 사실적 1개 이상 + 개념적 1개 이상</b>(세트당 합 3~5개 권장)을 고르고, 그 사이의 <b>개념 형성 질문</b>도 함께 고르길 권장해요. 마지막에 단원 전체의 논쟁적·메타인지 질문을 1개 이상씩 골라주세요.</p>';
    for(var gi2=0;gi2<gens.length;gi2++){
      var g=gens[gi2];
      html+='<div class="kw-group"><h3 class="kw-head">'+(g.strand?'<span class="sum-kw">['+esc(g.strand)+']</span> ':'')+esc(g.name)+'</h3>';
      html+=subBlock('g'+gi2+':factual','사실적 질문');
      html+=subBlock('g'+gi2+':conceptForm','개념 형성 질문',{ recommend:true, hint:'개념 형성 질문은 학생이 개념 하나하나의 뜻을 먼저 잡도록 돕는 단계예요. 개념적 질문(개념 사이의 관계)보다 먼저 와야 해서, 1개 이상 고르길 권장해요.' });
      html+=subBlock('g'+gi2+':conceptual','개념적 질문');
      html+='</div>';
    }
    html+='<div class="kw-group"><h3 class="kw-head">단원 전체</h3>';
    html+=subBlock('u:debatable', qtypeMeta_('debatable').label+' — '+qtypeMeta_('debatable').hint);
    html+=subBlock('u:metacognitive', qtypeMeta_('metacognitive').label+' — '+qtypeMeta_('metacognitive').hint);
    html+='</div>';
    html+='<button type="button" class="opt-regen q-regen" id="qRegen">다른 질문으로 다시 제안받기</button>';
    el.questionsBody.innerHTML=html; updateQuestionsNav();
  }
  function toggleQ(card){
    var gk=card.getAttribute('data-group'), name=card.getAttribute('data-name'), key=kwKey_(gk,name);
    if(qSel[key]){ delete qSel[key]; card.classList.remove('sel'); }
    else { qSel[key]=true; card.classList.add('sel'); }
    // 개념 형성 질문: 고른 게 생기면 안내 문구를 숨기고, 모두 해제하면 다시 보여줌
    var hint=el.questionsBody.querySelector('.q-cf-hint[data-hint-group="'+gk+'"]');
    if(hint) hint.style.display=(qPicked_(gk).length>0)?'none':'';
    updateQuestionsNav();
  }
  function addCustomQ(gk){
    if(!gk) return;
    var inp=el.questionsBody.querySelector('.q-add-input[data-group="'+gk+'"]');
    if(!inp) return;
    var v=(inp.value||'').trim();
    if(!v){ toast('추가할 질문을 입력하세요.', true); return; }
    var list=qListFor_(gk);
    if(list.indexOf(v)!==-1){ qSel[kwKey_(gk,v)]=true; toast('이미 목록에 있어 선택만 했어요.'); }
    else { if(!customQs[gk]) customQs[gk]=[]; customQs[gk].push(v); qSel[kwKey_(gk,v)]=true; }
    renderQCards();
  }
  function goQuestionsNext(){
    if(!qAllCovered_()){
      toast('일반화마다 사실적·개념적 질문을 1개 이상씩, 그리고 논쟁적·메타인지 질문을 골라주세요.', true); return;
    }
    designState.questions=selectedQs_(); renderSummary();
    confirmAdvance_(4);
  }

  // ── 4단계: 수행평가 (GRASPS 미니스텝 흐름) ──
  function renderGrasps(){
    var fw=assessFw_();
    document.getElementById('raftsFocusSettings').hidden=fw!=='rafts'||graspsMini!==0; syncRubricFocus_();
    var labels=(fw==='rafts')?RAFTS_MINI:GRASPS_MINI;
    document.getElementById('graspsProgress').textContent='수행평가 · '+(graspsMini+1)+'/'+labels.length+' · '+labels[graspsMini];
    if(fw==='rafts'){
      if(graspsMini===0) renderRaftsScenarios();
      else if(graspsMini===1) renderRaftsEdit();
      else renderGraspsCheckpoints();
      return;
    }
    if(graspsMini===0) renderGraspsScenarios();
    else if(graspsMini===1) renderGraspsEdit();
    else renderGraspsCheckpoints();
  }
  function renderGraspsScenarios(){
    var basis=graspsBasisStr_();
    if(!graspsData || graspsBasis!==basis){
      if(graspsBasis!==basis){
        designState.grasps=null; graspsScenarioIdx=null; graspsDraft=null; graspsDraftSource='';
        cpSel={}; customCps=[]; renderSummary();
      }
      graspsBasis=basis;
      setLoading(true,'수행 과제 시나리오를 설계하는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          graspsData={ scenarios:(res && res.scenarios)?res.scenarios:[], checkpoints:(res && res.checkpoints)?res.checkpoints:[] };
          if(!graspsData.scenarios.length) toast('시나리오를 받지 못했어요. 다시 시도해 주세요.', true);
          renderGraspsScenarioCards();
        })
        .withFailureHandler(function(err){ setLoading(false); graspsData={scenarios:[],checkpoints:[]}; renderGraspsScenarioCards(); requestError_(err); })
        .generateGrasps(contextWithGens_());
      return;
    }
    renderGraspsScenarioCards();
  }
  function renderGraspsScenarioCards(){
    // 확정본이 있고 선택이 비어 있으면, 제목이 일치하는 시나리오를 선택 상태로 복원
    if(graspsScenarioIdx===null && designState.grasps && graspsData){
      for(var m=0;m<graspsData.scenarios.length;m++){
        if(graspsData.scenarios[m].title===graspsDraftSource){ graspsScenarioIdx=m; break; }
      }
    }
    var html=assessFrameworkToggle_()
      +'<h2>최종 수행 과제 시나리오를 골라요</h2>'
      +'<p class="lead">학생이 단원의 일반화를 <b>새로운 맥락</b>에 적용해 보이는 전이 과제예요. 하나를 고르면 다음 화면에서 모든 요소(G·R·A·S·P·S)를 자유롭게 고칠 수 있습니다.</p>'
      +'<div class="opt-cards">';
    var sc=graspsData?graspsData.scenarios:[];
    for(var i=0;i<sc.length;i++){
      var s=sc[i];
      html+='<div class="opt-card gsc-card'+(graspsScenarioIdx===i?' sel':'')+'" data-i="'+i+'">'
        +'<div class="opt-name">'+esc(s.title)+'</div>'
        +'<div class="opt-note">'+esc(s.pitch)+'</div>'
        +'<div class="gsc-meta">전이 맥락: '+esc(s.transferNote||'')+'</div>'
        +'</div>';
    }
    html+='</div><button type="button" class="btn btn-ghost" data-manual-assessment="grasps">직접 과제 작성하기</button><button type="button" class="opt-regen grasps-regen" id="graspsRegen">다른 시나리오로 다시 제안받기</button>';
    el.graspsBody.innerHTML=html; updateGraspsNav();
  }
  function selectGraspsScenario(i){
    graspsScenarioIdx=i;
    var sc=graspsData.scenarios[i];
    if(sc && graspsDraftSource!==sc.title){ graspsDraft=null; } // 다른 시나리오를 고르면 초안 재구성
    var cards=el.graspsBody.querySelectorAll('.gsc-card');
    for(var k=0;k<cards.length;k++) cards[k].classList.toggle('sel', parseInt(cards[k].getAttribute('data-i'),10)===i);
    updateGraspsNav();
  }
  function renderGraspsEdit(){
    var sc=(graspsData && graspsScenarioIdx!==null)?graspsData.scenarios[graspsScenarioIdx]:null;
    if(!graspsDraft){
      var src=sc || designState.grasps;
      if(!src){ toast('먼저 시나리오를 선택해 주세요.', true); graspsMini=0; renderGrasps(); return; }
      graspsDraft={ title:src.title||'', goal:src.goal||'', role:src.role||'', audience:src.audience||'',
                    situation:src.situation||'', product:src.product||'', standard:src.standard||'' };
      graspsDraftSource=src.title||'';
    }
    var html='<h2>과제의 요소를 다듬어요</h2>'
      +'<p class="lead">제안된 내용은 출발점이에요. 우리 반 상황에 맞게 어느 칸이든 자유롭게 고치세요.</p>'
      +'<div class="g-field"><label for="gsTitleInput">과제 제목</label><input type="text" id="gsTitleInput" value="'+esc(graspsDraft.title)+'"></div>';
    for(var i=0;i<GFIELDS.length;i++){
      var f=GFIELDS[i];
      html+='<div class="g-field"><label>'+esc(f.label)+'</label>'
        +'<textarea class="g-edit" data-key="'+f.key+'" rows="'+(f.key==='standard'?4:2)+'">'+esc(graspsDraft[f.key])+'</textarea></div>';
    }
    el.graspsBody.innerHTML=html; updateGraspsNav();
  }
  function graspsDraftComplete_(){
    if(!graspsDraft) return false;
    if(!(graspsDraft.title||'').replace(/\s/g,'')) return false;
    for(var i=0;i<GFIELDS.length;i++){
      if(!(graspsDraft[GFIELDS[i].key]||'').replace(/\s/g,'')) return false;
    }
    return true;
  }
  function selectedCps_(){
    var out=[], i, c;
    var ad=assessData_(); var cand=(ad && ad.checkpoints)?ad.checkpoints:[];
    for(i=0;i<cand.length;i++){ c=cand[i]; if(cpSel[c.name]) out.push({name:c.name, note:c.note}); }
    for(i=0;i<customCps.length;i++){ c=customCps[i]; if(cpSel[c.name]) out.push({name:c.name, note:c.note}); }
    return out;
  }
  function renderGraspsCheckpoints(){
    var ao=assessObj_(), ad=assessData_();
    // 저장된 선택 복원
    if(ao && ao.checkpoints && ao.checkpoints.length && !savedDrafts_ && objEmpty_(cpSel)){
      var cand=(ad && ad.checkpoints)?ad.checkpoints:[];
      for(var k=0;k<ao.checkpoints.length;k++){
        var cv=ao.checkpoints[k];
        cpSel[cv.name]=true;
        if(!strandInList_(cand, cv.name) && !strandInList_(customCps, cv.name)) customCps.push(cv);
      }
    }
    var html='<h2>형성평가 체크포인트를 골라요</h2>'
      +'<p class="lead">최종 과제 하나로는 부족해요. 단원 곳곳에 점수 부담 없는 <b>인출 활동</b>을 심어 두면, 배운 것이 오래 남고 교사는 이해도를 수시로 확인할 수 있어요(평가 중심 환경). 2~4개 권장.</p>'
      +'<div class="opt-cards">';
    var cps=(ad && ad.checkpoints)?ad.checkpoints:[];
    for(var i=0;i<cps.length;i++){
      var c=cps[i];
      html+='<div class="opt-card cp-card'+(cpSel[c.name]?' sel':'')+'" data-name="'+esc(c.name)+'"><div class="opt-name">'+esc(c.name)+'</div><div class="opt-note">'+esc(c.note)+'</div></div>';
    }
    for(var j=0;j<customCps.length;j++){
      var cu=customCps[j];
      html+='<div class="opt-card cp-card'+(cpSel[cu.name]?' sel':'')+'" data-name="'+esc(cu.name)+'"><div class="opt-name">'+esc(cu.name)+'</div><div class="opt-note">(직접 추가)</div></div>';
    }
    html+='<div class="opt-card opt-custom cp-custom"><div class="opt-name">직접 추가</div>'
      +'<div class="strand-add-row"><input type="text" id="cpAddInput" placeholder="예: 단원 중간 3분 브레인 덤프">'
      +'<button type="button" class="btn btn-ghost" id="cpAddBtn">추가</button></div></div>';
    html+='</div>';
    el.graspsBody.innerHTML=html; updateGraspsNav();
  }
  function toggleCp(card){
    var name=card.getAttribute('data-name');
    if(cpSel[name]){ delete cpSel[name]; card.classList.remove('sel'); }
    else { cpSel[name]=true; card.classList.add('sel'); }
    updateGraspsNav();
  }
  function addCustomCp(){
    var inp=document.getElementById('cpAddInput');
    if(!inp) return;
    var v=(inp.value||'').trim();
    if(!v){ toast('추가할 체크포인트를 입력하세요.', true); return; }
    var ad=assessData_(); var cand=(ad && ad.checkpoints)?ad.checkpoints:[];
    if(strandInList_(cand, v) || strandInList_(customCps, v)){ cpSel[v]=true; toast('이미 목록에 있어 선택만 했어요.'); }
    else { customCps.push({ name:v, note:'(직접 추가)' }); cpSel[v]=true; }
    renderGraspsCheckpoints();
  }
  function updateGraspsNav(){
    var fw=assessFw_();
    var labels=(fw==='rafts')?RAFTS_MINI:GRASPS_MINI;
    var last=(graspsMini>=labels.length-1);
    el.graspsNext.textContent=last?'수행평가 완료 →':'다음 →';
    if(graspsMini===0){
      el.graspsNext.disabled=(fw==='rafts')?(raftsScenarioIdx===null && !designState.rafts):(graspsScenarioIdx===null && !designState.grasps);
    } else if(graspsMini===1){
      el.graspsNext.disabled=(fw==='rafts')?!raftsDraftComplete_():!graspsDraftComplete_();
    } else el.graspsNext.disabled=(selectedCps_().length===0);
    saveLocal_();
  }
  function goGraspsNext(){
    var fw=assessFw_();
    if(graspsMini===0){
      if(fw==='rafts'){
        if(raftsScenarioIdx===null && !designState.rafts){ toast('시나리오를 하나 골라 주세요.', true); return; }
      } else {
        if(graspsScenarioIdx===null && !designState.grasps){ toast('시나리오를 하나 골라 주세요.', true); return; }
      }
    } else if(graspsMini===1){
      if(fw==='rafts'){
        if(!raftsDraftComplete_()){ toast('비어 있는 칸이 있어요. 모든 요소를 채워 주세요.', true); return; }
        var rprev=(designState.rafts && designState.rafts.checkpoints)?designState.rafts.checkpoints:[];
        var rb=[]; for(var ri=0;ri<raftsDraft.rubric.length;ri++){ var rr=raftsDraft.rubric[ri]; rb.push({ criterion:rr.criterion||'', A:rr.A||'', B:rr.B||'', C:rr.C||'' }); }
        designState.rafts={ title:raftsDraft.title, role:raftsDraft.role, audience:raftsDraft.audience, format:raftsDraft.format,
                            topic:raftsDraft.topic, strongVerb:raftsDraft.strongVerb, task:raftsDraft.task, rubric:rb, checkpoints:rprev };
        renderSummary();
      } else {
        if(!graspsDraftComplete_()){ toast('비어 있는 칸이 있어요. 모든 요소를 채워 주세요.', true); return; }
        var prev=(designState.grasps && designState.grasps.checkpoints)?designState.grasps.checkpoints:[];
        designState.grasps={ title:graspsDraft.title, goal:graspsDraft.goal, role:graspsDraft.role, audience:graspsDraft.audience,
                             situation:graspsDraft.situation, product:graspsDraft.product, standard:graspsDraft.standard, checkpoints:prev };
        renderSummary();
      }
    } else if(graspsMini===2){
      var cc=selectedCps_();
      if(!cc.length){ toast('체크포인트를 1개 이상 고르거나 추가하세요.', true); return; }
      var ao=assessObj_();
      if(!ao){ toast('과제 요소를 먼저 확정해 주세요.', true); graspsMini=1; renderGrasps(); return; }
      ao.checkpoints=cc; renderSummary();
      confirmAdvance_(5); return;
    }
    graspsMini++; renderGrasps(); window.scrollTo(0,0);
  }
  function goGraspsPrev(){
    if(graspsMini>0){ graspsMini--; renderGrasps(); window.scrollTo(0,0); }
    else goToStep(3);
  }

  // ── 4단계: 평가 프레임워크(GRASPS / RAFTS) 공통 헬퍼 ──
  function assessFw_(){ return (designState.assessFramework==='rafts')?'rafts':'grasps'; }
  function assessObj_(){ return assessFw_()==='rafts' ? designState.rafts : designState.grasps; }
  function assessData_(){ return assessFw_()==='rafts' ? raftsData : graspsData; }
  function raftsRubricText_(rb){ if(!rb||!rb.length) return ''; var p=[]; for(var i=0;i<rb.length;i++) p.push(rb[i].criterion||''); return '루브릭 축: '+p.join('·'); }
  function assessCore_(){
    var fw=assessFw_(), o=assessObj_();
    if(!o) return null;
    if(fw==='rafts') return { title:o.title||'', product:o.format||'', standard:raftsRubricText_(o.rubric) };
    return { title:o.title||'', product:o.product||'', standard:o.standard||'' };
  }
  function assessFrameworkToggle_(){
    var fw=assessFw_();
    return '<div class="af-row"><span class="af-label">평가 설계 틀</span>'
      +'<div class="af-seg">'
      +'<button type="button" class="af-btn'+(fw==='grasps'?' on':'')+'" data-fw="grasps">GRASPS</button>'
      +'<button type="button" class="af-btn'+(fw==='rafts'?' on':'')+'" data-fw="rafts">RAFTS</button>'
      +'</div>'
      +'<span class="af-hint">'+(fw==='rafts'?'맥락 있는 쓰기·논술형 과제에 적합':'폭넓은 수행 과제(만들기·실연·발표 등)에 적합')+'</span>'
      +'</div>';
  }
  function switchAssessFramework_(fw){
    if(fw!=='rafts') fw='grasps';
    if(assessFw_()===fw) return;
    designState.assessFramework=fw;
    graspsMini=0; cpSel={}; customCps=[];
    renderGrasps(); renderSummary(); saveLocal_(); window.scrollTo(0,0);
  }

  // ── RAFTS 미니스텝(시나리오 → 요소·루브릭 다듬기 → 체크포인트) ──
  function renderRaftsScenarios(){
    var basis=graspsBasisStr_();
    if(!raftsData || raftsBasis!==basis){
      if(raftsBasis!==basis){
        designState.rafts=null; raftsScenarioIdx=null; raftsDraft=null; raftsDraftSource='';
        cpSel={}; customCps=[]; renderSummary();
      }
      raftsBasis=basis;
      setLoading(true,'RAFTS 수행 과제를 설계하는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          raftsData={ scenarios:(res && res.scenarios)?res.scenarios:[], rubric:(res && res.rubric)?res.rubric:[], checkpoints:(res && res.checkpoints)?res.checkpoints:[] };
          if(!raftsData.scenarios.length) toast('RAFTS 과제를 받지 못했어요. 다시 시도해 주세요.', true);
          renderRaftsScenarioCards();
        })
        .withFailureHandler(function(err){ setLoading(false); raftsData={scenarios:[],rubric:[],checkpoints:[]}; renderRaftsScenarioCards(); requestError_(err); })
        .generateRafts(contextWithGens_());
      return;
    }
    renderRaftsScenarioCards();
  }
  function renderRaftsScenarioCards(){
    if(raftsScenarioIdx===null && designState.rafts && raftsData){
      for(var m=0;m<raftsData.scenarios.length;m++){ if(raftsData.scenarios[m].title===raftsDraftSource){ raftsScenarioIdx=m; break; } }
    }
    var html=assessFrameworkToggle_()
      +'<h2>RAFTS 수행 과제를 골라요</h2>'
      +'<p class="lead">RAFTS는 <b>역할·독자·형식·주제·핵심 동사</b>로 맥락 있는 쓰기 과제를 설계하는 틀이에요. 하나를 고르면 다음 화면에서 다섯 요소와 채점 루브릭을 자유롭게 고칠 수 있습니다.</p>'
      +'<div class="opt-cards">';
    var sc=raftsData?raftsData.scenarios:[];
    for(var i=0;i<sc.length;i++){
      var s=sc[i];
      html+='<div class="opt-card rsc-card'+(raftsScenarioIdx===i?' sel':'')+'" data-i="'+i+'">'
        +'<div class="opt-name">'+esc(s.title)+'</div>'
        +'<div class="opt-note">'+esc(s.pitch||'')+'</div>'
        +'<div class="gsc-meta">R '+esc(s.role||'')+' · A '+esc(s.audience||'')+' · F '+esc(s.format||'')+' · S '+esc(s.strongVerb||'')+'</div>'
        +(s.transferNote?'<div class="gsc-meta">전이 맥락: '+esc(s.transferNote)+'</div>':'')
        +'</div>';
    }
    html+='</div><button type="button" class="btn btn-ghost" data-manual-assessment="rafts">직접 과제 작성하기</button><button type="button" class="opt-regen rafts-regen" id="raftsRegen">다른 시나리오로 다시 제안받기</button>';
    el.graspsBody.innerHTML=html; updateGraspsNav();
  }
  function selectRaftsScenario(i){
    raftsScenarioIdx=i;
    var sc=raftsData.scenarios[i];
    if(sc && raftsDraftSource!==sc.title){ raftsDraft=null; } // 다른 시나리오를 고르면 초안 재구성
    var cards=el.graspsBody.querySelectorAll('.rsc-card');
    for(var k=0;k<cards.length;k++) cards[k].classList.toggle('sel', parseInt(cards[k].getAttribute('data-i'),10)===i);
    updateGraspsNav();
  }
  function renderRaftsEdit(){
    var sc=(raftsData && raftsScenarioIdx!==null)?raftsData.scenarios[raftsScenarioIdx]:null;
    if(!raftsDraft){
      var src=sc || designState.rafts;
      if(!src){ toast('먼저 시나리오를 선택해 주세요.', true); graspsMini=0; renderGrasps(); return; }
      var rb=[], baseRb=(src.rubric && src.rubric.length)?src.rubric:((raftsData && raftsData.rubric)?raftsData.rubric:[]);
      for(var r=0;r<baseRb.length;r++){ rb.push({ criterion:baseRb[r].criterion||'', A:baseRb[r].A||'', B:baseRb[r].B||'', C:baseRb[r].C||'' }); }
      raftsDraft={ title:src.title||'', role:src.role||'', audience:src.audience||'', format:src.format||'', topic:src.topic||'', strongVerb:src.strongVerb||'', task:src.task||'', rubric:rb };
      raftsDraftSource=src.title||'';
    }
    var html='<h2>과제의 요소와 루브릭을 다듬어요</h2>'
      +'<p class="lead">제안된 내용은 출발점이에요. 우리 반 상황에 맞게 어느 칸이든 자유롭게 고치세요. RAFTS 다섯 요소와 학생에게 줄 과제 지시문, 채점 루브릭을 모두 손볼 수 있어요.</p>'
      +'<div class="g-field"><label for="rfTitleInput">과제 제목</label><input type="text" id="rfTitleInput" value="'+esc(raftsDraft.title)+'"></div>';
    for(var i=0;i<RFIELDS.length;i++){
      var f=RFIELDS[i];
      html+='<div class="g-field"><label>'+esc(f.label)+'</label>'
        +'<textarea class="r-edit" data-key="'+f.key+'" rows="2">'+esc(raftsDraft[f.key])+'</textarea></div>';
    }
    html+='<div class="g-field"><label>과제 지시문 (학생에게 주는 글)</label>'
      +'<textarea class="r-task" rows="4">'+esc(raftsDraft.task)+'</textarea></div>';
    html+='<div class="af-rubric-head">채점 루브릭</div>';
    if(raftsDraft.rubric.length){
      html+='<table class="af-rubric"><thead><tr><th>평가 축</th><th>A · 상</th><th>B · 중</th><th>C · 하</th></tr></thead><tbody>';
      for(var ri=0;ri<raftsDraft.rubric.length;ri++){
        var rr=raftsDraft.rubric[ri];
        html+='<tr><td class="af-rubric-crit">'+esc(rr.criterion)+'</td>'
          +'<td><textarea class="r-rubric" data-ri="'+ri+'" data-rk="A" rows="3">'+esc(rr.A)+'</textarea></td>'
          +'<td><textarea class="r-rubric" data-ri="'+ri+'" data-rk="B" rows="3">'+esc(rr.B)+'</textarea></td>'
          +'<td><textarea class="r-rubric" data-ri="'+ri+'" data-rk="C" rows="3">'+esc(rr.C)+'</textarea></td></tr>';
      }
      html+='</tbody></table>';
    } else {
      html+='<p class="lead">루브릭 후보를 받지 못했어요. 시나리오를 다시 제안받으면 루브릭도 함께 생성됩니다.</p>';
    }
    el.graspsBody.innerHTML=html; updateGraspsNav();
  }
  function raftsDraftComplete_(){
    if(!raftsDraft) return false;
    if(!(raftsDraft.title||'').replace(/\s/g,'')) return false;
    for(var i=0;i<RFIELDS.length;i++){ if(!(raftsDraft[RFIELDS[i].key]||'').replace(/\s/g,'')) return false; }
    if(!(raftsDraft.task||'').replace(/\s/g,'')) return false;
    return true;
  }

  // ── 5단계: 수업 흐름 (7단계 활동 선택 + 전개 순서) ──
  function selectedFlow_(){
    var ss=flowStrands_(), byStrand=[], si, t, fk, key, selMap, cand, cus, i, j, entry;
    for(si=0;si<ss.length;si++){
      entry={ strand:ss[si].name };
      for(t=0;t<FPHASES.length;t++){
        fk=FPHASES[t].key; key=fKey_(si,fk); entry[fk]=[];
        selMap=flowSel[key]||{};
        cand=(flowCandidates && flowCandidates[key])?flowCandidates[key]:[];
        for(i=0;i<cand.length;i++){ if(selMap[cand[i].name]) entry[fk].push({ name:cand[i].name, note:cand[i].note, science:cand[i].science }); }
        cus=customFlow[key]||[];
        for(j=0;j<cus.length;j++){ if(selMap[cus[j].name]) entry[fk].push({ name:cus[j].name, note:cus[j].note, science:cus[j].science }); }
      }
      byStrand.push(entry);
    }
    return { byStrand: byStrand };
  }
  function strandTabDone_(si){
    for(var t=0;t<FPHASES.length;t++){
      var m=flowSel[fKey_(si,FPHASES[t].key)]||{}, any=false, k;
      for(k in m){ if(m.hasOwnProperty(k)){ any=true; break; } }
      if(!any) return false;
    }
    return true;
  }
  function updateFlowNav(){
    if(flowMini===0){
      el.flowNext.textContent='다음 →';
      el.flowNext.disabled=!flowUnitComplete_(selectedFlow_());
    } else {
      el.flowNext.textContent='수업 흐름 확정 →';
      el.flowNext.disabled=(!flowSeq || !flowSeq.length || seqMissing_().length>0);
    }
    saveLocal_();
  }
  function flowBasisStr_(){
    return standardsSig_()+'|'+lensName_()+'|'+titleText_()+'|'+coreIdeaText_()+'|'+strandsSig_()+'|'+kwSig_()+'|'+preconsSig_()+'|'+gensSig_()+'|'+graspsCoreSig_();
  }
  function renderFlow(){
    var basis=flowBasisStr_();
    if(flowMini===1 && flowBasis!==basis) flowMini=0; // 상류가 바뀌었으면 활동 고르기부터
    var fp=document.getElementById('flowProgress');
    if(fp) fp.textContent='수업 흐름 · '+(flowMini+1)+'/2 · '+(flowMini===0?'활동 고르기 (스트랜드별)':'단원 전개 순서');
    if(flowMini===0) renderFlowPick(basis);
    else renderFlowSeq();
  }
  function renderFlowPick(basis){
    if(flowBasis!==basis){
      // 상류 변경 → 후보·선택은 새로 받되, 확정해 둔 활동·전개 순서는 보존(복원됨)
      flowCandidates={}; flowSel={};
      flowBasis=basis;
      renderSummary();
    }
    var ss=flowStrands_();
    if(!ss.length){ el.flowBody.innerHTML='<p class="lead">먼저 1단계에서 스트랜드를 확정해 주세요.</p>'; updateFlowNav(); return; }
    if(flowTab>=ss.length) flowTab=0;
    restoreFlowSel_();
    if(!flowCandidates.hasOwnProperty(fKey_(flowTab,FPHASES[0].key))){ fetchFlowStrand_(flowTab); return; }
    renderFlowCards();
  }
  function restoreFlowSel_(){
    if(savedDrafts_ || !objEmpty_(flowSel)) return;
    var saved=(designState.flow && designState.flow.byStrand)?designState.flow.byStrand:[];
    if(!saved.length) return;
    var ss=flowStrands_(), si, sv, x, t, fk, key, arr, n;
    for(si=0;si<ss.length;si++){
      sv=null;
      for(x=0;x<saved.length;x++){ if(saved[x] && saved[x].strand===ss[si].name){ sv=saved[x]; break; } }
      if(!sv) continue;
      for(t=0;t<FPHASES.length;t++){
        fk=FPHASES[t].key; key=fKey_(si,fk); arr=sv[fk]||[];
        for(n=0;n<arr.length;n++){
          if(!flowSel[key]) flowSel[key]={};
          flowSel[key][arr[n].name]=true;
          var cand=(flowCandidates && flowCandidates[key])?flowCandidates[key]:[];
          if(!strandInList_(cand, arr[n].name) && !strandInList_(customFlow[key]||[], arr[n].name)){
            if(!customFlow[key]) customFlow[key]=[];
            customFlow[key].push(arr[n]);
          }
        }
      }
    }
  }
  function fetchFlowStrand_(si){
    var ss=flowStrands_();
    if(si<0 || si>=ss.length) return;
    setLoading(true,'「'+ss[si].name+'」의 일곱 단계 활동을 설계하는 중… ('+(si+1)+'/'+ss.length+')');
    google.script.run.withSuccessHandler(function(res){
        setLoading(false);
        var f=(res && res.flow)?res.flow:{};
        var total=0;
        for(var p=0;p<FPHASES.length;p++){
          var pk=FPHASES[p].key, key=fKey_(si,pk);
          flowCandidates[key]=(f && f[pk])?f[pk]:[];
          total+=flowCandidates[key].length;
          if(customFlow[key] && customFlow[key].length){
            var kept=[], z;
            for(z=0;z<customFlow[key].length;z++){ if(!strandInList_(flowCandidates[key], customFlow[key][z].name)) kept.push(customFlow[key][z]); }
            customFlow[key]=kept;
          }
        }
        if(!total) toast('활동 후보를 받지 못했어요. 다시 시도해 주세요.', true);
        renderFlowCards();
      })
      .withFailureHandler(function(err){ setLoading(false); renderFlowCards(); requestError_(err); })
      .generateFlowStrand(contextForFlowStrand_(si));
  }
  function contextForFlowStrand_(si){
    var ctx=contextForFlow_();
    var ss=flowStrands_(), nm=ss[si].name;
    var sc=designState.concept.strandConcepts||{};
    var gens=[], lensGens=[], i, g;
    for(i=0;i<designState.generalizations.length;i++){
      g=designState.generalizations[i];
      if(g.strand===nm) gens.push(g.name);
      else if(g.strand==='렌즈') lensGens.push(g.name);
    }
    var fq=[], cq=[], qb=(designState.questions&&designState.questions.byGen)?designState.questions.byGen:[];
    for(i=0;i<qb.length;i++){ if(qb[i].strand===nm){ fq=fq.concat(qb[i].factual||[]); cq=cq.concat(qb[i].conceptual||[]); } }
    ctx.strandFocus={ name:nm, order:si+1, total:ss.length, concepts:sc[nm]||[], generalizations:gens, lensGeneralizations:lensGens, factualQuestions:fq, conceptualQuestions:cq };
    return ctx;
  }
  function renderFlowCards(){
    var ss=flowStrands_();
    var html='<h2>스트랜드마다 탐구의 일곱 단계를 짜요</h2>'
      +'<p class="lead">관계 맺기부터 성찰하기까지, <b>스트랜드마다</b> 일곱 단계의 활동을 고릅니다. 각 사이클은 그 스트랜드의 일반화로 수렴하고, 최종 GRASPS 수행은 마지막 스트랜드의 전이하기와 이어져요. <b>권장은 스트랜드마다 모두 채우기</b>지만, 앞뒤 사이클로 이어진다면 일부 단계는 비워 두고 진행해도 됩니다(일곱 단계는 단원 전체에 적어도 한 번씩 있어야 해요).</p>';
    html+='<div class="fl-tabs">';
    for(var s2=0;s2<ss.length;s2++){
      var pc=strandPhaseCount_(s2), mark=(pc===FPHASES.length)?'✓ ':(pc>0?'('+pc+'/'+FPHASES.length+') ':'');
      html+='<button type="button" class="fl-tab '+scClass_(s2)+(s2===flowTab?' on':'')+'" data-si="'+s2+'"><span class="sc-dot"></span>'+mark+esc(strandShort_(s2)+' · '+ss[s2].name)+'</button>';
    }
    html+='</div>';
    if(!flowCandidates.hasOwnProperty(fKey_(flowTab,FPHASES[0].key))){
      html+='<p class="lead">이 스트랜드의 활동 후보를 아직 받지 못했어요.</p>'
        +'<button type="button" class="opt-regen" id="flFetchBtn">이 스트랜드 활동 제안받기</button>';
      el.flowBody.innerHTML=html; updateFlowNav(); return;
    }
    for(var t=0;t<FPHASES.length;t++){
      var fk=FPHASES[t].key, key=fKey_(flowTab,fk), selMap=flowSel[key]||{};
      html+='<div class="q-group"><div class="q-group-title">'+esc(FPHASES[t].label)+'</div><div class="q-group-hint">'+esc(FPHASES[t].hint)+'</div><div class="opt-cards">';
      var cand=flowCandidates[key]||[];
      for(var i=0;i<cand.length;i++){
        var c=cand[i];
        html+='<div class="opt-card fl-card'+(selMap[c.name]?' sel':'')+'" data-si="'+flowTab+'" data-phase="'+fk+'" data-name="'+esc(c.name)+'">'
          +'<div class="opt-name">'+esc(c.name)+'</div>'
          +'<div class="opt-note">'+esc(c.note)+'</div>'
          +(c.science?'<div class="fl-sci">🔬 '+esc(c.science)+'</div>':'')
          +'</div>';
      }
      var cus=customFlow[key]||[];
      for(var j=0;j<cus.length;j++){
        var cu=cus[j];
        html+='<div class="opt-card fl-card'+(selMap[cu.name]?' sel':'')+'" data-si="'+flowTab+'" data-phase="'+fk+'" data-name="'+esc(cu.name)+'">'
          +'<div class="opt-name">'+esc(cu.name)+'</div>'
          +'<div class="opt-note">'+esc(cu.note||'(직접 추가)')+'</div>'
          +(cu.science?'<div class="fl-sci">🔬 '+esc(cu.science)+'</div>':'')
          +'</div>';
      }
      html+='<div class="opt-card opt-custom fl-custom"><div class="strand-add-row"><input type="text" class="fl-add-input" data-si="'+flowTab+'" data-phase="'+fk+'" placeholder="'+esc(FPHASES[t].label)+' 활동 직접 추가">'
        +'<button type="button" class="btn btn-ghost fl-add-btn" data-si="'+flowTab+'" data-phase="'+fk+'">추가</button></div></div>';
      html+='</div></div>';
    }
    html+='<button type="button" class="opt-regen fl-regen" id="flRegen">이 스트랜드 활동 다시 제안받기</button>';
    el.flowBody.innerHTML=html; updateFlowNav();
  }
  function toggleFl(card){
    var si=parseInt(card.getAttribute('data-si'),10), fk=card.getAttribute('data-phase'), name=card.getAttribute('data-name');
    var key=fKey_(si,fk);
    if(!flowSel[key]) flowSel[key]={};
    if(flowSel[key][name]){ delete flowSel[key][name]; card.classList.remove('sel'); }
    else { flowSel[key][name]=true; card.classList.add('sel'); }
    updateFlowNav();
  }
  function addCustomFl(si, fk){
    var inp=el.flowBody.querySelector('.fl-add-input[data-si="'+si+'"][data-phase="'+fk+'"]');
    if(!inp) return;
    var v=(inp.value||'').trim();
    if(!v){ toast('추가할 활동을 입력하세요.', true); return; }
    var key=fKey_(si,fk);
    if(!customFlow[key]) customFlow[key]=[];
    if(!flowSel[key]) flowSel[key]={};
    var cand=(flowCandidates && flowCandidates[key])?flowCandidates[key]:[];
    if(strandInList_(cand, v) || strandInList_(customFlow[key], v)){ flowSel[key][v]=true; toast('이미 목록에 있어 선택만 했어요.'); }
    else { customFlow[key].push({ name:v, note:'(직접 추가)', science:'' }); flowSel[key][v]=true; }
    renderFlowCards();
  }
  function goFlowNext(){
    if(flowMini===0){
      var s=selectedFlow_();
      var um=flowMissingUnit_(s);
      if(um.length){
        toast('단원 전체에서 빠진 단계가 있어요: '+um.join(', ')+'. 일곱 단계는 적어도 한 스트랜드에는 있어야 해요.', true); return;
      }
      var proceed=function(){ designState.flow=s; renderSummary(); flowMini=1; renderFlow(); window.scrollTo(0,0); };
      var gaps=flowStrandGaps_(s);
      if(gaps.length){
        var shown=gaps.slice(0,8).join(', ')+(gaps.length>8?' 외 '+(gaps.length-8)+'개':'');
        showConfirm_('비워 둔 단계가 있어요',
          '<p>아직 활동을 고르지 않은 단계예요:</p>'
          +'<p style="font-weight:700;color:var(--accent-deep)">'+esc(shown)+'</p>'
          +'<p>이 스트랜드들은 앞뒤 사이클의 활동으로 이어가는 설계인가요? 의도하신 게 맞다면 이대로 진행해도 됩니다.</p>',
          '네, 이대로 진행', '돌아가서 채우기', proceed);
        return;
      }
      proceed(); return;
    }
    var miss=seqMissing_();
    if(!flowSeq || !flowSeq.length || miss.length){
      var ml=[]; for(var m=0;m<miss.length && m<4;m++) ml.push(seqLabel_(miss[m]));
      toast('활동을 고른 단계가 모두 순서에 들어가야 확정할 수 있어요. 빠진 예: '+(ml.length?ml.join(', ')+(miss.length>4?' 외 '+(miss.length-4)+'개':''):'전체'), true); return;
    }
    designState.flowSequence=flowSeq.slice(); renderSummary();
    confirmAdvance_(6);
  }
  function goFlowPrev(){
    if(flowMini>0){ flowMini--; renderFlow(); window.scrollTo(0,0); }
    else goToStep(4);
  }
  function renderFlowSeq(){
    var ss=flowStrands_();
    if(!flowSeq){
      flowSeq=(designState.flowSequence && designState.flowSequence.length)?designState.flowSequence.slice():defaultFlowSeq_();
    }
    // 1/2에서 비운 칸의 칩은 매 진입 시 정리(이전에 만들어 둔 순서가 남아 있어도)
    var pruned=[]; for(var pp=0;pp<flowSeq.length;pp++){ if(flowComboHasSel_(flowSeq[pp])) pruned.push(flowSeq[pp]); }
    if(pruned.length!==flowSeq.length) flowSeq=pruned;
    if(seqInsertAt===null || seqInsertAt<0 || seqInsertAt>flowSeq.length) seqInsertAt=flowSeq.length;
    if(seqStrand>=ss.length) seqStrand=0;
    var html='<h2>단원 전개 순서를 짜요</h2>'
      +'<p class="lead">단원이 실제로 흘러가는 순서예요. 기본 초안은 <b>활동을 고른 단계들</b>로 짜여집니다(1/2에서 비워 둔 단계는 빠져요). 칩 사이의 <b>＋ 자리</b>를 탭해 위치를 고르고, 아래에서 <b>스트랜드를 먼저 고른 뒤 단계 단추</b>를 탭하면 그 자리에 들어가요. 칩의 ✕로 빼고, 사이클 사이에 성찰하기를 끼우는 식의 재구성도 자유입니다.</p>';
    html+='<div class="seq-legend">';
    for(var l=0;l<ss.length;l++){ html+='<span class="seq-leg '+scClass_(l)+'">'+esc(strandShort_(l)+' · '+ss[l].name)+'</span>'; }
    html+='</div>';
    html+='<div class="seq-line">';
    if(!flowSeq.length){
      html+='<button type="button" class="seq-gap'+(seqInsertAt===0?' on':'')+'" data-pos="0">+</button>';
      html+='<span class="seq-empty">아직 비어 있어요 — 아래 단추로 순서를 만들어 주세요.</span>';
    } else {
      for(var i=0;i<flowSeq.length;i++){
        html+='<button type="button" class="seq-gap'+(seqInsertAt===i?' on':'')+'" data-pos="'+i+'">+</button>';
        var ci=parseInt(String(flowSeq[i]).split(':')[0],10); if(isNaN(ci)) ci=0;
        html+='<span class="seq-chip '+scClass_(ci)+'" data-i="'+i+'">'+esc(seqLabel_(flowSeq[i]))+'<span class="x">✕</span></span>';
      }
      html+='<button type="button" class="seq-gap'+(seqInsertAt===flowSeq.length?' on':'')+'" data-pos="'+flowSeq.length+'">+</button>';
    }
    html+='</div>';
    html+='<div class="seq-strands">';
    for(var s3=0;s3<ss.length;s3++){
      html+='<button type="button" class="seq-strand '+scClass_(s3)+(s3===seqStrand?' on':'')+'" data-si="'+s3+'"><span class="sc-dot"></span>'+esc(strandShort_(s3)+' · '+ss[s3].name)+'</button>';
    }
    html+='</div>';
    html+='<div class="seq-palette">';
    for(var p=0;p<FPHASES.length;p++){
      var pk2=fKey_(seqStrand,FPHASES[p].key), emp=!flowComboHasSel_(pk2);
      html+='<button type="button" class="btn btn-ghost seq-add '+scClass_(seqStrand)+(emp?' is-empty':'')+'" data-key="'+pk2+'">+ '+esc(FPHASES[p].label)+'</button>';
    }
    html+='</div>';
    html+='<div class="seq-tools"><button type="button" class="btn btn-ghost" id="seqDefaultBtn">기본 순서로</button><button type="button" class="btn btn-ghost" id="seqClearBtn">비우기</button></div>';
    var miss=seqMissing_();
    if(miss.length){
      var ml=[]; for(var m=0;m<miss.length && m<6;m++) ml.push(seqLabel_(miss[m]));
      html+='<div class="seq-warn">순서에 아직 없는 단계(활동을 골라 둔 단계예요): '+esc(ml.join(', '))+(miss.length>6?' 외 '+(miss.length-6)+'개':'')+' — 활동을 고른 단계는 모두 순서에 있어야 확정할 수 있어요. 위 스트랜드·단계 단추로 끼워 넣거나 「기본 순서로」를 누르면 채워져요. 1/2에서 비워 둔 단계는 넣지 않아도 됩니다.</div>';
    }
    html+=lessonPlanHtml_();
    el.flowBody.innerHTML=html; updateFlowNav();
  }

  // ── 6단계: 활동 전략 (단계별 공통 루틴 + 스트랜드별 예외) ──
  function stGroupC_(fk){ return 'c\u0001'+fk; }
  function stGroupO_(fk,si){ return 'o\u0001'+fk+'\u0001'+si; }
  function stPhaseOfGroup_(group){ return String(group).split('\u0001')[1]; }
  function stList_(fk, group){
    var out=[], seen={}, i, c;
    var cand=(stCandidates && stCandidates[fk])?stCandidates[fk]:[];
    for(i=0;i<cand.length;i++){ c=cand[i]; if(!seen[c.name]){ seen[c.name]=true; out.push(c); } }
    var cu=customSt[group]||[];
    for(i=0;i<cu.length;i++){ c=cu[i]; if(!seen[c.name]){ seen[c.name]=true; out.push(c); } }
    return out;
  }
  function stPicked_(fk, group){
    var list=stList_(fk,group), out=[], j;
    for(j=0;j<list.length;j++){ if(stSel[kwKey_(group,list[j].name)]) out.push({ name:list[j].name, note:list[j].note, science:list[j].science }); }
    return out;
  }
  function selectedSt_(){
    var common=emptyFlowObj_(), overrides={}, ss=flowStrands_(), t, si;
    for(t=0;t<FPHASES.length;t++){
      var fk=FPHASES[t].key;
      common[fk]=stPicked_(fk, stGroupC_(fk));
      for(si=0;si<ss.length;si++){
        var ov=stPicked_(fk, stGroupO_(fk,si));
        if(ov.length) overrides[fk+'\u0001'+si]=ov;
      }
    }
    return { common:common, overrides:overrides };
  }
  function stCommonComplete_(common){ for(var t=0;t<FPHASES.length;t++){ var a=common[FPHASES[t].key]; if(!a || !a.length) return false; } return true; }
  function updateStNav(){
    el.stNext.disabled=!stCommonComplete_(selectedSt_().common);
    saveLocal_();
  }
  function renderStrategy(){
    var basis=stBasisStr_();
    if(!stCandidates || stBasis!==basis){
      if(stBasis!==basis){
        stSel={};
        renderSummary();
      }
      stBasis=basis;
      setLoading(true,'단계별 사고 전략을 고르는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          var s=(res && res.strategies)?res.strategies:{};
          stCandidates={};
          var total=0;
          for(var p=0;p<FPHASES.length;p++){
            var pk=FPHASES[p].key;
            stCandidates[pk]=(s && s[pk])?s[pk]:[];
            total+=stCandidates[pk].length;
          }
          if(!total) toast('전략 후보를 받지 못했어요. 다시 시도해 주세요.', true);
          renderStrategyCards();
        })
        .withFailureHandler(function(err){ setLoading(false); stCandidates={}; renderStrategyCards(); requestError_(err); })
        .generateStrategies(contextForStrategies_());
      return;
    }
    renderStrategyCards();
  }
  function stRestoreSel_(){
    if(savedDrafts_ || !objEmpty_(stSel)) return;
    var common=designState.strategies||{}, ov=designState.strategyOverrides||{}, ss=flowStrands_(), t, n, arr, gk, list, z, inL;
    for(t=0;t<FPHASES.length;t++){
      var fk=FPHASES[t].key; gk=stGroupC_(fk); arr=common[fk]||[];
      for(n=0;n<arr.length;n++){
        stSel[kwKey_(gk,arr[n].name)]=true;
        list=(stCandidates&&stCandidates[fk])?stCandidates[fk]:[]; inL=false;
        for(z=0;z<list.length;z++){ if(list[z].name===arr[n].name){ inL=true; break; } }
        if(!inL && !strandInList_(customSt[gk]||[], arr[n].name)){ if(!customSt[gk]) customSt[gk]=[]; customSt[gk].push(arr[n]); }
      }
      for(var si=0;si<ss.length;si++){
        var ok=fk+'\u0001'+si, oarr=ov[ok]; if(!oarr) continue;
        gk=stGroupO_(fk,si);
        if(oarr.length) stExpanded[fk]=true;
        for(n=0;n<oarr.length;n++){
          stSel[kwKey_(gk,oarr[n].name)]=true;
          list=(stCandidates&&stCandidates[fk])?stCandidates[fk]:[]; inL=false;
          for(z=0;z<list.length;z++){ if(list[z].name===oarr[n].name){ inL=true; break; } }
          if(!inL && !strandInList_(customSt[gk]||[], oarr[n].name)){ if(!customSt[gk]) customSt[gk]=[]; customSt[gk].push(oarr[n]); }
        }
      }
    }
  }
  function renderStrategyCards(){
    stRestoreSel_();
    var ss=flowStrands_();
    function cardsFor(fk, group){
      var list=stList_(fk,group), h='', i;
      for(i=0;i<list.length;i++){
        var c=list[i];
        h+='<div class="opt-card st-card'+(stSel[kwKey_(group,c.name)]?' sel':'')+'" data-group="'+esc(group)+'" data-name="'+esc(c.name)+'">'
          +'<div class="opt-name">'+esc(c.name)+'</div><div class="opt-note">'+esc(c.note||'(직접 추가)')+'</div>'
          +(c.science?'<div class="fl-sci">🔬 '+esc(c.science)+'</div>':'')+'</div>';
      }
      h+='<div class="opt-card opt-custom st-custom"><div class="strand-add-row"><input type="text" class="st-add-input" data-group="'+esc(group)+'" placeholder="전략 직접 추가">'
        +'<button type="button" class="btn btn-ghost st-add-btn" data-group="'+esc(group)+'">추가</button></div></div>';
      return h;
    }
    var html='<h2>사이클마다 반복할 \'공통 사고 루틴\'을 골라요</h2>'
      +'<p class="lead">활동(5단계)은 스트랜드마다 다르지만, 사고 전략은 <b>단계에 붙는 공통 루틴</b>이에요. 같은 루틴을 S1→S4 사이클마다 반복하면 도구가 손에 익어 학생의 생각이 내용에 집중됩니다(절차화·자동화 🔬). 단계마다 1개 이상 고르고, 특정 스트랜드만 다르게 하고 싶으면 <b>「스트랜드별로 다르게」</b>를 펼쳐 그 칸만 바꾸면 돼요.</p>';
    for(var t=0;t<FPHASES.length;t++){
      var fk=FPHASES[t].key;
      var acts=[], bs=(designState.flow&&designState.flow.byStrand)?designState.flow.byStrand:[], seenA={};
      for(var b=0;b<bs.length;b++){ var aa=bs[b][fk]||[]; for(var ai=0;ai<aa.length;ai++){ if(!seenA[aa[ai].name]){ seenA[aa[ai].name]=true; acts.push(aa[ai].name); } } }
      html+='<div class="q-group"><div class="q-group-title">'+esc(FPHASES[t].label)+'</div>'
        +'<div class="q-group-hint">'+(acts.length?('이 단계 활동(전 스트랜드): '+esc(acts.join(' · '))):'')+'</div>';
      html+='<div class="st-common-label">공통 (모든 스트랜드 기본)</div>';
      html+='<div class="opt-cards">'+cardsFor(fk, stGroupC_(fk))+'</div>';
      if(ss.length>1){
        var exp=!!stExpanded[fk];
        html+='<button type="button" class="st-expand" data-phase="'+fk+'">'+(exp?'▴ 스트랜드별 예외 접기':'▾ 스트랜드별로 다르게 지정')+'</button>';
        if(exp){
          html+='<div class="st-ov-wrap">';
          for(var si=0;si<ss.length;si++){
            var og=stGroupO_(fk,si), hasOv=false, kk;
            for(kk in stSel){ if(stSel.hasOwnProperty(kk) && kk.indexOf(og+'\u0001')===0){ hasOv=true; break; } }
            html+='<div class="st-ov"><div class="st-ov-head"><span class="sc-dot '+scClass_(si)+'"></span>'+esc(strandShort_(si)+' · '+ss[si].name)+(hasOv?'':' <span class="st-ov-same">— 비워 두면 공통과 동일</span>')+'</div>';
            html+='<div class="opt-cards">'+cardsFor(fk, og)+'</div></div>';
          }
          html+='</div>';
        }
      }
      html+='</div>';
    }
    html+='<button type="button" class="opt-regen st-regen" id="stRegen">다른 전략으로 다시 제안받기</button>';
    el.stBody.innerHTML=html; updateStNav();
  }
  function toggleSt(card){
    var group=card.getAttribute('data-group'), name=card.getAttribute('data-name'), key=kwKey_(group,name);
    if(stSel[key]){ delete stSel[key]; card.classList.remove('sel'); }
    else { stSel[key]=true; card.classList.add('sel'); }
    updateStNav();
  }
  function addCustomSt(group){
    if(!group) return;
    var fk=stPhaseOfGroup_(group);
    var inp=el.stBody.querySelector('.st-add-input[data-group="'+group+'"]');
    if(!inp) return;
    var v=(inp.value||'').trim();
    if(!v){ toast('추가할 전략을 입력하세요.', true); return; }
    var list=stList_(fk, group);
    if(strandInList_(list, v)){ stSel[kwKey_(group,v)]=true; toast('이미 목록에 있어 선택만 했어요.'); }
    else { if(!customSt[group]) customSt[group]=[]; customSt[group].push({ name:v, note:'(직접 추가)', science:'' }); stSel[kwKey_(group,v)]=true; }
    renderStrategyCards();
  }
  function goStNext(){
    var s=selectedSt_();
    if(!stCommonComplete_(s.common)){ toast('일곱 단계 모두 공통 전략을 1개 이상씩 선택해 주세요.', true); return; }
    designState.strategies=s.common; designState.strategyOverrides=s.overrides; renderSummary();
    confirmAdvance_(7);
  }

  // ── 7단계: 검토·완성 (자체 점검 + 교사 성찰 + 단원 개요) ──
  var RV_MINI=['자체 점검','교사 성찰','단원 개요','완성'];
  var RV_VISIBLE=3; // 진행 표시에 쓰는 미니스텝 수(완성 제외)
  function updateRvNav(){
    if(rvMini===0){
      el.rvNext.textContent='다음 →';
      el.rvNext.disabled=!rvData;
    } else if(rvMini===1){
      el.rvNext.textContent='다음 →';
      el.rvNext.disabled=false; // 교사 성찰은 권장이라 비워도 진행 가능
    } else if(rvMini===2){
      el.rvNext.textContent='단원 설계 완성 →';
      el.rvNext.disabled=!(ovDraft||'').replace(/\s/g,'');
    } else {
      el.rvNext.textContent='설계 완료';
      el.rvNext.disabled=true;
    }
    saveLocal_();
  }
  function renderReview(){
    if(rvMini>0 && rvBasis!==reviewBasis_()) rvMini=0; // 상류가 바뀌었으면 재점검부터
    document.getElementById('rvProgress').textContent='검토·완성 · '+(Math.min(rvMini,RV_VISIBLE-1)+1)+'/'+RV_VISIBLE+' · '+RV_MINI[rvMini];
    if(rvMini===3){ renderRvDone(); return; }
    if(rvMini===2){ renderOverview(); return; }
    if(rvMini===1){ renderReflect(); return; }
    renderRvCheck();
  }
  function renderRvCheck(){
    var basis=reviewBasis_();
    if(!rvData || rvBasis!==basis){
      if(rvBasis!==basis){
        // 점검 결과는 무효화하되, 다듬어 둔 단원 개요 초안(ovDraft)과 교사 성찰 메모(reflectAns)는 보존
        designState.review=null; ovSelIdx=null;
        expInfo={ docId:'', docUrl:'', pdfUrl:'' };
        renderSummary();
      }
      rvBasis=basis;
      setLoading(true,'설계 전체를 점검하는 중…');
      google.script.run.withSuccessHandler(function(res){
          setLoading(false);
          rvData={ check:(res && res.check)?res.check:[], overviews:(res && res.overviews)?res.overviews:[] };
          if(!rvData.check.length) toast('점검 결과를 받지 못했어요. 다시 시도해 주세요.', true);
          renderRvCheckCards();
        })
        .withFailureHandler(function(err){ setLoading(false); rvData={check:[],overviews:[]}; renderRvCheckCards(); requestError_(err); })
        .generateReview(contextForReview_());
      return;
    }
    renderRvCheckCards();
  }
  function rvCheckMap_(){
    var map={};
    if(rvData && rvData.check){ for(var i=0;i<rvData.check.length;i++) map[rvData.check[i].id]=rvData.check[i]; }
    return map;
  }
  function renderRvCheckCards(){
    var map=rvCheckMap_(), pass=0, warn=0, i, it, r;
    for(i=0;i<CHECK_ITEMS.length;i++){ r=map[CHECK_ITEMS[i].id]; if(r && r.status==='warn') warn++; else if(r && r.status==='pass') pass++; }
    var html=alignmentHtml_()+'<h2>설계를 스스로 점검해요</h2>'
      +'<p class="lead">학습과학과 개념 기반 탐구의 기준 10가지로 단원 전체를 점검합니다. AI 의견은 교사의 검토를 돕는 참고 자료입니다. <b>보완 권고(⚠)</b>가 있으면 위 스텝퍼를 눌러 해당 단계로 돌아가 손볼 수 있고, 교사의 판단으로 그대로 진행해도 됩니다.</p>'
      +'<div class="chk-sum">통과 '+pass+' · 보완 권고 '+warn+(pass+warn<CHECK_ITEMS.length?' · 미평가 '+(CHECK_ITEMS.length-pass-warn):'')+'</div>';
    for(i=0;i<CHECK_ITEMS.length;i++){
      it=CHECK_ITEMS[i]; r=map[it.id];
      var status=r&&r.status==='pass'?'pass':(r&&r.status==='warn'?'warn':null);
      var jumpTo=(status==='warn' && CHECK_STEP[it.id]!==undefined)?CHECK_STEP[it.id]:null;
      html+='<div class="chk-card'+(jumpTo!==null?' chk-jump':'')+'"'+(jumpTo!==null?' data-step="'+jumpTo+'"':'')+'>'
        +'<div class="chk-head"><span class="chk-badge '+(status==='warn'?'warn':'pass')+'">'+(status===null?'—':(status==='warn'?'⚠ 보완':'✓ 통과'))+'</span><span>'+esc(it.label)+'</span></div>'
        +(r && r.evidence?'<div class="chk-evi">'+esc(r.evidence)+'</div>':'')
        +(r && r.status==='warn' && r.advice?'<div class="chk-adv">제안: '+esc(r.advice)+'</div>':'')
        +(jumpTo!==null?'<div class="chk-go">「'+esc(STEPS[jumpTo].label)+'」 단계로 가서 보완하기 →</div>':'')
        +'</div>';
    }
    html+='<button type="button" class="opt-regen rv-regen" id="rvRegen">다시 점검받기</button>';
    el.rvBody.innerHTML=html; updateRvNav();
  }
  function renderOverview(){
    // 기존 확정본/초안 복원
    if(!ovDraft && designState.review && designState.review.overview){ ovDraft=designState.review.overview; ovDraftSource=designState.review.overview; }
    var html='<h2>학생에게 들려줄 단원 개요를 써요</h2>'
      +'<p class="lead">단원 첫 시간, 아이들의 마음에 불을 붙이는 소개문이에요(에릭슨·래닝 11단계). 하나를 고르면 아래 칸에 들어오고, 우리 반 말투로 자유롭게 다듬을 수 있어요.</p>'
      +'<div class="opt-cards">';
    var ovs=(rvData && rvData.overviews)?rvData.overviews:[];
    for(var i=0;i<ovs.length;i++){
      html+='<div class="opt-card ov-card'+(ovSelIdx===i?' sel':'')+'" data-i="'+i+'">'
        +'<div class="opt-note" style="white-space:pre-wrap">'+esc(ovs[i].text)+'</div>'
        +(ovs[i].note?'<div class="fl-sci">'+esc(ovs[i].note)+'</div>':'')
        +'</div>';
    }
    html+='</div>'
      +'<div class="g-field"><label for="ovDraftTa">단원 개요 다듬기</label>'
      +'<textarea id="ovDraftTa" rows="5" placeholder="후보를 고르거나 직접 써 주세요.">'+esc(ovDraft)+'</textarea></div>';
    el.rvBody.innerHTML=html; updateRvNav();
  }
  function selectOv(i){
    var ovs=(rvData && rvData.overviews)?rvData.overviews:[];
    if(i<0 || i>=ovs.length) return;
    ovSelIdx=i;
    if(ovDraftSource!==ovs[i].text){ ovDraft=ovs[i].text; ovDraftSource=ovs[i].text; }
    renderOverview();
  }
  // [교사 성찰] AI 제안 없이, 교사가 단원 설계를 스스로 돌아보는 '수업 전' 성찰 질문들
  function renderReflect(){
    // 저장된 답 복원
    if(!savedDrafts_ && objEmpty_(reflectAns) && designState.review && designState.review.reflect){
      var saved=designState.review.reflect;
      for(var s in saved){ if(saved.hasOwnProperty(s)) reflectAns[s]=saved[s]; }
    }
    var html='<h2>설계한 단원을 스스로 돌아봐요</h2>'
      +'<p class="lead">개념 기반 탐구의 단원 설계는 수업 전 \'교사의 성찰\'에서 깊어져요(French & Marschall, 2017). 아래는 정답을 채우는 칸이 아니라, 내 설계를 한 번 더 비춰 보는 질문들이에요. 떠오르는 만큼만 자유롭게 적어도 되고, 비워 두고 넘어가도 괜찮아요.</p>';
    for(var i=0;i<REFLECT_Q.length;i++){
      html+='<div class="g-field"><label for="reflTa_'+i+'">'+(i+1)+'. '+esc(REFLECT_Q[i])+'</label>'
        +'<textarea id="reflTa_'+i+'" class="refl-ta" data-i="'+i+'" rows="3" placeholder="내 생각을 적어 보세요 (선택)">'+esc(reflectAns[i]||'')+'</textarea></div>';
    }
    el.rvBody.innerHTML=html; updateRvNav();
  }
  function renderRvDone(){
    var d=designState, ovHtml=(d.review && d.review.overview)?('<div class="ph-note" style="white-space:pre-wrap">'+esc(d.review.overview)+'</div>'):'';
    // 교사 성찰을 적었으면 다시 볼 수 있게 표시(내보내기엔 포함 안 됨 — 화면 성찰용)
    var reflHtml='';
    if(d.review && d.review.reflect){
      var items='';
      for(var ri=0;ri<REFLECT_Q.length;ri++){
        var ra=d.review.reflect[ri];
        if(ra && ra.replace(/\s/g,'')) items+='<div style="margin:8px 0"><div style="font-weight:700;font-size:13px;color:var(--ink-soft)">'+esc(REFLECT_Q[ri])+'</div><div style="white-space:pre-wrap;font-size:13.5px;margin-top:2px">'+esc(ra)+'</div></div>';
      }
      if(items) reflHtml='<div class="exp-area"><div class="sum-label" style="margin-bottom:6px">나의 교사 성찰</div>'+items+'</div>';
    }
    el.rvBody.innerHTML='<h2>단원 설계가 완성되었습니다</h2>'
      +'<p class="lead">성취기준부터 단원 개요까지 모든 단계가 확정되었고, 이 브라우저에 자동 저장되어 있어요. 아래에서 설계안을 <b>워드(.docx) 파일</b>로 내려받고, 필요하면 <b>PDF</b>로도 저장할 수 있습니다. 받은 파일은 그대로 열거나 구글 드라이브에 올려 문서로 편집할 수 있어요.</p>'
      +ovHtml
      +'<div class="exp-area" id="expArea"></div>'
      +reflHtml;
    renderExportArea_();
    updateRvNav();
  }
  function renderExportArea_(){
    var ea=document.getElementById('expArea');
    if(!ea) return;
    var html='<div class="exp-row">'
      +'<button type="button" class="btn btn-primary" id="exportDocsBtn">📄 워드(.docx) 내려받기</button>'
      +'<button type="button" class="btn btn-ghost" id="exportPdfBtn">🖨 PDF로 저장</button>'
      +'</div>'
      +'<div class="exp-note">워드 파일은 곧바로 다운로드됩니다. PDF는 인쇄 화면이 열리면 <b>대상</b>을 “PDF로 저장”으로 선택하세요. 설계를 수정한 뒤 다시 누르면 최신 내용으로 새로 만들어집니다.</div>';
    ea.innerHTML=html;
  }
  function exportPayload_(){
    var d=designState, c=d.concept;
    function names_(arr){ var o=[]; for(var k=0;k<(arr?arr.length:0);k++) o.push(arr[k].name); return o; }
    var stds=[];
    for(var i=0;i<d.selectedStandards.length;i++) stds.push({ code:d.selectedStandards[i].code, statement:d.selectedStandards[i].statement });
    var flowTable=[], fbs2=(d.flow&&d.flow.byStrand)?d.flow.byStrand:[];
    for(var fb=0;fb<fbs2.length;fb++){
      for(var t=0;t<FPHASES.length;t++){
        var fk=FPHASES[t].key;
        flowTable.push({ strand:(t===0?(strandShort_(fb)+' · '+fbs2[fb].strand):''), phase:FPHASES[t].label, activities:fbs2[fb][fk]||[] });
      }
    }
    var strategiesTable=[], ovS=d.strategyOverrides||{}, strS=(d.concept&&d.concept.strands)?d.concept.strands:[];
    for(var t9=0;t9<FPHASES.length;t9++){
      var fk9=FPHASES[t9].key, ovRows=[];
      for(var oo=0;oo<strS.length;oo++){
        var okk=fk9+'\u0001'+oo, oar=ovS[okk];
        if(oar && oar.length) ovRows.push({ strand:('S'+(oo+1)+' · '+strS[oo].name), strategies:oar });
      }
      strategiesTable.push({ phase:FPHASES[t9].label, strategies:(d.strategies&&d.strategies[fk9])?d.strategies[fk9]:[], overrides:ovRows });
    }
    var seq=[];
    if(d.flowSequence){ for(var s=0;s<d.flowSequence.length;s++){ if(!flowComboHasSel_(d.flowSequence[s])) continue; seq.push(seqLabel_(d.flowSequence[s])); } }
    var checkRows=[], cmap=(d.review&&d.review.check)?d.review.check:[], byId={};
    for(var m=0;m<cmap.length;m++) byId[cmap[m].id]=cmap[m];
    for(var ci=0;ci<CHECK_ITEMS.length;ci++){
      var it=CHECK_ITEMS[ci], r=byId[it.id];
      if(r) checkRows.push({ label:it.label, status:r.status, evidence:r.evidence||'', advice:(r.status==='warn'&&r.advice)?r.advice:'' });
    }
    return {
      teachingContext:d.teachingContext||{}, lessonPlan:d.lessonPlan||[],
      title:titleText_(),
      titleNote:(c.title&&c.title.note&&c.title.note!=='(직접 입력)')?c.title.note:'',
      gradeBand:d.gradeBand, subject:d.subject,
      standards:stds,
      lens:lensName_(),
      lensNote:lensNotes_(),
      coreIdea:coreIdeaText_(),
      coreIdeaNote:(c.coreIdea&&c.coreIdea.note&&c.coreIdea.note!=='(직접 입력)')?c.coreIdea.note:'',
      strands:(function(){ var o=[], sm=c.strandConcepts||{}; for(var k=0;k<c.strands.length;k++){ var nm=c.strands[k].name, cs=sm[nm]; o.push(nm+((cs&&cs.length)?' ('+cs.join(', ')+')':'')); } return o; })(),
      preconceptions:names_(c.preconceptions),
      generalizations:(function(){ var o=[]; for(var k=0;k<d.generalizations.length;k++){ var g=d.generalizations[k]; o.push((g.strand?'['+g.strand+'] ':'')+g.name); } return o; })(),
      questions:d.questions,
      assessFramework:d.assessFramework||'grasps',
      grasps:d.grasps,
      rafts:d.rafts,
      flowTable:flowTable,
      strategiesTable:strategiesTable,
      sequence:seq,
      checkRows:checkRows,
      overview:(d.review&&d.review.overview)?d.review.overview:''
    };
  }
  function doExportDocs(){
    setLoading(true,'워드 문서를 만드는 중…');
    google.script.run.withSuccessHandler(function(res){
        setLoading(false);
        toast('워드 파일이 다운로드됐어요 — '+(res&&res.name?res.name:'단원 설계.docx'));
      })
      .withFailureHandler(function(err){ setLoading(false); toast('워드 생성 실패: '+err.message, true); })
      .exportDesign(exportPayload_());
  }
  function doExportPdf(){
    setLoading(true,'인쇄 화면을 준비하는 중…');
    google.script.run.withSuccessHandler(function(res){
        setLoading(false);
        toast('인쇄 화면에서 “PDF로 저장”을 선택하세요.');
      })
      .withFailureHandler(function(err){ setLoading(false); toast('PDF 준비 실패: '+err.message, true); })
      .exportPdf(exportPayload_());
  }
  function goRvNext(){
    if(rvMini===0){
      if(!rvData){ toast('점검 결과를 기다리는 중이에요.', true); return; }
      designState.review={ check:rvData.check, overview:(designState.review && designState.review.overview)||'', reflect:(designState.review && designState.review.reflect)||{} };
      renderSummary();
      rvMini=1; renderReview(); window.scrollTo(0,0); return;
    }
    if(rvMini===1){
      // 교사 성찰: 비워도 진행 가능. 적은 내용만 저장.
      if(!designState.review) designState.review={ check:(rvData?rvData.check:[]), overview:'', reflect:{} };
      var rsave={};
      for(var rk in reflectAns){ if(reflectAns.hasOwnProperty(rk) && (reflectAns[rk]||'').replace(/\s/g,'')) rsave[rk]=reflectAns[rk]; }
      designState.review.reflect=rsave;
      renderSummary();
      rvMini=2; renderReview(); window.scrollTo(0,0); return;
    }
    if(rvMini===2){
      if(!(ovDraft||'').replace(/\s/g,'')){ toast('단원 개요를 고르거나 직접 써 주세요.', true); return; }
      if(!designState.review) designState.review={ check:(rvData?rvData.check:[]), overview:'', reflect:{} };
      designState.review.overview=ovDraft;
      renderSummary();
      rvMini=3; renderReview(); window.scrollTo(0,0);
      toast('단원 설계가 완성되었습니다!');
      return;
    }
  }
  function goRvPrev(){
    if(rvMini>0){ rvMini--; renderReview(); window.scrollTo(0,0); }
    else goToStep(6);
  }

  // ── 자리표시 미니스텝 ──
  function renderConceptPlaceholder(i){
    el.conceptBody.innerHTML='<div class="mini-ph"><h2>'+esc(CONCEPT_MINI[i])+'</h2>'
      +'<p class="ph-note">이 미니스텝은 다음 빌드에서 만들어집니다. 지금까지 확정한 내용은 오른쪽 "지금까지의 단원"에 남아 있어요.</p></div>';
    updateConceptNav();
  }

  // ── 요약 패널 ──
  function toggleSummary(){
    var s=el.summaryAside, t=document.getElementById('summaryToggle');
    var collapsed=s.classList.toggle('collapsed');
    t.textContent=collapsed?'펴기':'접기';
  }
  function summarySection_(label, inner){ return '<div class="sum-section"><div class="sum-label">'+esc(label)+'</div>'+inner+'</div>'; }
  function renderSummary(){
    var d=designState, html='';
    if(d.selectedStandards.length){
      var lis='';
      for(var i=0;i<d.selectedStandards.length;i++){ var s=d.selectedStandards[i]; lis+='<li><b>'+esc(s.code)+'</b> '+esc(s.statement)+'</li>'; }
      html+=summarySection_('성취기준', '<div class="sum-meta">'+esc(d.gradeBand)+' · '+esc(d.subject)+'</div><ul class="sum-list">'+lis+'</ul>');
    }
    var lensArr_ = d.concept.lens ? (typeof d.concept.lens.length==='number' ? d.concept.lens : (d.concept.lens.name?[d.concept.lens]:[])) : [];
    if(lensArr_.length){
      var lensVal_='';
      for(var li_=0;li_<lensArr_.length;li_++){
        var why=(lensArr_[li_].rationale && lensArr_[li_].rationale!=='(직접 입력)')?'<div class="sum-meta">'+esc(lensArr_[li_].rationale)+'</div>':'';
        lensVal_+='<div class="sum-val">'+esc(lensArr_[li_].name)+'</div>'+why;
      }
      html+=summarySection_('개념적 렌즈'+(lensArr_.length>1?' ('+lensArr_.length+')':''), lensVal_);
    }
    if(d.concept.title){
      var tnote=(d.concept.title.note && d.concept.title.note!=='(직접 입력)')?'<div class="sum-meta">'+esc(d.concept.title.note)+'</div>':'';
      html+=summarySection_('단원명', '<div class="sum-val">'+esc(d.concept.title.title)+'</div>'+tnote);
    }
    if(d.concept.coreIdea){
      var inote=(d.concept.coreIdea.note && d.concept.coreIdea.note!=='(직접 입력)')?'<div class="sum-meta">'+esc(d.concept.coreIdea.note)+'</div>':'';
      html+=summarySection_('핵심 아이디어', '<div class="sum-val">'+esc(d.concept.coreIdea.statement)+'</div>'+inote);
    }
    if(d.concept.strands && d.concept.strands.length){
      var sls='', scMap=d.concept.strandConcepts||{};
      for(var i3=0;i3<d.concept.strands.length;i3++){
        var snm=d.concept.strands[i3].name, cs=scMap[snm];
        sls+='<li>'+esc(snm)+(cs&&cs.length?' <span class="sum-kw">'+esc(cs.join(', '))+'</span>':'')+'</li>';
      }
      html+=summarySection_('스트랜드', '<ul class="sum-list">'+sls+'</ul>');
    }
    if(d.concept.preconceptions && d.concept.preconceptions.length){
      var pls='';
      for(var i4=0;i4<d.concept.preconceptions.length;i4++){ pls+='<li>'+esc(d.concept.preconceptions[i4].name)+'</li>'; }
      html+=summarySection_('예상 선개념·오개념', '<ul class="sum-list">'+pls+'</ul>');
    }
    if(d.generalizations && d.generalizations.length){
      var gls='';
      for(var i5=0;i5<d.generalizations.length;i5++){ var g5=d.generalizations[i5]; gls+='<li>'+(g5.strand?'<span class="sum-kw">['+esc(g5.strand)+']</span> ':'')+esc(g5.name)+'</li>'; }
      html+=summarySection_('일반화', '<ul class="sum-list">'+gls+'</ul>');
    }
    if(d.questions){
      var qb=d.questions.byGen||[], qhtml='', qTotal=0, qi2, i7;
      for(qi2=0;qi2<qb.length;qi2++){
        var bg2=qb[qi2], fl2=bg2.factual||[], cf2=bg2.conceptForm||[], cl2=bg2.conceptual||[];
        if(!fl2.length && !cf2.length && !cl2.length) continue;
        qTotal+=fl2.length+cf2.length+cl2.length;
        var qlis='';
        for(i7=0;i7<fl2.length;i7++){ qlis+='<li><span class="sum-kw">사실</span> '+esc(fl2[i7])+'</li>'; }
        for(i7=0;i7<cf2.length;i7++){ qlis+='<li><span class="sum-kw">개념형성</span> '+esc(cf2[i7])+'</li>'; }
        for(i7=0;i7<cl2.length;i7++){ qlis+='<li><span class="sum-kw">개념</span> '+esc(cl2[i7])+'</li>'; }
        qhtml+='<div class="sum-meta"><b>'+esc(bg2.gen)+'</b></div><ul class="sum-list">'+qlis+'</ul>';
      }
      var ulab={ debatable:'논쟁적 (단원)', metacognitive:'메타인지 (단원)' }, uk2=['debatable','metacognitive'];
      for(qi2=0;qi2<uk2.length;qi2++){
        var ua=d.questions[uk2[qi2]]||[];
        if(!ua.length) continue;
        qTotal+=ua.length;
        var ulis='';
        for(i7=0;i7<ua.length;i7++){ ulis+='<li>'+esc(ua[i7])+'</li>'; }
        qhtml+='<div class="sum-meta"><b>'+ulab[uk2[qi2]]+'</b></div><ul class="sum-list">'+ulis+'</ul>';
      }
      if(qTotal>0) html+=summarySection_('탐구 질문', qhtml);
    }
    if(assessFw_()==='rafts' && d.rafts){
      var rcpc=(d.rafts.checkpoints && d.rafts.checkpoints.length)?d.rafts.checkpoints.length:0;
      var rax=(d.rafts.rubric && d.rafts.rubric.length)?d.rafts.rubric.length:0;
      html+=summarySection_('수행평가 (RAFTS)',
        '<div class="sum-val">'+esc(d.rafts.title)+'</div>'
        +'<div class="sum-meta">형식: '+esc(d.rafts.format||'')+' · 핵심 동사: '+esc(d.rafts.strongVerb||'')+'</div>'
        +(rax?'<div class="sum-meta">채점 루브릭 '+rax+'개 축</div>':'')
        +(rcpc?'<div class="sum-meta">형성평가 체크포인트 '+rcpc+'개</div>':''));
    } else if(d.grasps){
      var cpc=(d.grasps.checkpoints && d.grasps.checkpoints.length)?d.grasps.checkpoints.length:0;
      html+=summarySection_('수행평가 (GRASPS)',
        '<div class="sum-val">'+esc(d.grasps.title)+'</div>'
        +'<div class="sum-meta">결과물: '+esc(d.grasps.product)+'</div>'
        +(cpc?'<div class="sum-meta">형성평가 체크포인트 '+cpc+'개</div>':''));
    }
    if(d.flow && d.flow.byStrand){
      var fTotal=0, fhtml='', fbs=d.flow.byStrand;
      for(var f5=0;f5<fbs.length;f5++){
        var fent=fbs[f5], finner='';
        for(var f6=0;f6<FPHASES.length;f6++){
          var fk6=FPHASES[f6].key, farr=fent[fk6]||[];
          fTotal+=farr.length;
          if(!farr.length) continue;
          var fnames=[]; for(var f7=0;f7<farr.length;f7++) fnames.push(farr[f7].name);
          finner+='<li><span class="sum-kw">'+esc(FPHASES[f6].label)+'</span> '+esc(fnames.join(' · '))+'</li>';
        }
        if(finner) fhtml+='<div class="sum-meta"><b>'+esc(strandShort_(f5)+' · '+fent.strand)+'</b></div><ul class="sum-list">'+finner+'</ul>';
      }
      if(d.flowSequence && d.flowSequence.length){
        var sl=[];
        for(var f8=0;f8<d.flowSequence.length;f8++) sl.push(seqLabel_(d.flowSequence[f8]));
        fhtml+='<div class="sum-meta"><b>전개 순서</b></div><div class="sum-meta">'+esc(sl.join(' → '))+'</div>';
      }
      if(fTotal>0 || (d.flowSequence && d.flowSequence.length)) html+=summarySection_('수업 흐름', fhtml);
    }
    if(d.strategies){
      var sTotal=0, shtml='', ov=d.strategyOverrides||{}, strs=(d.concept&&d.concept.strands)?d.concept.strands:[];
      for(var g6=0;g6<FPHASES.length;g6++){
        var gk6=FPHASES[g6].key, garr=d.strategies[gk6]||[];
        sTotal+=garr.length;
        var glis='';
        for(var g7=0;g7<garr.length;g7++){ glis+='<li>'+esc(garr[g7].name)+'</li>'; }
        var ovl='';
        for(var oi=0;oi<strs.length;oi++){
          var ok=gk6+'\u0001'+oi, oarr=ov[ok];
          if(oarr && oarr.length){ var on=[]; for(var oj=0;oj<oarr.length;oj++) on.push(oarr[oj].name); ovl+='<li><span class="sum-kw">S'+(oi+1)+' 예외</span> '+esc(on.join(' · '))+'</li>'; }
        }
        if(!glis && !ovl) continue;
        shtml+='<div class="sum-meta"><b>'+esc(FPHASES[g6].label)+'</b></div><ul class="sum-list">'+glis+ovl+'</ul>';
      }
      if(sTotal>0) html+=summarySection_('활동 전략', shtml);
    }
    if(d.review){
      var rPass=0, rWarn=0;
      if(d.review.check){
        for(var r6=0;r6<d.review.check.length;r6++){ if(d.review.check[r6].status==='warn') rWarn++; else rPass++; }
      }
      var reflCnt=0;
      if(d.review.reflect){ for(var rr in d.review.reflect){ if(d.review.reflect.hasOwnProperty(rr) && (d.review.reflect[rr]||'').replace(/\s/g,'')) reflCnt++; } }
      var rhtml='<div class="sum-meta">자체 점검: 통과 '+rPass+' · 보완 권고 '+rWarn+'</div>'
        +(reflCnt?'<div class="sum-meta">교사 성찰 '+reflCnt+'개 작성됨</div>':'')
        +(d.review.overview?'<div class="sum-meta">단원 개요 작성됨</div>':'');
      html+=summarySection_('검토·완성', rhtml);
    }
    if(!html) html='<div class="sum-empty">아직 확정한 내용이 없어요. 왼쪽에서 단계를 진행하면 여기에 차곡차곡 쌓입니다.</div>';
    el.summaryBody.innerHTML=html;
    saveLocal_();
  }

  // ── 자동 임시 저장 (이 브라우저의 localStorage) ──
  var STORE_KEY='cbil_autosave_v1'; // 구버전(단일 슬롯) 키 — 보관함으로 1회 이관 후 제거
  var UNITS_KEY='cbil_units_v1', ACTIVE_KEY='cbil_active_v1';
  function unitsMeta_(){
    if(!storageOk_()) return [];
    try{ var r=window.localStorage.getItem(UNITS_KEY); var a=r?JSON.parse(r):[]; return (a && typeof a.length==='number')?a:[]; }catch(e){ return []; }
  }
  function saveUnitsMeta_(a){ if(!storageOk_()) return; try{ window.localStorage.setItem(UNITS_KEY, JSON.stringify(a)); }catch(e){ throw e; } }
  function activeUnitId_(){
    if(!storageOk_()) return 'u0';
    try{
      var id=window.localStorage.getItem(ACTIVE_KEY);
      if(!id){ id='u'+(new Date()).getTime(); window.localStorage.setItem(ACTIVE_KEY, id); }
      return id;
    }catch(e){ return 'u0'; }
  }
  function storeKey_(){ return 'cbil_unit_'+activeUnitId_(); }
  function upsertUnitMeta_(snap){
    var meta=unitsMeta_(), id=activeUnitId_(), found=false;
    var entry={ id:id, title:titleText_(), gradeBand:designState.gradeBand||'', subject:designState.subject||'', maxStep:maxStep, updatedAt:snap.savedAt };
    for(var i=0;i<meta.length;i++){ if(meta[i].id===id){ meta[i]=entry; found=true; break; } }
    if(!found) meta.push(entry);
    saveUnitsMeta_(meta);
  }
  function removeUnitMeta_(id){
    var meta=unitsMeta_(), out=[];
    for(var i=0;i<meta.length;i++){ if(meta[i].id!==id) out.push(meta[i]); }
    saveUnitsMeta_(out);
  }
  function removeUnit_(id){
    if(!storageOk_()) return;
    try{ window.localStorage.removeItem('cbil_unit_'+id); }catch(e){}
    removeUnitMeta_(id);
  }
  function migrateOldSnap_(){
    if(!storageOk_()) return;
    try{
      var raw=window.localStorage.getItem(STORE_KEY);
      if(!raw) return;
      var snap=JSON.parse(raw);
      var id='u'+(new Date()).getTime();
      window.localStorage.setItem('cbil_unit_'+id, raw);
      window.localStorage.setItem(ACTIVE_KEY, id);
      if(snap && snap.designState){
        var d=snap.designState, meta=unitsMeta_();
        meta.push({ id:id, title:(d.concept && d.concept.title)?d.concept.title.title:'', gradeBand:d.gradeBand||'', subject:d.subject||'', maxStep:snap.maxStep||0, updatedAt:snap.savedAt||(new Date()).getTime() });
        saveUnitsMeta_(meta);
      }
      window.localStorage.removeItem(STORE_KEY);
    }catch(e){}
  }
  function storageOk_(){ try{ var t='__cbil_t'; window.localStorage.setItem(t,'1'); window.localStorage.removeItem(t); return true; }catch(e){ return false; } }
  function saveLocal_(){
    if(restoring_) return;
    var canStore=storageOk_();
    if(currentStep===0){ designState.selectedStandards=selectedList(); designState.gradeBand=el.bandSel.value; if(!designState.subject) designState.subject=el.subjSel.value; }
    if(!designState.selectedStandards.length) return; // 의미 있는 진행 전엔 저장하지 않음
    try{
      var snap={ v:2, drafts:{lensSelection:lensSelection,titleSelection:titleSelection,coreIdeaSelection:coreIdeaSelection,strandSel:strandSel,kwSel:kwSel,preconSel:preconSel,genSel:genSel,qSel:qSel,cpSel:cpSel,flowSel:flowSel,stSel:stSel,reflectAns:reflectAns,flowTab:flowTab,seqStrand:seqStrand,rawFields:rawFields_}, savedAt:(new Date()).getTime(), browseBand:el.bandSel.value,browseSubject:el.subjSel.value,currentStep:currentStep, maxStep:maxStep, conceptMini:conceptMini, graspsMini:graspsMini, flowMini:flowMini, rvMini:rvMini,
        designState:designState,
        caches:{
          lensCandidates:lensCandidates, conceptBasis:conceptBasis,
          titleCandidates:titleCandidates, titleBasis:titleBasis,
          coreIdeaCandidates:coreIdeaCandidates, coreIdeaBasis:coreIdeaBasis,
          officialIdeas:officialIdeas, officialIdeasBasis:officialIdeasBasis,
          strandCandidates:strandCandidates, customStrands:customStrands, strandBasis:strandBasis,
          kwCandidates:kwCandidates, customKw:customKw, kwBasis:kwBasis,
          preconCandidates:preconCandidates, customPrecons:customPrecons, preconBasis:preconBasis,
          genCandidates:genCandidates, customGens:customGens, genBasis:genBasis,
          qCandidates:qCandidates, customQs:customQs, qBasis:qBasis,
          graspsData:graspsData, graspsBasis:graspsBasis, graspsScenarioIdx:graspsScenarioIdx,
          graspsDraft:graspsDraft, graspsDraftSource:graspsDraftSource, customCps:customCps,
          raftsData:raftsData, raftsBasis:raftsBasis, raftsScenarioIdx:raftsScenarioIdx, raftsDraft:raftsDraft, raftsDraftSource:raftsDraftSource,
          flowCandidates:flowCandidates, flowBasis:flowBasis, customFlow:customFlow, flowSeq:flowSeq,
          stCandidates:stCandidates, stBasis:stBasis, customSt:customSt,
          rvData:rvData, rvBasis:rvBasis, ovSelIdx:ovSelIdx, ovDraft:ovDraft, ovDraftSource:ovDraftSource
        } };
      if(!canStore){saveStatus_(false);return snap;}
      window.localStorage.setItem(storeKey_(), JSON.stringify(snap));
      upsertUnitMeta_(snap); saveStatus_(true);
    }catch(e){ saveStatus_(false); }
    return snap;
  }
  function loadSnapshot_(){
    if(!storageOk_()) return null;
    try{
      var raw=window.localStorage.getItem(storeKey_());
      if(!raw) return null;
      var snap=JSON.parse(raw);
      if(!snap || !snap.designState || !snap.designState.selectedStandards || !snap.designState.selectedStandards.length) return null;
      return snap;
    }catch(e){ return null; }
  }
  function clearSnapshot_(){ removeUnit_(activeUnitId_()); }
  function maybeOfferRestore_(){
    var snap=loadSnapshot_();
    if(!snap) return;
    var d=snap.designState;
    var title=(d.concept && d.concept.title)?('"'+d.concept.title.title+'"'):'(단원명 미정)';
    var stepLabel=STEPS[Math.min(snap.currentStep||0, STEPS.length-1)].label;
    document.getElementById('restoreText').innerHTML='저장된 단원이 있어요 — <b>'+esc(d.gradeBand)+' '+esc(d.subject)+'</b> · '+esc(title)+' · <b>'+esc(stepLabel)+'</b> 단계까지 진행됨';
    show(document.getElementById('restoreBar'));
  }
  // ── 내 단원 보관함 ──
  function fmtWhen_(t){
    if(!t) return '';
    var d=new Date(t);
    return d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate()+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
  }
  function openArchive_(){ saveLocal_(); renderArchive_(); show(document.getElementById('arcOverlay')); }
  function renderArchive_(){
    var list=unitsMeta_().slice().sort(function(a,b){ return (b.updatedAt||0)-(a.updatedAt||0); });
    var act=activeUnitId_(), html='';
    for(var i=0;i<list.length;i++){
      var m=list[i];
      var title=m.title?esc(m.title):'(단원명 미정)';
      var cur=(m.id===act)?'<span class="arc-cur">현재</span>':'';
      var stepLabel=STEPS[Math.min(m.maxStep||0, STEPS.length-1)].label;
      html+='<div class="arc-item"><div class="arc-info"><div class="arc-title">'+title+cur+'</div>'
        +'<div class="arc-meta">'+esc(m.gradeBand||'')+' · '+esc(m.subject||'')+' · '+esc(stepLabel)+' 단계까지 · '+fmtWhen_(m.updatedAt)+'</div></div>'
        +((m.id===act)?'':'<button type="button" class="btn btn-ghost arc-open" data-id="'+esc(m.id)+'">열기</button>')
        +'<button type="button" class="btn btn-ghost arc-del" data-id="'+esc(m.id)+'">삭제</button></div>';
    }
    if(!html) html='<div class="arc-empty">저장된 단원이 아직 없어요. 학년군·교과를 고르고 진행하면 자동으로 저장됩니다.</div>';
    document.getElementById('arcBody').innerHTML=html;
  }
  // ── API 키 (사용자별) ──
  var keyRegistered=false, aiSettings_=null;
  function updateAiStatus_(s){
    aiSettings_=s;keyRegistered=!!s.hasKey;
    var labels={missing:'AI 미연결 · 설정',unchecked:'AI 키 저장됨 · 확인 필요',checking:'AI 연결 확인 중',verified:'AI 응답 확인됨',error:'AI 연결 확인 필요'};
    var b=document.getElementById('keyBtn');b.textContent=labels[s.status]||labels.unchecked;
    b.title=(s.hasKey?'선택 모델: '+s.model+' · ':'')+(s.message||'설정을 열어 연결을 확인하세요.');
    var n=document.getElementById('aiConnectionStatus');if(n)n.textContent=b.textContent+(s.message?' — '+s.message:'');
  }
  function refreshAiStatus_(){google.script.run.withSuccessHandler(updateAiStatus_).withFailureHandler(function(){document.getElementById('keyBtn').textContent='AI 상태 확인 필요';}).getAiSettings();}
  function openKey_(){
    google.script.run.withSuccessHandler(function(s){keyProvider_='';updateAiStatus_(s);renderKeyBody_();show(document.getElementById('keyOverlay'));}).withFailureHandler(function(e){toast(e.message,true);}).getAiSettings();
  }
  var keyProvider_='';   // 설정창에서 지금 보고 있는 AI — 저장하기 전에는 실제 설정을 바꾸지 않는다
  function renderKeyBody_(){
    var s=aiSettings_||{models:[],hasKey:false}, html='<p class="key-note" id="aiConnectionStatus" role="status"></p>';
    html+='<p class="key-note">'+(s.hasKey?'이 브라우저에 저장된 키가 있습니다. <b>저장 여부와 실제 연결 성공은 다릅니다.</b> 새 키를 입력하지 않으면 저장된 키로 확인합니다.':'AI는 아직 연결되지 않았습니다. 성취기준 탐색과 직접 작성은 연결 없이 가능합니다.')+'</p>';
    // 사용할 AI(Gemini / Claude)를 고르면 그 AI의 모델과 키 칸만 보인다. 키는 AI마다 따로 저장된다.
    var prov=keyProvider_||s.provider||'gemini', claude=prov==='claude', hasProvKey=!!(s.keys&&s.keys[prov]);
    var list=(s.models||[]).filter(function(m){return (m.provider||'gemini')===prov;});
    html+='<label for="aiProvider"><b>사용할 AI</b></label><select id="aiProvider"><option value="gemini"'+(claude?'':' selected')+'>Google Gemini · 무료 키로 시작 가능</option><option value="claude"'+(claude?' selected':'')+'>Anthropic Claude · 유료 키(크레딧) 필요</option></select>';
    html+='<label for="aiModel"><b>사용할 '+(claude?'Claude':'Gemini')+' 모델</b></label><select id="aiModel">';
    list.forEach(function(m){html+='<option value="'+esc(m.id)+'"'+(m.id===s.model?' selected':'')+'>'+esc(m.label)+'</option>';});
    html+='</select><p class="key-note">선택한 모델만 사용하며 다른 모델로 자동 전환하지 않습니다. '+(claude?'Claude는 무료 키가 없고, 쓴 만큼 크레딧이 빠져나갑니다.':'사용 가능 여부·한도·비용은 Google 프로젝트마다 다릅니다.')+' 모델을 바꾸어도 기존 설계 내용은 유지됩니다.</p>'
      +(claude?'<p class="key-note"><a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">Claude Console에서 API 키 발급 ↗</a> · 키는 sk-ant-로 시작합니다.</p>'
        :'<p class="key-note"><a href="https://ai.google.dev/gemini-api/docs/models" target="_blank" rel="noopener">Google 모델 안내 ↗</a> · <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">API 키 발급 ↗</a></p>')
      +'<label for="keyInput"><b>'+(claude?'Claude':'Gemini')+' API 키</b></label><input type="password" class="key-input" id="keyInput" placeholder="'+(hasProvKey?'변경할 때만 새 키를 입력하세요':'발급받은 API 키를 붙여넣으세요')+'" autocomplete="off">'
      +'<p class="key-note">키는 이 브라우저에 저장되고 '+(claude?'Anthropic':'Google')+' 인증에 사용됩니다. 설계 내용은 AI 제안 요청 시 '+(claude?'Anthropic으로':'Google로')+' 전송됩니다. 공용 기기에서는 사용 후 키를 삭제해 주세요.</p>'
      +'<p class="key-note">연결 확인은 선택한 모델에 짧은 요청을 보내므로 이용 한도에 포함되며 계정 설정에 따라 비용이 발생할 수 있습니다.</p>'
      +'<div class="exp-row"><button type="button" class="btn btn-primary" id="keySave">설정 저장·연결 확인</button><button type="button" class="btn btn-ghost" id="modelSave">모델만 저장</button>'
      +(hasProvKey&&prov===(s.provider||'gemini')?'<button type="button" class="btn btn-ghost" id="keyDel">키 삭제</button>':'')+'</div>';
    document.getElementById('keyBody').innerHTML=html;updateAiStatus_(s);
    document.getElementById('keyInput').addEventListener('keydown',function(e){if(e.key==='Enter')doSaveKey();});
    document.getElementById('aiProvider').addEventListener('change',function(e){keyProvider_=e.target.value;renderKeyBody_();});
  }
  function doSaveModel_(){
    google.script.run.withSuccessHandler(function(s){keyProvider_='';updateAiStatus_(s);renderKeyBody_();toast('모델을 저장했습니다. 연결 확인은 아직 하지 않았습니다.');}).withFailureHandler(function(e){toast(e.message,true);}).saveAiModel(document.getElementById('aiModel').value);
  }
  function doSaveKey(){
    setLoading(true,'선택한 모델의 응답을 확인하는 중…');
    google.script.run.withSuccessHandler(function(s){setLoading(false);keyProvider_='';updateAiStatus_(s);renderKeyBody_();toast('선택한 모델의 응답을 확인했습니다.');})
      .withFailureHandler(function(e){setLoading(false);refreshAiStatus_();toast(e.message,true);})
      .saveUserApiKey(document.getElementById('keyInput').value,document.getElementById('aiModel').value);
  }
  function doDelKey(){
    if(!window.confirm('이 브라우저에 저장된 API 키를 삭제할까요? 단원 설계 내용은 유지됩니다.'))return;
    google.script.run.withSuccessHandler(function(){refreshAiStatus_();keyRegistered=false;aiSettings_.hasKey=false;if(aiSettings_.keys)aiSettings_.keys[aiSettings_.provider||'gemini']=false;aiSettings_.status='missing';aiSettings_.message='';renderKeyBody_();toast('키를 삭제했습니다. AI 미연결 상태입니다.');}).withFailureHandler(function(e){toast(e.message,true);}).clearUserApiKey();
  }
  // ── 테마 ──
  var THEME_KEY='cbil_theme_v1';
  var THEMES=[
    { id:'forest', name:'숲 (기본) — 따뜻한 크림', accent:'#0E6E63', deep:'#0A574E', soft:'#E4F0EC', ring:'rgba(14,110,99,.16)',
      paper:'#F7F4ED', surface:'#FFFFFF', ink:'#211E18', inkSoft:'#5C564B', inkFaint:'#948C7E', line:'#E7E0D2', lineStrong:'#D7CDB9' },
    { id:'sea',    name:'바다 — 차가운 청회백', accent:'#1D5C8C', deep:'#164A72', soft:'#E3EDF5', ring:'rgba(29,92,140,.16)',
      paper:'#EFF3F6', surface:'#FCFDFE', ink:'#1B232B', inkSoft:'#4C5862', inkFaint:'#82909B', line:'#DCE4EA', lineStrong:'#C5D1DA' },
    { id:'earth',  name:'흙 — 모래빛 종이', accent:'#B2562F', deep:'#94431F', soft:'#F6E8DF', ring:'rgba(178,86,47,.16)',
      paper:'#F6EFE3', surface:'#FFFDF8', ink:'#261F18', inkSoft:'#60564A', inkFaint:'#9A8C7A', line:'#EADECA', lineStrong:'#D8C8AC' },
    { id:'plum',   name:'자두 — 장미빛 회백', accent:'#8A4670', deep:'#6F345A', soft:'#F2E5EE', ring:'rgba(138,70,112,.16)',
      paper:'#F5EFF3', surface:'#FEFCFD', ink:'#251E23', inkSoft:'#5D5159', inkFaint:'#968A92', line:'#E7DCE3', lineStrong:'#D5C4CE' },
    { id:'ink',    name:'먹 — 차분한 한지', accent:'#4A463C', deep:'#34312A', soft:'#EBE8DF', ring:'rgba(74,70,60,.16)',
      paper:'#F0EFEB', surface:'#FBFBF9', ink:'#1F1E1B', inkSoft:'#54524C', inkFaint:'#8B897F', line:'#E0DED4', lineStrong:'#CBC8BC' }
  ];
  function currentThemeId_(){
    if(!storageOk_()) return 'forest';
    try{ return window.localStorage.getItem(THEME_KEY)||'forest'; }catch(e){ return 'forest'; }
  }
  function applyTheme_(id){
    var t=null;
    for(var i=0;i<THEMES.length;i++){ if(THEMES[i].id===id){ t=THEMES[i]; break; } }
    if(!t) t=THEMES[0];
    var st=document.documentElement.style;
    st.setProperty('--accent', t.accent);
    st.setProperty('--accent-deep', t.deep);
    st.setProperty('--accent-soft', t.soft);
    st.setProperty('--accent-ring', t.ring);
    st.setProperty('--paper', t.paper);
    st.setProperty('--surface', t.surface);
    st.setProperty('--ink', t.ink);
    st.setProperty('--ink-soft', t.inkSoft);
    st.setProperty('--ink-faint', t.inkFaint);
    st.setProperty('--line', t.line);
    st.setProperty('--line-strong', t.lineStrong);
    try{ if(storageOk_()) window.localStorage.setItem(THEME_KEY, t.id); }catch(e){}
  }
  function renderTheme_(){
    var cur=currentThemeId_(), html='';
    for(var i=0;i<THEMES.length;i++){
      var t=THEMES[i];
      html+='<div class="thm-item" data-id="'+t.id+'">'
        +'<span class="thm-swatch" style="background:'+t.paper+';border-color:'+t.lineStrong+'">'
        +'<span class="thm-swatch-dot" style="background:'+t.accent+'"></span>'
        +'<span class="thm-swatch-bar" style="background:'+t.line+'"></span>'
        +'</span>'
        +'<span class="thm-name">'+esc(t.name)+'</span>'
        +(t.id===cur?'<span class="arc-cur">현재</span>':'')
        +'</div>';
    }
    document.getElementById('thmBody').innerHTML=html;
  }
  function resetAllState_(){
    rawFields_={}; savedDrafts_=false; restoring_=false; clearRequestError_();
    designState={
      gradeBand:'', subject:'', selectedStandards:[], tonghap:null,
      concept:{ lens:null, title:null, coreIdea:null, strands:[], strandConcepts:{}, preconceptions:[] },
      generalizations:[],
      questions:{ byGen:[], debatable:[], metacognitive:[] },
      grasps:null,
      rafts:null, assessFramework:'grasps',
      flow:{ byStrand: [] },
      flowSequence:null,
      strategies:emptyFlowObj_(),
      strategyOverrides:{},
      review:null
    };
    allStandards=[]; selectedByCode={}; currentStep=0; maxStep=0;
    conceptMini=0;
    lensCandidates=null; lensSelection=[]; conceptBasis='';
    titleCandidates=null; titleSelection=null; titleBasis='';
    coreIdeaCandidates=null; coreIdeaSelection=null; coreIdeaBasis='';
    strandCandidates=null; strandSel={}; customStrands=[]; strandBasis='';
    kwCandidates=null; kwSel={}; customKw={}; kwBasis='';
    preconCandidates=null; preconSel={}; customPrecons=[]; preconBasis='';
    genCandidates=null; genSel={}; customGens={}; genBasis='';
    qCandidates=null; qBasis='';
    qSel={};
    customQs={};
    graspsData=null; graspsBasis=''; graspsMini=0; graspsScenarioIdx=null;
    graspsDraft=null; graspsDraftSource='';
    raftsData=null; raftsBasis=''; raftsScenarioIdx=null; raftsDraft=null; raftsDraftSource='';
    cpSel={}; customCps=[];
    flowCandidates=null; flowBasis='';
    flowSel={}; customFlow={};
    flowMini=0; flowSeq=null; seqInsertAt=null;
    stCandidates=null; stBasis='';
    stSel={}; customSt={}; stExpanded={};
    rvData=null; rvBasis=''; rvMini=0;
    expInfo={ docId:'', docUrl:'', pdfUrl:'' };
    ovSelIdx=null; ovDraft=''; ovDraftSource=''; reflectAns={};
  }
  function freshStep0_(){
    el.bandSel.value=''; syncContextFields_(); document.getElementById('standardSearch').value=''; document.getElementById('selectedOnly').checked=false;
    el.subjSel.innerHTML='<option value="">교과 선택</option>';
    el.subjSel.disabled=true;
    el.unitSel.innerHTML='<option value="">단원(주제) 선택</option>';
    tonghapUnit=null;
    selectedByCode={};
    hide(el.areaWrap); hide(el.unitWrap); hide(el.tonghapInfo); hide(el.listWrap); hide(el.basketWrap);
    renderBasket_();
    renderSummary();
    goToStep(0);
  }
  function switchUnit_(id){
    hide(document.getElementById('arcOverlay'));
    saveLocal_(); // 현재 단원을 먼저 저장(활성 ID 변경 전!)
    try{ window.localStorage.setItem(ACTIVE_KEY, id); }catch(e){}
    resetAllState_();
    if(loadSnapshot_()){ restoreLocal_(); }
    else { freshStep0_(); toast('저장본을 읽지 못해 새 단원으로 시작합니다.', true); }
  }
  function newUnit_(){
    hide(document.getElementById('arcOverlay'));
    saveLocal_();
    try{ window.localStorage.setItem(ACTIVE_KEY, 'u'+(new Date()).getTime()); }catch(e){}
    resetAllState_();
    freshStep0_();
    toast('새 단원을 시작합니다. 이전 작업은 📚 내 단원에 저장되어 있어요.');
  }
  function deleteUnit_(id){
    var act=activeUnitId_();
    var msg=(id===act)?'현재 작업 중인 단원입니다. 삭제하면 화면도 새 단원으로 초기화됩니다. 삭제할까요?':'이 단원을 삭제할까요? 되돌릴 수 없습니다.';
    if(!window.confirm(msg)) return;
    removeUnit_(id);
    if(id===act){
      try{ window.localStorage.removeItem(ACTIVE_KEY); }catch(e){}
      resetAllState_();
      freshStep0_();
      toast('삭제했어요. 새 단원으로 시작합니다.');
    }
    renderArchive_();
  }
  function restoreLocal_(){
    enterWorkspace_();
    var snap=loadSnapshot_();
    if(!snap){ hide(document.getElementById('restoreBar')); return; }
    restoring_=true; var c=snap.caches||{};
    designState=snap.designState;
    if(!designState.concept) designState.concept={ lens:null, title:null, coreIdea:null, strands:[], preconceptions:[] };
    if(!designState.generalizations) designState.generalizations=[];
    if(!designState.strategyOverrides) designState.strategyOverrides={};
    if(!designState.questions || !designState.questions.byGen) designState.questions={ byGen:[], debatable:[], metacognitive:[] }; // 구버전(유형 평면) 스냅샷은 3단계 재작업
    lensCandidates=c.lensCandidates||null; conceptBasis=c.conceptBasis||'';
    titleCandidates=c.titleCandidates||null; titleBasis=c.titleBasis||'';
    coreIdeaCandidates=c.coreIdeaCandidates||null; coreIdeaBasis=c.coreIdeaBasis||'';
    officialIdeas=c.officialIdeas||null; officialIdeasBasis=c.officialIdeasBasis||'';
    strandCandidates=c.strandCandidates||null; customStrands=c.customStrands||[]; strandBasis=c.strandBasis||'';
    kwCandidates=c.kwCandidates||null; customKw=c.customKw||{}; kwBasis=c.kwBasis||'';
    preconCandidates=c.preconCandidates||null; customPrecons=c.customPrecons||[]; preconBasis=c.preconBasis||'';
    genCandidates=c.genCandidates||null; customGens=c.customGens||{}; genBasis=c.genBasis||'';
    if(genCandidates && genCandidates.length!==undefined){ genCandidates=null; genBasis=''; } // 구버전(평면 배열) 스냅샷 가드
    if(customGens && customGens.length!==undefined) customGens={};
    qCandidates=c.qCandidates||null; customQs=c.customQs||{}; qBasis=c.qBasis||'';
    if(qCandidates && qCandidates.factual!==undefined){ qCandidates=null; qBasis=''; } // 구버전 캐시 가드
    if(customQs && customQs.factual!==undefined) customQs={};
    graspsData=c.graspsData||null; graspsBasis=c.graspsBasis||'';
    graspsScenarioIdx=(typeof c.graspsScenarioIdx==='number')?c.graspsScenarioIdx:null;
    graspsDraft=c.graspsDraft||null; graspsDraftSource=c.graspsDraftSource||''; customCps=c.customCps||[];
    cpSel={};
    raftsData=c.raftsData||null; raftsBasis=c.raftsBasis||'';
    raftsScenarioIdx=(typeof c.raftsScenarioIdx==='number')?c.raftsScenarioIdx:null;
    raftsDraft=c.raftsDraft||null; raftsDraftSource=c.raftsDraftSource||'';
    flowCandidates=c.flowCandidates||{}; flowBasis=c.flowBasis||'';
    customFlow=c.customFlow||{};
    if(flowCandidates && flowCandidates.engage!==undefined){ flowCandidates={}; flowBasis=''; } // 구버전(단계 평면) 캐시 가드
    if(customFlow && customFlow.engage!==undefined) customFlow={};
    flowSel={};
    flowSeq=(c.flowSeq && c.flowSeq.length)?c.flowSeq.slice():null;
    if(flowSeq && flowSeq.length && String(flowSeq[0]).indexOf(':')===-1) flowSeq=null; // 구버전 시퀀스 가드
    if(designState.flowSequence && designState.flowSequence.length && String(designState.flowSequence[0]).indexOf(':')===-1) designState.flowSequence=null;
    stCandidates=c.stCandidates||null; stBasis=c.stBasis||'';
    customSt=c.customSt||{};
    if(customSt && customSt.engage!==undefined) customSt={}; // 구버전(단계 평면) 캐시 가드
    stSel={}; stExpanded={};
    rvData=c.rvData||null; rvBasis=c.rvBasis||'';
    ovSelIdx=(typeof c.ovSelIdx==='number')?c.ovSelIdx:null;
    ovDraft=c.ovDraft||''; ovDraftSource=c.ovDraftSource||'';
    rvMini=snap.rvMini||0;
    reflectAns={};
    if(designState.review && designState.review.reflect){ for(var rfk in designState.review.reflect){ if(designState.review.reflect.hasOwnProperty(rfk)) reflectAns[rfk]=designState.review.reflect[rfk]; } } // 교사 성찰 복원
    if(!designState.hasOwnProperty('grasps')) designState.grasps=null;
    if(!designState.hasOwnProperty('rafts')) designState.rafts=null;
    if(!designState.hasOwnProperty('assessFramework')) designState.assessFramework='grasps';
    if(!designState.flow || !designState.flow.byStrand){ designState.flow={ byStrand: [] }; designState.flowSequence=null; } // 구버전(단계 평면) 스냅샷은 5단계 재작업
    if(designState.flowSequence===undefined) designState.flowSequence=null;
    if(!designState.strategies) designState.strategies=emptyFlowObj_();
    if(designState.review===undefined) designState.review=null;
    // 구버전(4단계 키) 저장본 감지 → 흐름 부분만 초기화하고 7단계으로 재생성 유도
    var oldFlowSaved=(designState.flow && (designState.flow.recognize!==undefined || designState.flow.connect!==undefined))
      || (flowCandidates && (flowCandidates.recognize!==undefined || flowCandidates.connect!==undefined))
      || (customFlow && (customFlow.recognize!==undefined || customFlow.connect!==undefined));
    if(oldFlowSaved){
      designState.flow={ byStrand: [] }; designState.flowSequence=null;
      flowCandidates={}; flowBasis=''; customFlow={}; flowSel={};
      flowSeq=null; flowMini=0; seqInsertAt=null;
    }
    lensSelection=[]; titleSelection=null; coreIdeaSelection=null;
    strandSel={}; preconSel={}; genSel={};
    qSel={};
    conceptMini=snap.conceptMini||0;
    graspsMini=snap.graspsMini||0;
    flowMini=snap.flowMini||0;
    restoreDrafts_(snap.drafts); syncContextFields_(); restoring_=false;
    hide(document.getElementById('restoreBar'));
    // 0단계 화면(학년군/교과/성취기준 목록) 복원
    el.bandSel.value=snap.browseBand||designState.gradeBand;
    hide(el.areaWrap); hide(el.unitWrap); hide(el.tonghapInfo);
    var subs=subjectsForBand_(designState.gradeBand);
    var opts='<option value="">교과 선택</option>';
    for(var i=0;i<subs.length;i++) opts+='<option value="'+esc(subs[i])+'">'+esc(subs[i])+'</option>';
    el.subjSel.innerHTML=opts; el.subjSel.disabled=false;
    // 바구니는 저장된 선택으로 되살린다(출처 꼬리표 포함)
    selectedByCode={};
    for(var bi=0;bi<designState.selectedStandards.length;bi++){ var bs=designState.selectedStandards[bi]; selectedByCode[bs.code]=bs; }
    if(designState.tonghap && designState.tonghap.unit){
      // 통합교과 복원: 단원 드롭다운 + 그 단원 화면 + 바구니
      el.subjSel.value='통합교과'; el.areaSel.value='';
      setLoading(true,'저장된 진행 상황을 복원하는 중…');
      google.script.run.withSuccessHandler(function(data){
          tonghapData=data||{units:[]};
          tonghapUnit=findTonghapUnit_(designState.tonghap.unit);
          fillUnitSelect_(); // tonghapUnit 있으면 그 단원 화면 표시 + renderList + renderBasket_
          renderBasket_();
          maxStep=Math.max(snap.maxStep||0, snap.currentStep||0);
          goToStep(snap.currentStep||0);
          setLoading(false);
          toast('이어서 작업을 복원했어요.');
        })
        .withFailureHandler(function(err){ setLoading(false); toast('복원 중 통합교과 단원을 불러오지 못했습니다: '+err.message, true); })
        .getTonghapData();
      return;
    }
    el.subjSel.value=snap.browseSubject||designState.selectedStandards[0].subject||designState.subject;
    setLoading(true,'저장된 진행 상황을 복원하는 중…');
    google.script.run.withSuccessHandler(function(list){
        selectedByCode={};
        for(var k=0;k<designState.selectedStandards.length;k++){ var s=designState.selectedStandards[k]; selectedByCode[s.code]=s; }
        onStandards(list);
        maxStep=Math.max(snap.maxStep||0, snap.currentStep||0);
        goToStep(snap.currentStep||0);
        toast('이어서 작업을 복원했어요.');
      })
      .withFailureHandler(function(err){ setLoading(false); toast('복원 중 성취기준을 불러오지 못했습니다: '+err.message, true); })
      .getStandards(snap.browseBand||designState.gradeBand, el.subjSel.value);
  }

  // v3.1 — studio UI and durable drafts, kept in the same state closure.
  var restoring_=false, rawFields_={}, lastRetry_=null, saveTimer_=null, savedDrafts_=false;
  function enterWorkspace_(){ document.getElementById('welcome').hidden=true; document.getElementById('workspace').hidden=false; }
  function saveStatus_(ok){ var n=document.getElementById('saveStatus'); if(!n) return; n.textContent=ok?'✓ 초안 저장됨 · 이 브라우저':'저장하지 못했어요 · 단원 백업을 눌러 주세요'; n.classList.toggle('save-error',!ok); }
  function rubricFocus_(){return designState.raftsRubricFocus||(designState.teachingContext||{}).rubricFocus||'writing';}
  function syncRubricFocus_(){
    document.getElementById('rubricFocus').value=rubricFocus_();
    document.getElementById('rubricFocusHelp').textContent=rubricFocus_()==='inquiry'?'개념을 이해했는지, 자료를 근거로 설명하는지, 새로운 상황에도 배움을 적용하는지 살펴봅니다.':'글의 내용이 알맞은지, 흐름이 자연스러운지, 표현이 분명한지 살펴봅니다.';
  }
  function syncContextFields_(){
    var c=designState.teachingContext||{};
    document.getElementById('totalLessons').value=c.totalLessons||'';
    document.getElementById('lessonMinutes').value=c.lessonMinutes||'';
    document.getElementById('classContext').value=c.classContext||'';
    syncRubricFocus_();
  }
  function restoreDrafts_(d){
    savedDrafts_=!!d; if(!d) return;
    lensSelection=d.lensSelection||[]; titleSelection=d.titleSelection||null; coreIdeaSelection=d.coreIdeaSelection||null;
    strandSel=d.strandSel||{}; kwSel=d.kwSel||{}; preconSel=d.preconSel||{}; genSel=d.genSel||{}; qSel=d.qSel||{};
    cpSel=d.cpSel||{}; flowSel=d.flowSel||{}; stSel=d.stSel||{}; reflectAns=d.reflectAns||{};
    flowTab=d.flowTab||0; seqStrand=d.seqStrand||0; rawFields_=d.rawFields||{};
  }
  function rawKey_(n){ return [currentStep,conceptMini,graspsMini,flowMini,rvMini,n.id||n.className,n.getAttribute('data-key')||'',n.getAttribute('data-group')||'',n.getAttribute('data-strand')||'',n.getAttribute('data-fk')||'',n.getAttribute('data-si')||'',n.getAttribute('data-ri')||'',n.getAttribute('data-rk')||''].join('~'); }
  function queueSave_(){ clearTimeout(saveTimer_); saveTimer_=setTimeout(saveLocal_,250); }
  function clearRequestError_(){ var n=document.getElementById('requestError'); if(n) n.remove(); }
  function requestError_(err){
    clearRequestError_();
    var panel=document.querySelector('.panel:not([style*="display: none"]):not([style*="display:none"])');
    if(!panel) return;
    var box=document.createElement('div'); box.id='requestError'; box.className='request-error'; box.setAttribute('role','alert');
    box.innerHTML='<strong>AI 제안을 불러오지 못했어요</strong><p>'+esc(err.message||'연결을 확인해 주세요.')+'</p><div><button type="button" class="btn btn-primary" id="retryRequest">AI 다시 요청</button><button type="button" class="btn btn-ghost" id="connectFromError">AI 연결 설정</button></div><small>아래 직접 입력 항목으로 계속 작성할 수도 있습니다.</small>';
    panel.prepend(box);
    document.getElementById('retryRequest').onclick=function(){ clearRequestError_(); if(lastRetry_){ setLoading(true,'AI에 다시 요청하는 중…'); lastRetry_(); } };
    document.getElementById('connectFromError').onclick=openKey_;
  }
  function startManualAssessment_(fw){
    clearRequestError_();
    if(fw==='rafts'){
      var axes=rubricFocus_()==='inquiry'?['개념 이해','근거 활용','전이']:['내용','조직','표현'];
      raftsDraft={title:'',role:'',audience:'',format:'',topic:'',strongVerb:'',task:'',rubric:axes.map(function(a){return {criterion:a,A:'',B:'',C:''};})};
    }else graspsDraft={title:'',goal:'',role:'',audience:'',situation:'',product:'',standard:''};
    graspsMini=1; renderGrasps();
  }
  function lessonPlanHtml_(){
    var seq=flowSeq||[], old=designState.lessonPlan||[], used={}, plan=[];
    seq.forEach(function(key){ var occurrence=used[key]||0; used[key]=occurrence+1; var matching=old.filter(function(r){return r.key===key;})[occurrence]; plan.push({key:key,label:seqLabel_(key),lessons:matching?matching.lessons:0}); });
    designState.lessonPlan=plan;
    var html='<section class="lesson-planner"><h3>차시 배분</h3><p class="lead">각 탐구 구간에 사용할 차시를 정하세요. 0.5차시 단위로 입력할 수 있습니다.</p>';
    plan.forEach(function(r,i){html+='<label class="lesson-row"><span>'+esc((i+1)+'. '+r.label)+'</span><input type="number" min="0" max="200" step="0.5" data-lesson-index="'+i+'" value="'+r.lessons+'" aria-label="'+esc(r.label+' 배정 차시')+'"><span>차시</span></label>';});
    return html+'<p id="lessonTotal" role="status">'+esc(lessonTotalText_())+'</p></section>';
  }
  function lessonTotalText_(){ var total=(designState.lessonPlan||[]).reduce(function(s,r){return s+Number(r.lessons||0);},0), target=Number((designState.teachingContext||{}).totalLessons||0); return '배정 '+total+'차시'+(target?' / 계획 '+target+'차시 · '+(total===target?'계획과 일치':total>target?(total-target)+'차시 초과':(target-total)+'차시 미배정'):' · 총 차시는 성취기준 단계에서 설정할 수 있어요.'); }
  function alignmentHtml_(){
    var gens=designState.generalizations||[], qb=(designState.questions||{}).byGen||[], core=assessCore_();
    var html='<details class="alignment" open><summary>설계 연결 확인 <span>일반화 · 질문 · 활동 · 평가</span></summary><p class="lead">각 일반화를 어떤 질문과 활동으로 다루는지 확인하세요. 평가와의 연결은 교사가 최종 판단합니다.</p><div class="table-scroll"><table><thead><tr><th>일반화</th><th>연결된 탐구 질문</th><th>같은 스트랜드의 활동</th></tr></thead><tbody>';
    gens.forEach(function(g){ var q=qb.filter(function(b){return b.gen===g.name;})[0], bs=(designState.flow||{}).byStrand||[], flow=bs.filter(function(b){return b.strand===g.strand;}), names=[];
      flow.forEach(function(b){FPHASES.forEach(function(p){(b[p.key]||[]).forEach(function(a){names.push(a.name);});});});
      html+='<tr><td>'+esc(g.name)+'</td><td>'+esc(q?(q.conceptual||[]).concat(q.conceptForm||[]).join(' / ')||'질문 보완 필요':'질문 보완 필요')+'</td><td>'+esc(names.join(' / ')||(g.strand==='렌즈'?'단원 전체 활동에서 확인':'연결 활동 확인 필요'))+'</td></tr>';
    });
    return html+'</tbody></table></div><div class="alignment-task"><b>최종 수행평가</b><p>'+esc(core?core.title:'아직 미정')+'</p><small>'+esc(core?core.standard||core.product||'':'')+'</small></div><p>'+esc(lessonTotalText_())+'</p></details>';
  }
  function backupUnit_(){
    var snap=saveLocal_()||loadSnapshot_(); if(!snap){toast('성취기준을 선택한 뒤 백업할 수 있어요.',true);return;}
    var blob=new Blob([JSON.stringify({format:'cbil-unit-backup',version:1,snapshot:snap},null,2)],{type:'application/json'}), url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download=(titleText_()||'단원설계').replace(/[\\/:*?"<>|]/g,'_')+'-백업.json'; a.click(); setTimeout(function(){URL.revokeObjectURL(url);},1000);
    toast('단원 백업을 내려받았습니다. API 키는 포함되지 않습니다.');
  }
  function validateBackup_(v){
    if(!v||v.format!=='cbil-unit-backup'||v.version!==1) throw Error('이 앱에서 내려받은 단원 백업 파일을 선택해 주세요.');
    var s=v.snapshot,d=s&&s.designState;
    if(!d||!Array.isArray(d.selectedStandards)||!d.selectedStandards.length||!d.concept||!Array.isArray(d.generalizations)||!Array.isArray(d.concept.strands)) throw Error('단원 데이터 형식이 올바르지 않습니다.');
    if(!Number.isInteger(s.currentStep)||s.currentStep<0||s.currentStep>7||!Number.isInteger(s.maxStep)||s.maxStep<s.currentStep||s.maxStep>7) throw Error('설계 단계 정보가 올바르지 않습니다.');
    function walk(o,depth){if(depth>35)throw Error('백업 구조가 너무 복잡합니다.');if(o&&typeof o==='object'){Object.keys(o).forEach(function(k){if(k==='__proto__'||k==='constructor'||k==='prototype')throw Error('지원하지 않는 백업 형식입니다.');walk(o[k],depth+1);});}}
    walk(s,0);
    d.selectedStandards.forEach(function(r){if(!r||typeof r.code!=='string'||typeof r.statement!=='string')throw Error('성취기준 정보가 올바르지 않습니다.');});
    return s;
  }
  function importUnit_(file){
    if(!file)return; if(file.size>4*1024*1024){toast('4MB 이하의 단원 백업 파일을 선택해 주세요.',true);return;}
    file.text().then(function(text){var snap=validateBackup_(JSON.parse(text)); if(!storageOk_())throw Error('이 브라우저에 저장할 수 없습니다. 저장 공간을 확인해 주세요.');
      saveLocal_(); var id='u'+Date.now()+'-import'; window.localStorage.setItem('cbil_unit_'+id,JSON.stringify(snap)); window.localStorage.setItem(ACTIVE_KEY,id);
      resetAllState_(); restoreLocal_(); toast('백업을 새 단원으로 불러왔습니다.');
    }).catch(function(err){toast('불러오기 실패: '+err.message,true);});
  }
  function enhanceCards_(){
    document.querySelectorAll('.opt-card:not(.opt-custom),.seq-chip,.chk-jump,.thm-item').forEach(function(n){
      if(!n.hasAttribute('tabindex')){n.tabIndex=0;n.setAttribute('role','button');}
      if(n.classList.contains('opt-card')){var selected=String(n.classList.contains('sel'));if(n.getAttribute('aria-pressed')!==selected)n.setAttribute('aria-pressed',selected);}
    });
    document.querySelectorAll('#main input[type="text"],#main textarea').forEach(function(n){var k=rawKey_(n);if(Object.prototype.hasOwnProperty.call(rawFields_,k)&&n!==document.activeElement)n.value=rawFields_[k];});
    document.querySelectorAll('textarea:not([aria-label]):not([id])').forEach(function(n){var label=n.parentElement.querySelector('label');n.setAttribute('aria-label',label?label.textContent:(n.getAttribute('data-rk')||'내용 입력'));});
  }
  function bindStudio_(){
    document.getElementById('startBtn').onclick=function(){if(loadSnapshot_())newUnit_();else enterWorkspace_();};
    document.getElementById('homeBtn').onclick=function(){saveLocal_();document.getElementById('workspace').hidden=true;document.getElementById('welcome').hidden=false;document.getElementById('welcomeResume').hidden=!loadSnapshot_();};
    document.getElementById('welcomeResume').onclick=function(){restoreLocal_();};
    document.getElementById('exampleBtn').onclick=function(){show(document.getElementById('exampleOverlay'));document.getElementById('exampleClose').focus();};
    document.getElementById('exampleClose').onclick=function(){hide(document.getElementById('exampleOverlay'));document.getElementById('exampleBtn').focus();};
    document.getElementById('exampleStart').onclick=function(){hide(document.getElementById('exampleOverlay'));document.getElementById('startBtn').click();};
    document.getElementById('rubricFocus').addEventListener('change',function(){designState.raftsRubricFocus=this.value;syncRubricFocus_();saveLocal_();});
    document.getElementById('standardSearch').addEventListener('input',renderList);
    document.getElementById('selectedOnly').addEventListener('change',renderList);
    document.getElementById('backupBtn').onclick=backupUnit_;
    document.getElementById('importBtn').onclick=function(){document.getElementById('importFile').click();};
    document.getElementById('importFile').onchange=function(e){importUnit_(e.target.files[0]);e.target.value='';};
    ['totalLessons','lessonMinutes','classContext'].forEach(function(id){document.getElementById(id).addEventListener('change',function(){
      var n=document.getElementById(id);if(!n.checkValidity()){n.reportValidity();return;}
      designState.teachingContext={totalLessons:Number(document.getElementById('totalLessons').value)||null,lessonMinutes:Number(document.getElementById('lessonMinutes').value)||null,classContext:document.getElementById('classContext').value.trim(),rubricFocus:(designState.teachingContext||{}).rubricFocus||'writing'};queueSave_();
    });});
    document.getElementById('main').addEventListener('input',function(e){var n=e.target;
      if(n.matches('input[type="text"],textarea')&&!['classContext'].includes(n.id))rawFields_[rawKey_(n)]=n.value;
      if(n.hasAttribute('data-lesson-index')){if(!n.checkValidity())return;designState.lessonPlan[Number(n.getAttribute('data-lesson-index'))].lessons=Number(n.value)||0;document.getElementById('lessonTotal').textContent=lessonTotalText_();}
      queueSave_();
    });
    document.addEventListener('click',function(e){enhanceCards_();var n=e.target.closest('[data-manual-assessment]');if(n)startManualAssessment_(n.getAttribute('data-manual-assessment'));});
    document.addEventListener('keydown',function(e){
      var n=e.target;if((e.key==='Enter'||e.key===' ')&&n.matches('[role="button"]:not(button)')){e.preventDefault();n.click();}
      if(e.key==='Escape')document.querySelectorAll('.arc-overlay').forEach(function(o){if(o.style.display!=='none')hide(o);});
      if(e.key==='Tab'){var overlays=Array.from(document.querySelectorAll('.arc-overlay,.cmodal-mask')).filter(function(o){return o.style.display!=='none';});var o=overlays[overlays.length-1];if(o){var items=Array.from(o.querySelectorAll('button:not([disabled]),input,textarea,select,a[href],[tabindex="0"]')).filter(function(n){return n.getClientRects().length;});if(items.length){if(!o.contains(n)||(e.shiftKey&&n===items[0])){e.preventDefault();items[e.shiftKey?items.length-1:0].focus();}else if(!e.shiftKey&&n===items[items.length-1]){e.preventDefault();items[0].focus();}}}}
    });
    window.addEventListener('cbil-retry',function(e){lastRetry_=e.detail.retry;});
    window.addEventListener('beforeunload',saveLocal_);
    document.addEventListener('visibilitychange',function(){if(document.hidden)saveLocal_();});
    document.querySelectorAll('.arc-modal,.cmodal').forEach(function(n){n.setAttribute('role','dialog');n.setAttribute('aria-modal','true');var heading=n.querySelector('h3,.cmodal-title');if(heading)n.setAttribute('aria-label',heading.textContent);});
    new MutationObserver(enhanceCards_).observe(document.getElementById('main'),{childList:true,subtree:true});
    new MutationObserver(enhanceCards_).observe(document.getElementById('thmBody'),{childList:true});
    enhanceCards_();
  }

  window.__designState=function(){ return designState; };
})();

