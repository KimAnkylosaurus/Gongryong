'use strict';
let data=structuredClone(window.SITE_DATA);const app=document.querySelector('#app');const wantsEdit=new URLSearchParams(location.search).has('edit');let editing=false;const db=window.supabase?.createClient('https://xbcubutoxzdjvwxiuxzq.supabase.co','sb_publishable_Q1EGjwGonnASGmCafOYAtg_hIGDZgCm');const admin='21164b73-5220-4f7b-baf0-05e1c38bef9f';let busy=false;
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function svg(tag,attrs){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n}
function heading(title,symbol=false){const lines=title==='ANKYLOSAURUS'?['ANKYLO','SAURUS']:title==="JOJO'S BIZARRE ADVENTURE"?["JOJO'S BIZARRE",'ADVENTURE']:[title||'NEW SECTION'];const h=svg('svg',{viewBox:`0 0 340 ${symbol?112:lines.length*100}`,class:'display','aria-hidden':'true'});if(symbol){h.append(svg('circle',{cx:55,cy:56,r:40,stroke:'currentColor','stroke-width':20,fill:'none'}),svg('path',{d:'M27 28 L83 84',stroke:'currentColor','stroke-width':20}));return h}lines.forEach((line,i)=>{const t=svg('text',{x:3,y:78+i*100,'font-size':78,fill:'currentColor',textLength:334,lengthAdjust:'spacingAndGlyphs','font-family':/[\u3000-\u9fff]/.test(line)?'Noto Serif JP, serif':'Anton, Impact, sans-serif'});t.textContent=line;h.append(t)});return h}
function safeURL(value){if(!value)return '';try{const u=new URL(value,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
function image(parent,path,alt){const url=safeURL(path);if(url){const im=el('img');im.src=url;im.alt=alt;im.loading='lazy';parent.append(im)}else parent.append(el('div','placeholder','IMAGE'))}
function names(parent,text){const g=el('div','names');for(const n of (text||'').split(/ · |\n/).filter(Boolean))g.append(el('span','',n));parent.append(g)}
function asset(path,alt,cls){const im=el('img',cls,undefined);im.src=path;im.alt=alt;return im}
function titleView(section){
  const title=section.title||'NEW SECTION';
  if(section.symbol){const wrap=el('span','symbol-art');wrap.append(asset('img/prohibition.svg','지뢰','symbol-image'));const slash=svg('svg',{viewBox:'0 0 217 217',class:'symbol-slash','aria-hidden':'true'});slash.append(svg('path',{d:'M47 47 L170 170',stroke:'currentColor','stroke-width':43.3054}));wrap.append(slash);return wrap}
  if(title==="JOJO'S BIZARRE ADVENTURE")return asset('img/jojo.svg',title,'jojo-art');
  const sizes={'呪術廻戦':675.57,'CHAINSAW MAN':978.23,'AND MORE.':685.72,'WANTED.':542.22};
  if(sizes[title]){
    const w=Math.min(sizes[title],737);
    const h=svg('svg',{viewBox:'0 0 737 216.53',class:'section-art','aria-hidden':'true'});
    const t=svg('text',{x:7,y:172,'font-size':168.9,fill:'currentColor','font-family':title==='呪術廻戦'?'Noto Serif JP, serif':'Anton, Impact, sans-serif','font-weight':title==='呪術廻戦'?900:400,textLength:Math.min(w,730),lengthAdjust:'spacingAndGlyphs'});t.textContent=title;h.append(t);return h
  }
  return heading(title)
}
function render(){
 app.replaceChildren();const p=data.profile;
 const mast=el('header','mast');mast.append(asset('img/danger.svg','DANGER DINO ATTACK!','danger-art'));
 const hero=el('div','hero');hero.append(p.title==='ANKYLOSAURUS'?asset('img/ankylosaurus.svg',p.title,'name-art'):heading(p.title));mast.append(hero);app.append(mast);
 const profile=el('div','profile');if(p.image)image(profile,p.image,p.name);
 profile.append(el('p','profile-copy',[p.age,p.bio].filter(Boolean).join('\n')));
 if(safeURL(p.url)){const a=el('a','',p.social+' ↗');a.href=safeURL(p.url);a.rel='noopener noreferrer';profile.append(a)}app.append(profile);
 if(editing){renderEditor();return}
 for(const s of data.sections){
  const d=el('details');d.open=true;
  const kind=s.symbol?'prohibition':({"JOJO'S BIZARRE ADVENTURE":'jojo','呪術廻戦':'jujutsu','CHAINSAW MAN':'chainsaw','AND MORE.':'more','WANTED.':'wanted'})[s.title]||'custom';d.dataset.kind=kind;
  const sum=el('summary');sum.setAttribute('aria-label',s.symbol?'지뢰':s.title);const h=el('div','section-heading');h.append(titleView(s));sum.append(h);d.append(sum);
  const body=el('div','body');
  for(const b of s.blocks){
   if(!b.text&&!b.cp&&!b.status&&!b.image&&b.type!=='image'&&b.type!=='genre')continue;
   const box=el('div','block '+(b.type==='genre'?'genre':''));if(b.title)box.append(el('h2','',b.title));
   if(b.type==='genre'&&b.text)box.append(el('h3','',data.labels.favorites));
   if(['grid','genre'].includes(b.type))names(box,b.text);else if(b.text)box.append(el('p','',b.text));
   if(b.cp)box.append(el('h3','',data.labels.ships),el('p','',b.cp));
   if(b.status)box.append(el('h3','',data.labels.status),el('p','',b.status));
   if(b.image||b.type==='image')image(box,b.image,b.title);body.append(box)
  }
  d.append(body);app.append(d)
 }
 const footer=el('footer','',p.footer);const adminLink=el('a','admin-link','ADMIN LOGIN');adminLink.href='?edit';footer.append(adminLink);app.append(footer)
}
function field(parent,obj,key,label,multi=false){const l=el('label','',label);const n=el(multi?'textarea':'input');n.value=obj[key]||'';n.addEventListener('input',()=>obj[key]=n.value);l.append(n);parent.append(l);if(key==='image'){const f=el('input');f.type='file';f.accept='image/png,image/jpeg,image/webp,image/gif,image/avif';f.onchange=async()=>{const file=f.files[0];if(!file||busy)return;busy=true;f.disabled=true;try{const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif'}[file.type];if(!ext)throw Error('지원하지 않는 이미지 형식');const path=crypto.randomUUID()+'.'+ext;const {error}=await db.storage.from('site-images').upload(path,file);if(error)throw error;obj[key]=db.storage.from('site-images').getPublicUrl(path).data.publicUrl;n.value=obj[key];alert('업로드 완료. 홈페이지 저장을 눌러 반영하세요.')}catch(e){alert(e.message)}finally{busy=false;f.disabled=false}};l.append(f)}}
function btn(parent,label,fn){const b=el('button','',label);b.type='button';b.onclick=fn;parent.append(b)}
function renderEditor(){app.append(el('p','notice','수정 후 홈페이지 저장을 누르면 방문자 화면에 반영됩니다.'));const tools=el('div','tools');btn(tools,'미리보기',()=>{editing=false;render();const back=el('div','tools');btn(back,'편집 돌아가기',()=>{editing=true;render()});app.prepend(back)});btn(tools,'백업 파일 다운로드',()=>{const blob=new Blob(['window.SITE_DATA='+JSON.stringify(data,null,2)+';\n'],{type:'text/javascript'});const a=el('a');a.href=URL.createObjectURL(blob);a.download='content.js';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});btn(tools,'홈페이지 저장',saveSite);btn(tools,'로그아웃',async()=>{if(busy)return;if(!confirm('저장하지 않은 수정사항은 사라집니다. 로그아웃할까요?'))return;const {error}=await db.auth.signOut();if(error){alert(error.message);return}location.reload()});app.append(tools);const p=el('div','editor');for(const k of Object.keys(data.profile))field(p,data.profile,k,k,k==='bio');for(const k of Object.keys(data.labels))field(p,data.labels,k,k);app.append(p);data.sections.forEach((s,i)=>{const box=el('div','editor');field(box,s,'title','큰 섹션 제목');const l=el('label','','금지 픽토그램');const check=el('input');check.type='checkbox';check.checked=!!s.symbol;check.style.width='auto';check.onchange=()=>s.symbol=check.checked;l.append(check);box.append(l);const t=el('div','tools');for(const [label,delta] of [['위로',-1],['아래로',1]])btn(t,label,()=>{const j=i+delta;if(j>=0&&j<data.sections.length){[data.sections[i],data.sections[j]]=[data.sections[j],data.sections[i]];render()}});btn(t,'섹션 삭제',()=>{if(confirm('섹션을 삭제할까요?')){data.sections.splice(i,1);render()}});box.append(t);s.blocks.forEach((b,j)=>{const q=el('div','editor');field(q,b,'title','항목 제목');const select=el('select');for(const [value,label] of [['text','일반 텍스트'],['grid','3열 목록'],['genre','장르'],['image','이미지']]){const o=el('option','',label);o.value=value;select.append(o)}select.value=b.type||'text';select.onchange=()=>{b.type=select.value;render()};q.append(select);field(q,b,'text','본문 (목록은 줄바꿈 또는 · 로 구분)',true);if(b.type==='genre'){field(q,b,'cp','CP',true);field(q,b,'status','감상 진도')}field(q,b,'image','이미지 경로 또는 URL');btn(q,'항목 삭제',()=>{if(confirm('항목을 삭제할까요?')){s.blocks.splice(j,1);render()}});box.append(q)});btn(box,'+ 내부 항목 추가',()=>{s.blocks.push({title:'새 항목',type:'text',text:''});render()});app.append(box)});btn(app,'+ 큰 섹션 추가',()=>{data.sections.push({title:'NEW SECTION',blocks:[]});render()})}
async function saveSite(){if(busy)return;busy=true;try{const {error}=await db.from('site_content').upsert({id:1,content:data,updated_at:new Date().toISOString()});if(error)throw error;alert('저장 완료')}catch(e){alert('저장 실패: '+e.message)}finally{busy=false}}
function login(){app.replaceChildren();const box=el('div','editor');box.append(el('h1','','ADMIN LOGIN'));const email=el('input');email.type='email';email.placeholder='이메일';const pw=el('input');pw.type='password';pw.placeholder='비밀번호';box.append(email,pw);btn(box,'로그인',async()=>{if(busy)return;busy=true;try{const {data:result,error}=await db.auth.signInWithPassword({email:email.value,password:pw.value});if(error)throw error;if(result.user.id!==admin){await db.auth.signOut();throw Error('관리자 계정이 아닙니다')}location.reload()}catch(e){alert(e.message)}finally{busy=false}});app.append(box)}
async function init(){try{if(!db)throw Error('Supabase 라이브러리 로딩 실패');const {data:row,error}=await db.from('site_content').select('content').eq('id',1).maybeSingle();if(error)throw error;if(row){if(!row.content?.profile||!Array.isArray(row.content.sections)||!row.content.labels)throw Error('저장된 콘텐츠 형식 오류');data=row.content;const previous={age:'20 ↗↗',bio:'소년만화 위주 잡식계정\n인성문제남 ♥ 나'};for(const k of Object.keys(previous))if(data.profile[k]===previous[k])data.profile[k]=window.SITE_DATA.profile[k];const jojo=data.sections.find(s=>s.title==="JOJO'S BIZARRE ADVENTURE");if(jojo?.blocks[0]?.title==='FAVORITES'&&jojo.blocks[0].type==='grid')jojo.blocks[0].title='♥'}if(wantsEdit){const {data:auth,error:authError}=await db.auth.getUser();if(authError||auth.user?.id!==admin){login();return}editing=true}render()}catch(e){editing=false;render();app.prepend(el('p','notice','서버 연결 실패: '+e.message+' — 기본 콘텐츠 표시 중'))}}
init();
