'use strict';
let data=structuredClone(window.SITE_DATA);const app=document.querySelector('#app');const wantsEdit=new URLSearchParams(location.search).has('edit');let editing=false;let previousContent=null;const db=window.supabase?.createClient('https://xbcubutoxzdjvwxiuxzq.supabase.co','sb_publishable_Q1EGjwGonnASGmCafOYAtg_hIGDZgCm');const admin='21164b73-5220-4f7b-baf0-05e1c38bef9f';let busy=false;
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function rich(n,text){
 const parts=String(text??'').split(/(\*\*[^*\n]+\*\*)/g);
 for(const part of parts){if(part.startsWith('**')&&part.endsWith('**')&&part.length>4)n.append(el('strong','inline-bold',part.slice(2,-2)));else n.append(document.createTextNode(part))}return n
}
function richEl(tag,cls,text){return rich(el(tag,cls),text)}
function svg(tag,attrs){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n}
function heading(title,symbol=false){const lines=title==='ANKYLOSAURUS'?['ANKYLO','SAURUS']:title==="JOJO'S BIZARRE ADVENTURE"?["JOJO'S BIZARRE",'ADVENTURE']:[title||'NEW SECTION'];const h=svg('svg',{viewBox:`0 0 340 ${symbol?112:lines.length*100}`,class:'display','aria-hidden':'true'});if(symbol){h.append(svg('circle',{cx:55,cy:56,r:40,stroke:'currentColor','stroke-width':20,fill:'none'}),svg('path',{d:'M27 28 L83 84',stroke:'currentColor','stroke-width':20}));return h}lines.forEach((line,i)=>{const t=svg('text',{x:3,y:78+i*100,'font-size':78,fill:'currentColor',textLength:334,lengthAdjust:'spacingAndGlyphs','font-family':/[\u3000-\u9fff]/.test(line)?'Noto Serif JP, serif':'Anton, Impact, sans-serif'});t.textContent=line;h.append(t)});return h}
function safeURL(value){if(!value)return '';try{const u=new URL(value,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
function image(parent,path,alt){const url=safeURL(path);if(url){const im=el('img');im.src=url;im.alt=alt;im.loading='lazy';parent.append(im)}else parent.append(el('div','placeholder','IMAGE'))}
function list(text){return (text||'').split(/ · |\n/).map(v=>v.trim()).filter(Boolean)}
function names(parent,text,highlight){const g=el('div','names');const strong=new Set(list(highlight));for(const n of list(text))g.append(richEl('span',strong.has(n.replace(/\*\*/g,''))?'highlight':'',n));parent.append(g)}
function asset(path,alt,cls){const im=el('img',cls,undefined);im.src=path;im.alt=alt;return im}
const artTitles={jojo:"JOJO'S BIZARRE ADVENTURE",jujutsu:'呪術廻戦',chainsaw:'CHAINSAW MAN',more:'AND MORE',wanted:'WANTED'};
function titleView(s){if(s.symbol)return asset('img/prohibition.svg','지뢰','section-logo');if(artTitles[s.ref]===s.title)return asset('img/'+s.ref+(s.ref==='jojo'?'.png':'.svg'),s.title,'section-logo');return heading(s.title)}
function isPair(b){return b.type==='image'&&b.layout==='pair'}
function adaptWanted(){
 for(const s of data.sections){
  if(s.ref!=='wanted')continue;
  if(s.title==='WANTED.')s.title='WANTED';
  // Legacy 左右 had one photo. Keep its original key on the left.
  const old=s.blocks.find(b=>b.type==='image'&&/^左\s*右$/.test((b.title||'').trim()));
  if(old?.type==='image'&&!old.layout&&!s.blocks.some(isPair))old.layout='pair';
 }
}
function render(){
 app.replaceChildren();
 document.body.classList.toggle('editing',editing);
 if(editing){renderEditor();return}
 const p=data.profile;
 const mast=el('header','mast');mast.append(asset('img/danger.svg','DANGER DINO ATTACK!','danger-art'));
 const hero=el('div','hero');hero.append(p.title==='ANKYLOSAURUS'?asset('img/ankylosaurus.svg',p.title,'name-art'):heading(p.title));mast.append(hero);app.append(mast);
 const profile=el('div','profile');if(p.image)image(profile,p.image,p.name);
 profile.append(richEl('p','profile-copy',[p.age,p.bio].filter(Boolean).join('\n')));
 if(safeURL(p.url)){const a=el('a','',p.social+' ↗');a.href=safeURL(p.url);a.rel='noopener noreferrer';profile.append(a)}app.append(profile);
 for(const s of data.sections){
  const d=el('details');d.open=false;d.dataset.kind=s.symbol?'prohibition':s.ref||'custom';
  const sum=el('summary');sum.setAttribute('aria-label',s.symbol?'지뢰':s.title);const h=el('div','section-heading');h.append(titleView(s));sum.append(h);d.append(sum);
  const body=el('div','body');
  for(const b of s.blocks){
   if(!b.text&&!b.cp&&!b.status&&!b.image&&!b.note&&b.type!=='image'&&b.type!=='genre')continue;
   const box=el('div','block '+(b.type==='genre'?'genre':''));if(b.ref)box.dataset.ref=b.ref;
   if(b.title)box.append(richEl('h2','',b.title));
   if(b.note)box.append(richEl('p','genre-note',b.note));
   if(b.type==='genre'&&b.text)box.append(el('h3','heart-label',data.labels.favorites));
   if(['grid','genre'].includes(b.type)&&b.text)names(box,b.text,b.highlight);else if(b.text)box.append(richEl('p',b.emphasis?'highlight':'',b.text));
   if(b.cp)box.append(el('h3','cp-label',data.labels.ships),richEl('p','highlight',b.cp));
   if(b.status)box.append(el('h3','progress-label',data.labels.status),richEl('p','',b.status));
   if(isPair(b)){
    const pair=el('div','wanted-pair');
    for(const [key,alt] of [['image','左'],['imageRight','右']]){
     const slot=el('div','wanted-slot');
     image(slot,b[key],alt);
     pair.append(slot)
    }
    box.append(pair)
   }else if(b.image||b.type==='image'){
    if(s.ref==='wanted'&&b.type==='image')box.classList.add('wanted-single');
    image(box,b.image,b.title)
   }
   body.append(box)
  }
  d.append(body);app.append(d)
 }
 const footer=el('footer','',p.footer||'');const adminLink=el('a','admin-link','ADMIN LOGIN');adminLink.href='?edit';footer.append(adminLink);app.append(footer)
}
function downloadData(value,name){const blob=new Blob(['window.SITE_DATA='+JSON.stringify(value,null,2)+';\n'],{type:'text/javascript'});const a=el('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
let activeSection=null,dirty=false,feedback;
const openBlocks=new WeakSet();
const panelScroll=new Map();
function btn(parent,label,fn,cls=''){
 const b=el('button',cls,label);b.type='button';
 b.onclick=()=>{if(!busy)return fn()};parent.append(b);return b
}
function message(text,error=false){
 feedback.textContent=text;
 feedback.classList.toggle('error',error)
}
function changed(){dirty=true;message('저장 전 변경사항이 있습니다.')}
function setBusy(value,text){
 busy=value;
 const workspace=app.querySelector('.workspace');
 if(workspace)workspace.inert=value;
 if(text)message(text)
}
window.addEventListener('beforeunload',e=>{
 if(wantsEdit&&(dirty||(busy&&editing))){e.preventDefault();e.returnValue=''}
});
function field(parent,obj,key,label,multi=false,onChange){
 const l=el('label','form-field',label),n=el(multi?'textarea':'input');
 n.value=obj[key]??'';
 if(multi)n.rows=3;
 n.oninput=()=>{obj[key]=n.value;changed();onChange?.(n.value)};
 if(['bio','text','note','cp','status'].includes(key)&&obj!==data.labels){
  const bar=el('div','bold-toolbar'),button=el('button','bold-button','B · 핑크 강조');button.type='button';
  button.onmousedown=e=>e.preventDefault();
  button.onclick=()=>{if(busy)return;const a=n.selectionStart??0,z=n.selectionEnd??a,v=n.value;let start=a,end=z;
   if(a===z){start=0;end=v.length}if(start===end){n.focus();return}
   const selected=v.slice(start,end);let replacement;
   if(selected.startsWith('**')&&selected.endsWith('**'))replacement=selected.slice(2,-2);
   else if(v.slice(start-2,start)==='**'&&v.slice(end,end+2)==='**'){start-=2;end+=2;replacement=selected}
   else replacement=selected.split('\n').map(line=>line?'**'+line+'**':'').join('\n');
   n.setRangeText(replacement,start,end,'select');n.dispatchEvent(new Event('input',{bubbles:true}));n.focus();
  };
  bar.append(button,el('span','','글자를 선택하고 B를 누르면 핑크색 굵은 글씨가 됩니다.'));l.append(bar);
 }
 l.append(n);parent.append(l);return n
}
function check(parent,obj,key,label,fn){
 const l=el('label','check'),n=el('input');n.type='checkbox';n.checked=!!obj[key];
 n.onchange=()=>{obj[key]=n.checked;changed();fn?.()};
 l.append(n,el('span','',label));parent.append(l)
}
function photo(parent,obj,key,label){
 const area=el('div','photo-field'),frame=el('div','photo-preview');
 const file=el('input');file.type='file';file.hidden=true;
 const types={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif'};
 file.accept=Object.keys(types).join(',');
 file.setAttribute('aria-label',label+' 파일');
 const actions=el('div','actions');
 area.append(el('h4','',label),frame,actions,file);
 const select=btn(actions,'사진 선택',()=>file.click());
 const remove=btn(actions,'빼기',()=>{
  obj[key]='';url.value='';file.value='';refresh();changed()
 },'subtle');
 remove.setAttribute('aria-label',label+' 빼기');
 const url=field(area,obj,key,'이미지 주소',false,refresh);
 url.placeholder='https://…';url.autocomplete='off';
 function refresh(){
  const source=safeURL(obj[key]);
  remove.disabled=!obj[key];select.textContent=source?'사진 변경':'사진 선택';
  frame.replaceChildren();
  if(!source){frame.append(el('span','',label));return}
  const im=asset(source,label,'');
  im.onerror=()=>{if(im.parentNode===frame)frame.replaceChildren(el('span','','사진을 불러올 수 없습니다.'))};
  frame.append(im)
 }
 file.onchange=async()=>{
  const chosen=file.files[0];if(!chosen||busy)return;
  file.value='';setBusy(true,label+' 업로드 중…');
  try{
   const ext=types[chosen.type];if(!ext)throw Error('지원하지 않는 이미지 형식입니다.');
   const path=crypto.randomUUID()+'.'+ext;
   const store=db.storage.from('site-images');
   const {error}=await store.upload(path,chosen);if(error)throw error;
   obj[key]=store.getPublicUrl(path).data.publicUrl;url.value=obj[key];
   refresh();changed();message(label+' 업로드 완료. 저장하면 공개됩니다.')
  }catch(e){message('업로드 실패 · '+e.message,true)}
  finally{setBusy(false)}
 };
 refresh();parent.append(area)
}
function nameOf(s){
 if(!s)return '기본 설정';
 if(s.symbol)return '지뢰';
 return s.title?.trim()||'제목 없는 섹션'
}
function navigate(section){
 if(busy)return;
 const pane=app.querySelector('.edit-pane');
 if(pane)panelScroll.set(activeSection,pane.scrollTop);
 activeSection=section;render()
}
function preview(){
 const pane=app.querySelector('.edit-pane');
 panelScroll.set(activeSection,pane.scrollTop);
 editing=false;render();
 const back=el('div','preview-bar');
 btn(back,'← 편집으로 돌아가기',()=>{editing=true;render();window.scrollTo(0,0)});
 app.prepend(back);
 const selected=app.querySelectorAll('details')[data.sections.indexOf(activeSection)];
 if(selected){selected.open=true;selected.scrollIntoView({block:'start'})}
 else window.scrollTo(0,0)
}
function editGeneral(pane){
 const p=data.profile,general=el('div','edit-group');
 general.append(el('h3','','프로필'));
 const fields={title:'메인 제목',name:'이름',age:'나이 표시',bio:'소개',social:'링크 이름',url:'링크 주소',footer:'하단 문구'};
 for(const key of Object.keys(p)){
  if(key==='image')photo(general,p,key,'프로필 사진');
  else field(general,p,key,fields[key]||key,key==='bio')
 }
 const labels=el('div','edit-group');labels.append(el('h3','','공통 항목 이름'));
 for(const k of Object.keys(data.labels))field(labels,data.labels,k,({favorites:'좋아하는 캐릭터',ships:'커플링',status:'감상 진도'})[k]||k);
 pane.append(general,labels)
}
function editBlock(pane,s,b,index){
 const card=el('div','item-editor'),toggle=el('button','item-toggle'),form=el('div','item-form');
 toggle.type='button';toggle.setAttribute('aria-controls','block-'+index);form.id='block-'+index;
 const title=el('span'),kind=el('span','kind');
 toggle.append(title,kind);
 const types={text:'일반 텍스트',grid:'3열 목록',genre:'장르',image:'이미지'};
 const updateTitle=()=>{
  title.textContent=b.title||('항목 '+(index+1));
  kind.textContent=isPair(b)?'사진 2장':types[b.type||'text']
 };
 function expand(value){
  form.hidden=!value;toggle.setAttribute('aria-expanded',String(value));
  if(value)openBlocks.add(b);else openBlocks.delete(b)
 }
 toggle.onclick=()=>expand(form.hidden);
 card.append(toggle,form);pane.append(card);
 field(form,b,'title','항목 제목',false,updateTitle);
 const typeLabel=el('label','form-field','항목 형식'),select=el('select');
 for(const [value,label] of Object.entries(types)){
  const option=el('option','',label);option.value=value;select.append(option)
 }
 select.value=b.type||'text';
 select.onchange=()=>{b.type=select.value;changed();buildFields()};
 typeLabel.append(select);form.append(typeLabel);
 const fields=el('div','block-fields');form.append(fields);
 if(isPair(b)){form.prepend(fields);typeLabel.hidden=true;select.disabled=true}
 function buildFields(){
  fields.replaceChildren();updateTitle();
  const grid=['grid','genre'].includes(b.type);
  if(isPair(b)){
   const pair=el('div','photo-pair');
   photo(pair,b,'image','左 · 왼쪽 사진');
   photo(pair,b,'imageRight','右 · 오른쪽 사진');
   fields.append(pair)
  }else if(b.type==='image')photo(fields,b,'image',s.ref==='wanted'&&index===0?'구절판 사진':'사진');
  field(fields,b,'text',grid?'목록 (줄바꿈 또는 · 로 구분)':b.type==='image'?'사진 설명':'본문',true);
  if(grid)field(fields,b,'highlight','핑크색으로 강조할 이름 (목록과 똑같이 입력)',true);
  if(b.type==='genre'){
   field(fields,b,'note','장르 설명',true);field(fields,b,'cp','CP',true);field(fields,b,'status','감상 진도')
  }else if(!grid&&b.type!=='image')check(fields,b,'emphasis','핑크 굵은 글씨');
  if(b.type!=='image'){
   const extra=el('div','optional-photo');
   const show=()=>{extra.replaceChildren();photo(extra,b,'image','첨부 사진')};
   if(b.image)show();else btn(extra,'＋ 사진 추가',show,'subtle');
   fields.append(extra)
  }
 }
 buildFields();
 btn(form,'항목 삭제',()=>{
  if(!confirm('이 항목을 삭제할까요?'))return;
  s.blocks.splice(index,1);changed();navigate(s)
 },'delete');
 expand(openBlocks.has(b)||(!initialized.has(s)&&(s.blocks.some(isPair)?isPair(b):index===0)))
}
const initialized=new WeakSet();
function editSection(pane,s,refreshName){
 const controls=el('div','section-controls'),pos=data.sections.indexOf(s);
 field(controls,s,'title','섹션 제목',false,refreshName);
 check(controls,s,'symbol','제목 대신 금지 기호 표시',refreshName);
 const actions=el('div','actions');
 for(const [label,delta] of [['↑ 위로',-1],['↓ 아래로',1]]){
  const target=pos+delta;
  btn(actions,label,()=>{
   data.sections.splice(pos,1);data.sections.splice(target,0,s);changed();navigate(s)
  }).disabled=target<0||target>=data.sections.length
 }
 btn(actions,'섹션 삭제',()=>{
  if(!confirm(nameOf(s)+' 섹션과 안의 항목을 삭제할까요?'))return;
  data.sections.splice(pos,1);panelScroll.delete(s);changed();
  navigate(data.sections[pos]||data.sections[pos-1]||null)
 },'delete');
 controls.append(actions);pane.append(controls);
 s.blocks.forEach((b,i)=>editBlock(pane,s,b,i));initialized.add(s);
 const add=el('div','actions');
 function appendBlock(pair){
  const b=pair?{title:'左右',type:'image',layout:'pair',image:'',imageRight:'',text:''}:{title:'새 항목',type:'text',text:''};
  s.blocks.push(b);openBlocks.add(b);changed();navigate(s);
  const last=app.querySelectorAll('.item-editor')[s.blocks.length-1];
  last.scrollIntoView({block:'start'})
 }
 btn(add,'＋ 항목 추가',()=>appendBlock(false));
 if(s.ref==='wanted'&&!s.blocks.some(isPair))btn(add,'＋ 左右 사진 두 장',()=>appendBlock(true));
 pane.append(add)
}
function renderEditor(){
 const shell=el('div','admin-shell'),head=el('header','admin-head'),workspace=el('div','workspace');
 const nav=el('nav','section-nav'),pane=el('section','edit-pane'),foot=el('div','admin-foot');
 const title=el('h2','pane-title',nameOf(activeSection));
 nav.setAttribute('aria-label','편집 섹션');
 const navItems=[null,...data.sections],picker=el('select','section-picker');
 picker.setAttribute('aria-label','편집할 섹션');
 const list=el('div','nav-list');
 let selectedButton,selectedOption;
 navItems.forEach((s,i)=>{
  const n=btn(list,nameOf(s),()=>navigate(s),'nav-button');
  const option=el('option','',nameOf(s));option.value=String(i);picker.append(option);
  if(s===activeSection){n.setAttribute('aria-current','page');option.selected=true;selectedButton=n;selectedOption=option}
 });
 picker.onchange=()=>navigate(navItems[Number(picker.value)]);
 nav.append(list,picker);
 btn(nav,'＋ 섹션 추가',()=>{
  const s={title:'새 섹션',blocks:[]};data.sections.push(s);changed();navigate(s)
 },'new-section');
 const headTitle=el('div');
 headTitle.append(el('h1','','홈페이지 편집'),el('p','','저장하면 수정한 모든 섹션이 공개됩니다.'));
 head.append(headTitle);
 btn(head,'로그아웃',async()=>{
  if(dirty&&!confirm('저장하지 않은 수정사항은 사라집니다. 로그아웃할까요?'))return;
  try{
   setBusy(true,'로그아웃 중…');const {error}=await db.auth.signOut();if(error)throw error;
   dirty=false;busy=false;location.reload()
  }catch(e){setBusy(false);message(e.message,true)}
 },'subtle');
 if(previousContent){
  const warning=el('div','legacy');
  warning.append(el('p','','저장하면 이전 서버 데이터가 새 디자인으로 교체됩니다.'));
  btn(warning,'이전 데이터 백업',()=>downloadData(previousContent,'content-before-figma.js'));
  pane.append(warning)
 }
 pane.append(title);
 if(!activeSection)editGeneral(pane);
 else editSection(pane,activeSection,()=>{title.textContent=selectedButton.textContent=selectedOption.textContent=nameOf(activeSection)});
 feedback=el('div','save-state',dirty?'저장 전 변경사항이 있습니다.':'');
 feedback.setAttribute('role','status');
 const actions=el('div','actions');
 btn(actions,'백업',()=>downloadData(data,'content.js'));
 btn(actions,'미리보기',preview);
 btn(actions,'홈페이지 저장',saveSite,'primary');
 foot.append(feedback,actions);workspace.append(nav,pane);shell.append(head,workspace,foot);
 app.append(shell);pane.scrollTop=panelScroll.get(activeSection)||0;
 if(selectedButton.offsetTop+selectedButton.offsetHeight>list.clientHeight)list.scrollTop=selectedButton.offsetTop-12
}
async function saveSite(){
 if(busy)return;
 if(previousContent&&!confirm('새 피그마 콘텐츠로 서버 데이터를 업데이트할까요? 이전 데이터는 백업 버튼으로 내려받을 수 있습니다.'))return;
 setBusy(true,'저장 중…');
 try{
  const {error}=await db.from('site_content').upsert({id:1,content:data,updated_at:new Date().toISOString()});
  if(error)throw error;
  previousContent=null;dirty=false;app.querySelector('.legacy')?.remove();
  message('저장했습니다. 공개 사이트에 반영됐습니다.')
 }catch(e){message('저장 실패 · '+e.message,true)}
 finally{setBusy(false)}
}
function login(){app.replaceChildren();const box=el('div','editor');box.append(el('h1','','ADMIN LOGIN'));const email=el('input');email.type='email';email.placeholder='이메일';const pw=el('input');pw.type='password';pw.placeholder='비밀번호';box.append(email,pw);btn(box,'로그인',async()=>{if(busy)return;busy=true;try{const {data:result,error}=await db.auth.signInWithPassword({email:email.value,password:pw.value});if(error)throw error;if(result.user.id!==admin){await db.auth.signOut();throw Error('관리자 계정이 아닙니다')}location.reload()}catch(e){alert(e.message)}finally{busy=false}});app.append(box)}
async function init(){try{if(!db)throw Error('Supabase 라이브러리 로딩 실패');const {data:row,error}=await db.from('site_content').select('content').eq('id',1).maybeSingle();if(error)throw error;if(row){if(!row.content?.profile||!Array.isArray(row.content.sections)||!row.content.labels)throw Error('저장된 콘텐츠 형식 오류');if(row.content.designVersion===2){data=row.content}else{previousContent=structuredClone(row.content);for(const k of ['image','url','social'])if(row.content.profile[k])data.profile[k]=row.content.profile[k];const oldWanted=row.content.sections.find(x=>x.ref==='wanted'||x.title==='WANTED.'||x.title==='WANTED');if(oldWanted){const wanted=data.sections.find(x=>x.ref==='wanted');for(const [i,b] of wanted.blocks.entries())for(const key of ['image','imageRight'])if(oldWanted.blocks[i]?.[key])b[key]=oldWanted.blocks[i][key]}}}adaptWanted();if(wantsEdit){const {data:auth,error:authError}=await db.auth.getUser();if(authError||auth.user?.id!==admin){login();return}editing=true}render()}catch(e){editing=false;render();app.prepend(el('p','notice','서버 연결 실패: '+e.message+' — 기본 콘텐츠 표시 중'))}}
init();
