(function(){
"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const addDays=(s,n)=>{const d=D(s);d.setDate(d.getDate()+Math.round(n));return iso(d)};
const diffDays=(a,b)=>Math.round((D(b)-D(a))/864e5);
const MON=['jan','feb','mar','apr','maj','jun','jul','aug','sep','okt','nov','dec'];
const fmt=s=>{if(!s)return '';const d=D(s);return `${d.getDate()}. ${MON[d.getMonth()]}`};
const fmtY=s=>s?`${fmt(s)} ${D(s).getFullYear()}`:'';
function isoWeek(s){const d=D(s);const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7)}
function monday(s){const d=D(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d)}
const TODAY=iso(new Date());
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:0};
const plural=(n,a,b)=>n===1?a:b;

/* ---------- Plantebibliotek ---------- */
const FAM={sol:['Natskygge','#C44536',3],cuc:['Græskar','#C98512',2],fab:['Ærteblomst','#4E8A39',3],bra:['Korsblomst','#3B6EA5',4],api:['Skærm','#D9712B',3],ama:['Amarant','#9B2D5A',2],ast:['Kurv','#76A030',2],all:['Løg','#7E62A8',3],poa:['Græs','#A8902C',2],lam:['Læbe','#2A8577',2],ros:['Rose','#C93F66',3],oth:['Andet','#6B7280',0]};
const KEYS=['id','name','abbr','fam','method','sowW','out','gh','days','harvW','spacing','tender','prikle','thin'];
const RAW=[
['tomat','Tomat','To','sol','forspir',8,2,-2,70,10,50,1,1,0],
['peber','Peberfrugt','Pe','sol','forspir',10,3,-1,80,10,40,1,1,0],
['chili','Chili','Ch','sol','forspir',10,3,-1,85,10,40,1,1,0],
['aubergine','Aubergine','Au','sol','forspir',10,3,-1,85,8,50,1,1,0],
['kartoffel','Kartofler','Ka','sol','direkte',0,-3,-6,100,4,35,0,0,0],
['agurk','Agurk','Ag','cuc','forspir',4,2,-1,55,10,50,1,0,0],
['squash','Squash','Sq','cuc','forspir',4,1,-2,50,10,90,1,0,0],
['graeskar','Græskar','Gr','cuc','forspir',4,1,-2,100,4,120,1,0,0],
['majs','Sukkermajs','Ma','poa','forspir',4,1,-2,80,3,35,1,0,0],
['buskbonne','Buskbønner','Bb','fab','direkte',0,1,-3,60,6,10,1,0,0],
['stangbonne','Stangbønner','Sb','fab','direkte',0,1,-3,70,8,15,1,0,0],
['aert','Ærter','Ær','fab','direkte',0,-6,-9,70,5,5,0,0,0],
['hestebonne','Hestebønner','Hb','fab','direkte',0,-8,-10,90,4,15,0,0,0],
['salat','Salat','Sa','ast','forspir',4,-3,-8,50,4,25,0,1,0],
['spinat','Spinat','Sp','ama','direkte',0,-6,-10,45,4,10,0,0,1],
['rodbede','Rødbeder','Rb','ama','direkte',0,-2,-5,70,6,10,0,0,1],
['mangold','Bladbede','Bl','ama','direkte',0,-2,-5,60,16,30,0,0,1],
['gulerod','Gulerødder','Gu','api','direkte',0,-4,-7,90,8,5,0,0,1],
['pastinak','Pastinak','Pa','api','direkte',0,-4,-7,130,12,10,0,0,1],
['persille','Persille','Ps','api','forspir',8,-2,-6,75,16,15,0,1,0],
['dild','Dild','Di','api','direkte',0,-1,-4,50,6,20,0,0,1],
['radise','Radiser','Ra','bra','direkte',0,-6,-10,28,2,3,0,0,1],
['rucola','Rucola','Ru','bra','direkte',0,-5,-9,35,4,10,0,0,1],
['gronkal','Grønkål','Gk','bra','forspir',6,2,0,90,20,50,0,1,0],
['broccoli','Broccoli','Br','bra','forspir',6,-2,-4,80,4,45,0,1,0],
['blomkal','Blomkål','Bk','bra','forspir',6,-2,-4,85,3,50,0,1,0],
['hvidkal','Hvidkål','Hk','bra','forspir',6,-2,-4,100,4,50,0,1,0],
['rosenkal','Rosenkål','Rk','bra','forspir',6,0,-2,150,10,60,0,1,0],
['kalrabi','Kålrabi','Kr','bra','forspir',5,-3,-6,55,3,25,0,1,0],
['log','Løg (sætteløg)','Lø','all','direkte',0,-6,-8,110,3,10,0,0,0],
['porre','Porrer','Po','all','forspir',10,0,-3,130,16,15,0,1,0],
['hvidlog','Hvidløg','Hv','all','direkte',0,22,22,270,3,15,0,0,0],
['basilikum','Basilikum','Ba','lam','forspir',6,3,0,50,12,25,1,1,0],
['jordbaer','Jordbær','Jb','ros','direkte',0,-4,-6,60,6,35,0,0,0]];
const DEF={};RAW.forEach(r=>{const o={};KEYS.forEach((k,i)=>o[k]=r[i]);o.tender=!!o.tender;o.prikle=!!o.prikle;o.thin=!!o.thin;DEF[o.id]=o});
const PRESET_PLACES=['Vindueskarm','Under plantelys','Drivhus','Mistbænk','Udestue'];
const KIND={jord:'Bed på jorden',hojbed:'Højbed',drivhus:'I drivhus'};
const LOGO=`<svg class="logo" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--accent)"/><path d="M16 25.5V14.5" stroke="var(--accent-ink)" stroke-width="2.2" stroke-linecap="round"/><path d="M16 17.5C16 13.4 13 10.5 8 10.5c0 4.1 3 7 8 7z" fill="var(--accent-ink)"/><path d="M16 14.8c0-4.8 3.4-8.3 8.6-8.3 0 4.8-3.4 8.3-8.6 8.3z" fill="var(--accent-ink)"/><path d="M8.5 25.5h15" stroke="var(--accent-ink)" stroke-width="2.2" stroke-linecap="round"/></svg>`;

/* ---------- State ---------- */
const S={settings:null,beds:{},plantings:{},crops:{}};
const nowM=new Date().getMonth();
const ui={view:'have',bedPage:null,cropPage:null,cropDraft:null,year:new Date().getFullYear()+(nowM>=8?1:0),viewDay:null,sel:null,pid:null,form:null,editId:null,move:false,showDone:false,confirm:null,draft:null,setupStep:0,lastCrop:'',bedSetOpen:false,q:'',tdBusy:false,pickingCrop:false,cropQ:'',selMode:false,tdMsg:'',importData:null};

function ST(){return Object.assign({name:'Min køkkenhave',lastFrost:'05-15',places:['Vindueskarm']},S.settings||{})}
const lastFrost=y=>`${y}-${ST().lastFrost||'05-15'}`;
function allCrops(){const m={...DEF};for(const[id,c] of Object.entries(S.crops))m[id]={...(DEF[id]||{}),...c,id};return m}
function crop(id){return allCrops()[id]||{id,name:'Ukendt afgrøde',abbr:'?',fam:'oth',method:'direkte',sowW:0,out:0,gh:0,days:60,harvW:4,spacing:20}}
const famColor=id=>(FAM[crop(id).fam]||FAM.oth)[1];
function textOn(hex){const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return (0.299*r+0.587*g+0.114*b)>150?'#1B1B1B':'#FFFFFF'}
const bedsSorted=()=>Object.entries(S.beds).map(([id,b])=>({...b,id})).sort((a,b)=>(a.y-b.y)||(a.x-b.x));
const plantingsArr=()=>Object.entries(S.plantings).map(([id,p])=>({...p,id}));
function geom(b){const cs=b.cell||30;const cols=Math.max(1,Math.round(b.w/cs)),rows=Math.max(1,Math.round(b.h/cs));return{cols,rows,cw:b.w/cols,ch:b.h/rows}}
function allCells(b){const g=geom(b),o=[];for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++)o.push(`${c}:${r}`);return o}
function defaultViewDay(y){const m=D(TODAY).getMonth();return (TODAY.startsWith(String(y))&&m>=3&&m<=9)?TODAY:`${y}-07-01`}
ui.viewDay=defaultViewDay(ui.year);
const kindOf=b=>b.kind||(b.gh?'drivhus':'jord');

function datesFor(c,bed,y,method){
  const off=(bed&&bed.gh)?c.gh:c.out;
  const bedDate=addDays(lastFrost(y),off*7);
  return {bedDate,sowDate:method==='forspir'?addDays(bedDate,-(c.sowW||4)*7):null,...harvestFor(c,bedDate)};
}
function harvestFor(c,bedDate){const hs=addDays(bedDate,c.days);return{harvestStart:hs,harvestEnd:addDays(hs,(c.harvW||1)*7)}}
function plantsEstimate(bed,n,c){const g=geom(bed);const area=n*g.cw*g.ch;return Math.max(1,Math.round(area/Math.pow(Math.max(2,c.spacing),2)))}

/* ---------- Tasks ---------- */
function tasksFor(p){
  const c=crop(p.cropId),b=S.beds[p.bedId],bn=b?b.name:'slettet bed';
  const name=c.name+(p.variety?` ‘${p.variety}’`:'');const t=[];
  if(p.method==='forspir'&&p.sowDate){
    t.push({k:'sow',d:p.sowDate,kind:'sow',lab:'Forspir',txt:`Forspir ${name}`,sub:[p.place,b?`til ${bn}`:''].filter(Boolean).join(' · ')});
    if(c.prikle)t.push({k:'prikle',d:addDays(p.sowDate,14),kind:'care',lab:'Pleje',txt:`Prikl ${name} om i potter`,sub:'Når de første rigtige blade viser sig'});
    if(!(b&&b.gh))t.push({k:'harden',d:addDays(p.bedDate,-7),kind:'care',lab:'Pleje',txt:`Afhærd ${name}`,sub:'Ud i læ om dagen, ind om natten i en uge'});
    t.push({k:'plant',d:p.bedDate,kind:'plant',lab:'Udplant',txt:`Udplant ${name}`,sub:bn});
  }else{
    t.push({k:'plant',d:p.bedDate,kind:'sow',lab:'Så',txt:`Så ${name} direkte`,sub:bn});
    if(c.thin)t.push({k:'thin',d:addDays(p.bedDate,21),kind:'care',lab:'Pleje',txt:`Tynd ud i ${name}`,sub:bn});
  }
  t.push({k:'harvest',d:p.harvestStart,kind:'harvest',lab:'Høst',txt:`Høst af ${name} begynder`,sub:bn});
  t.push({k:'clear',d:p.harvestEnd,kind:'clear',lab:'Ryd',txt:`Ryd efter ${name}`,sub:`Felterne i ${bn} bliver ledige`});
  return t.map(x=>({...x,pid:p.id,done:!!(p.done&&p.done[x.k])}));
}
const allTasks=()=>plantingsArr().flatMap(tasksFor).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
function weekTasks(){const m=monday(TODAY),e=addDays(m,6);return allTasks().filter(t=>!t.done&&t.d<=e&&(t.d>=m||t.kind!=='clear'))}
function taskRow(t,showWhen=true){
  return `<div class="task${t.done?' done':''}"><input type="checkbox" data-task="${esc(t.pid)}|${t.k}" ${t.done?'checked':''} aria-label="Udført: ${esc(t.txt)}">
  <div><div class="t"><span class="kind k-${t.kind}">${t.lab}</span>${esc(t.txt)}</div>${t.sub?`<div class="s">${esc(t.sub)}</div>`:''}</div>
  ${showWhen?`<div class="when">${fmt(t.d)}<br>uge ${isoWeek(t.d)}</div>`:'<div></div>'}</div>`;
}

/* ---------- Lagring (browserens localStorage) ---------- */
const KEY='koekkenhaven-v1',TDKEY='koekkenhaven-todoist';
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Kunne ikke gemme i browseren')}}
function loadLocal(){try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j){S.settings=j.settings||null;S.beds=j.beds||{};S.plantings=j.plantings||{};S.crops=j.crops||{}}}catch(e){}}
async function put(coll,id,data,quiet){
  if(coll==='settings')S.settings=data;else S[coll]={...S[coll],[id]:data};
  saveLocal();if(!quiet)render();
}
async function del(coll,id,quiet){
  if(coll==='settings')S.settings=null;else{const c={...S[coll]};delete c[id];S[coll]=c}
  saveLocal();if(!quiet)render();
}
let toastT;function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2600)}
const ready=()=>true;
function backupJSON(){return JSON.stringify({app:'koekkenhaven',version:1,exported:new Date().toISOString(),settings:S.settings,beds:S.beds,plantings:S.plantings,crops:S.crops},null,1)}
function parseBackup(text){
  const j=JSON.parse(text);
  if(!j||typeof j!=='object'||!j.beds||!j.plantings)throw new Error('Filen ligner ikke en sikkerhedskopi fra Køkkenhaven');
  return{settings:j.settings||null,beds:j.beds||{},plantings:j.plantings||{},crops:j.crops||{}};
}

/* ---------- Todoist (personligt token, kald direkte fra browseren) ---------- */
const TD={token:'',projectName:'Køkkenhave',projectId:''};
function loadTD(){try{Object.assign(TD,JSON.parse(localStorage.getItem(TDKEY)||'{}'))}catch(e){}}
function saveTD(){try{localStorage.setItem(TDKEY,JSON.stringify(TD))}catch(e){toast('Kunne ikke gemme Todoist-indstillinger')}}
const tdOn=()=>!!TD.token;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function tdApi(method,path,body){
  if(!TD.token){const e=new Error('Todoist er ikke sat op');e.code='auth';throw e}
  for(let i=0;i<3;i++){
    let r;
    try{r=await fetch('https://api.todoist.com/api/v1'+path,{method,headers:{'Authorization':'Bearer '+TD.token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})}
    catch(_){const e=new Error('Kunne ikke nå Todoist. Tjek din internetforbindelse.');e.code='net';throw e}
    if(r.status===429){await sleep(Math.min((+r.headers.get('Retry-After')||2)*1000,8000));continue}
    if(r.status===401||r.status===403){const e=new Error('Todoist afviste tokenet. Tjek at det er kopieret rigtigt.');e.code='auth';throw e}
    if(r.status===404){const e=new Error('Ikke fundet i Todoist');e.code='404';throw e}
    if(!r.ok){const e=new Error('Todoist svarede '+r.status);e.code=String(r.status);throw e}
    if(r.status===204)return null;
    try{return await r.json()}catch(_){return null}
  }
  const e=new Error('For mange kald til Todoist. Prøv igen om lidt.');e.code='429';throw e;
}
async function tdEnsureProject(){
  if(TD.projectId){try{await tdApi('GET','/projects/'+TD.projectId);return TD.projectId}catch(e){if(e.code!=='404')throw e;TD.projectId=''}}
  let cursor='',found=null;
  do{
    const res=await tdApi('GET','/projects'+(cursor?'?cursor='+encodeURIComponent(cursor):''));
    const list=Array.isArray(res)?res:((res&&res.results)||[]);
    found=list.find(p=>p.name===TD.projectName)||null;
    cursor=(!found&&res&&!Array.isArray(res)&&res.next_cursor)||'';
  }while(cursor&&!found);
  if(!found)found=await tdApi('POST','/projects',{name:TD.projectName});
  TD.projectId=found.id;saveTD();return found.id;
}
const tdBody=t=>({content:t.txt,description:[t.sub,'Fra Køkkenhaven'].filter(Boolean).join(' · '),due_date:t.d});
function tdRec(t){const p=S.plantings[t.pid];return p&&p.td&&p.td[t.k]||null}
function tdState(t){const r=tdRec(t);return !r?'new':(r.d===t.d&&r.txt===t.txt?'sent':'changed')}
function tdPlan(tasks){const o={new:0,changed:0,sent:0};tasks.forEach(t=>o[tdState(t)]++);return o}
function upcomingTasks(){const m=monday(TODAY);return allTasks().filter(t=>!t.done&&t.d>=m)}
async function tdSend(tasks){
  if(ui.tdBusy)return;ui.tdBusy=true;ui.tdMsg='Sender til Todoist…';render();
  const res={created:0,updated:0,failed:0};let fatal=null;
  try{
    const pid=await tdEnsureProject();
    for(const t of tasks){
      const st=tdState(t);if(st==='sent')continue;
      const p=S.plantings[t.pid];if(!p)continue;
      const rec=tdRec(t);let id=rec&&rec.id;
      try{
        if(st==='changed'){
          try{await tdApi('POST','/tasks/'+id,tdBody(t));res.updated++}
          catch(e){if(e.code!=='404')throw e;const r=await tdApi('POST','/tasks',{...tdBody(t),project_id:pid});id=r.id;res.created++}
        }else{const r=await tdApi('POST','/tasks',{...tdBody(t),project_id:pid});id=r.id;res.created++}
        const cur=S.plantings[t.pid];
        await put('plantings',t.pid,{...cur,td:{...(cur.td||{}),[t.k]:{id,d:t.d,txt:t.txt}}},true);
      }catch(e){if(e.code==='auth'||e.code==='net'||e.code==='429'){fatal=e;break}res.failed++}
    }
  }catch(e){fatal=e}
  ui.tdBusy=false;
  const bits=[];if(res.created)bits.push(`${res.created} ${plural(res.created,'opgave','opgaver')} oprettet`);if(res.updated)bits.push(`${res.updated} opdateret`);if(res.failed)bits.push(`${res.failed} fejlede`);
  ui.tdMsg=fatal?(bits.length?bits.join(', ')+'. ':'')+fatal.message:(bits.join(', ')||'Alt er allerede i Todoist.');
  render();
}
async function tdPull(){
  if(ui.tdBusy)return;ui.tdBusy=true;ui.tdMsg='Henter status fra Todoist…';render();
  let n=0,fatal=null;
  try{
    for(const [pid,p] of Object.entries(S.plantings)){
      for(const [k,rec] of Object.entries(p.td||{})){
        if((S.plantings[pid].done||{})[k]||!rec.id)continue;
        try{
          const r=await tdApi('GET','/tasks/'+rec.id);
          if(r&&(r.checked===true||r.completed_at)){const cur=S.plantings[pid];await put('plantings',pid,{...cur,done:{...(cur.done||{}),[k]:true}},true);n++}
        }catch(e){if(e.code==='auth'||e.code==='net'||e.code==='429'){fatal=e;break}}
      }
      if(fatal)break;
    }
  }catch(e){fatal=e}
  ui.tdBusy=false;
  ui.tdMsg=fatal?fatal.message:(n?`${n} ${plural(n,'opgave','opgaver')} markeret som udført`:'Ingen nye udførte opgaver i Todoist.');
  render();
}
async function tdMirror(pid,k,checked){
  if(!tdOn())return;const p=S.plantings[pid],rec=p&&p.td&&p.td[k];if(!rec)return;
  try{await tdApi('POST','/tasks/'+rec.id+(checked?'/close':'/reopen'))}catch(e){toast('Kunne ikke opdatere Todoist: '+e.message)}
}

async function init(){
  loadLocal();loadTD();
  const tt=document.querySelector('.loading');if(tt)tt.remove();
  render();
}

/* ---------- Render ---------- */
function renderTop(){
  const s=ST(),setup=S.settings&&S.settings.setupDone;
  const yrs=[];for(let y=new Date().getFullYear()-1;y<=new Date().getFullYear()+2;y++)yrs.push(y);
  const sync='<span class="sync">Gemmes i denne browser</span>';
  $('#top').innerHTML=`<div class="brand">${LOGO}
    <div style="min-width:0"><div class="brand-name">Køkkenhaven</div><div class="garden-name">${esc(s.name)}</div></div></div>
    <div class="top-right">${sync}${setup?`<label class="season">Sæson <select id="season">${yrs.map(y=>`<option ${y===ui.year?'selected':''}>${y}</option>`).join('')}</select></label>`:''}</div>`;
  if(!setup){$('#tabs').innerHTML='';return}
  const n=weekTasks().length;const cur=ui.view==='bed'?'have':ui.view==='plante'?'planter':ui.view;
  const T=[['have','Haveplan'],['opgaver','Opgaver'],['oversigt','Årsoversigt'],['planter','Planter'],['indstillinger','Indstillinger']];
  $('#tabs').innerHTML=T.map(([h,l])=>`<a href="#${h}" class="${cur===h?'on':''}">${l}${h==='opgaver'&&n?`<span class="count">${n}</span>`:''}</a>`).join('');
}
function render(){
  renderTop();
  const v=$('#view');
  if(!(S.settings&&S.settings.setupDone)){v.innerHTML=viewSetup();return}
  if(ui.view==='bed'&&!S.beds[ui.bedPage]){ui.view='have'}
  if(ui.view==='plante'&&!allCrops()[ui.cropPage]){ui.view='planter'}
  const V={have:viewHave,bed:viewBed,opgaver:viewTasks,oversigt:viewGantt,planter:viewCrops,plante:viewCrop,indstillinger:viewSettings}[ui.view]||viewHave;
  v.innerHTML=V();
  if(ui.view==='have'||ui.view==='bed'){renderPlan();renderPanel()}
}

/* ----- shared: date slider ----- */
function dayControl(){
  const y=ui.year,days=diffDays(`${y}-01-01`,`${y+1}-01-01`),idx=diffDays(`${y}-01-01`,ui.viewDay);
  return `<div class="dayctl"><div class="daylabel" id="daylabel"></div>
    <input type="range" id="day" min="0" max="${days-1}" value="${idx}" aria-label="Vis på dato">
    <div class="months">${MON.map(m=>`<span>${m}</span>`).join('')}</div></div>`;
}

/* ----- Haveplan (oversigt) ----- */
function viewHave(){
  return `<div class="have">
  <section class="card plan-card">
    <div class="plan-tools">${dayControl()}
      <div class="row"><button class="btn small${ui.move?' on':''}" data-act="toggle-move">${ui.move?'Færdig med at flytte':'Flyt bede'}</button><button class="btn small" data-act="add-bed">+ Nyt bed</button></div>
    </div>
    <div id="plan"></div>
    <p class="hint" id="planhint"></p>
  </section>
  <aside class="card panel" id="panel"></aside></div>`;
}
/* ----- Bed-side ----- */
function viewBed(){
  const b=S.beds[ui.bedPage],k=kindOf(b);
  return `<a class="crumb" href="#have">← Haveplan</a>
  <div class="page-head" style="margin-bottom:14px"><div><h2>${esc(b.name)}</h2><p class="muted">${b.w}×${b.h} cm · ${KIND[k]} · ${geom(b).cols}×${geom(b).rows} felter á ${b.cell||30} cm</p></div>
  <button class="btn primary" data-act="start-add">+ Tilføj afgrøde</button></div>
  <div class="have">
  <section class="card plan-card">
    <div class="plan-tools">${dayControl()}<button class="btn small selbtn${ui.selMode?' on':''}" data-act="toggle-sel">${ui.selMode?'Færdig med at markere':'Træk for at markere'}</button></div>
    <div id="plan"></div>
    <div class="legend" id="legend"></div>
  </section>
  <aside class="card panel" id="panel"></aside></div>`;
}
function renderPlan(){
  const el=$('#plan');if(!el)return;
  const single=ui.view==='bed';
  el.className=single?(ui.selMode?'selmode':''):(ui.move?'move overview':'overview');
  el.innerHTML=svgGarden(single?[{...S.beds[ui.bedPage],id:ui.bedPage}]:bedsSorted(),single);
  const ph=$('#planhint');if(ph)ph.textContent=ui.move?(lastWrapped?'Træk et bed derhen, hvor det skal stå. De andre rykker med.':'Træk bedene derhen, hvor de ligger i haven.'):lastWrapped?'Bedene er stillet op i rækker, så de fylder skærmen. Tryk på et bed for at åbne det. «Flyt bede» ændrer rækkefølgen.':'Tryk på et bed for at åbne det og plante i det.';
  const dl=$('#daylabel');
  if(dl)dl.innerHTML=`${single?'Bedet':'Haven'} d. <b>${fmtY(ui.viewDay)}</b> <span class="muted mono">· uge ${isoWeek(ui.viewDay)}</span>`;
  const lg=$('#legend');if(lg&&single){
    const ps=bedPlantings(ui.bedPage);
    lg.innerHTML=ps.length?ps.map(p=>`<button class="chip${ui.pid===p.id?' on':''}" data-act="pick" data-pid="${esc(p.id)}"><span class="sw" style="background:${famColor(p.cropId)}"></span>${esc(crop(p.cropId).name)}${p.variety?` ‘${esc(p.variety)}’`:''} <span class="muted mono">${fmt(p.bedDate)}</span></button>`).join(''):'';
  }
}
function bedPlantings(bedId){const y=String(ui.year);return plantingsArr().filter(p=>p.bedId===bedId&&((p.sowDate||p.bedDate).slice(0,4)<=y&&p.harvestEnd.slice(0,4)>=y)).sort((a,b)=>a.bedDate<b.bedDate?-1:1)}
let lastWrapped=false,lastPos={};
/* Når bedene ligger så spredt, at de bliver for små på skærmen, stilles de op i rækker til visningen */
function overviewLayout(beds,cw){
  const stored={};beds.forEach(b=>stored[b.id]={x:b.x,y:b.y});
  const W=Math.max(...beds.map(b=>b.x+b.w))-Math.min(...beds.map(b=>b.x));
  if(cw/W>=0.65)return{pos:stored,wrapped:false};
  const R=Math.max(Math.max(...beds.map(b=>b.w)),cw/0.65),pos={};
  let x=0,y=0,rowH=0;
  for(const b of beds){
    if(x>0&&x+b.w>R){x=0;y+=rowH+80;rowH=0}
    pos[b.id]={x,y};x+=b.w+50;rowH=Math.max(rowH,b.h);
  }
  return{pos,wrapped:true};
}
function svgGarden(beds,single){
  if(!beds.length)return `<div class="empty"><h3>Ingen bede endnu</h3><p class="hint">Tilføj dine bede med de rigtige mål, så tegner appen haven i målestok.</p><button class="btn primary" data-act="add-bed">Tilføj dit første bed</button></div>`;
  const el=$('#plan'),cw=(el&&el.clientWidth)||640;
  let P,vb,upp,maxH=0;
  if(single){P={};beds.forEach(b=>P[b.id]={x:0,y:0})}
  else{const L=overviewLayout(beds,cw);P=L.pos;lastWrapped=L.wrapped;lastPos=P}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  beds.forEach(b=>{const q=P[b.id];x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x+b.w);y1=Math.max(y1,q.y+b.h)});
  const W=x1-x0,H=y1-y0;
  if(single){
    maxH=Math.max(300,innerHeight*(innerWidth<920?0.62:0.72));
    const upp0=Math.max((W+80)/cw,(H+120)/maxH),pd=22*upp0;
    vb=[x0-pd*.7,y0-pd*.7,W+pd*1.4,H+pd*1.4];upp=Math.max(vb[2]/cw,vb[3]/maxH);
  }else{
    const maxScale=cw<700?0.7:1,u0=Math.max(W/Math.max(200,cw-24),1/maxScale),pd=12*u0;
    vb=[x0-pd,y0-28*u0,cw*u0,H+28*u0+pd];upp=vb[2]/cw;
  }
  const v=ui.viewDay,ps=plantingsArr();
  let out=`<svg viewBox="${vb.join(' ')}" role="img" aria-label="${single?'Bed':'Haveplan med '+beds.length+' bede'}"${single?` style="max-height:${Math.round(maxH)}px"`:''}><rect class="svg-ground" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}"/>`;
  const sw=1.5*upp;
  for(const b of beds){
    const g=geom(b),act={},fut={};
    for(const q of ps){if(q.bedId!==b.id||!q.cells)continue;
      if(q.bedDate<=v&&v<=q.harvestEnd)q.cells.forEach(k=>act[k]=q);
      else if(q.bedDate>v&&q.bedDate.startsWith(String(ui.year)))q.cells.forEach(k=>{if(!fut[k]||fut[k].bedDate>q.bedDate)fut[k]=q});}
    const kind=kindOf(b),bx=P[b.id].x,by=P[b.id].y;
    out+=`<g class="bed" data-bed="${esc(b.id)}" transform="translate(${bx},${by})">`;
    if(kind==='hojbed')out+=`<rect class="frame" x="${-5*upp}" y="${-5*upp}" width="${b.w+10*upp}" height="${b.h+10*upp}" rx="${3*upp}"/>`;
    if(kind==='drivhus')out+=`<rect class="gh-frame" x="${-8*upp}" y="${-8*upp}" width="${b.w+16*upp}" height="${b.h+16*upp}" rx="${4*upp}" stroke-width="${sw}"/>`;
    out+=`<rect class="bed-bg${b.gh?' gh':''}" width="${b.w}" height="${b.h}" rx="${2*upp}"/>`;
    let overlay='';const cellPx=Math.min(g.cw,g.ch)/upp;
    for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++){
      const k=`${c}:${r}`,a=act[k],f=fut[k],x=c*g.cw,y=r*g.ch;
      let fill='transparent',op=1;if(a)fill=famColor(a.cropId);else if(f){fill=famColor(f.cropId);op=.26}
      out+=`<rect class="cell" data-bed="${esc(b.id)}" data-cell="${k}"${a?` data-pid="${esc(a.id)}"`:(f&&single?` data-fpid="${esc(f.id)}"`:'')} x="${x}" y="${y}" width="${g.cw}" height="${g.ch}" fill="${fill}" fill-opacity="${op}" stroke-width="${upp}"/>`;
      if(a&&cellPx>=18)out+=`<text class="abbr" x="${x+g.cw/2}" y="${y+g.ch/2}" font-size="${Math.min(g.cw,g.ch)*.36}" fill="${textOn(famColor(a.cropId))}">${esc(crop(a.cropId).abbr)}</text>`;
      if(single&&ui.sel&&ui.sel.cells.has(k))overlay+=`<rect class="sel-box" x="${x}" y="${y}" width="${g.cw}" height="${g.ch}" stroke-width="${sw*1.4}"/>`;
      else if(single&&ui.pid&&!ui.form&&((a&&a.id===ui.pid)||(!a&&f&&f.id===ui.pid)))overlay+=`<rect class="hl-box" x="${x+sw}" y="${y+sw}" width="${g.cw-2*sw}" height="${g.ch-2*sw}" stroke-width="${sw*1.4}"/>`;
    }
    out+=overlay;
    if(!single){
      const avail=b.w/upp-6,maxCh=Math.max(2,Math.floor(avail/7.8));
      const nm=b.name.length>maxCh?b.name.slice(0,Math.max(1,maxCh-1))+'…':b.name;
      const dims=`${b.w}×${b.h} cm${kind==='drivhus'?' · drivhus':kind==='hojbed'?' · højbed':''}`;
      const showDims=(nm.length*7.3+10+dims.length*6.2)<=avail;
      out+=`<text class="bed-label" x="0" y="${-(kind==='drivhus'?14:11)*upp}" font-size="${13*upp}"><title>${esc(b.name)} · ${esc(dims)}</title>${esc(nm)}${showDims?` <tspan class="dim" font-size="${11*upp}">${esc(dims)}</tspan>`:''}</text>`;
    }
    out+='</g>';
  }
  return out+'</svg>';
}

/* ----- Paneler ----- */
function renderPanel(){const p=$('#panel');if(!p)return;
  if(ui.view==='have'){p.innerHTML=panelOverview();return}
  p.innerHTML=ui.form?panelForm():(ui.pid&&S.plantings[ui.pid])?panelPlanting():panelBedDefault();}
function panelOverview(){
  const wt=weekTasks(),beds=bedsSorted();
  let next='';if(!wt.length){const n=allTasks().find(t=>!t.done&&t.d>TODAY);next=n?`<p class="hint">Intet at gøre denne uge. Næste opgave: ${esc(n.txt)}, uge ${isoWeek(n.d)} (${fmt(n.d)}).</p>`:'<p class="hint">Ingen opgaver endnu. Åbn et bed og tilføj en afgrøde, så dukker tidsplanen op her.</p>'}
  return `<div class="panel-sec"><h3>Denne uge <span class="muted mono" style="font-weight:400;font-size:13px">· uge ${isoWeek(TODAY)}</span></h3>
    ${wt.length?`<div class="tasks">${wt.slice(0,7).map(t=>taskRow(t)).join('')}</div>${wt.length>7?`<a class="hint" href="#opgaver">+ ${wt.length-7} flere opgaver</a>`:''}`:next}</div>
  ${(()=>{const iss=rotationIssues(ui.year);return iss.length?`<div class="panel-sec"><h3>Sædskifte ${ui.year}</h3><p class="hint">Samme plantefamilie står på de samme felter som for nylig.</p><div class="pl-list">${iss.map(p=>`<button class="pl-item" data-act="goto" data-pid="${esc(p.id)}"><span class="sw" style="background:${famColor(p.cropId)}"></span><span><div class="t">${esc(crop(p.cropId).name)}</div><div class="s">${esc(S.beds[p.bedId]?S.beds[p.bedId].name:'Slettet bed')} · ${fmt(p.bedDate)}</div></span><span class="tag warn">Se</span></button>`).join('')}</div></div>`:''})()}
  <div class="panel-sec"><h3>Bede</h3><div class="bedlist">${beds.map(b=>{const n=bedPlantings(b.id).length;return `<button data-act="open-bed" data-id="${esc(b.id)}"><span>${esc(b.name)} <span class="muted" style="font-size:12.5px">· ${n} ${plural(n,'afgrøde','afgrøder')}</span></span><span class="tag">${b.w}×${b.h} cm${b.gh?' · drivhus':''}</span></button>`}).join('')}</div>
  <button class="btn small" data-act="add-bed">+ Nyt bed</button></div>`;
}
function panelBedDefault(){
  const id=ui.bedPage,b=S.beds[id],ps=bedPlantings(id),del=ui.confirm==='bed:'+id,np=plantingsArr().filter(p=>p.bedId===id).length;
  return `<div class="panel-sec"><h3>Afgrøder i ${ui.year}</h3>
   ${ps.length?`<div class="pl-list">${ps.map(p=>{const c=crop(p.cropId);return `<button class="pl-item" data-act="pick" data-pid="${esc(p.id)}"><span class="sw" style="background:${famColor(p.cropId)}"></span><span><div class="t">${esc(c.name)}${p.variety?` ‘${esc(p.variety)}’`:''}</div><div class="s">${p.method==='forspir'?'Forspires '+fmt(p.sowDate)+' · ':''}I bedet ${fmt(p.bedDate)} · høst ${fmt(p.harvestStart)}–${fmt(p.harvestEnd)}</div></span>${rotation(p.bedId,p.cells||[],p.cropId,yearOf(p),p.id).length?'<span class="tag warn" title="Sædskifte: samme familie har stået her for nylig">Sædskifte</span>':`<span class="tag">${(p.cells||[]).length} f.</span>`}</button>`}).join('')}</div>`:`<p class="hint">Intet plantet i dette bed i ${ui.year} endnu.</p>`}
   <button class="btn primary" data-act="start-add">+ Tilføj afgrøde</button></div>
  <details class="bedset" ${ui.bedSetOpen?'open':''}><summary>Bedets opsætning</summary><div class="bedset-body">
   <label class="fld"><span>Navn</span><input id="b-name" value="${esc(b.name)}"></label>
   <div class="grid2"><label class="fld"><span>Bredde (cm)</span><input type="number" id="b-w" min="20" step="10" value="${b.w}"></label>
   <label class="fld"><span>Længde (cm)</span><input type="number" id="b-h" min="20" step="10" value="${b.h}"></label></div>
   <div class="grid2"><label class="fld"><span>Type</span><select id="b-kind">${Object.entries(KIND).map(([k,l])=>`<option value="${k}" ${k===kindOf(b)?'selected':''}>${l}</option>`).join('')}</select></label>
   <label class="fld"><span>Feltstørrelse (cm)</span><select id="b-cell">${[15,20,25,30,40,50].map(s=>`<option ${s===(b.cell||30)?'selected':''}>${s}</option>`).join('')}</select></label></div>
   <p class="hint">Felterne er de små firkanter du planter i. Bede i drivhus får tidligere datoer.</p>
   <div class="row"><button class="btn primary" data-act="save-bed">Gem bed</button>
   <button class="btn danger${del?' armed':''}" data-act="del-bed">${del?(np?`Slet bed og ${np} ${plural(np,'plantning','plantninger')}`:'Bekræft sletning'):'Slet bed'}</button></div></div></details>`;
}
function newForm(){return{cropId:'',variety:'',method:'direkte',place:ST().places[0]||'',bedDate:'',sowDate:null,harvestStart:'',harvestEnd:''}}
function conflicts(bedId,cells,start,end,except){
  const set=new Set(cells);return plantingsArr().filter(p=>p.id!==except&&p.bedId===bedId&&p.bedDate<=end&&start<=p.harvestEnd&&(p.cells||[]).some(k=>set.has(k)));
}
/* Sædskifte: samme plantefamilie på de samme felter inden for familiens anbefalede pause */
const breakYears=fam=>(FAM[fam]||FAM.oth)[2]||0;
const yearOf=p=>+p.bedDate.slice(0,4);
function rotation(bedId,cells,cropId,year,except){
  const fam=crop(cropId).fam,N=breakYears(fam);if(N<2)return[];
  const set=new Set(cells);
  return plantingsArr().filter(p=>{const d=Math.abs(yearOf(p)-year);return p.id!==except&&p.bedId===bedId&&crop(p.cropId).fam===fam&&d>=1&&d<N&&(p.cells||[]).some(k=>set.has(k))});
}
function rotationText(list,cropId){
  const fam=crop(cropId).fam,N=breakYears(fam);
  const who=list.sort((a,b)=>yearOf(a)-yearOf(b)).map(p=>`${crop(p.cropId).name} (${yearOf(p)})`).join(', ');
  return `Sædskifte: samme plantefamilie (${FAM[fam][0]}familien) er eller var i nogle af de samme felter: ${who}. Den bør holde ${N} års pause.`;
}
function rotationIssues(year){
  return plantingsArr().filter(p=>p.bedDate&&yearOf(p)===year&&rotation(p.bedId,p.cells||[],p.cropId,year,p.id).length).sort((a,b)=>a.bedDate<b.bedDate?-1:1);
}
function freeCells(b,start,end,except){
  const used=new Set();plantingsArr().forEach(p=>{if(p.id!==except&&p.bedId===b.id&&p.bedDate<=end&&start<=p.harvestEnd)(p.cells||[]).forEach(k=>used.add(k))});
  return allCells(b).filter(k=>!used.has(k));
}
function panelForm(){
  const f=ui.form,b={...S.beds[ui.bedPage],id:ui.bedPage},n=ui.sel?ui.sel.cells.size:0;
  const crops=Object.values(allCrops()).sort((a,b)=>a.name.localeCompare(b.name,'da'));
  const c=f.cropId?crop(f.cropId):null,places=ST().places||[];
  let body='';
  if(c){
    const conf=(f.bedDate&&n)?conflicts(b.id,[...ui.sel.cells],f.bedDate,f.harvestEnd,ui.editId):[];
    const rot=(f.bedDate&&n)?rotation(b.id,[...ui.sel.cells],f.cropId,+f.bedDate.slice(0,4),ui.editId):[];
    body=`<label class="fld"><span>Sort (valgfri)</span><input id="f-variety" value="${esc(f.variety)}" placeholder="fx Sungold"></label>
    <div class="fld"><span>Metode</span><div class="seg-ctl">
      <label><input type="radio" name="f-method" value="forspir" ${f.method==='forspir'?'checked':''}>Forspires</label>
      <label><input type="radio" name="f-method" value="direkte" ${f.method==='direkte'?'checked':''}>Sås/sættes direkte</label></div></div>
    ${f.method==='forspir'?`<div class="grid2"><label class="fld"><span>Forspires</span><input type="date" id="f-sow" value="${f.sowDate||''}"></label>
      <label class="fld"><span>Hvor</span><select id="f-place">${places.map(p=>`<option ${p===f.place?'selected':''}>${esc(p)}</option>`).join('')}${places.includes(f.place)||!f.place?'':`<option selected>${esc(f.place)}</option>`}</select></label></div>`:''}
    <label class="fld"><span>${f.method==='forspir'?'Udplantes i bedet':'Sås/sættes i bedet'}</span><input type="date" id="f-bed" value="${f.bedDate}"></label>
    <div class="grid2"><label class="fld"><span>Høst fra</span><input type="date" id="f-hs" value="${f.harvestStart}"></label>
      <label class="fld"><span>Bedet ledigt</span><input type="date" id="f-he" value="${f.harvestEnd}"></label></div>
    <div class="pick-box"><div><b>Hvor i bedet?</b> ${n?`${n} ${plural(n,'felt','felter')} valgt · ca. ${plantsEstimate(b,n,c)} planter ved ${c.spacing} cm afstand`:'Tryk eller træk hen over felterne i tegningen.'}</div>
      <div class="row"><button class="btn small" data-act="sel-all">Hele bedet</button><button class="btn small" data-act="sel-free">Kun ledige felter</button><button class="btn small" data-act="sel-rot">Sædskifte i orden</button>${n?'<button class="btn small" data-act="sel-clear">Ryd markering</button>':''}</div></div>
    ${rot.length?`<div class="warn-box">${esc(rotationText(rot,f.cropId))}</div>`:''}
    ${conf.length?`<div class="warn-box">Overlapper med ${conf.map(p=>`${esc(crop(p.cropId).name)} (${fmt(p.bedDate)}–${fmt(p.harvestEnd)})`).join(', ')} i nogle af felterne.</div>`:''}
    <p class="hint">Datoerne er regnet ud fra sidste frostnat ${fmt(lastFrost(ui.year))}${b.gh?' og at bedet står i drivhus':''}. Ret dem frit.</p>
    <div class="row"><button class="btn primary" data-act="save-planting" ${n?'':'disabled'}>${ui.editId?'Gem ændringer':'Gem plantning'}</button><button class="btn" data-act="cancel-form">Annullér</button></div>`;
  }else body=`<p class="hint">Vælg en afgrøde. Appen foreslår så datoer for forspiring, udplantning og høst.</p>${n?`<p class="hint">${n} ${plural(n,'felt','felter')} er markeret.</p>`:''}`;
  return `<div class="panel-head"><h3>${ui.editId?'Ret plantning':'Tilføj afgrøde'}</h3><button class="x" data-act="cancel-form" aria-label="Luk">×</button></div>
  ${cropPicker(f)}
  ${body}`;
}
function cropPickList(){
  const q=ui.cropQ.trim().toLowerCase();
  const list=Object.values(allCrops()).filter(c=>!q||c.name.toLowerCase().includes(q)||(FAM[c.fam]||FAM.oth)[0].toLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name,'da'));
  return list.length?list.map(c=>`<button type="button" class="pl-item" data-act="choose-crop" data-id="${esc(c.id)}"><span class="sw" style="background:${famColor(c.id)}"></span><span><div class="t">${esc(c.name)}</div><div class="s">${esc(timingText(c))}</div></span><span class="tag">${esc((FAM[c.fam]||FAM.oth)[0])}</span></button>`).join(''):'<p class="hint" style="padding:8px 2px">Ingen afgrøder matcher. Du kan tilføje en egen under Planter.</p>';
}
function cropPicker(f){
  const c=f.cropId?crop(f.cropId):null;
  if(c&&!ui.pickingCrop)return `<div class="fld"><span>Afgrøde</span><div class="crop-chosen"><span class="sw" style="background:${famColor(c.id)}"></span><b>${esc(c.name)}</b><button class="btn small" data-act="pick-crop">Skift</button></div></div>`;
  return `<div class="fld"><span>Afgrøde</span><input id="crop-find" type="search" autocomplete="off" spellcheck="false" placeholder="Søg, fx tomat eller gulerod" value="${esc(ui.cropQ)}"><div class="crop-pick" id="crop-pick">${cropPickList()}</div></div>`;
}
function focusPanel(){
  const p=$('#panel');if(!p)return;const r=p.getBoundingClientRect();
  if(innerWidth<=920||r.top<0||r.bottom>innerHeight)p.scrollIntoView({behavior:'smooth',block:'start'});
  const i=$('#crop-find');if(i&&!matchMedia('(pointer:coarse)').matches)i.focus({preventScroll:true});
}
function tdLabel(tasks){const o=tdPlan(tasks),n=o.new+o.changed;return n?`Send ${n} ${plural(n,'opgave','opgaver')} til Todoist`:'Alt er i Todoist'}
function panelPlanting(){
  const p={...S.plantings[ui.pid],id:ui.pid},c=crop(p.cropId),b=S.beds[p.bedId];
  const ts=tasksFor(p);const del=ui.confirm==='pl:'+p.id;
  return `<div class="panel-head"><div><h3><span class="sw" style="display:inline-block;vertical-align:-2px;margin-right:6px;background:${famColor(p.cropId)}"></span>${esc(c.name)}${p.variety?` ‘${esc(p.variety)}’`:''}</h3>
    <p class="hint">${(p.cells||[]).length} felter${b?` · ca. ${plantsEstimate(b,(p.cells||[]).length,c)} planter`:''}</p></div><button class="x" data-act="close-panel" aria-label="Luk">×</button></div>
  ${(()=>{const r=rotation(p.bedId,p.cells||[],p.cropId,yearOf(p),p.id);return r.length?`<div class="warn-box">${esc(rotationText(r,p.cropId))}</div>`:''})()}
  <div class="tasks">${ts.map(t=>taskRow(t)).join('')}</div>
  ${tdOn()?`<div class="row"><button class="btn small" data-act="td-send-planting" ${ui.tdBusy?'disabled':''}>${tdLabel(ts.filter(t=>!t.done))}</button>${ui.tdMsg?`<span class="hint">${esc(ui.tdMsg)}</span>`:''}</div>`:''}
  <div class="row"><button class="btn small" data-act="edit-planting">Ret</button><button class="btn small" data-act="after-planting">Plant efter denne</button>
  <button class="btn small danger${del?' armed':''}" data-act="del-planting">${del?'Bekræft sletning':'Slet'}</button></div>`;
}

/* ----- Opgaver ----- */
function todoistBar(){
  if(!tdOn())return `<div class="card td-bar"><div><b>Todoist</b><p class="hint">Send opgaverne til Todoist, så de dukker op på din telefon med forfaldsdato.</p></div><a class="btn" href="#indstillinger">Forbind Todoist</a></div>`;
  const up=upcomingTasks(),o=tdPlan(up),n=o.new+o.changed;
  return `<div class="card td-bar"><div><b>Todoist</b><p class="hint">${ui.tdMsg?esc(ui.tdMsg):(n?`${o.new?`${o.new} nye`:''}${o.new&&o.changed?' og ':''}${o.changed?`${o.changed} med ændret dato`:''} klar til at blive sendt til projektet «${esc(TD.projectName)}».`:'Alle kommende opgaver er i Todoist.')}</p></div>
  <div class="row"><button class="btn primary" data-act="td-send" ${ui.tdBusy||!n?'disabled':''}>Send til Todoist</button><button class="btn" data-act="td-pull" ${ui.tdBusy?'disabled':''}>Hent status</button></div></div>`;
}
function viewTasks(){
  const all=allTasks().filter(t=>ui.showDone||!t.done),m=monday(TODAY);
  const late=all.filter(t=>t.d<m&&!t.done&&t.kind!=='clear');
  const groups={};all.filter(t=>t.d>=m).forEach(t=>{const k=monday(t.d);(groups[k]=groups[k]||[]).push(t)});
  const keys=Object.keys(groups).sort();
  return `<div class="page-head"><div><h2>Opgaver</h2><p class="muted">Alt der skal forspires, prikles, afhærdes, udplantes og høstes, uge for uge.</p></div>
  <label class="row" style="font-size:14px"><input type="checkbox" id="showdone" ${ui.showDone?'checked':''}> Vis udførte</label></div>
  ${todoistBar()}
  <div class="weeks">
  ${late.length?`<section class="week late card"><h3>Overskredet <span class="mono">${late.length} opgaver</span></h3><div class="tasks">${late.map(t=>taskRow(t)).join('')}</div></section>`:''}
  ${keys.length?keys.map(k=>`<section class="week card"><h3>${k===m?'Denne uge':'Uge '+isoWeek(k)} <span class="mono">${k===m?'uge '+isoWeek(k)+' · ':''}${fmt(k)} – ${fmt(addDays(k,6))}${D(k).getFullYear()!==D(TODAY).getFullYear()?' '+D(k).getFullYear():''}</span></h3><div class="tasks">${groups[k].map(t=>taskRow(t)).join('')}</div></section>`).join(''):'<div class="card"><p class="hint">Ingen kommende opgaver. Åbn et bed og tilføj en afgrøde, så bygger appen tidsplanen.</p></div>'}
  </div>`;
}

/* ----- Årsoversigt ----- */
function viewGantt(){
  const y=ui.year,a=`${y}-01-01`,z=`${y+1}-01-01`,tot=diffDays(a,z);
  const pc=s=>Math.max(0,Math.min(100,diffDays(a,s)/tot*100));
  const seg=(cls,s,e,col)=>{if(!s||!e||e<a||s>=z)return'';const l=pc(s),r=pc(e);return r>l?`<div class="seg ${cls}" style="left:${l}%;width:${r-l}%;--c:${col}"></div>`:''};
  const ps=plantingsArr();
  const today=TODAY>=a&&TODAY<z?`<div class="today" style="left:${pc(TODAY)}%"></div>`:'';
  let rows='';
  for(const b of bedsSorted()){
    const list=ps.filter(p=>p.bedId===b.id&&(p.sowDate||p.bedDate)<z&&p.harvestEnd>=a).sort((x,q)=>x.bedDate<q.bedDate?-1:1);
    rows+=`<div class="g-row"><div class="g-bed"><a href="#bed-${esc(b.id)}" style="color:inherit;text-decoration:none">${esc(b.name)}</a> <span class="tag">${b.gh?'drivhus':b.w+'×'+b.h}</span></div><div class="g-bed"></div></div>`;
    if(!list.length)rows+=`<div class="g-row"><div class="g-name muted">Intet planlagt</div><div class="g-track">${today}</div></div>`;
    for(const p of list){const c=crop(p.cropId),col=famColor(p.cropId);
      rows+=`<div class="g-row"><div class="g-name" data-act="goto" data-pid="${esc(p.id)}" title="Vis i bedet">${esc(c.name)}${p.variety?` ‘${esc(p.variety)}’`:''} <span class="muted mono" style="font-size:11px">${(p.cells||[]).length} f.</span></div>
      <div class="g-track">${p.method==='forspir'?seg('pre',p.sowDate,p.bedDate,col):''}${seg('grow',p.bedDate,p.harvestStart,col)}${seg('harv',p.harvestStart,p.harvestEnd,col)}${today}</div></div>`;}
  }
  return `<div class="page-head"><div><h2>Årsoversigt ${y}</h2><p class="muted">Hvad der står i hvert bed gennem året. Tryk på en afgrøde for at se den i bedet.</p></div></div>
  <div class="card"><div class="scroll-x"><div class="gantt">
    <div class="g-row g-head"><div></div><div class="g-months">${MON.map(m=>`<span>${m}</span>`).join('')}</div></div>${rows||'<p class="hint">Ingen bede endnu.</p>'}
  </div></div>
  <div class="g-key"><span><i style="border:1.5px dashed var(--accent)"></i>Forspiring</span><span><i style="background:var(--accent);opacity:.42"></i>Vokser i bedet</span><span><i style="background:var(--accent)"></i>Høst</span><span><i style="background:var(--danger);width:2px"></i>I dag</span></div></div>`;
}

/* ----- Planter (liste) ----- */
function timingText(c){
  const o=c.out,uger=n=>`${n} ${plural(n,'uge','uger')}`,rel=o===0?'ved sidste frost':`${uger(Math.abs(o))} ${o<0?'før':'efter'} sidste frost`;
  return (c.method==='forspir'?`Forspires ${uger(c.sowW)} før. Ud ${rel}.`:`Sås direkte ${rel}.`)+` Høst efter ${c.days} dage.`;
}
function viewCrops(){
  const q=ui.q.trim().toLowerCase();
  const crops=Object.values(allCrops()).filter(c=>!q||c.name.toLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name,'da'));
  const byFam={};crops.forEach(c=>{(byFam[c.fam]=byFam[c.fam]||[]).push(c)});
  const card=c=>{const col=famColor(c.id),ed=S.crops[c.id]&&DEF[c.id],custom=!DEF[c.id];
    return `<a class="crop-card" href="#plante-${esc(c.id)}"><span class="badge" style="background:${col};color:${textOn(col)}">${esc(c.abbr)}</span>
    <span><span class="n">${esc(c.name)}${ed?'<span class="edited">rettet</span>':''}${custom?'<span class="edited">egen</span>':''}</span><span class="s">${esc(timingText(c))}</span></span></a>`};
  return `<div class="page-head"><div><h2>Planter</h2><p class="muted" style="max-width:62ch">Tryk på en afgrøde for at se og rette dens data. Tallene styrer de datoer, appen foreslår, når du planter.</p></div>
  <div class="row"><input class="crop-search" id="crop-q" type="search" placeholder="Søg afgrøde" value="${esc(ui.q)}"><button class="btn primary" data-act="crop-add">+ Egen afgrøde</button></div></div>
  ${Object.keys(FAM).filter(f=>byFam[f]).map(f=>`<div class="fam-head">${FAM[f][0]}familien</div><div class="crop-grid">${byFam[f].map(card).join('')}</div>`).join('')||'<p class="hint">Ingen afgrøder matcher søgningen.</p>'}`;
}
/* ----- Plante (detalje) ----- */
function viewCrop(){
  const id=ui.cropPage,base=crop(id);
  if(!ui.cropDraft||ui.cropDraft.id!==id)ui.cropDraft={...base};
  const c=ui.cropDraft,ed=!!(S.crops[id]&&DEF[id]),custom=!DEF[id],del=ui.confirm==='crop:'+id;
  const y=ui.year,col=(FAM[c.fam]||FAM.oth)[1];
  const nf=(f,label,help,step)=>`<label class="fld"><span>${label}</span><input type="number" step="${step||1}" data-cf="${f}" value="${c[f]}">${help?`<small>${help}</small>`:''}</label>`;
  const prev=gh=>{const d=datesFor(c,{gh},y,c.method);return `${c.method==='forspir'?`<div class="r"><span>Forspir</span><span class="mono">${fmt(d.sowDate)} · uge ${isoWeek(d.sowDate)}</span></div>`:''}
    <div class="r"><span>${c.method==='forspir'?'Udplant':'Så'}</span><span class="mono">${fmt(d.bedDate)} · uge ${isoWeek(d.bedDate)}</span></div>
    <div class="r"><span>Høst</span><span class="mono">${fmt(d.harvestStart)} – ${fmt(d.harvestEnd)}</span></div>`};
  const used=plantingsArr().filter(p=>p.cropId===id).sort((a,b)=>a.bedDate<b.bedDate?1:-1);
  return `<a class="crumb" href="#planter">← Planter</a>
  <div class="page-head" style="margin-bottom:14px"><div style="display:flex;gap:12px;align-items:center"><span class="badge" style="width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:700;background:${col};color:${textOn(col)}">${esc(c.abbr)}</span><div><h2>${esc(c.name)}</h2><p class="muted" style="margin:0">${FAM[c.fam]?FAM[c.fam][0]:'Andet'}familien${ed?' · rettet af dig':''}${custom?' · egen afgrøde':''}</p></div></div></div>
  <div class="crop-page">
   <div class="card" style="display:flex;flex-direction:column;gap:20px">
    <div class="form-sec"><h3>Grunddata</h3>
     <div class="grid2"><label class="fld"><span>Navn</span><input data-cf="name" value="${esc(c.name)}"></label>
     <label class="fld"><span>Forkortelse</span><input data-cf="abbr" maxlength="3" value="${esc(c.abbr)}"><small>Vises i felterne i bedet</small></label></div>
     <div class="grid2"><label class="fld"><span>Familie</span><select data-cf="fam">${Object.entries(FAM).map(([k,v])=>`<option value="${k}" ${k===c.fam?'selected':''}>${v[0]}</option>`).join('')}</select><small>Bruges til farver og sædskifte${breakYears(c.fam)?`. Anbefalet pause: ${breakYears(c.fam)} år`:''}</small></label>
     <label class="fld"><span>Planteafstand (cm)</span><input type="number" data-cf="spacing" value="${c.spacing}"><small>Bruges til at regne antal planter ud</small></label></div></div>
    <div class="form-sec"><h3>Såning og udplantning</h3>
     <div class="fld"><span>Standardmetode</span><div class="seg-ctl">
      <label><input type="radio" name="cf-method" value="forspir" ${c.method==='forspir'?'checked':''}>Forspires</label>
      <label><input type="radio" name="cf-method" value="direkte" ${c.method==='direkte'?'checked':''}>Sås/sættes direkte</label></div></div>
     <div class="grid2">${nf('sowW','Forspiring, uger','Uger fra såning inde til udplantning')}${nf('out','Friland, uger ift. frost','−4 = fire uger før sidste frost, +2 = to uger efter')}</div>
     <div class="grid2">${nf('gh','I drivhus, uger ift. frost','Bruges når bedet står i drivhus')}<div></div></div>
     <div class="checks"><label><input type="checkbox" data-cf="prikle" ${c.prikle?'checked':''}><span>Skal prikles<small>Giver en opgave to uger efter såning</small></span></label>
     <label><input type="checkbox" data-cf="thin" ${c.thin?'checked':''}><span>Skal tyndes ud<small>Giver en opgave tre uger efter direkte såning</small></span></label>
     <label><input type="checkbox" data-cf="tender" ${c.tender?'checked':''}><span>Frostfølsom<small>Tåler ikke frost og skal afhærdes før udplantning</small></span></label></div></div>
    <div class="form-sec"><h3>Høst</h3>
     <div class="grid2">${nf('days','Dage til høst','Fra den kommer i bedet')}${nf('harvW','Høstperiode, uger','Hvor længe den høstes')}</div></div>
    <div class="row"><button class="btn primary" data-act="crop-save">Gem</button>
     ${ed?'<button class="btn" data-act="crop-reset">Nulstil til standard</button>':''}
     ${custom?`<button class="btn danger${del?' armed':''}" data-act="crop-del">${del?'Bekræft sletning':'Slet afgrøde'}</button>`:''}</div>
    <p class="hint">Ændringer gælder nye plantninger. Dem du allerede har lagt ind, beholder deres datoer.</p>
   </div>
   <aside style="display:flex;flex-direction:column;gap:16px">
    <div class="card form-sec"><h3>Sådan bliver ${y}</h3><p class="hint">Med sidste frostnat ${fmt(lastFrost(y))}.</p>
     <div class="lbl">Friland</div><div class="preview">${prev(false)}</div>
     <div class="lbl" style="margin-top:6px">I drivhus</div><div class="preview">${prev(true)}</div></div>
    <div class="card form-sec"><h3>Plantet</h3>${used.length?`<div class="pl-list">${used.map(p=>`<button class="pl-item" data-act="goto" data-pid="${esc(p.id)}"><span class="sw" style="background:${col}"></span><span><div class="t">${esc(S.beds[p.bedId]?S.beds[p.bedId].name:'Slettet bed')}${p.variety?` · ‘${esc(p.variety)}’`:''}</div><div class="s">${fmtY(p.bedDate)}</div></span><span class="tag">${(p.cells||[]).length} f.</span></button>`).join('')}</div>`:'<p class="hint">Ikke plantet nogen steder endnu.</p>'}</div>
   </aside></div>`;
}

/* ----- Indstillinger + opsætning ----- */
function settingsFields(d){
  const all=[...new Set([...PRESET_PLACES,...(d.places||[])])];
  return `<label class="fld"><span>Havens navn</span><input id="s-name" value="${esc(d.name)}"></label>
  <label class="fld"><span>Sidste frostnat (cirka)</span><input type="date" id="s-frost" value="${ui.year}-${d.lastFrost}"><small>I det meste af Danmark omkring midt i maj. Alle datoer regnes ud herfra.</small></label>
  <div class="fld"><span>Hvor forspirer du?</span><div class="places">${all.map(p=>`<label><input type="checkbox" data-place="${esc(p)}" ${(d.places||[]).includes(p)?'checked':''}>${esc(p)}</label>`).join('')}</div>
  <div class="row" style="margin-top:4px"><input id="s-newplace" placeholder="Andet sted, fx Kælder med lys" style="flex:1"><button class="btn small" data-act="add-place">Tilføj</button></div></div>`;
}
function viewSettings(){
  if(!ui.draft)ui.draft=JSON.parse(JSON.stringify(ST()));
  const w=ui.confirm==='wipe';
  return `<div class="page-head"><div><h2>Indstillinger</h2></div></div>
  <div style="display:flex;flex-direction:column;gap:16px;max-width:640px">
  <div class="card" style="display:flex;flex-direction:column;gap:14px">${settingsFields(ui.draft)}<div><button class="btn primary" data-act="save-settings">Gem indstillinger</button></div></div>
  <div class="card" style="display:flex;flex-direction:column;gap:12px"><h3>Todoist</h3>
   <p class="hint">Opgaverne kan sendes til dit eget Todoist. Kopiér dit personlige token fra Todoist under Indstillinger → Integrationer → Udvikler, og sæt det ind her.</p>
   <label class="fld"><span>Token</span><input type="password" id="td-token" autocomplete="off" spellcheck="false" placeholder="${tdOn()?'Token er gemt – skriv et nyt for at skifte':'Indsæt token'}"></label>
   <label class="fld"><span>Projekt i Todoist</span><input id="td-project" value="${esc(TD.projectName)}"><small>Oprettes automatisk, hvis det ikke findes.</small></label>
   <p class="hint">Tokenet gemmes kun i denne browser og giver fuld adgang til din Todoist, så behandl det som en adgangskode. Du kan altid slette det her eller lave et nyt i Todoist.</p>
   <div class="row"><button class="btn primary" data-act="td-save" ${ui.tdBusy?'disabled':''}>${tdOn()?'Gem og test forbindelse':'Forbind'}</button>${tdOn()?'<button class="btn" data-act="td-clear">Fjern token</button>':''}</div>
   ${ui.tdMsg?`<p class="hint">${esc(ui.tdMsg)}</p>`:''}</div>
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Data</h3>
   <p class="hint">Haven gemmes i denne browser på denne enhed. Hent en sikkerhedskopi for at flytte den til en anden enhed eller for at være på den sikre side.</p>
   <div class="row"><button class="btn" data-act="backup">Hent sikkerhedskopi</button><label class="btn" for="restore-file" style="cursor:pointer">Gendan fra fil</label><input type="file" id="restore-file" accept="application/json,.json" hidden></div>
   ${ui.importData?`<div class="warn-box">Filen indeholder ${Object.keys(ui.importData.beds).length} bede og ${Object.keys(ui.importData.plantings).length} plantninger. Det erstatter haven, som den er nu.<div class="row" style="margin-top:8px"><button class="btn danger armed" data-act="restore-ok">Erstat haven</button><button class="btn" data-act="restore-cancel">Annullér</button></div></div>`:''}
   <div class="row"><button class="btn" data-act="load-example">Tilføj eksempelhave</button>
   <button class="btn danger${w?' armed':''}" data-act="wipe">${w?'Bekræft: slet alt':'Slet hele haven'}</button></div></div></div>`;
}
function viewSetup(){
  if(!ui.draft)ui.draft=JSON.parse(JSON.stringify(ST()));
  const st=ui.setupStep||(S.settings?2:1);
  if(st===1)return `<div class="setup"><div class="hero"><div class="steps"><b>1 Haven</b><span>→</span><span>2 Bede</span></div><h1 style="margin-top:8px">Lad os tegne din køkkenhave</h1>
   <p class="muted">Først lidt om haven. Bagefter tilføjer du dine bede med mål, og så kan du begynde at planlægge, hvad der skal stå hvor.</p></div>
   <div class="card" style="display:flex;flex-direction:column;gap:14px">${settingsFields(ui.draft)}
   <div class="row"><button class="btn primary" data-act="setup-next">Næste: dine bede</button></div></div>
   <p class="hint">Vil du bare se hvordan det virker? <button class="btn small" data-act="load-example">Start med en eksempelhave</button></p></div>`;
  const beds=bedsSorted();
  return `<div class="setup"><div class="hero"><div class="steps"><span>1 Haven</span><span>→</span><b>2 Bede</b></div><h1 style="margin-top:8px">Dine bede</h1>
   <p class="muted">Tilføj hvert bed med bredde og længde. Du kan altid flytte dem rundt, ændre mål eller tilføje flere senere.</p></div>
   <div class="card" style="display:flex;flex-direction:column;gap:12px">
    <div class="setup-beds">${beds.length?beds.map(b=>`<div><span><b>${esc(b.name)}</b> <span class="muted">${b.w}×${b.h} cm · ${KIND[kindOf(b)]}</span></span><button class="btn small danger" data-act="setup-del-bed" data-id="${esc(b.id)}">Fjern</button></div>`).join(''):'<p class="hint">Ingen bede endnu.</p>'}</div>
    <div class="addbed"><label class="fld"><span>Navn</span><input id="nb-name" placeholder="Bed ${beds.length+1}"></label>
     <label class="fld"><span>Bredde cm</span><input type="number" id="nb-w" value="120" min="20" step="10"></label>
     <label class="fld"><span>Længde cm</span><input type="number" id="nb-h" value="300" min="20" step="10"></label>
     <label class="fld"><span>Type</span><select id="nb-kind">${Object.entries(KIND).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>
     <button class="btn" data-act="setup-add-bed">Tilføj</button></div></div>
   <div class="row"><button class="btn primary" data-act="setup-done" ${beds.length?'':'disabled'}>Færdig – vis haven</button><button class="btn" data-act="setup-back">Tilbage</button></div></div>`;
}

/* ---------- Actions ---------- */
function placeBed(w,h){
  const bs=bedsSorted();if(!bs.length)return{x:0,y:0};
  const right=Math.max(...bs.map(b=>b.x+b.w)),top=Math.min(...bs.map(b=>b.y));
  if(right+60+w<=1400)return{x:right+60,y:top};
  return{x:Math.min(...bs.map(b=>b.x)),y:Math.max(...bs.map(b=>b.y+b.h))+80};
}
function readDraft(){
  const d=ui.draft;const n=$('#s-name');if(n)d.name=n.value.trim()||'Min køkkenhave';
  const f=$('#s-frost');if(f&&f.value)d.lastFrost=f.value.slice(5);
  return d;
}
async function addBed(name,w,h,kind){
  const id=uid(),pos=placeBed(w,h);
  await put('beds',id,{name,w,h,x:pos.x,y:pos.y,kind,gh:kind==='drivhus',cell:30,created:Date.now()},true);return id;
}
function openBed(id,opts={}){
  ui.bedPage=id;ui.form=null;ui.sel=null;ui.editId=null;ui.pid=opts.pid||null;ui.confirm=null;ui.bedSetOpen=!!opts.settings;
  if(location.hash!=='#bed-'+id)location.hash='#bed-'+id;else{ui.view='bed';render()}
}
async function loadExample(){
  const y=ui.year;
  if(!S.settings||!S.settings.setupDone)await put('settings',null,{...ST(),name:S.settings?ST().name:'Eksempelhave',places:[...new Set([...(ST().places||[]),'Vindueskarm','Drivhus'])],setupDone:true},true);
  const base=placeBed(100,300);
  const B=[['Drivhus',100,300,'drivhus',0],['Bed 1',120,300,'jord',160],['Bed 2',120,300,'jord',340],['Højbed',80,200,'hojbed',520]];
  const ids=[];
  for(const[name,w,h,kind,dx]of B){const id=uid();ids.push(id);await put('beds',id,{name,w,h,x:base.x+dx,y:base.y,kind,gh:kind==='drivhus',cell:30,created:Date.now(),example:true},true)}
  const P=[[0,'tomat',0,5],[0,'agurk',6,9],[1,'gulerod',0,2],[1,'log',3,5],[1,'salat',6,7],[1,'aert',8,9],[1,'spinat',8,9,`${y}-08-10`],[2,'kartoffel',0,5],[2,'squash',6,9],[3,'radise',0,1],[3,'rucola',0,1,`${y}-06-10`],[3,'basilikum',2,3],[3,'persille',4,6]];
  for(const[bi,cid,r0,r1,override]of P){
    const b={...S.beds[ids[bi]],id:ids[bi]},g=geom(b),c=crop(cid),cells=[];
    for(let r=r0;r<=Math.min(r1,g.rows-1);r++)for(let cc=0;cc<g.cols;cc++)cells.push(`${cc}:${r}`);
    let d=datesFor(c,b,y,c.method);
    if(override)d={bedDate:override,sowDate:c.method==='forspir'?addDays(override,-(c.sowW||4)*7):null,...harvestFor(c,override)};
    const place=c.method==='forspir'?(b.gh&&ST().places.includes('Drivhus')?'Drivhus':ST().places[0]||'Vindueskarm'):'';
    await put('plantings',uid(),{bedId:ids[bi],cells,cropId:cid,variety:'',method:c.method,place,...d,done:{},created:Date.now(),example:true},true);
  }
  ui.viewDay=defaultViewDay(y);ui.view='have';if(location.hash!=='#have')location.hash='#have';render();toast('Eksempelhaven er lagt ind');
}
function computeOnCrop(){
  const f=ui.form,c=crop(f.cropId),b=S.beds[ui.bedPage];f.method=c.method;
  Object.assign(f,datesFor(c,b,ui.year,f.method));
  if(f.afterDate&&f.afterDate>f.bedDate){f.bedDate=f.afterDate;if(f.method==='forspir')f.sowDate=addDays(f.bedDate,-(c.sowW||4)*7);Object.assign(f,harvestFor(c,f.bedDate))}
  if(!f.place)f.place=ST().places[0]||'';
  if(b&&b.gh&&f.method==='forspir'&&ST().places.includes('Drivhus'))f.place='Drivhus';
}
function startForm(cells,after,noPrefill){
  ui.pickingCrop=false;ui.cropQ='';
  ui.sel={bedId:ui.bedPage,cells:new Set(cells||[])};ui.pid=null;ui.editId=null;ui.form=newForm();
  if(after){ui.form.afterDate=after;if(after.startsWith(String(ui.year)))ui.viewDay=after}
  if(ui.lastCrop&&!noPrefill){ui.form.cropId=ui.lastCrop;computeOnCrop()}
}
function syncDay(){const r=$('#day');if(r)r.value=diffDays(`${ui.year}-01-01`,ui.viewDay)}
function readCropForm(){
  const c=ui.cropDraft;if(!c)return;
  document.querySelectorAll('[data-cf]').forEach(el=>{const f=el.dataset.cf;
    if(el.type==='checkbox')c[f]=el.checked;else if(el.type==='number')c[f]=num(el.value);else c[f]=el.value});
  const m=document.querySelector('input[name=cf-method]:checked');if(m)c.method=m.value;
}

document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-act]');if(!t)return;
  const act=t.dataset.act;
  if(!['del-planting','del-bed','wipe','crop-del'].includes(act))ui.confirm=null;
  switch(act){
    case 'add-bed':{const n=bedsSorted().length+1;const id=await addBed('Bed '+n,120,300,'jord');openBed(id,{settings:true});toast('Nyt bed – giv det navn og mål');break}
    case 'open-bed':openBed(t.dataset.id);break;
    case 'start-add':startForm([],null,true);renderPlan();renderPanel();focusPanel();break;
    case 'pick-crop':ui.pickingCrop=true;ui.cropQ='';renderPanel();{const i=$('#crop-find');if(i&&!matchMedia('(pointer:coarse)').matches)i.focus()}break;
    case 'choose-crop':{const f=ui.form;if(!f)break;f.cropId=t.dataset.id;computeOnCrop();ui.pickingCrop=false;ui.cropQ='';renderPanel();break}
    case 'toggle-sel':ui.selMode=!ui.selMode;render();break;
    case 'pick':ui.pid=t.dataset.pid;ui.form=null;ui.sel=null;{const p=S.plantings[ui.pid];if(p&&!(p.bedDate<=ui.viewDay&&ui.viewDay<=p.harvestEnd)&&p.bedDate.startsWith(String(ui.year))){ui.viewDay=p.bedDate;syncDay()}}renderPlan();renderPanel();break;
    case 'goto':{const p=S.plantings[t.dataset.pid];if(!p)return;if(p.bedDate.startsWith(String(ui.year)))ui.viewDay=p.bedDate;openBed(p.bedId,{pid:t.dataset.pid});break}
    case 'close-panel':ui.pid=null;renderPlan();renderPanel();break;
    case 'cancel-form':ui.form=null;ui.sel=null;ui.editId=null;renderPlan();renderPanel();break;
    case 'toggle-move':ui.move=!ui.move;render();break;
    case 'sel-all':ui.sel={bedId:ui.bedPage,cells:new Set(allCells(S.beds[ui.bedPage]))};renderPlan();renderPanel();break;
    case 'sel-rot':{const f=ui.form,b={...S.beds[ui.bedPage],id:ui.bedPage};if(!f.cropId||!f.bedDate){toast('Vælg afgrøde og dato først');break}
      const y=+f.bedDate.slice(0,4),free=new Set(freeCells(b,f.bedDate,f.harvestEnd||f.bedDate,ui.editId));
      ui.sel={bedId:b.id,cells:new Set(allCells(b).filter(k=>free.has(k)&&!rotation(b.id,[k],f.cropId,y,ui.editId).length))};
      if(!ui.sel.cells.size)toast('Ingen felter med ledig plads og gyldigt sædskifte');renderPlan();renderPanel();break}
    case 'sel-free':{const f=ui.form,b={...S.beds[ui.bedPage],id:ui.bedPage};const s=f.bedDate?f.bedDate:ui.viewDay,en=f.harvestEnd||ui.viewDay;ui.sel={bedId:b.id,cells:new Set(freeCells(b,s,en,ui.editId))};if(!ui.sel.cells.size)toast('Ingen ledige felter i den periode');renderPlan();renderPanel();break}
    case 'sel-clear':ui.sel={bedId:ui.bedPage,cells:new Set()};renderPlan();renderPanel();break;
    case 'save-planting':{
      const f=ui.form,sel=ui.sel;if(!f.cropId||!f.bedDate||!sel||!sel.cells.size){toast('Vælg afgrøde, dato og felter');return}
      const id=ui.editId||uid(),old=ui.editId?S.plantings[ui.editId]:null;
      const data={bedId:ui.bedPage,cells:[...sel.cells],cropId:f.cropId,variety:f.variety||'',method:f.method,place:f.method==='forspir'?f.place:'',sowDate:f.method==='forspir'?f.sowDate:null,bedDate:f.bedDate,harvestStart:f.harvestStart,harvestEnd:f.harvestEnd<f.harvestStart?f.harvestStart:f.harvestEnd,done:(old&&old.done)||{},created:(old&&old.created)||Date.now()};
      ui.lastCrop=f.cropId;ui.form=null;ui.sel=null;ui.editId=null;ui.pid=id;
      if(!(data.bedDate<=ui.viewDay&&ui.viewDay<=data.harvestEnd)&&data.bedDate.startsWith(String(ui.year)))ui.viewDay=data.bedDate;
      await put('plantings',id,data);toast(old?'Plantning opdateret':'Plantning gemt');break}
    case 'edit-planting':{const p=S.plantings[ui.pid];ui.editId=ui.pid;ui.sel={bedId:p.bedId,cells:new Set(p.cells||[])};ui.form={cropId:p.cropId,variety:p.variety||'',method:p.method,place:p.place||'',bedDate:p.bedDate,sowDate:p.sowDate,harvestStart:p.harvestStart,harvestEnd:p.harvestEnd};renderPlan();renderPanel();break}
    case 'after-planting':{const p=S.plantings[ui.pid];startForm(p.cells,addDays(p.harvestEnd,1));render();break}
    case 'del-planting':if(ui.confirm==='pl:'+ui.pid){const id=ui.pid;ui.pid=null;ui.confirm=null;await del('plantings',id);toast('Plantning slettet')}else{ui.confirm='pl:'+ui.pid;renderPanel()}break;
    case 'save-bed':{const id=ui.bedPage,b=S.beds[id],kind=$('#b-kind').value;ui.bedSetOpen=true;
      await put('beds',id,{...b,name:$('#b-name').value.trim()||b.name,w:Math.max(20,Math.round(num($('#b-w').value))),h:Math.max(20,Math.round(num($('#b-h').value))),kind,gh:kind==='drivhus',cell:num($('#b-cell').value)||30});toast('Bed gemt');break}
    case 'del-bed':{const id=ui.bedPage;ui.bedSetOpen=true;if(ui.confirm==='bed:'+id){ui.confirm=null;for(const p of plantingsArr().filter(p=>p.bedId===id))await del('plantings',p.id,true);await del('beds',id,true);location.hash='#have';toast('Bed slettet')}else{ui.confirm='bed:'+id;renderPanel()}break}
    case 'add-place':{const i=$('#s-newplace'),v=i.value.trim();if(!v)return;readDraft();ui.draft.places=[...new Set([...(ui.draft.places||[]),v])];render();break}
    case 'save-settings':{const d=readDraft();await put('settings',null,{...d,setupDone:true});ui.draft=null;toast('Indstillinger gemt');break}
    case 'setup-next':{const d=readDraft();if(!d.places||!d.places.length)d.places=['Vindueskarm'];ui.setupStep=2;await put('settings',null,{...d,setupDone:false});break}
    case 'setup-back':ui.setupStep=1;ui.draft=JSON.parse(JSON.stringify(ST()));render();break;
    case 'setup-add-bed':{const n=$('#nb-name').value.trim()||('Bed '+(bedsSorted().length+1));await addBed(n,Math.max(20,Math.round(num($('#nb-w').value)||120)),Math.max(20,Math.round(num($('#nb-h').value)||300)),$('#nb-kind').value);render();break}
    case 'setup-del-bed':await del('beds',t.dataset.id);break;
    case 'setup-done':{await put('settings',null,{...ST(),setupDone:true},true);ui.draft=null;ui.view='have';if(location.hash!=='#have')location.hash='#have';render();break}
    case 'load-example':await loadExample();break;
    case 'td-send':await tdSend(upcomingTasks());break;
    case 'td-send-planting':{const p=S.plantings[ui.pid];if(p)await tdSend(tasksFor({...p,id:ui.pid}).filter(t=>!t.done));break}
    case 'td-pull':await tdPull();break;
    case 'td-save':{
      const tk=$('#td-token').value.trim(),pr=$('#td-project').value.trim()||'Køkkenhave';
      if(tk)TD.token=tk;if(!TD.token){ui.tdMsg='Indsæt dit token først.';render();break}
      if(pr!==TD.projectName){TD.projectName=pr;TD.projectId=''}
      saveTD();ui.tdBusy=true;ui.tdMsg='Tester forbindelsen…';render();
      try{await tdEnsureProject();ui.tdMsg=`Forbundet. Opgaverne lægges i projektet «${TD.projectName}».`}
      catch(e){ui.tdMsg=e.message;if(e.code==='auth'){TD.token='';saveTD()}}
      ui.tdBusy=false;render();break}
    case 'td-clear':TD.token='';TD.projectId='';saveTD();ui.tdMsg='';render();toast('Token fjernet');break;
    case 'backup':{try{const b=new Blob([backupJSON()],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='koekkenhaven-'+TODAY+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Sikkerhedskopi hentet')}catch(e){toast('Kunne ikke lave sikkerhedskopi')}break}
    case 'restore-ok':{const d=ui.importData;ui.importData=null;if(!d)break;S.settings=d.settings;S.beds=d.beds;S.plantings=d.plantings;S.crops=d.crops;saveLocal();ui.draft=null;ui.pid=null;ui.form=null;ui.sel=null;render();toast('Haven er gendannet');break}
    case 'restore-cancel':ui.importData=null;render();break;
    case 'wipe':if(ui.confirm==='wipe'){ui.confirm=null;for(const id of Object.keys(S.plantings))await del('plantings',id,true);for(const id of Object.keys(S.beds))await del('beds',id,true);for(const id of Object.keys(S.crops))await del('crops',id,true);await del('settings',null,true);ui.draft=null;ui.setupStep=1;ui.pid=ui.form=ui.sel=null;render();toast('Haven er slettet')}else{ui.confirm='wipe';render()}break;
    case 'crop-save':{readCropForm();const c={...ui.cropDraft};c.name=(c.name||'').trim()||crop(c.id).name;c.abbr=(c.abbr||'').trim()||c.name.slice(0,2);ui.cropDraft=null;await put('crops',c.id,c);toast(c.name+' gemt');break}
    case 'crop-reset':{const id=ui.cropPage;ui.cropDraft=null;await del('crops',id);toast('Nulstillet til standard');break}
    case 'crop-del':{const id=ui.cropPage;if(ui.confirm==='crop:'+id){ui.confirm=null;ui.cropDraft=null;await del('crops',id,true);location.hash='#planter';toast('Afgrøde slettet')}else{ui.confirm='crop:'+id;render()}break}
    case 'crop-add':{const id='egen-'+uid();await put('crops',id,{id,name:'Ny afgrøde',abbr:'Ny',fam:'oth',method:'direkte',sowW:4,out:0,gh:-3,days:60,harvW:4,spacing:25,tender:false,prikle:false,thin:false},true);ui.cropDraft=null;location.hash='#plante-'+id;break}
  }
});

document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.id==='season'){ui.year=+t.value;ui.viewDay=defaultViewDay(ui.year);ui.form=null;ui.sel=null;render();return}
  if(t.id==='restore-file'){const f=t.files&&t.files[0];if(!f)return;try{ui.importData=parseBackup(await f.text())}catch(err){ui.importData=null;toast(err.message||'Kunne ikke læse filen')}t.value='';render();return}
  if(t.dataset.task){const[pid,k]=t.dataset.task.split('|');const p=S.plantings[pid];if(!p)return;await put('plantings',pid,{...p,done:{...(p.done||{}),[k]:t.checked}});tdMirror(pid,k,t.checked);return}
  if(t.id==='showdone'){ui.showDone=t.checked;render();return}
  if(t.dataset.place!==undefined&&ui.draft){readDraft();const s=new Set(ui.draft.places||[]);t.checked?s.add(t.dataset.place):s.delete(t.dataset.place);ui.draft.places=[...s];return}
  if(t.dataset.cf!==undefined||t.name==='cf-method'){readCropForm();if(t.dataset.cf!=='name'&&t.dataset.cf!=='abbr'){const y=window.scrollY;render();window.scrollTo(0,y)}return}
  const f=ui.form;if(!f)return;
  if(t.name==='f-method'){f.method=t.value;const c=crop(f.cropId);f.sowDate=f.method==='forspir'?addDays(f.bedDate,-(c.sowW||4)*7):null;if(f.method==='forspir'&&!f.place)f.place=ST().places[0]||'';renderPanel();return}
  if(t.id==='f-bed'&&t.value){const c=crop(f.cropId);f.bedDate=t.value;if(f.method==='forspir')f.sowDate=addDays(f.bedDate,-(c.sowW||4)*7);Object.assign(f,harvestFor(c,f.bedDate));renderPanel();return}
  if(t.id==='f-sow'&&t.value){f.sowDate=t.value;return}
  if(t.id==='f-hs'&&t.value){f.harvestStart=t.value;if(f.harvestEnd<f.harvestStart)f.harvestEnd=f.harvestStart;renderPanel();return}
  if(t.id==='f-he'&&t.value){f.harvestEnd=t.value;renderPanel();return}
  if(t.id==='f-place'){f.place=t.value;return}
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='day'){ui.viewDay=addDays(`${ui.year}-01-01`,+t.value);renderPlan();return}
  if(t.id==='f-variety'&&ui.form)ui.form.variety=t.value;
  if(t.id==='crop-find'){ui.cropQ=t.value;const l=$('#crop-pick');if(l)l.innerHTML=cropPickList();return}
  if(t.id==='crop-q'){ui.q=t.value;const pos=t.selectionStart;render();const n=$('#crop-q');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(_){}}}
});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='crop-find'){e.preventDefault();const b=document.querySelector('#crop-pick [data-act=choose-crop]');if(b)b.click()}
});
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('bedset'))ui.bedSetOpen=e.target.open},true);

/* ---------- Pointer: vælg felter / flyt bede / åbn bed ---------- */
let drag=null;
/* Flyt et bed i rækkefølgen: sæt det ind ved det nærmeste bed, og læg bedene i rækker igen */
function reorderBeds(id,cx,cy){
  const order=bedsSorted().map(b=>b.id).filter(i=>i!==id);
  let best=null,bd=Infinity;
  for(const i of order){const b=S.beds[i],q=lastPos[i];if(!q)continue;const d=(q.x+b.w/2-cx)**2+(q.y+b.h/2-cy)**2;if(d<bd){bd=d;best=i}}
  let idx=best?order.indexOf(best):0;
  if(best&&cx>=lastPos[best].x+S.beds[best].w/2)idx++;
  order.splice(idx,0,id);
  let x=0,y=0,rowH=0;const nb={...S.beds};
  for(const bid of order){const b=S.beds[bid];if(x>0&&x+b.w>1400){x=0;y+=rowH+80;rowH=0}nb[bid]={...b,x,y};x+=b.w+60;rowH=Math.max(rowH,b.h)}
  S.beds=nb;saveLocal();render();
}
function svgPt(svg,e){const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(svg.getScreenCTM().inverse())}
document.addEventListener('pointerdown',e=>{
  const svg=e.target.closest&&e.target.closest('#plan svg');if(!svg||e.button>0)return;
  if(ui.view==='have'){
    const g=e.target.closest('.bed');if(!g)return;const id=g.dataset.bed;
    if(ui.move){const b=S.beds[id],p=svgPt(svg,e);
      if(lastWrapped&&lastPos[id]){drag={type:'reorder',id,ox:lastPos[id].x,oy:lastPos[id].y,sx:p.x,sy:p.y,g,svg};g.classList.add('dragging')}
      else drag={type:'move',id,ox:b.x,oy:b.y,sx:p.x,sy:p.y,g,svg};
      e.preventDefault();return}
    drag={type:'open',id,cx:e.clientX,cy:e.clientY};return;
  }
  const cell=e.target.closest('.cell');if(!cell)return;
  const[c,r]=cell.dataset.cell.split(':').map(Number);
  drag={type:'sel',c0:c,r0:r,moved:false,base:ui.sel?new Set(ui.sel.cells):new Set(),pid:cell.dataset.pid||cell.dataset.fpid||null,active:!!cell.dataset.pid};
  e.preventDefault();
});
document.addEventListener('pointermove',e=>{
  if(!drag)return;
  if(drag.type==='open'){if(Math.abs(e.clientX-drag.cx)+Math.abs(e.clientY-drag.cy)>12)drag.moved=true;return}
  if(drag.type==='reorder'){const p=svgPt(drag.svg,e);drag.nx=drag.ox+p.x-drag.sx;drag.ny=drag.oy+p.y-drag.sy;drag.g.setAttribute('transform',`translate(${drag.nx},${drag.ny})`);return}
  if(drag.type==='move'){const p=svgPt(drag.svg,e);drag.nx=Math.round((drag.ox+p.x-drag.sx)/10)*10;drag.ny=Math.round((drag.oy+p.y-drag.sy)/10)*10;drag.g.setAttribute('transform',`translate(${drag.nx},${drag.ny})`);return}
  const el=document.elementFromPoint(e.clientX,e.clientY);const cell=el&&el.closest&&el.closest('.cell');
  if(!cell)return;
  const[c,r]=cell.dataset.cell.split(':').map(Number);
  if(!drag.moved&&c===drag.c0&&r===drag.r0)return;
  drag.moved=true;if(!ui.form)startForm([]);const s=new Set(drag.base);
  for(let rr=Math.min(r,drag.r0);rr<=Math.max(r,drag.r0);rr++)for(let cc=Math.min(c,drag.c0);cc<=Math.max(c,drag.c0);cc++)s.add(`${cc}:${rr}`);
  ui.sel={bedId:ui.bedPage,cells:s};renderPlan();
});
document.addEventListener('pointerup',async()=>{
  if(!drag)return;const d=drag;drag=null;
  if(d.type==='open'){if(!d.moved)openBed(d.id);return}
  if(d.type==='reorder'){if(d.nx!=null&&(Math.abs(d.nx-d.ox)+Math.abs(d.ny-d.oy)>15)){const b=S.beds[d.id];reorderBeds(d.id,d.nx+b.w/2,d.ny+b.h/2)}else render();return}
  if(d.type==='move'){if(d.nx!=null&&(d.nx!==d.ox||d.ny!==d.oy))await put('beds',d.id,{...S.beds[d.id],x:d.nx,y:d.ny});return}
  if(!d.moved){
    const k=`${d.c0}:${d.r0}`;
    if(d.pid&&!ui.form){ui.pid=d.pid;renderPlan();renderPanel();return}
    if(!ui.form)startForm([]);
    const s=new Set(d.base);s.has(k)?s.delete(k):s.add(k);
    ui.sel={bedId:ui.bedPage,cells:s};
  }
  renderPlan();renderPanel();
});
document.addEventListener('pointercancel',()=>{drag=null});

/* ---------- Routing ---------- */
function route(){
  const h=location.hash.slice(1);ui.confirm=null;ui.tdMsg='';
  if(h.startsWith('bed-')){const id=h.slice(4);if(ui.bedPage!==id){ui.form=null;ui.sel=null;ui.editId=null;ui.pid=null;ui.bedSetOpen=false}ui.bedPage=id;ui.view='bed';ui.move=false}
  else if(h.startsWith('plante-')){const id=h.slice(7);if(ui.cropPage!==id)ui.cropDraft=null;ui.cropPage=id;ui.view='plante'}
  else ui.view=['have','opgaver','oversigt','planter','indstillinger'].includes(h)?h:'have';
  if(ui.view!=='indstillinger'&&S.settings&&S.settings.setupDone)ui.draft=null;
  render();window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(ui.view==='have'||ui.view==='bed')renderPlan()},150)});
(function(){const h=location.hash.slice(1);if(h.startsWith('bed-')){ui.view='bed';ui.bedPage=h.slice(4)}else if(h.startsWith('plante-')){ui.view='plante';ui.cropPage=h.slice(7)}else ui.view=['have','opgaver','oversigt','planter','indstillinger'].includes(h)?h:'have'})();
init();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
})();
