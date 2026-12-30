(function(){
"use strict";
/* Appens version. Hæves ved hver udgivelse og noteres i CHANGELOG.md */
const VERSION='1.4.2',VERSION_DATE='2026-12-30';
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
const S={settings:null,beds:{},plantings:{},crops:{},tasks:{}};
const nowM=new Date().getMonth();
const ui={view:'have',bedPage:null,cropPage:null,cropDraft:null,year:new Date().getFullYear()+(nowM>=8?1:0),viewDay:null,sel:null,pid:null,form:null,editId:null,move:false,showDone:false,confirm:null,draft:null,setupStep:0,lastCrop:'',bedSetOpen:false,q:'',pickingCrop:false,cropQ:'',selMode:false,importData:null};

function ST(){return Object.assign({name:'Min køkkenhave',lastFrost:'05-15',places:['Vindueskarm']},S.settings||{})}
const lastFrost=y=>`${y}-${ST().lastFrost||'05-15'}`;
let _acSrc=null,_ac=null;
function allCrops(){if(_ac&&_acSrc===S.crops)return _ac;const m={...DEF};for(const[id,c] of Object.entries(S.crops))m[id]={...(DEF[id]||{}),...c,id};_acSrc=S.crops;_ac=m;return m}
function crop(id){return allCrops()[id]||{id,name:'Ukendt afgrøde',abbr:'?',fam:'oth',method:'direkte',sowW:0,out:0,gh:0,days:60,harvW:4,spacing:20}}
const varLabel=p=>{const n=(p.vars||[]).map(v=>v.name).filter(Boolean);return n.length?n.join(', '):(p.variety||'')};
function varMap(p){const m=new Map();(p.vars||[]).forEach((v,i)=>(v.cells||[]).forEach(k=>m.set(k,i)));return m}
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
  const name=c.name+(varLabel(p)?` ‘${varLabel(p)}’`:'');const t=[];
  if(p.method==='forspir'&&p.sowDate){
    t.push({k:'sow',d:p.sowDate,kind:'sow',lab:'Forspir',txt:`Forspir ${name}`,sub:[p.place,b?`til ${bn}`:''].filter(Boolean).join(' · ')});
    if(c.prikle)t.push({k:'prikle',d:(p.od&&p.od.prikle)||addDays(p.sowDate,14),kind:'care',lab:'Pleje',txt:`Prikl ${name} om i potter`,sub:'Når de første rigtige blade viser sig'});
    if(!(b&&b.gh))t.push({k:'harden',d:(p.od&&p.od.harden)||addDays(p.bedDate,-7),kind:'care',lab:'Pleje',txt:`Afhærd ${name}`,sub:'Ud i læ om dagen, ind om natten i en uge'});
    t.push({k:'plant',d:p.bedDate,kind:'plant',lab:'Udplant',txt:`Udplant ${name}`,sub:bn});
  }else{
    t.push({k:'plant',d:p.bedDate,kind:'sow',lab:'Så',txt:`Så ${name} direkte`,sub:bn});
    if(c.thin)t.push({k:'thin',d:(p.od&&p.od.thin)||addDays(p.bedDate,21),kind:'care',lab:'Pleje',txt:`Tynd ud i ${name}`,sub:bn});
  }
  t.push({k:'harvest',d:p.harvestStart,kind:'harvest',lab:'Høst',txt:`Høst af ${name} begynder`,sub:bn});
  t.push({k:'clear',d:p.harvestEnd,kind:'clear',lab:'Ryd',txt:`Ryd efter ${name}`,sub:`Felterne i ${bn} bliver ledige`});
  return t.map(x=>({...x,pid:p.id,done:!!(p.done&&p.done[x.k])}));
}

/* ----- Egne opgaver: enkelte, grupper med afhængigheder og gentagelser ----- */
const UNITS={day:['dag','dage'],week:['uge','uger'],month:['måned','måneder'],year:['år','år']};
function repText(r){if(!r)return'';const u=r.n===1?'':r.n+'. ';return (r.unit==='year'?'Hvert ':'Hver ')+u+UNITS[r.unit][0]}
function addMonthsClamped(s,k){const d=D(s),day=d.getDate(),t=new Date(d.getFullYear(),d.getMonth()+k,1,12),last=new Date(t.getFullYear(),t.getMonth()+1,0,12).getDate();t.setDate(Math.min(day,last));return iso(t)}
function occDate(k,i){const r=k.repeat;if(!r||!i)return k.date;
  return r.unit==='day'?addDays(k.date,i*r.n):r.unit==='week'?addDays(k.date,i*r.n*7):r.unit==='month'?addMonthsClamped(k.date,i*r.n):addMonthsClamped(k.date,i*r.n*12)}
function taskSteps(k){return k.type==='group'?(k.steps||[]):[{title:k.title,after:0}]}
function customTasks(){
  const m=monday(TODAY),hor=addDays(TODAY,400),out=[];
  for(const [id,k] of Object.entries(S.tasks)){
    const steps=taskSteps(k);if(!steps.length||!k.date)continue;
    let c=0;const offs=steps.map(s=>c+=(s.after||0));
    const r=k.repeat,occ=[];
    if(!r)occ.push(0);
    else{
      const per=r.unit==='day'?r.n:r.unit==='week'?r.n*7:r.unit==='month'?r.n*30.4:r.n*365.25;
      const i0=Math.max(0,Math.floor(diffDays(k.date,m)/per)-2);let lastPast=null;
      for(let i=i0;i<i0+3000;i++){
        const d=occDate(k,i);
        if(d>hor||(k.until&&d>k.until))break;
        if(d<m){lastPast=i;continue}
        occ.push(i);
      }
      if(lastPast!==null)occ.unshift(lastPast);
    }
    for(const i of occ){
      const od=occDate(k,i);
      steps.forEach((st,s)=>{
        const key=k.type==='group'?`${i}:${s}`:`${i}`,dn=!!(k.done&&k.done[key]);
        const prevDone=s===0||!!(k.done&&k.done[`${i}:${s-1}`]);
        const locked=!prevDone&&!dn,parts=[];
        if(k.type==='group')parts.push(k.title);
        if(k.note&&s===0)parts.push(k.note);
        if(r)parts.push(repText(r).toLowerCase());
        if(locked)parts.push('venter på «'+(steps[s-1].title||'forrige trin')+'»');
        out.push({k:key,pid:id,d:addDays(od,offs[s]),kind:'own',lab:k.type==='group'?`Trin ${s+1}/${steps.length}`:'Egen',txt:st.title||k.title,sub:parts.join(' · '),done:dn,locked,ck:id+'~'+key,edit:id});
      });
    }
  }
  return out;
}
function newTaskForm(){return{id:null,type:'single',title:'',note:'',date:TODAY,rep:false,n:1,unit:'month',until:'',steps:[]}}
function taskToForm(id){const k=S.tasks[id];return{id,type:k.type||'single',title:k.title||'',note:k.note||'',date:k.date,rep:!!k.repeat,n:k.repeat?k.repeat.n:1,unit:k.repeat?k.repeat.unit:'month',until:k.until||'',steps:(k.steps||[]).map(x=>({...x}))}}
function readTF(){
  const f=ui.tf;if(!f||!$('#tf-title'))return f;
  f.title=$('#tf-title').value;f.note=$('#tf-note').value;f.date=$('#tf-date').value||f.date;
  const r=$('#tf-rep');f.rep=!!(r&&r.checked);
  if(f.rep&&$('#tf-n')){f.n=Math.max(1,Math.round(num($('#tf-n').value))||1);f.unit=$('#tf-unit').value;f.until=$('#tf-until').value||''}
  if(f.type==='group')f.steps=[...document.querySelectorAll('.tf-step')].map(x=>({title:x.querySelector('.tf-st').value,after:Math.max(0,Math.round(num(x.querySelector('.tf-sa').value)))}));
  return f;
}
function taskForm(){
  const f=ui.tf,g=f.type==='group',del=ui.confirm==='task:'+f.id;
  return `<div class="card taskform" id="taskform" style="display:flex;flex-direction:column;gap:14px;max-width:640px;margin-bottom:18px">
   <h3>${f.id?'Ret opgave':'Ny opgave'}</h3>
   <div class="row" role="radiogroup" aria-label="Type"><label><input type="radio" name="tf-type" value="single" ${g?'':'checked'}> Enkelt opgave</label><label><input type="radio" name="tf-type" value="group" ${g?'checked':''}> Gruppe af opgaver</label></div>
   <label class="fld"><span>${g?'Navn på gruppen':'Opgave'}</span><input id="tf-title" value="${esc(f.title)}" placeholder="${g?'Fx Forbered drivhuset':'Fx Gødning på jordbærrene'}"></label>
   <label class="fld"><span>${g?'Startdato':'Dato'}</span><input type="date" id="tf-date" value="${esc(f.date)}"></label>
   ${g?`<div class="fld"><span>Opgaver i rækkefølge</span><small>Hver opgave kan først afkrydses, når den foregående er udført. «Dage efter forrige» lægger sig oven i den foregående opgaves dato (den første regnes fra startdatoen).</small>
     <div class="tf-steps">${f.steps.map((st,i)=>`<div class="tf-step"><span class="mono tf-n">${i+1}</span><input class="tf-st" value="${esc(st.title)}" placeholder="Opgave ${i+1}" aria-label="Opgave ${i+1}"><label class="tf-after">+<input class="tf-sa" type="number" min="0" step="1" value="${st.after}" aria-label="Dage efter forrige"> dage</label><button class="btn small" data-act="tf-delstep" data-i="${i}" aria-label="Fjern opgave ${i+1}">×</button></div>`).join('')}</div>
     <div><button class="btn small" data-act="tf-addstep">+ Tilføj opgave til gruppen</button></div></div>`:''}
   <label class="fld"><span>Note (valgfri)</span><input id="tf-note" value="${esc(f.note)}"></label>
   <div class="fld"><label class="row"><input type="checkbox" id="tf-rep" ${f.rep?'checked':''}> Gentag${g?' hele gruppen':''}</label>
    ${f.rep?`<div class="row" style="margin-top:6px">Hver <input type="number" id="tf-n" min="1" step="1" value="${f.n}" style="width:72px" aria-label="Interval"> <select id="tf-unit" aria-label="Enhed">${Object.entries(UNITS).map(([u,l])=>`<option value="${u}" ${f.unit===u?'selected':''}>${l[1]}</option>`).join('')}</select></div>
     <label class="fld" style="margin-top:6px"><span>Stop efter (valgfri)</span><input type="date" id="tf-until" value="${esc(f.until)}"></label>
     <small class="hint">Fx hver 1 måned eller hver 1 år. Ved måneder og år holder opgaven samme dato i måneden (31. bliver til månedens sidste dag, hvis den er kortere).</small>`:''}</div>
   <div class="row"><button class="btn primary" data-act="task-save">Gem</button><button class="btn" data-act="task-cancel">Annullér</button>${f.id?`<button class="btn danger${del?' armed':''}" data-act="task-del">${del?'Bekræft sletning':'Slet'}</button>`:''}</div></div>`;
}
function ownTasksCard(){
  const list=Object.entries(S.tasks).sort((a,b)=>(a[1].date<b[1].date?-1:1));
  if(!list.length)return '';
  return `<section class="card" style="max-width:820px;margin-top:18px"><h3>Egne opgaver</h3><div class="mlist" style="margin-top:6px">${list.map(([id,k])=>`<div class="mrow"><span><b>${esc(k.title)}</b> <span class="tag">${k.type==='group'?`gruppe · ${(k.steps||[]).length} opgaver`:'enkelt'}</span><br><span class="hint">${esc(fmtY(k.date))}${k.repeat?' · '+esc(repText(k.repeat).toLowerCase())+(k.until?' til '+esc(fmtY(k.until)):''):''}</span></span><button class="btn small" data-act="task-edit" data-id="${esc(id)}">Ret</button></div>`).join('')}</div></section>`;
}

const allTasks=()=>[...plantingsArr().flatMap(tasksFor),...customTasks()].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
function weekTasks(){const m=monday(TODAY),e=addDays(m,6);return allTasks().filter(t=>!t.done&&!t.locked&&t.d<=e&&(t.d>=m||t.kind!=='clear'))}
function taskRow(t,showWhen=true){
  const chk=t.ck?`data-ctask="${esc(t.ck)}"`:`data-task="${esc(t.pid)}|${t.k}"`;
  return `<div class="task${t.done?' done':''}"><input type="checkbox" ${chk} ${t.done?'checked':''} ${t.locked?'disabled':''} aria-label="Udført: ${esc(t.txt)}">
  <div><div class="t"><span class="kind k-${t.kind}">${t.lab}</span>${esc(t.txt)}</div>${t.sub?`<div class="s">${esc(t.sub)}</div>`:''}${t.edit?`<button class="linkbtn" data-act="task-edit" data-id="${esc(t.edit)}">Ret</button>`:''}</div>
  ${showWhen?`<div class="when">${fmt(t.d)}<br>uge ${isoWeek(t.d)}</div>`:'<div></div>'}</div>`;
}

/* ---------- Lagring (browserens localStorage) ---------- */
const KEY='koekkenhaven-v1';
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Kunne ikke gemme i browseren')}}
function loadLocal(){try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j){S.settings=j.settings||null;S.beds=j.beds||{};S.plantings=j.plantings||{};S.crops=j.crops||{};S.tasks=j.tasks||{}}}catch(e){}}
/* ---------- Skyen (Supabase): login, flere haver og deling ---------- */
const CFG=window.KH_CONFIG||{};
const cloudConfigured=!!(CFG.supabaseUrl&&CFG.supabaseKey);
const SB_SRC='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
let mode='local',sb=null,chan=null,pending=false;
const C={user:null,gardens:[],gid:null,role:null,offline:false,screen:'',mail:'',signup:false,busy:false,msg:'',members:[],invites:[],joinInfo:null,newName:'',loggingIn:false,pendingSelect:null};
const COLL={bed:'beds',planting:'plantings',crop:'crops',task:'tasks'},KINDOF={beds:'bed',plantings:'planting',crops:'crop',tasks:'task'};
const canEdit=()=>mode==='local'||(C.role!=='viewer'&&!C.offline&&!!C.gid);
const roleName=r=>({owner:'Ejer',editor:'Kan ændre',viewer:'Kun se'}[r]||r);
const errText=e=>(e&&(e.message||e.error_description))||'Ukendt fejl';
const roMsg=()=>C.offline?'Du er offline. Prøv igen, når du har net.':'Du kan kun se denne have.';
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const lsDel=k=>{try{localStorage.removeItem(k)}catch(e){}};
const emptyS=()=>({settings:null,beds:{},plantings:{},crops:{},tasks:{}});

function saveCache(){
  if(mode!=='cloud'||!C.gid)return;
  const g=C.gardens.find(x=>x.id===C.gid)||{};
  lsSet('kh-cache-'+C.gid,JSON.stringify({S,role:C.role,name:g.name}));
  lsSet('kh-last',JSON.stringify({gid:C.gid,uid:C.user&&C.user.id,email:C.user&&C.user.email}));
}
async function put(coll,id,data,quiet){
  if(!canEdit()){toast(roMsg());if(!quiet)render();return}
  if(coll==='settings')S.settings=data;else S[coll]={...S[coll],[id]:data};
  if(mode==='local'){saveLocal();if(!quiet)render();return}
  const g=C.gardens.find(x=>x.id===C.gid);if(coll==='settings'&&g&&data.name)g.name=data.name;
  saveCache();if(!quiet)render();
  try{
    const r=coll==='settings'?await sb.from('gardens').update({name:data.name||'Min køkkenhave',settings:data}).eq('id',C.gid):await sb.from('garden_items').upsert({garden_id:C.gid,kind:KINDOF[coll],id,data});
    if(r.error)throw r.error;
  }catch(e){toast('Kunne ikke gemme: '+errText(e));await loadGarden(C.gid,true);render()}
}
async function del(coll,id,quiet){
  if(!canEdit()){toast(roMsg());if(!quiet)render();return}
  if(coll==='settings')S.settings=null;else{const c={...S[coll]};delete c[id];S[coll]=c}
  if(mode==='local'){saveLocal();if(!quiet)render();return}
  saveCache();if(!quiet)render();
  try{
    const r=coll==='settings'?await sb.from('gardens').update({settings:{}}).eq('id',C.gid):await sb.from('garden_items').delete().eq('garden_id',C.gid).eq('kind',KINDOF[coll]).eq('id',id);
    if(r.error)throw r.error;
  }catch(e){toast('Kunne ikke slette: '+errText(e));await loadGarden(C.gid,true);render()}
}
let toastT;function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2800)}
function onData(){const a=document.activeElement;if(a&&a.closest&&a.closest('#view')&&a.matches('input:not([type=checkbox]):not([type=range]):not([type=radio]),textarea')){pending=true;return}render()}
document.addEventListener('focusout',()=>{if(pending)setTimeout(()=>{const a=document.activeElement;if(!(a&&a.matches&&a.matches('input,textarea')&&a.closest('#view'))){pending=false;render()}},0)});
function changed(){saveCache();onData()}

function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Kunne ikke hente login-biblioteket'));document.head.appendChild(s)})}
function resetCloud(){
  if(chan&&sb){try{sb.removeChannel(chan)}catch(e){}}chan=null;
  Object.assign(C,{user:null,gardens:[],gid:null,role:null,offline:false,screen:'login',signup:false,msg:'',members:[],invites:[]});
  Object.assign(S,emptyS());
}
async function refreshGardens(){
  const r=await sb.from('garden_members').select('role,gardens(id,name)').eq('user_id',C.user.id);
  if(r.error)throw r.error;
  C.gardens=(r.data||[]).filter(x=>x.gardens).map(x=>({id:x.gardens.id,name:x.gardens.name,role:x.role})).sort((a,b)=>a.name.localeCompare(b.name,'da'));
}
async function loadGarden(gid,silent){
  const g=C.gardens.find(x=>x.id===gid);if(!g)return false;
  try{
    const gr=await sb.from('gardens').select('id,name,settings').eq('id',gid).single();if(gr.error)throw gr.error;
    const items=[];
    for(let from=0;;from+=1000){const r=await sb.from('garden_items').select('kind,id,data').eq('garden_id',gid).range(from,from+999);if(r.error)throw r.error;items.push(...(r.data||[]));if((r.data||[]).length<1000)break}
    const n=emptyS();
    const raw=gr.data.settings||{};
    if(Object.keys(raw).length)n.settings={...raw,name:gr.data.name||raw.name};
    items.forEach(i=>{const c=COLL[i.kind];if(c)n[c][i.id]=i.data});
    Object.assign(S,n);C.gid=gid;C.role=g.role;C.offline=false;C.screen='';
    lsSet('kh-garden',gid);saveCache();subscribeGarden(gid);
    return true;
  }catch(e){
    const c=lsGet('kh-cache-'+gid);
    if(c){try{const j=JSON.parse(c);Object.assign(S,emptyS(),j.S);C.gid=gid;C.role=j.role||g.role;C.offline=true;C.screen='';if(!silent)toast('Ingen forbindelse. Viser det, der sidst blev hentet.');return true}catch(_){}}
    C.screen='error';C.msg=errText(e);return false;
  }
}
function subscribeGarden(gid){
  if(chan){try{sb.removeChannel(chan)}catch(e){}chan=null}
  try{
    chan=sb.channel('garden-'+gid)
    .on('postgres_changes',{event:'*',schema:'public',table:'garden_items'},p=>{
      const rec=(p.new&&p.new.garden_id)?p.new:p.old;if(!rec||rec.garden_id!==gid)return;
      const c=COLL[rec.kind];if(!c)return;
      if(p.eventType==='DELETE'){if(S[c][rec.id]){const o={...S[c]};delete o[rec.id];S[c]=o;changed()}}
      else if(JSON.stringify(S[c][rec.id])!==JSON.stringify(p.new.data)){S[c]={...S[c],[rec.id]:p.new.data};changed()}})
    .on('postgres_changes',{event:'*',schema:'public',table:'gardens'},p=>{
      const r=p.new;if(!r||r.id!==gid)return;
      const st=(r.settings&&Object.keys(r.settings).length)?{...r.settings,name:r.name||r.settings.name}:null;
      if(JSON.stringify(st)!==JSON.stringify(S.settings)){S.settings=st;changed()}})
    .on('postgres_changes',{event:'*',schema:'public',table:'garden_members'},async()=>{
      try{await refreshGardens();const me=C.gardens.find(x=>x.id===gid);
        if(!me){toast('Du har ikke længere adgang til den have.');await afterLogin();return}
        if(me.role!==C.role){C.role=me.role;toast('Din rolle er ændret til: '+roleName(me.role))}
        if(ui.view==='indstillinger'){await refreshSharing()}onData()}catch(e){}})
    .subscribe();
  }catch(e){chan=null}
}
async function refreshSharing(){
  if(mode!=='cloud'||!C.gid||C.offline)return;
  const m=await sb.from('garden_members').select('user_id,role,email,created_at').eq('garden_id',C.gid).order('created_at');
  if(!m.error)C.members=m.data||[];
  if(C.role==='owner'){
    const i=await sb.from('invites').select('token,role,expires_at').eq('garden_id',C.gid).eq('revoked',false).gt('expires_at',new Date().toISOString()).order('expires_at');
    if(!i.error)C.invites=i.data||[];
  }else C.invites=[];
}
async function afterLogin(){
  C.screen='loading';render();
  try{
    const tok=lsGet('kh-join');
    if(tok){
      const r=await sb.rpc('accept_invite',{p_token:tok});
      if(r.error)toast('Invitationen virker ikke længere.');else{C.pendingSelect=r.data;toast('Du er kommet med i haven')}
      lsDel('kh-join');C.joinInfo=null;
    }
    await refreshGardens();
    let gid=C.pendingSelect||lsGet('kh-garden');C.pendingSelect=null;
    if(!C.gardens.find(g=>g.id===gid))gid=C.gardens[0]&&C.gardens[0].id;
    if(!gid){C.screen='nogarden';render();return}
    await loadGarden(gid);
  }catch(e){
    const last=JSON.parse(lsGet('kh-last')||'null');
    if(last&&last.uid===C.user.id&&lsGet('kh-cache-'+last.gid)){
      const j=JSON.parse(lsGet('kh-cache-'+last.gid));C.gardens=[{id:last.gid,name:j.name||'Min have',role:j.role||'viewer'}];
      Object.assign(S,emptyS(),j.S);C.gid=last.gid;C.role=j.role;C.offline=true;C.screen='';toast('Ingen forbindelse. Viser det, der sidst blev hentet.');
    }else{C.screen='error';C.msg=errText(e)}
  }
  if(ui.view==='indstillinger')await refreshSharing().catch(()=>{});
  render();
}
async function onSignedIn(user){
  if(C.loggingIn||(C.user&&C.user.id===user.id))return;
  C.loggingIn=true;C.user=user;
  try{await afterLogin()}finally{C.loggingIn=false}
}
async function doAuth(signup){
  const m=$('#auth-mail'),p=$('#auth-pass'),v=(m?m.value:C.mail).trim(),pw=p?p.value:'';
  C.mail=v;
  if(!/^\S+@\S+\.\S+$/.test(v)){C.msg='Skriv en gyldig e-mailadresse.';render();return}
  if(pw.length<6){C.msg='Koden skal være mindst 6 tegn.';render();return}
  C.busy=true;C.msg='';render();
  let r;
  try{r=signup?await sb.auth.signUp({email:v,password:pw}):await sb.auth.signInWithPassword({email:v,password:pw})}catch(e){r={error:e}}
  C.busy=false;
  if(r.error){
    const t=r.error.message||'';
    C.msg=/invalid login/i.test(t)?'Forkert e-mail eller kode.':/already|registered/i.test(t)?'Der findes allerede en bruger med den e-mail. Log ind i stedet.':/at least|weak/i.test(t)?'Koden er for svag. Brug mindst 6 tegn.':/rate|limit/i.test(t)?'For mange forsøg. Vent lidt og prøv igen.':'Det lykkedes ikke: '+t;
    render();return;
  }
  const sess=r.data&&r.data.session;
  if(!sess){C.msg='Brugeren er oprettet, men kræver mailbekræftelse. Slå «Confirm email» fra i Supabase (se SETUP.md).';render();return}
  await onSignedIn(sess.user);
}
function readLocalData(){try{const j=JSON.parse(lsGet(KEY)||'null');return j&&j.beds&&Object.keys(j.beds).length?j:null}catch(e){return null}}
async function createGarden(name,fromLocal){
  name=(name||'').trim()||'Min køkkenhave';
  const loc=fromLocal?readLocalData():null;
  const settings=loc&&loc.settings?{...loc.settings,name}:{name,lastFrost:'05-15',places:['Vindueskarm'],setupDone:false};
  C.busy=true;render();
  try{
    const r=await sb.rpc('create_garden',{p_name:name,p_settings:settings});if(r.error)throw r.error;
    const gid=r.data;
    if(loc){
      const rows=[];
      for(const [k,c] of [['bed','beds'],['planting','plantings'],['crop','crops'],['task','tasks']])for(const [id,data] of Object.entries(loc[c]||{}))rows.push({garden_id:gid,kind:k,id,data});
      for(let i=0;i<rows.length;i+=200){const u=await sb.from('garden_items').upsert(rows.slice(i,i+200));if(u.error)throw u.error}
    }
    await refreshGardens();C.busy=false;C.screen='';
    await loadGarden(gid);lsSet('kh-garden',gid);
    ui.setupStep=null;ui.draft=null;ui.view='have';if(location.hash!=='#have')location.hash='#have';
    toast(loc?'Din lokale have er lagt op':'Haven er oprettet');
  }catch(e){C.busy=false;C.msg='Kunne ikke oprette haven: '+errText(e)}
  render();
}
async function switchGarden(gid){
  if(gid==='__new'){C.screen='newgarden';C.msg='';render();return}
  ui.pid=null;ui.form=null;ui.sel=null;ui.editId=null;ui.bedPage=null;ui.setupStep=null;ui.draft=null;
  C.screen='loading';render();await loadGarden(gid);ui.view='have';if(location.hash!=='#have')location.hash='#have';render();
}
async function handleJoin(tok){
  lsSet('kh-join',tok);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  if(mode!=='cloud'){lsDel('kh-mode');location.reload();return}
  if(C.user){await afterLogin();ui.view='have';if(location.hash!=='#have')location.hash='#have'}
  else{await loadJoinInfo();render()}
}
async function loadJoinInfo(){
  const tok=lsGet('kh-join');C.joinInfo=null;if(!tok||!sb)return;
  try{const r=await sb.rpc('invite_info',{p_token:tok});if(r.data)C.joinInfo=r.data;else{lsDel('kh-join')}}catch(e){}
}


function backupJSON(){return JSON.stringify({app:'koekkenhaven',version:1,exported:new Date().toISOString(),settings:S.settings,beds:S.beds,plantings:S.plantings,crops:S.crops,tasks:S.tasks},null,1)}
function parseBackup(text){
  const j=JSON.parse(text);
  if(!j||typeof j!=='object'||!j.beds||!j.plantings)throw new Error('Filen ligner ikke en sikkerhedskopi fra Køkkenhaven');
  return{settings:j.settings||null,beds:j.beds||{},plantings:j.plantings||{},crops:j.crops||{},tasks:j.tasks||{}};
}

/* Rydder en gammel Todoist-token væk fra denne browser */
function purgeTodoist(){lsDel('koekkenhaven-todoist');lsDel('koekkenhaven-tdmap')}

/* ---------- Render ---------- */
function renderTop(){
  const s=ST(),scr=mode==='cloud'&&C.screen,setup=!scr&&S.settings&&S.settings.setupDone;
  const cy=new Date().getFullYear(),pys=plantingsArr().flatMap(p=>[+String(p.bedDate||'').slice(0,4),+String(p.harvestEnd||'').slice(0,4)]).filter(Boolean);
  const y0=Math.min(cy-1,ui.year,...pys),y1=Math.max(cy+2,ui.year,ui.extraYear||0,pys.length?Math.max(...pys)+1:0),yrs=[];for(let y=y0;y<=y1;y++)yrs.push(y);
  let sync='<span class="sync">Gemmes i denne browser</span>';
  if(mode==='cloud'){
    if(scr)sync=C.user?`<span class="sync">${esc(C.user.email||'')}</span>`:'';
    else{
      const opts=C.gardens.map(g=>`<option value="${esc(g.id)}" ${g.id===C.gid?'selected':''}>${esc(g.name)}</option>`).join('')+'<option value="__new">+ Ny have…</option>';
      sync=`<select id="garden-switch" class="gsel" aria-label="Vælg have">${opts}</select>${C.offline?'<span class="sync warn">Offline · kun visning</span>':(C.role==='viewer'?'<span class="sync warn">Kun visning</span>':'')}`;
    }
  }
  $('#top').innerHTML=`<div class="brand">${LOGO}
    <div style="min-width:0"><div class="brand-name">Køkkenhaven</div><div class="garden-name">${esc(s.name)}</div></div></div>
    <div class="top-right">${sync}${setup?`<label class="season">Sæson <select id="season">${yrs.map(y=>`<option ${y===ui.year?'selected':''}>${y}</option>`).join('')}<option value="__more">+ Tilføj år</option></select></label>`:''}</div>`;
  if(!setup){$('#tabs').innerHTML='';return}
  const n=weekTasks().length;const cur=ui.view==='bed'?'have':ui.view==='plante'?'planter':ui.view;
  const T=[['have','Haveplan'],['opgaver','Opgaver'],['oversigt','Årsoversigt'],['planter','Planter'],['indstillinger','Indstillinger']];
  $('#tabs').innerHTML=T.map(([h,l])=>`<a href="#${h}" class="${cur===h?'on':''}">${l}${h==='opgaver'&&n?`<span class="count">${n}</span>`:''}</a>`).join('');
}
function render(){
  renderTop();
  document.body.classList.toggle('ro',mode==='cloud'&&!C.screen&&!canEdit());
  const v=$('#view');
  if(mode==='cloud'&&C.screen){v.innerHTML=viewCloud();$('#tabs').innerHTML='';return}
  if(!(S.settings&&S.settings.setupDone)&&!canEdit()){v.innerHTML='<div class="card"><h3>Haven er ikke sat op endnu</h3><p class="hint">Ejeren af haven har ikke tegnet nogen bede endnu. Kom tilbage senere.</p></div>';return}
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
  el.className=single?((ui.selMode||(ui.form&&ui.form.vars&&ui.form.paint!=null))?'selmode':''):(ui.move?'move overview':'overview');
  el.innerHTML=svgGarden(single?[{...S.beds[ui.bedPage],id:ui.bedPage}]:bedsSorted(),single);
  const ph=$('#planhint');if(ph)ph.textContent=ui.move?(lastWrapped?'Træk et bed derhen, hvor det skal stå. De andre rykker med.':'Træk bedene derhen, hvor de ligger i haven.'):lastWrapped?'Bedene er stillet op i rækker, så de fylder skærmen. Tryk på et bed for at åbne det. «Flyt bede» ændrer rækkefølgen.':'Tryk på et bed for at åbne det og plante i det.';
  const dl=$('#daylabel');
  if(dl)dl.innerHTML=`${single?'Bedet':'Haven'} d. <b>${fmtY(ui.viewDay)}</b> <span class="muted mono">· uge ${isoWeek(ui.viewDay)}</span>`;
  const lg=$('#legend');if(lg&&single){
    const ps=bedPlantings(ui.bedPage);
    lg.innerHTML=ps.length?ps.map(p=>`<button class="chip${ui.pid===p.id?' on':''}" data-act="pick" data-pid="${esc(p.id)}"><span class="sw" style="background:${famColor(p.cropId)}"></span>${esc(crop(p.cropId).name)}${varLabel(p)?` ‘${esc(varLabel(p))}’`:''} <span class="muted mono">${fmt(p.bedDate)}</span></button>`).join(''):'';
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
    const g=geom(b),act={},fut={},vmaps={},fvm=(single&&ui.form&&ui.form.vars)?varMap({vars:ui.form.vars}):null;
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
      if(a&&a.vars&&cellPx>=20){const vm=vmaps[a.id]||(vmaps[a.id]=varMap(a)),vi=vm.get(k);if(vi!==undefined)out+=`<text class="vtag" x="${x+g.cw-3*upp}" y="${y+g.ch-3*upp}" font-size="${Math.min(g.cw,g.ch)*.3}" fill="${textOn(famColor(a.cropId))}">${vi+1}</text>`}
      if(single&&ui.sel&&ui.sel.cells.has(k)){overlay+=`<rect class="sel-box" x="${x}" y="${y}" width="${g.cw}" height="${g.ch}" stroke-width="${sw*1.4}"/>`;
        if(fvm&&cellPx>=20){const vi=fvm.get(k);if(vi!==undefined)overlay+=`<text class="vtag form" x="${x+g.cw-3*upp}" y="${y+g.ch-3*upp}" font-size="${Math.min(g.cw,g.ch)*.34}">${vi+1}</text>`}}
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
   ${ps.length?`<div class="pl-list">${ps.map(p=>{const c=crop(p.cropId);return `<button class="pl-item" data-act="pick" data-pid="${esc(p.id)}"><span class="sw" style="background:${famColor(p.cropId)}"></span><span><div class="t">${esc(c.name)}${varLabel(p)?` ‘${esc(varLabel(p))}’`:''}</div><div class="s">${p.method==='forspir'?'Forspires '+fmt(p.sowDate)+' · ':''}I bedet ${fmt(p.bedDate)} · høst ${fmt(p.harvestStart)}–${fmt(p.harvestEnd)}</div></span>${rotation(p.bedId,p.cells||[],p.cropId,yearOf(p),p.id).length?'<span class="tag warn" title="Sædskifte: samme familie har stået her for nylig">Sædskifte</span>':`<span class="tag">${(p.cells||[]).length} f.</span>`}</button>`}).join('')}</div>`:`<p class="hint">Intet plantet i dette bed i ${ui.year} endnu.</p>`}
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
function newForm(){return{cropId:'',variety:'',vars:null,paint:null,method:'direkte',place:ST().places[0]||'',bedDate:'',sowDate:null,harvestStart:'',harvestEnd:''}}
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

/* ----- Sorter: inddel en plantning i flere sorter med samme datoer ----- */
function knownVars(cropId){
  const set=new Set(((ST().varNames||{})[cropId])||[]);
  plantingsArr().filter(p=>p.cropId===cropId).forEach(p=>{if(p.variety)set.add(p.variety);(p.vars||[]).forEach(v=>{if(v.name&&!/^Sort \d+$/.test(v.name))set.add(v.name)})});
  return [...set].sort((a,b)=>a.localeCompare(b,'da'));
}
function varChips(f){
  const used=new Set([f.variety,...(f.vars||[]).map(v=>v.name)].map(x=>(x||'').trim()));
  const l=knownVars(f.cropId).filter(n=>!used.has(n));
  return l.length?`<div class="var-known"><small>Brugt før:</small> ${l.map(n=>`<button class="var-chip" type="button" data-act="var-pick" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:'';
}
function varSection(f){
  if(!f.vars)return `<div class="fld"><span>Sort (valgfri)</span><input id="f-variety" value="${esc(f.variety)}" placeholder="fx Sungold">${varChips(f)}<div><button class="btn small" data-act="var-split">Inddel i flere sorter</button></div></div>`;
  const sel=ui.sel?ui.sel.cells:new Set(),cnt=i=>f.vars[i].cells.filter(k=>sel.has(k)).length;
  const un=[...sel].filter(k=>!f.vars.some(v=>v.cells.includes(k))).length;
  return `<div class="fld"><span>Sorter</span><small>Vælg en sort, og tryk eller træk hen over felterne i tegningen. Alle sorter får de samme datoer og opgaver. Tryk på den valgte sort igen for at vælge felter i stedet.</small>
   <div class="var-list">${f.vars.map((v,i)=>`<div class="var-row${f.paint===i?' on':''}"><button class="var-brush" data-act="var-brush" data-i="${i}" aria-pressed="${f.paint===i}" title="Mal denne sort i bedet">${i+1}</button><input class="var-name" data-vi="${i}" value="${esc(v.name)}" placeholder="Sort ${i+1}" aria-label="Navn på sort ${i+1}"><span class="mono var-n">${cnt(i)} f.</span><button class="btn small" data-act="var-del" data-i="${i}" aria-label="Fjern sort ${i+1}">×</button></div>`).join('')}</div>
   ${varChips(f)}
   <div class="row"><button class="btn small" data-act="var-add">+ Tilføj sort</button><button class="btn small" data-act="var-even">Fordel ligeligt</button><button class="btn small${f.paint==='x'?' on':''}" data-act="var-brush" data-i="x">Uden sort</button><button class="btn small" data-act="var-off">Kun én sort</button></div>
   ${un&&f.vars.some(v=>v.cells.length)?`<small>${un} ${plural(un,'felt','felter')} uden sort.</small>`:''}</div>`;
}
function paintAt(k){
  const f=ui.form;if(!f||!f.vars||f.paint==null)return false;
  const had=!!(ui.sel&&ui.sel.cells.has(k)),cur=f.vars.findIndex(v=>v.cells.includes(k)),target=f.paint==='x'?-1:f.paint;
  if(cur===target&&(had||target===-1))return false;
  if(target>=0&&!had){const s=new Set(ui.sel?ui.sel.cells:[]);s.add(k);ui.sel={bedId:ui.bedPage,cells:s}}
  f.vars.forEach(v=>{v.cells=v.cells.filter(x=>x!==k)});
  if(target>=0)f.vars[target].cells.push(k);
  return true;
}
function panelForm(){
  const f=ui.form,b={...S.beds[ui.bedPage],id:ui.bedPage},n=ui.sel?ui.sel.cells.size:0;
  const crops=Object.values(allCrops()).sort((a,b)=>a.name.localeCompare(b.name,'da'));
  const c=f.cropId?crop(f.cropId):null,places=ST().places||[];
  let body='';
  if(c){
    const conf=(f.bedDate&&n)?conflicts(b.id,[...ui.sel.cells],f.bedDate,f.harvestEnd,ui.editId):[];
    const rot=(f.bedDate&&n)?rotation(b.id,[...ui.sel.cells],f.cropId,+f.bedDate.slice(0,4),ui.editId):[];
    body=`${varSection(f)}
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
    ${f.method==='forspir'&&f.sowDate&&f.bedDate&&f.sowDate>f.bedDate?'<div class="warn-box">Forspiringen ligger efter udplantningen. Ret forspiringsdatoen, hvis det ikke er meningen.</div>':''}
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
function panelPlanting(){
  const p={...S.plantings[ui.pid],id:ui.pid},c=crop(p.cropId),b=S.beds[p.bedId];
  const ts=tasksFor(p);const del=ui.confirm==='pl:'+p.id;
  return `<div class="panel-head"><div><h3><span class="sw" style="display:inline-block;vertical-align:-2px;margin-right:6px;background:${famColor(p.cropId)}"></span>${esc(c.name)}${varLabel(p)?` ‘${esc(varLabel(p))}’`:''}</h3>
    <p class="hint">${(p.cells||[]).length} felter${b?` · ca. ${plantsEstimate(b,(p.cells||[]).length,c)} planter`:''}</p>${(p.vars||[]).length?`<div class="var-sum">${p.vars.map((v,i)=>`<span class="var-chip"><b>${i+1}</b>${esc(v.name)} <span class="mono">${v.cells.length} f.</span></span>`).join('')}</div>`:''}</div><button class="x" data-act="close-panel" aria-label="Luk">×</button></div>
  ${(()=>{const r=rotation(p.bedId,p.cells||[],p.cropId,yearOf(p),p.id);return r.length?`<div class="warn-box">${esc(rotationText(r,p.cropId))}</div>`:''})()}
  <div class="tasks">${ts.map(t=>taskRow(t)).join('')}</div>
  <div class="row"><button class="btn small" data-act="edit-planting">Ret</button><button class="btn small" data-act="after-planting">Plant efter denne</button>
  <button class="btn small danger${del?' armed':''}" data-act="del-planting">${del?'Bekræft sletning':'Slet'}</button></div>`;
}

/* ----- Opgaver ----- */
function viewTasks(){
  const all=allTasks().filter(t=>ui.showDone||!t.done),m=monday(TODAY);
  const late=all.filter(t=>t.d<m&&!t.done&&t.kind!=='clear');
  const groups={};all.filter(t=>t.d>=m).forEach(t=>{const k=monday(t.d);(groups[k]=groups[k]||[]).push(t)});
  const keys=Object.keys(groups).sort();
  return `<div class="page-head"><div><h2>Opgaver</h2><p class="muted">Alt der skal forspires, prikles, afhærdes, udplantes og høstes, uge for uge. Dertil dine egne opgaver.</p></div>
  <div class="row"><label class="row" style="font-size:14px"><input type="checkbox" id="showdone" ${ui.showDone?'checked':''}> Vis udførte</label><button class="btn primary" data-act="task-new">+ Ny opgave</button></div></div>
  ${ui.tf?taskForm():''}
  <div class="weeks">
  ${late.length?`<section class="week late card"><h3>Overskredet <span class="mono">${late.length} opgaver</span></h3><div class="tasks">${late.map(t=>taskRow(t)).join('')}</div></section>`:''}
  ${keys.length?keys.map(k=>`<section class="week card"><h3>${k===m?'Denne uge':'Uge '+isoWeek(k)} <span class="mono">${k===m?'uge '+isoWeek(k)+' · ':''}${fmt(k)} – ${fmt(addDays(k,6))}${D(k).getFullYear()!==D(TODAY).getFullYear()?' '+D(k).getFullYear():''}</span></h3><div class="tasks">${groups[k].map(t=>taskRow(t)).join('')}</div></section>`).join(''):'<div class="card"><p class="hint">Ingen kommende opgaver. Åbn et bed og tilføj en afgrøde, så bygger appen tidsplanen.</p></div>'}
  </div>${ownTasksCard()}`;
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
      rows+=`<div class="g-row"><div class="g-name" data-act="goto" data-pid="${esc(p.id)}" title="Vis i bedet">${esc(c.name)}${varLabel(p)?` ‘${esc(varLabel(p))}’`:''} <span class="muted mono" style="font-size:11px">${(p.cells||[]).length} f.</span></div>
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
    <div class="card form-sec"><h3>Plantet</h3>${used.length?`<div class="pl-list">${used.map(p=>`<button class="pl-item" data-act="goto" data-pid="${esc(p.id)}"><span class="sw" style="background:${col}"></span><span><div class="t">${esc(S.beds[p.bedId]?S.beds[p.bedId].name:'Slettet bed')}${varLabel(p)?` · ‘${esc(varLabel(p))}’`:''}</div><div class="s">${fmtY(p.bedDate)}</div></span><span class="tag">${(p.cells||[]).length} f.</span></button>`).join('')}</div>`:'<p class="hint">Ikke plantet nogen steder endnu.</p>'}</div>
   </aside></div>`;
}

/* ----- Indstillinger + opsætning ----- */
function settingsFields(d){
  const all=[...new Set([...PRESET_PLACES,...(d.places||[])])];
  return `<label class="fld"><span>Havens navn</span><input id="s-name" value="${esc(d.name)}"></label>
  <label class="fld"><span>Sidste frostnat (cirka)</span><input type="date" id="s-frost" value="${ui.year}-${d.lastFrost}"><small>I det meste af Danmark omkring midt i maj. Alle datoer regnes ud herfra. Ændrer du den, flytter alle opgaver, der ikke er afkrydset, med. Afkrydsede opgaver bliver stående.</small></label>
  ${frostBox(d)}
  <div class="fld"><span>Hvor forspirer du?</span><div class="places">${all.map(p=>`<label><input type="checkbox" data-place="${esc(p)}" ${(d.places||[]).includes(p)?'checked':''}>${esc(p)}</label>`).join('')}</div>
  <div class="row" style="margin-top:4px"><input id="s-newplace" placeholder="Andet sted, fx Kælder med lys" style="flex:1"><button class="btn small" data-act="add-place">Tilføj</button></div></div>`;
}

/* ----- Sidste frost ud fra de seneste års vejrdata (Open-Meteo) ----- */
function frostBox(d){
  const loc=d.location,g=ui.geo||{},f=ui.frost||{};
  const md=x=>fmt('2001-'+x);
  let res='';
  if(f.busy)res='<p class="hint">Henter vejrdata…</p>';
  else if(f.msg)res=`<p class="hint">${esc(f.msg)}</p>`;
  else if(f.rows)res=`<div class="frost-res"><p class="hint">Sidste nat med frost (≤ 0 °C) om foråret i ${esc(f.loc)}:</p>
    <div class="frost-years">${f.rows.map(r=>`<span><b>${r.y}</b> ${md(r.md)}</span>`).join('')}</div>
    <div class="row"><button class="btn small primary" data-act="frost-use" data-v="${f.avg}">Brug gennemsnit: ${md(f.avg)}</button><button class="btn small" data-act="frost-use" data-v="${f.late}">Brug den seneste: ${md(f.late)}</button></div>
    <p class="hint">Gennemsnittet er et godt bud. Den seneste dato er sikrere til frostfølsomme afgrøder. Tallene er lufttemperatur i to meters højde i et net på ca. 10-25 km, så lokalt kan det afvige lidt.</p></div>`;
  return `<div class="fld"><span>Find sidste frost ud fra vejrdata</span>
   ${loc?`<p class="hint">Placering: <b>${esc(loc.name)}</b></p>`:'<p class="hint">Vælg først, hvor haven ligger.</p>'}
   <div class="row"><input id="s-loc" value="${esc(ui.geoQ||'')}" placeholder="Søg by eller sted, fx Aarhus" style="flex:1"><button class="btn small" data-act="geo-search" ${g.busy?'disabled':''}>${g.busy?'Søger…':'Søg'}</button></div>
   ${g.msg?`<p class="hint">${esc(g.msg)}</p>`:''}${(g.list||[]).map((x,i)=>`<button class="btn small geo-hit" data-act="geo-pick" data-i="${i}">${esc(x.name)}</button>`).join('')}
   ${loc?`<div class="row"><select id="frost-years" aria-label="Antal år"><option value="3" ${ui.frostN===3?'selected':''}>Seneste 3 år</option><option value="5" ${ui.frostN!==3?'selected':''}>Seneste 5 år</option></select><button class="btn small" data-act="frost-calc" ${f.busy?'disabled':''}>Find sidste frost</button></div>`:''}
   ${res}</div>`;
}
async function fetchJSON(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw new Error('http '+r.status);return await r.json()}finally{clearTimeout(t)}}
async function geoSearch(){
  readDraft();const q=(($('#s-loc')||{}).value||'').trim();ui.geoQ=q;
  if(q.length<2){ui.geo={msg:'Skriv et stednavn.'};render();return}
  ui.geo={busy:true};render();
  try{
    const r=await fetchJSON('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(q)+'&count=5&language=da&format=json');
    const list=(r.results||[]).map(x=>({name:[x.name,x.admin1,x.country].filter(Boolean).join(', '),lat:Math.round(x.latitude*1000)/1000,lon:Math.round(x.longitude*1000)/1000}));
    ui.geo=list.length?{list}:{msg:'Fandt ingen steder med det navn.'};
  }catch(e){ui.geo={msg:'Kunne ikke søge. Tjek din internetforbindelse og prøv igen.'}}
  render();
}
async function frostCalc(){
  readDraft();const loc=ui.draft.location;if(!loc)return;
  const n=+(($('#frost-years')||{}).value)===3?3:5;ui.frostN=n;ui.frost={busy:true};render();
  const y1=new Date().getFullYear()-1,y0=y1-n+1;
  try{
    const r=await fetchJSON(`https://archive-api.open-meteo.com/v1/archive?latitude=${loc.lat}&longitude=${loc.lon}&start_date=${y0}-01-01&end_date=${y1}-06-30&daily=temperature_2m_min&timezone=auto`);
    const t=(r.daily&&r.daily.time)||[],v=(r.daily&&r.daily.temperature_2m_min)||[],last={};
    t.forEach((day,i)=>{if(day.slice(5,7)<='06'&&v[i]!=null&&v[i]<=0)last[day.slice(0,4)]=day.slice(5)});
    const rows=Object.entries(last).map(([y,md])=>({y,md})).sort((a,b)=>a.y-b.y);
    if(!rows.length){ui.frost={msg:'Der var ingen frostnætter i de år, så der kan ikke regnes et bud ud.'};render();return}
    const idx=x=>diffDays('2001-01-01','2001-'+x);
    const avg=addDays('2001-01-01',rows.reduce((a,r)=>a+idx(r.md),0)/rows.length).slice(5);
    const late=rows.reduce((m,r)=>r.md>m?r.md:m,'00-00');
    ui.frost={rows,avg,late,loc:loc.name.split(',')[0]};
  }catch(e){ui.frost={msg:'Kunne ikke hente vejrdata lige nu. Prøv igen om lidt.'}}
  render();
}
function viewSettings(){
  if(!ui.draft)ui.draft=JSON.parse(JSON.stringify(ST()));
  const w=ui.confirm==='wipe';
  return `<div class="page-head"><div><h2>Indstillinger</h2></div></div>
  <div style="display:flex;flex-direction:column;gap:16px;max-width:640px">
  ${cloudCards()}
  ${canEdit()?`<div class="card" style="display:flex;flex-direction:column;gap:14px">${settingsFields(ui.draft)}<div><button class="btn primary" data-act="save-settings">Gem indstillinger</button></div></div>`:''}
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Data</h3>
   <p class="hint">${mode==='cloud'?'Haven ligger i skyen og deles med dem, du har inviteret. Hent en sikkerhedskopi for at være på den sikre side.':'Haven gemmes i denne browser på denne enhed. Hent en sikkerhedskopi for at flytte den til en anden enhed eller for at være på den sikre side.'}</p>
   <div class="row"><button class="btn" data-act="backup">Hent sikkerhedskopi</button>${mode==='local'?'<label class="btn" for="restore-file" style="cursor:pointer">Gendan fra fil</label><input type="file" id="restore-file" accept="application/json,.json" hidden>':''}</div>
   ${ui.importData?`<div class="warn-box">Filen indeholder ${Object.keys(ui.importData.beds).length} bede og ${Object.keys(ui.importData.plantings).length} plantninger. Det erstatter haven, som den er nu.<div class="row" style="margin-top:8px"><button class="btn danger armed" data-act="restore-ok">Erstat haven</button><button class="btn" data-act="restore-cancel">Annullér</button></div></div>`:''}
   ${mode==='local'||C.role==='owner'?`<div class="row"><button class="btn" data-act="load-example">Tilføj eksempelhave</button>
   <button class="btn danger${w?' armed':''}" data-act="wipe">${w?'Bekræft: tøm haven':'Tøm hele haven'}</button></div>`:''}</div>
  <div class="card" style="display:flex;flex-direction:column;gap:4px"><h3>Om appen</h3><p class="hint">Køkkenhaven version <b class="mono" id="app-version">${VERSION}</b> · ${esc(fmtY(VERSION_DATE))}</p></div></div>`;
}

/* ----- Skyen: skærme og deling ----- */
function joinBox(){return `<div class="join-box"><label class="fld"><span>Har du fået et invitationslink?</span><input id="join-in" placeholder="Indsæt linket her" autocomplete="off" autocapitalize="off"><small>Så kommer du med i den have i stedet for at oprette en ny.</small></label><div class="row"><button class="btn primary" data-act="c-joinlink">Kom med i haven</button></div></div>`}
function viewCloud(){
  const sc=C.screen,msg=C.msg?`<p class="warn-box" role="alert">${esc(C.msg)}</p>`:'';
  const wrap=h=>`<div class="setup"><div class="card" style="display:flex;flex-direction:column;gap:14px;max-width:480px;margin:24px auto">${h}</div></div>`;
  if(sc==='loading')return `<div class="loading">Henter din have…</div>`;
  if(sc==='error')return wrap(`<h3>Noget gik galt</h3><p class="hint">${esc(C.msg||'Kunne ikke hente haven.')}</p><div class="row"><button class="btn primary" data-act="c-retry">Prøv igen</button>${C.user?'<button class="btn" data-act="c-logout">Log ud</button>':''}</div>`);
  if(sc==='login'){
    const j=C.joinInfo?`<div class="warn-box">Du er inviteret til haven «${esc(C.joinInfo.garden_name)}» (${esc(roleName(C.joinInfo.role).toLowerCase())}). Log ind for at komme med.</div>`:'';
    const su=C.signup;
    return wrap(`<h2>${su?'Opret bruger':'Log ind'}</h2>${j}
      <p class="hint">${su?'Vælg en e-mail og en kode, du kan huske. Der sendes ingen mail.':'Skriv din e-mail og kode.'}</p>
      <label class="fld"><span>E-mail</span><input id="auth-mail" type="email" autocomplete="email" value="${esc(C.mail)}" placeholder="dig@eksempel.dk"></label>
      <label class="fld"><span>Kode</span><input id="auth-pass" type="password" autocomplete="${su?'new-password':'current-password'}" placeholder="Mindst 6 tegn"></label>
      ${msg}<div class="row"><button class="btn primary" data-act="c-auth" ${C.busy?'disabled':''}>${C.busy?'Vent…':(su?'Opret bruger':'Log ind')}</button><button class="btn" data-act="c-toggle">${su?'Jeg har allerede en bruger':'Opret ny bruger'}</button></div>
      <p class="hint"><button class="btn small" data-act="c-local">Brug kun på denne enhed uden login</button></p>`);
  }
  if(sc==='nogarden'||sc==='newgarden'){
    const loc=sc==='nogarden'||true?readLocalData():null;
    return wrap(`<h2>${sc==='nogarden'?'Velkommen':'Ny have'}</h2>
      ${joinBox()}${msg&&C.joinMsg?msg:''}
      <hr class="sep"><p class="hint">${sc==='nogarden'?'Ellers kan du oprette din egen have.':'Opret en ekstra have. Du kan invitere andre bagefter.'}</p>
      <label class="fld"><span>Navn på haven</span><input id="ng-name" value="${esc(C.newName)}" placeholder="Min køkkenhave"></label>${C.joinMsg?'':msg}
      <div class="row"><button class="btn primary" data-act="c-create" ${C.busy?'disabled':''}>Opret have</button>${loc?`<button class="btn" data-act="c-import" ${C.busy?'disabled':''}>Opret med haven fra denne enhed (${Object.keys(loc.beds).length} bede)</button>`:''}${sc==='newgarden'?'<button class="btn" data-act="c-cancelnew">Annullér</button>':''}</div>
      ${sc==='nogarden'?'<p class="hint"><button class="btn small" data-act="c-logout">Log ud</button></p>':''}`);
  }
  return '';
}
function cloudCards(){
  if(mode==='local')return cloudConfigured?`<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Deling og flere brugere</h3><p class="hint">Log ind for at gemme haven i skyen, få den på flere enheder og invitere andre til at se eller ændre i den.</p><div class="row"><button class="btn primary" data-act="c-cloudlogin">Log ind</button></div></div>`:'';
  const owner=C.role==='owner',g=C.gardens.find(x=>x.id===C.gid)||{};
  const mem=C.members.map(m=>{const me=m.user_id===C.user.id,lab=esc(m.email||'Ukendt')+(me?' (dig)':'');
    if(owner&&!me)return `<div class="mrow"><span>${lab}</span><span class="row"><select data-member="${esc(m.user_id)}" aria-label="Rolle"><option value="editor" ${m.role==='editor'?'selected':''}>Kan ændre</option><option value="viewer" ${m.role==='viewer'?'selected':''}>Kun se</option></select><button class="btn small danger" data-act="c-remove" data-id="${esc(m.user_id)}">Fjern</button></span></div>`;
    return `<div class="mrow"><span>${lab}</span><span class="tag">${esc(roleName(m.role))}</span></div>`}).join('');
  const inv=C.invites.map(i=>`<div class="mrow"><span>${esc(roleName(i.role))} · udløber ${esc(String(i.expires_at).slice(0,10))}</span><span class="row"><button class="btn small" data-act="c-copy" data-token="${esc(i.token)}">Kopiér link</button><button class="btn small danger" data-act="c-revoke" data-token="${esc(i.token)}">Træk tilbage</button></span></div>`).join('');
  return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><h3>Konto</h3>
   <p class="hint">Logget ind som <b>${esc(C.user.email||'')}</b>. Du er <b>${esc(roleName(C.role).toLowerCase())}</b> i «${esc(g.name||'')}».</p>
   <div class="row"><button class="btn" data-act="c-logout">Log ud</button>${owner?'':'<button class="btn danger'+(ui.confirm==='leave'?' armed':'')+'" data-act="c-leave">'+(ui.confirm==='leave'?'Bekræft: forlad haven':'Forlad haven')+'</button>'}</div></div>
  <div class="card" style="display:flex;flex-direction:column;gap:12px"><h3>Deling</h3>
   ${C.offline?'<p class="hint">Du er offline. Deling kan ses, når du har net igen.</p>':`<div class="mlist">${mem||'<p class="hint">Henter…</p>'}</div>
   ${owner?`<h3 style="margin-top:6px">Inviter</h3><p class="hint">Opret et link og send det til personen. Vedkommende logger ind med sin mail og kommer ind i haven.</p>
   <div class="row"><select id="inv-role" aria-label="Rolle for den inviterede"><option value="editor">Kan ændre</option><option value="viewer">Kun se</option></select><button class="btn primary" data-act="c-invite">Opret invitationslink</button></div>
   ${ui.inviteMsg?`<p class="hint">${esc(ui.inviteMsg)}</p>`:''}${inv?`<div class="mlist">${inv}</div>`:''}
   <div class="row" style="margin-top:6px"><button class="btn danger${ui.confirm==='delgarden'?' armed':''}" data-act="c-delgarden">${ui.confirm==='delgarden'?'Bekræft: slet haven for alle':'Slet haven helt'}</button></div>`:''}`}</div>`;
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
const WRITE_ACTS=new Set(['var-pick','var-split','var-add','var-del','var-brush','var-even','var-off','task-new','task-edit','task-save','task-del','tf-addstep','tf-delstep','add-bed','start-add','pick-crop','choose-crop','edit-planting','after-planting','del-planting','save-planting','save-bed','del-bed','add-place','save-settings','setup-next','setup-back','setup-add-bed','setup-del-bed','setup-done','load-example','wipe','restore-ok','crop-save','crop-reset','crop-del','crop-add','toggle-move','sel-all','sel-rot','sel-free','sel-clear']);
{const st=document.createElement('style');st.textContent=[...WRITE_ACTS].map(a=>`body.ro [data-act="${a}"]`).join(',')+',body.ro .selbtn,body.ro label[for=restore-file]{display:none!important}body.ro [data-task],body.ro [data-ctask]{pointer-events:none;opacity:.6}';document.head.appendChild(st)}
async function copyLink(tok){const url=location.origin+location.pathname+'#join-'+tok;try{await navigator.clipboard.writeText(url);toast('Invitationslinket er kopieret')}catch(e){ui.inviteMsg=url;render()}}
function placeBed(w,h){
  const bs=bedsSorted();if(!bs.length)return{x:0,y:0};
  const right=Math.max(...bs.map(b=>b.x+b.w)),top=Math.min(...bs.map(b=>b.y));
  if(right+60+w<=1400)return{x:right+60,y:top};
  return{x:Math.min(...bs.map(b=>b.x)),y:Math.max(...bs.map(b=>b.y+b.h))+80};
}

/* Når sidste frost ændres: opgaver, der ikke er afkrydset, flytter med. Afkrydsede opgaver bliver stående. */
const SHIFT_ORDER=['sow','prikle','harden','plant','thin','harvest','clear'];
async function shiftPlantings(dl){
  if(!dl)return 0;
  let moved=0;const jobs=[];
  for(const [id,p] of Object.entries(S.plantings)){
    const before=tasksFor({...p,id}),dn=p.done||{},q={...p},od={...(p.od||{})};
    const has=new Set(before.map(t=>t.k)),old={};before.forEach(t=>old[t.k]=t.d);
    /* Bliver stående: det, der er afkrydset, det, der ligger før noget afkrydset, og det, der følger efter en klaret såning eller udplantning */
    const fz=new Set();
    SHIFT_ORDER.forEach((k,i)=>{if(dn[k]||SHIFT_ORDER.slice(i+1).some(x=>dn[x]))fz.add(k)});
    if(dn.sow)fz.add('prikle');
    if(dn.plant)['thin','harvest','clear'].forEach(k=>fz.add(k));
    const mv=(k,d)=>fz.has(k)?d:addDays(d,dl);
    if(p.sowDate)q.sowDate=mv('sow',p.sowDate);
    q.bedDate=mv('plant',p.bedDate);
    q.harvestStart=mv('harvest',p.harvestStart);
    q.harvestEnd=mv('clear',p.harvestEnd);
    const ov=(k,derived)=>{if(!has.has(k)){delete od[k];return}const want=mv(k,old[k]);if(want!==derived)od[k]=want;else delete od[k]};
    ov('prikle',q.sowDate?addDays(q.sowDate,14):'');
    ov('harden',addDays(q.bedDate,-7));
    ov('thin',addDays(q.bedDate,21));
    if(Object.keys(od).length)q.od=od;else delete q.od;
    const after=tasksFor({...q,id});
    const n=after.filter(t=>old[t.k]!==t.d).length;
    if(n){moved+=n;jobs.push([id,q])}
  }
  for(let i=0;i<jobs.length;i+=10)await Promise.all(jobs.slice(i,i+10).map(([id,q])=>put('plantings',id,q,true)));
  return moved;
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
  if(!['del-planting','del-bed','wipe','crop-del','task-del'].includes(act))ui.confirm=null;
  if(WRITE_ACTS.has(act)&&!canEdit()){toast(roMsg());return}
  switch(act){
    case 'c-auth':await doAuth(!!C.signup);break;
    case 'c-toggle':{const m=$('#auth-mail');if(m)C.mail=m.value;C.signup=!C.signup;C.msg='';render();break}
    case 'c-local':lsSet('kh-mode','local');location.reload();break;
    case 'c-cloudlogin':lsDel('kh-mode');location.reload();break;
    case 'c-retry':location.reload();break;
    case 'c-logout':{try{await sb.auth.signOut()}catch(e){}resetCloud();C.screen='login';await loadJoinInfo();render();break}
    case 'c-joinlink':{const v=(($('#join-in')||{}).value||'').trim();const m=v.match(/join-([A-Za-z0-9_-]+)/),tok=m?m[1]:v.replace(/[^A-Za-z0-9_-]/g,'');
      if(!tok){C.joinMsg=true;C.msg='Indsæt invitationslinket først.';render();break}
      C.joinMsg=false;C.msg='';lsSet('kh-join',tok);await afterLogin();ui.view='have';if(location.hash!=='#have')location.hash='#have';render();break}
    case 'c-create':{const i=$('#ng-name');C.newName=i?i.value:'';await createGarden(C.newName,false);break}
    case 'c-import':{const i=$('#ng-name');C.newName=i?i.value:'';await createGarden(C.newName,true);break}
    case 'c-cancelnew':C.screen='';C.msg='';render();break;
    case 'c-invite':{const role=$('#inv-role').value;
      const r=await sb.from('invites').insert({garden_id:C.gid,role}).select('token').single();
      if(r.error){toast('Kunne ikke oprette invitation: '+errText(r.error));break}
      ui.inviteMsg='';await refreshSharing();render();await copyLink(r.data.token);break}
    case 'c-copy':await copyLink(t.dataset.token);break;
    case 'c-revoke':{const r=await sb.from('invites').update({revoked:true}).eq('token',t.dataset.token);if(r.error)toast(errText(r.error));await refreshSharing();render();break}
    case 'c-remove':{const r=await sb.from('garden_members').delete().eq('garden_id',C.gid).eq('user_id',t.dataset.id);if(r.error)toast(errText(r.error));await refreshSharing();render();break}
    case 'c-leave':if(ui.confirm==='leave'){ui.confirm=null;const r=await sb.from('garden_members').delete().eq('garden_id',C.gid).eq('user_id',C.user.id);if(r.error){toast(errText(r.error));break}lsDel('kh-garden');await afterLogin();ui.view='have';location.hash='#have'}else{ui.confirm='leave';render()}break;
    case 'c-delgarden':if(ui.confirm==='delgarden'){ui.confirm=null;const r=await sb.from('gardens').delete().eq('id',C.gid);if(r.error){toast(errText(r.error));break}lsDel('kh-garden');lsDel('kh-cache-'+C.gid);await afterLogin();ui.view='have';location.hash='#have';toast('Haven er slettet')}else{ui.confirm='delgarden';render()}break;
    case 'var-pick':{const f=ui.form;if(!f)break;const n=t.dataset.n;
      if(!f.vars)f.variety=n;else{const e=f.vars.find(v=>!(v.name||'').trim());if(e)e.name=n;else f.vars.push({name:n,cells:[]})}
      renderPlan();renderPanel();break}
    case 'var-split':{const f=ui.form;if(!f)break;f.vars=[{name:f.variety||'',cells:ui.sel?[...ui.sel.cells]:[]},{name:'',cells:[]}];f.variety='';f.paint=1;renderPlan();renderPanel();break}
    case 'var-add':{const f=ui.form;if(!f||!f.vars)break;f.vars.push({name:'',cells:[]});f.paint=f.vars.length-1;renderPlan();renderPanel();{const i=document.querySelector('.var-row:last-child .var-name');if(i&&!matchMedia('(pointer:coarse)').matches)i.focus()}break}
    case 'var-del':{const f=ui.form;if(!f||!f.vars)break;const i=+t.dataset.i;f.vars.splice(i,1);if(!f.vars.length){f.vars=null;f.paint=null}else if(f.paint==='x'){}else if(f.paint===i)f.paint=null;else if(typeof f.paint==='number'&&f.paint>i)f.paint--;renderPlan();renderPanel();break}
    case 'var-brush':{const f=ui.form;if(!f||!f.vars)break;const v=t.dataset.i==='x'?'x':+t.dataset.i;f.paint=f.paint===v?null:v;renderPlan();renderPanel();break}
    case 'var-even':{const f=ui.form;if(!f||!f.vars||!ui.sel)break;
      const cells=[...ui.sel.cells].sort((a,b)=>{const[ac,ar]=a.split(':').map(Number),[bc,br]=b.split(':').map(Number);return ar-br||ac-bc});
      if(!cells.length){toast('Vælg først felter i bedet');break}
      const n=f.vars.length,base=Math.floor(cells.length/n),extra=cells.length%n;let at=0;
      f.vars.forEach((v,i)=>{const m=base+(i<extra?1:0);v.cells=cells.slice(at,at+m);at+=m});renderPlan();renderPanel();break}
    case 'var-off':{const f=ui.form;if(!f||!f.vars)break;f.variety=(f.vars.find(v=>v.name&&v.name.trim())||{name:''}).name.trim();f.vars=null;f.paint=null;renderPlan();renderPanel();break}
    case 'task-new':ui.tf=newTaskForm();render();{const el=$('#taskform');if(el)el.scrollIntoView({block:'start',behavior:'smooth'})}break;
    case 'task-edit':if(!S.tasks[t.dataset.id])break;ui.tf=taskToForm(t.dataset.id);render();{const el=$('#taskform');if(el)el.scrollIntoView({block:'start',behavior:'smooth'})}break;
    case 'task-cancel':ui.tf=null;ui.confirm=null;render();break;
    case 'tf-addstep':readTF();ui.tf.steps.push({title:'',after:ui.tf.steps.length?7:0});render();break;
    case 'tf-delstep':readTF();ui.tf.steps.splice(+t.dataset.i,1);render();break;
    case 'task-save':{
      const f=readTF();if(!f)break;
      const title=(f.title||'').trim();if(!title){toast('Skriv, hvad opgaven hedder');break}
      if(!/^\d{4}-\d{2}-\d{2}$/.test(f.date||'')){toast('Vælg en dato');break}
      let steps=[];
      if(f.type==='group'){steps=(f.steps||[]).map(x=>({title:(x.title||'').trim(),after:x.after||0})).filter(x=>x.title);if(steps.length<2){toast('En gruppe skal have mindst to opgaver');break}}
      if(f.rep&&f.until&&f.until<f.date){toast('Slutdatoen ligger før startdatoen');break}
      const old=f.id?S.tasks[f.id]:null,id=f.id||uid();
      const data={type:f.type,title,note:(f.note||'').trim(),date:f.date,repeat:f.rep?{n:f.n||1,unit:f.unit}:null,until:f.rep?f.until:'',done:(old&&old.done)||{},created:(old&&old.created)||Date.now()};
      if(f.type==='group')data.steps=steps;
      ui.tf=null;await put('tasks',id,data);toast(old?'Opgave gemt':'Opgave tilføjet');break}
    case 'task-del':{const f=ui.tf;if(!f||!f.id)break;if(ui.confirm==='task:'+f.id){ui.confirm=null;ui.tf=null;await del('tasks',f.id);toast('Opgave slettet')}else{ui.confirm='task:'+f.id;render()}break}
    case 'geo-search':await geoSearch();break;
    case 'geo-pick':{readDraft();const x=(ui.geo&&ui.geo.list||[])[+t.dataset.i];if(x){ui.draft.location=x;ui.geo=null;ui.frost=null}render();break}
    case 'frost-calc':await frostCalc();break;
    case 'frost-use':{readDraft();ui.draft.lastFrost=t.dataset.v;render();toast('Sidste frost er sat til '+fmt('2001-'+t.dataset.v)+'. Husk at gemme.');break}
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
      let vars=null;if(f.vars){vars=f.vars.map((v,i)=>({name:(v.name||'').trim()||`Sort ${i+1}`,cells:v.cells.filter(k=>sel.cells.has(k))})).filter(v=>v.cells.length);if(!vars.length)vars=null}
      const data={bedId:ui.bedPage,cells:[...sel.cells],cropId:f.cropId,variety:vars?'':(f.variety||''),method:f.method,place:f.method==='forspir'?f.place:'',sowDate:f.method==='forspir'?f.sowDate:null,bedDate:f.bedDate,harvestStart:f.harvestStart,harvestEnd:f.harvestEnd<f.harvestStart?f.harvestStart:f.harvestEnd,done:(old&&old.done)||{},created:(old&&old.created)||Date.now()};
      if(vars)data.vars=vars;if(old&&old.od)data.od=old.od;
      ui.lastCrop=f.cropId;ui.form=null;ui.sel=null;ui.editId=null;ui.pid=id;
      if(!(data.bedDate<=ui.viewDay&&ui.viewDay<=data.harvestEnd)&&data.bedDate.startsWith(String(ui.year)))ui.viewDay=data.bedDate;
      {const names=vars?vars.map(v=>v.name).filter(n=>!/^Sort \d+$/.test(n)):(data.variety?[data.variety]:[]);
       const vn={...(ST().varNames||{})},cur=new Set(vn[data.cropId]||[]);names.forEach(n=>cur.add(n));
       if(names.length&&cur.size!==(vn[data.cropId]||[]).length){vn[data.cropId]=[...cur];await put('settings',null,{...ST(),varNames:vn},true)}}
      await put('plantings',id,data);toast(old?'Plantning opdateret':'Plantning gemt');break}
    case 'edit-planting':{const p=S.plantings[ui.pid];ui.editId=ui.pid;ui.sel={bedId:p.bedId,cells:new Set(p.cells||[])};ui.form={cropId:p.cropId,variety:p.variety||'',vars:p.vars?p.vars.map(v=>({name:v.name,cells:[...v.cells]})):null,paint:null,method:p.method,place:p.place||'',bedDate:p.bedDate,sowDate:p.sowDate,harvestStart:p.harvestStart,harvestEnd:p.harvestEnd};renderPlan();renderPanel();break}
    case 'after-planting':{const p=S.plantings[ui.pid];startForm(p.cells,addDays(p.harvestEnd,1));render();break}
    case 'del-planting':if(ui.confirm==='pl:'+ui.pid){const id=ui.pid;ui.pid=null;ui.confirm=null;await del('plantings',id);toast('Plantning slettet')}else{ui.confirm='pl:'+ui.pid;renderPanel()}break;
    case 'save-bed':{const id=ui.bedPage,b=S.beds[id],kind=$('#b-kind').value;ui.bedSetOpen=true;
      await put('beds',id,{...b,name:$('#b-name').value.trim()||b.name,w:Math.max(20,Math.round(num($('#b-w').value))),h:Math.max(20,Math.round(num($('#b-h').value))),kind,gh:kind==='drivhus',cell:num($('#b-cell').value)||30});toast('Bed gemt');break}
    case 'del-bed':{const id=ui.bedPage;ui.bedSetOpen=true;if(ui.confirm==='bed:'+id){ui.confirm=null;for(const p of plantingsArr().filter(p=>p.bedId===id))await del('plantings',p.id,true);await del('beds',id,true);location.hash='#have';toast('Bed slettet')}else{ui.confirm='bed:'+id;renderPanel()}break}
    case 'add-place':{const i=$('#s-newplace'),v=i.value.trim();if(!v)return;readDraft();ui.draft.places=[...new Set([...(ui.draft.places||[]),v])];render();break}
    case 'save-settings':{const d=readDraft(),oldF=ST().lastFrost;await put('settings',null,{...d,varNames:ST().varNames||d.varNames,setupDone:true});ui.draft=null;ui.geo=ui.frost=null;
      let moved=0;if(oldF&&d.lastFrost&&oldF!==d.lastFrost)moved=await shiftPlantings(diffDays('2001-'+oldF,'2001-'+d.lastFrost));
      render();toast(moved?`Indstillinger gemt. ${moved} ${plural(moved,'opgave','opgaver')} der ikke var udført, er flyttet.`:'Indstillinger gemt');break}
    case 'setup-next':{const d=readDraft();if(!d.places||!d.places.length)d.places=['Vindueskarm'];ui.setupStep=2;await put('settings',null,{...d,setupDone:false});break}
    case 'setup-back':ui.setupStep=1;ui.draft=JSON.parse(JSON.stringify(ST()));render();break;
    case 'setup-add-bed':{const n=$('#nb-name').value.trim()||('Bed '+(bedsSorted().length+1));await addBed(n,Math.max(20,Math.round(num($('#nb-w').value)||120)),Math.max(20,Math.round(num($('#nb-h').value)||300)),$('#nb-kind').value);render();break}
    case 'setup-del-bed':await del('beds',t.dataset.id);break;
    case 'setup-done':{await put('settings',null,{...ST(),setupDone:true},true);ui.draft=null;ui.view='have';if(location.hash!=='#have')location.hash='#have';render();break}
    case 'load-example':await loadExample();break;
    case 'backup':{try{const b=new Blob([backupJSON()],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='koekkenhaven-'+TODAY+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Sikkerhedskopi hentet')}catch(e){toast('Kunne ikke lave sikkerhedskopi')}break}
    case 'restore-ok':{const d=ui.importData;ui.importData=null;if(!d)break;S.settings=d.settings;S.beds=d.beds;S.plantings=d.plantings;S.crops=d.crops;S.tasks=d.tasks||{};saveLocal();ui.draft=null;ui.pid=null;ui.form=null;ui.sel=null;render();toast('Haven er gendannet');break}
    case 'restore-cancel':ui.importData=null;render();break;
    case 'wipe':if(ui.confirm==='wipe'){ui.confirm=null;for(const id of Object.keys(S.tasks))await del('tasks',id,true);for(const id of Object.keys(S.plantings))await del('plantings',id,true);for(const id of Object.keys(S.beds))await del('beds',id,true);for(const id of Object.keys(S.crops))await del('crops',id,true);await del('settings',null,true);ui.draft=null;ui.setupStep=1;ui.pid=ui.form=ui.sel=null;render();toast('Haven er slettet')}else{ui.confirm='wipe';render()}break;
    case 'crop-save':{readCropForm();const c={...ui.cropDraft};c.name=(c.name||'').trim()||crop(c.id).name;c.abbr=(c.abbr||'').trim()||c.name.slice(0,2);ui.cropDraft=null;await put('crops',c.id,c);toast(c.name+' gemt');break}
    case 'crop-reset':{const id=ui.cropPage;ui.cropDraft=null;await del('crops',id);toast('Nulstillet til standard');break}
    case 'crop-del':{const id=ui.cropPage;if(ui.confirm==='crop:'+id){ui.confirm=null;ui.cropDraft=null;await del('crops',id,true);location.hash='#planter';toast('Afgrøde slettet')}else{ui.confirm='crop:'+id;render()}break}
    case 'crop-add':{const id='egen-'+uid();await put('crops',id,{id,name:'Ny afgrøde',abbr:'Ny',fam:'oth',method:'direkte',sowW:4,out:0,gh:-3,days:60,harvW:4,spacing:25,tender:false,prikle:false,thin:false},true);ui.cropDraft=null;location.hash='#plante-'+id;break}
  }
});

document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.name==='tf-type'&&ui.tf){readTF();ui.tf.type=t.value;if(t.value==='group'&&ui.tf.steps.length<2)ui.tf.steps=[{title:'',after:0},{title:'',after:7}];render();return}
  if(t.id==='tf-rep'&&ui.tf){readTF();render();return}
  if(t.closest&&t.closest('#taskform')){readTF();return}
  if(t.dataset.ctask){const[id,key]=t.dataset.ctask.split('~'),k=S.tasks[id];if(!k)return;const done={...(k.done||{})};
    if(t.checked)done[key]=true;else{delete done[key];if(key.includes(':')){const[o,st]=key.split(':');for(const kk of Object.keys(done))if(kk.startsWith(o+':')&&+kk.split(':')[1]>+st)delete done[kk]}}
    await put('tasks',id,{...k,done});return}
  if(t.id==='garden-switch'){await switchGarden(t.value);return}
  if(t.dataset.member){const r=await sb.from('garden_members').update({role:t.value}).eq('garden_id',C.gid).eq('user_id',t.dataset.member);if(r.error)toast(errText(r.error));await refreshSharing();render();return}
  if(t.id==='season'){if(t.value==='__more'){ui.extraYear=Math.max(ui.year,ui.extraYear||0,new Date().getFullYear()+2)+1;ui.year=ui.extraYear}else ui.year=+t.value;ui.viewDay=defaultViewDay(ui.year);ui.form=null;ui.sel=null;render();return}
  if(t.id==='restore-file'){const f=t.files&&t.files[0];if(!f)return;try{ui.importData=parseBackup(await f.text())}catch(err){ui.importData=null;toast(err.message||'Kunne ikke læse filen')}t.value='';render();return}
  if(t.dataset.task){const[pid,k]=t.dataset.task.split('|');const p=S.plantings[pid];if(!p)return;await put('plantings',pid,{...p,done:{...(p.done||{}),[k]:t.checked}});return}
  if(t.id==='showdone'){ui.showDone=t.checked;render();return}
  if(t.dataset.place!==undefined&&ui.draft){readDraft();const s=new Set(ui.draft.places||[]);t.checked?s.add(t.dataset.place):s.delete(t.dataset.place);ui.draft.places=[...s];return}
  if(t.dataset.cf!==undefined||t.name==='cf-method'){readCropForm();if(t.dataset.cf!=='name'&&t.dataset.cf!=='abbr'){const y=window.scrollY;render();window.scrollTo(0,y)}return}
  const f=ui.form;if(!f)return;
  if(t.name==='f-method'){f.method=t.value;const c=crop(f.cropId);f.sowDate=f.method==='forspir'?addDays(f.bedDate,-(c.sowW||4)*7):null;if(f.method==='forspir'&&!f.place)f.place=ST().places[0]||'';renderPanel();return}
  /* Datoerne hænger sammen fremad: forspiring -> udplantning -> høst fra -> bedet ledigt.
     Ændrer du en dato, rykker alle de senere med lige mange dage. De tidligere ændres aldrig. */
  if(t.id==='f-sow'&&t.value){const old=f.sowDate;f.sowDate=t.value;
    if(old&&f.bedDate){const dl=diffDays(old,t.value);f.bedDate=addDays(f.bedDate,dl);f.harvestStart=addDays(f.harvestStart,dl);f.harvestEnd=addDays(f.harvestEnd,dl)}
    else{const c=crop(f.cropId);f.bedDate=addDays(f.sowDate,(c.sowW||4)*7);Object.assign(f,harvestFor(c,f.bedDate))}
    renderPanel();return}
  if(t.id==='f-bed'&&t.value){const old=f.bedDate;f.bedDate=t.value;
    if(old&&f.harvestStart){const dl=diffDays(old,t.value);f.harvestStart=addDays(f.harvestStart,dl);f.harvestEnd=addDays(f.harvestEnd,dl)}
    else Object.assign(f,harvestFor(crop(f.cropId),f.bedDate));
    renderPanel();return}
  if(t.id==='f-hs'&&t.value){const old=f.harvestStart;f.harvestStart=t.value;if(old&&f.harvestEnd)f.harvestEnd=addDays(f.harvestEnd,diffDays(old,t.value));if(f.harvestEnd<f.harvestStart)f.harvestEnd=f.harvestStart;renderPanel();return}
  if(t.id==='f-he'&&t.value){f.harvestEnd=t.value;renderPanel();return}
  if(t.id==='f-place'){f.place=t.value;return}
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='day'){ui.viewDay=addDays(`${ui.year}-01-01`,+t.value);renderPlan();return}
  if(t.id==='f-variety'&&ui.form)ui.form.variety=t.value;
  if(t.classList&&t.classList.contains('var-name')&&ui.form&&ui.form.vars){ui.form.vars[+t.dataset.vi].name=t.value;return}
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
  if(ui.form&&ui.form.vars&&ui.form.paint!=null){drag={type:'paint'};if(paintAt(cell.dataset.cell))renderPlan();e.preventDefault();return}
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
  if(drag.type==='paint'){if(paintAt(cell.dataset.cell))renderPlan();return}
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
  if(d.type==='paint'){renderPlan();renderPanel();return}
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
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const id=e.target&&e.target.id;if(id==='s-loc')geoSearch();else if(id==='auth-mail'||id==='auth-pass')doAuth(!!C.signup);else if(id==='ng-name'){C.newName=e.target.value;createGarden(C.newName,false)}});

async function init(){
  purgeTodoist();
  const h0=location.hash.startsWith('#join-')?location.hash.slice(6):null;
  if(h0&&cloudConfigured){lsSet('kh-join',h0);lsDel('kh-mode');try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}ui.view='have'}
  if(!cloudConfigured||lsGet('kh-mode')==='local'){mode='local';loadLocal();render();return}
  mode='cloud';C.screen='loading';render();
  try{
    if(!window.supabase)await loadScript(SB_SRC);
    sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  }catch(e){
    const last=JSON.parse(lsGet('kh-last')||'null');
    if(last&&lsGet('kh-cache-'+last.gid)){
      const j=JSON.parse(lsGet('kh-cache-'+last.gid));
      C.user={id:last.uid,email:last.email};C.gardens=[{id:last.gid,name:j.name||'Min have',role:j.role||'viewer'}];
      Object.assign(S,emptyS(),j.S);C.gid=last.gid;C.role=j.role;C.offline=true;C.screen='';render();toast('Ingen forbindelse. Viser det, der sidst blev hentet.');return;
    }
    C.screen='error';C.msg='Kunne ikke starte login. Tjek din internetforbindelse.';render();return;
  }
  sb.auth.onAuthStateChange((ev,sess)=>{
    if(ev==='SIGNED_OUT'){resetCloud();render();return}
    if(sess&&sess.user&&(!C.user||C.user.id!==sess.user.id))setTimeout(()=>onSignedIn(sess.user),0);
  });
  let sess=null;
  try{const r=await sb.auth.getSession();sess=r.data&&r.data.session}catch(e){}
  if(sess){await onSignedIn(sess.user)}
  else{C.screen='login';await loadJoinInfo();render()}
}

/* ---------- Routing ---------- */
function route(){
  const h=location.hash.slice(1);ui.confirm=null;ui.inviteMsg='';
  if(h.startsWith('join-')&&cloudConfigured){handleJoin(h.slice(5));return}
  if(h.startsWith('bed-')){const id=h.slice(4);if(ui.bedPage!==id){ui.form=null;ui.sel=null;ui.editId=null;ui.pid=null;ui.bedSetOpen=false}ui.bedPage=id;ui.view='bed';ui.move=false}
  else if(h.startsWith('plante-')){const id=h.slice(7);if(ui.cropPage!==id)ui.cropDraft=null;ui.cropPage=id;ui.view='plante'}
  else ui.view=['have','opgaver','oversigt','planter','indstillinger'].includes(h)?h:'have';
  if(ui.view!=='opgaver'){ui.tf=null}
  if(ui.view!=='indstillinger'&&S.settings&&S.settings.setupDone){ui.draft=null;ui.geo=ui.frost=null}
  render();window.scrollTo(0,0);
  if(ui.view==='indstillinger'&&mode==='cloud'&&C.gid)refreshSharing().then(render).catch(()=>{});
}
window.addEventListener('hashchange',route);
let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(ui.view==='have'||ui.view==='bed')renderPlan()},150)});
(function(){const h=location.hash.slice(1);if(h.startsWith('bed-')){ui.view='bed';ui.bedPage=h.slice(4)}else if(h.startsWith('plante-')){ui.view='plante';ui.cropPage=h.slice(7)}else ui.view=['have','opgaver','oversigt','planter','indstillinger'].includes(h)?h:'have'})();
init();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
})();
