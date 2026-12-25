const $=s=>document.querySelector(s),main=$('#main');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- saved state ---------- */
// S is course progress; C holds client cards. Both live in this browser and, when signed in, in the person's private documents.
let S={lang:0,done:{},qz:{},kit:{},crit:{},prac:{},log:[],last:'',u:0},C={},gone=[],mode='local';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
S={...S,...read('oppanai1',{})};C=read('oppanai1c',{});gone=read('oppanai1x',[]);
const keep=()=>{try{localStorage.setItem('oppanai1',JSON.stringify(S));localStorage.setItem('oppanai1c',JSON.stringify(C));localStorage.setItem('oppanai1x',JSON.stringify(gone));return true}catch{return false}};
let col=null;const timers={},busy={};
const plain=o=>JSON.parse(JSON.stringify(o));
function push(id){if(!col)return;clearTimeout(timers[id]);timers[id]=setTimeout(async()=>{
  if(busy[id])return push(id);busy[id]=1;
  try{if(id==='progress')await col.doc('progress').set(plain({kind:'progress',...S}));
   else if(C[id]){const u=C[id].u;await col.doc(id).set(plain({kind:'client',...C[id]}));if(C[id]){C[id].syn=u;keep()}}
   else{await col.doc(id).delete();gone=gone.filter(x=>x!==id);keep()}}
  catch(e){mode='local';note()}finally{busy[id]=0}},700)}
const save=()=>{S.u=Date.now();keep();push('progress')};
const saveC=c=>{c.u=Date.now();const ok=keep();push(c.id);flash(ok)};
async function connect(){
 const use=window.claude?.use;if(!use)return;
 try{const [db,user]=await Promise.all([use('db'),use('user')]);if(!db||!user)return;
  const me=await user.id();if(!me)return;col=db.collection('data/users/'+me);
  col.onSnapshot(snap=>{if(snap.metadata?.fromCache)return;mode='sync';let ch=false;const seen=new Set();
   for(const d of snap.docs){if(!d.exists)continue;const v=plain(d.data()),{kind,...r}=v;seen.add(d.id);
    if(kind==='progress'){if((r.u||0)>(S.u||0)){r.done={...(S.u?{}:S.done),...r.done};S={...S,...r};ch=true}}
    else if(kind==='client'&&!gone.includes(d.id)){if(!C[d.id]||(r.u||0)>(C[d.id].u||0)){C[d.id]={...r,syn:r.u};ch=true}}}
   for(const id in C)if(!seen.has(id)){if(C[id].syn&&C[id].syn===C[id].u){delete C[id];ch=true}else push(id)}else{const d=snap.docs.find(x=>x.id===id);if((C[id].u||0)>(d.data().u||0))push(id)}
   gone.forEach(push);if(!seen.has('progress')&&S.u)push('progress');keep();
   const f=document.activeElement;if(ch&&!P&&!(f&&main.contains(f)&&/INPUT|TEXTAREA|SELECT/.test(f.tagName)))render(true);else note()},()=>{mode='local';note()})
 }catch{mode='local'}}
/* ---------- words ---------- */
// a word joiner keeps Tamil case endings on the same line as the English word they belong to
const glue=x=>x.replace(/([A-Za-z0-9)])-(?=[\u0B80-\u0BFF])/g,'$1-\u2060');
const t=(a,b)=>S.lang?b:glue(a),T=p=>esc(S.lang?p[1]:glue(p[0])),by=id=>L.find(l=>l.id===id);
const mins=n=>t(`${n} நிமிடம்`,`${n} min`),tot=l=>l.s.reduce((a,s)=>a+s.n,0),clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const day=(d,o={day:'numeric',month:'short',year:'numeric'})=>{const x=new Date(d);return isNaN(x)?'':x.toLocaleDateString(t('ta-IN','en-IN'),o)};
const I={home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',learn:'<path d="M12 6C9.500 4.500 6.500 4 3 4.300V19c3.500-.3 6.500.2 9 1.700 2.500-1.500 5.500-2 9-1.700V4.300C17.500 4 14.500 4.500 12 6zM12 6v14.700"/>',clients:'<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>',kit:'<path d="M3.500 9h17v11h-17zM8.500 9V5.500h7V9M3.500 14h17M12 12.500v3"/>',library:'<path d="M3.500 5h17v14h-17z"/><path d="M10 9l5 3-5 3z"/>',ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',no:'<path d="M6 6l12 12M18 6L6 18"/>',back:'<path d="M14.500 5.500L8 12l6.500 6.500"/>',play:'<path d="M7 4.500l13 7.500-13 7.500z"/>',warn:'<path d="M12 4L2.500 20h19zM12 10v4.500M12 17.300v.2"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const ALT={kit:['மேசையில் விரித்த palettes, brushes, powder','Palettes, brushes and powder laid out on a table'],prep:['கன்னத்தில் cream பரப்பும் விரல்கள்','Fingers spreading cream on a cheek'],base:['Palette-ல் brush-ஆல் நிறம் எடுக்கும் கை','A hand picking up colour from a palette with a brush'],eyes:['மேல் இமை முடிகளில் mascara','Mascara wand at the upper lashes'],lips:['Red lipstick','Red lipstick'],last:['Loose powder டப்பா','A pot of loose powder'],finish:['விளக்குகள் பொருத்திய கண்ணாடியும் camera-வும்','A mirror with bulbs and a camera in front of it'],bridal:['மருதாணி இட்ட மணப்பெண் கைகள்','Hands with bridal mehndi and gold bangles'],brushes:['Brush roll-ல் ஐந்து brushes','Five brushes in a brush roll']};
const DEMO={base:'#c68f63',blush:'#b8434a',lid:'#c9962f',outer:'#4a2118',liner:1,lash:1,lip:'#8e1b2e',brow:'#1f1410',pottu:'#8e1b2e'};
const pic=(k,lazy)=>k==='chart'?`<div class="paper">${sheet()}</div>`:`<img src="img/${k}.jpg" alt="${T(ALT[k])}" ${lazy?'loading="lazy"':''}>`;
const sheet=()=>`<svg viewBox="0 0 640 480" role="img" aria-label="${t('நிறங்களும் குறிப்புகளும் உள்ள face chart','A face chart with colours and notes')}"><g transform="translate(18 -18)">${chart(DEMO)}</g>${['base','blush','lid','outer','lip'].map((k,i)=>`<circle cx="456" cy="${92+i*74}" r="21" fill="${DEMO[k]}"/><path d="M494 ${84+i*74}H${[604,588,612,580,600][i]}M494 ${101+i*74}H${[566,600,560,596,572][i]}" stroke="#b9b1b6" stroke-width="3" stroke-linecap="round"/>`).join('')}</svg>`;
const face=(c,lab)=>`<svg viewBox="${FULL}" role="img" aria-label="${esc(lab)}">${chart(c)}</svg>`;
/* ---------- course status ---------- */
const nDone=ls=>ls.filter(l=>S.done[l.id]).length;
const cur=()=>{const a=by(S.last);return a&&!S.done[a.id]?a:L.find(l=>!S.done[l.id])||null};
const stat=l=>S.done[l.id]?`<span class="st on">${ic('ok')}</span>`:`<span class="st ${S.prac[l.id]||S.last===l.id?'half':''}"></span>`;
const statW=l=>S.done[l.id]?t('முடிந்தது','Done'):S.prac[l.id]?t(`Practice: படி ${S.prac[l.id].i+1} / ${l.s.length}`,`Practice: step ${S.prac[l.id].i+1} of ${l.s.length}`):t(`${l.s.length} படிகள், சுமார் ${mins(tot(l))}`,`${l.s.length} steps, about ${mins(tot(l))}`);
const upcoming=()=>{const d=new Date();d.setHours(0,0,0,0);return Object.values(C).filter(c=>c.date&&new Date(c.date+'T00:00')>=d).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))};
/* ---------- screens ---------- */
function Home(){const l=cur(),n=nDone(L),next=upcoming()[0],p=l&&S.prac[l.id];
 const top=l?`<div class="now"><div class="ph">${pic(l.img)}</div><div class="tx">${n||p||S.last?`<p class="soft">${t('நீங்கள் நிறுத்திய இடம்','Where you left off')}</p>`:`<p class="soft">${t('மற்றவர்களுக்கு makeup செய்யக் கற்றுக்கொள்ளுங்கள். முதல் பாடம்:','Learn to do makeup on clients. Your first lesson:')}</p>`}
  <h1>${T(l.t)}</h1><p>${T(l.o)}</p>${p?`<div class="bar"><i style="width:${Math.round(p.i/l.s.length*100)}%"></i></div>`:''}
  <a class="btn" href="#${p?'p-':''}${l.id}">${p?t(`படி ${p.i+1}-ல் இருந்து தொடருங்கள்`,`Continue from step ${p.i+1}`):t('பாடத்தைத் திறக்கவும்','Open lesson')}</a></div></div>`
 :`<div class="now"><div class="ph">${pic('bridal')}</div><div class="tx"><h1>${t('ஒன்பது பாடங்களும் முடிந்தன','You have finished all nine lessons')}</h1><p>${t('முழு முகூர்த்த look-ஐ நேரம் குறித்து மீண்டும் செய்து, உங்கள் வேகத்தைக் கூட்டுங்கள்.','Repeat the full muhurtham look against the clock to build your speed.')}</p><a class="btn" href="#p-c-bridal">${t('முழு look practice','Practise the full look')}</a></div></div>`;
 return top+`<div class="hcols"><section><div class="hd"><h2>${t('உங்கள் பாடங்கள்','Your course')}</h2><span class="soft">${t(`${L.length}-ல் ${n} முடிந்தது`,`${n} of ${L.length} done`)}</span></div><div class="mods">${MOD.map((m,i)=>{const ls=L.filter(l=>l.m===i),d=nDone(ls);return `<a href="#learn"><h3>${T(m[0])}</h3><span class="soft">${d} / ${ls.length}</span><div class="bar"><i style="width:${d/ls.length*100}%"></i></div></a>`}).join('')}</div></section>
 <section><div class="hd"><h2>${next?t('அடுத்த client','Next client'):'Client cards'}</h2></div>${next?`<a class="cl" href="#k-${next.id}"><div class="paper">${face(next.ch||{},next.name)}</div><div><h3>${esc(next.name)}</h3><p class="soft">${esc(fnName(next.fn))}, ${day(next.date)}</p>${next.time?`<p>${t(`${startAt(next)} மணிக்குத் தொடங்குங்கள்`,`Start at ${startAt(next)}`)}</p>`:''}</div></a>`:`<div class="shp"><div class="paper">${sheet()}</div><div><p class="soft">${t('Client-ன் ஒவ்வாமை, patch test, shades, நேரம் அனைத்தையும் ஒரே card-ல் வையுங்கள்.','Keep allergies, patch test, shades and timing for each client on one card.')}</p><a class="lnk" href="#clients">${t('Client card உருவாக்குங்கள்','Create a client card')}</a></div></div>`}
 ${S.log.length?`<h2 style="margin-top:34px">${t('சமீபத்திய practice','Recent practice')}</h2><ul class="log">${S.log.slice(-3).reverse().map(g=>by(g.l)?`<li><span>${T(by(g.l).t)}<br><span class="soft sm">${day(g.at)}</span></span><span>${mins(Math.max(1,Math.round(g.t.reduce((a,b)=>a+(b||0),0)/60)))}</span></li>`:'').join('')}</ul>`:''}</section></div>`}
function Learn(){return `<h1>${t('பாடங்கள்','Lessons')}</h1><p class="soft" style="max-width:62ch;margin-top:8px">${t('வரிசைப்படி செய்யுங்கள். நேரம் practice-க்கான வழிகாட்டுதல் மட்டுமே; முதலில் அதிக நேரம் ஆகும்.','Work through them in order. Times are a guide for practice, and you will need longer at first.')}</p>`+MOD.map((m,i)=>`<section><h2>${T(m[0])}</h2><p class="soft" style="margin-top:2px">${T(m[1])}</p><div class="rows">${L.filter(l=>l.m===i).map(l=>`<a class="row" href="#${l.id}"><div class="th">${pic(l.img,1)}</div><div><h3>${T(l.t)}</h3><p class="soft sm">${statW(l)}</p></div>${stat(l)}</a>`).join('')}</div></section>`).join('')}
let tab='steps',tabFor='';
const dia=l=>{const d=DIA[l.dia];return `<figure class="dia"><div class="paper"><svg viewBox="${d.v}" role="img" aria-label="${T(d.c)}">${d.d()}</svg></div><figcaption><b>${T(d.c)}</b>${d.g.length?`<ol>${d.g.map((g,i)=>`<li><b>${i+1}</b><span>${T(g)}</span></li>`).join('')}</ol>`:''}</figcaption></figure>`};
const std=s=>`<p class="std">${ic('ok')}<span>${T(s.c)}</span></p>`;
const vids=v=>`<ul class="vid">${v.map(([id,n,g])=>`<li><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><span class="pl">${ic('play')}</span><span><b>${esc(n)}</b><br><span class="soft sm">${g==='ta'?t('தமிழ்','Tamil'):g==='en'?'English':t('மொழி குறிப்பிடப்படவில்லை','Language not stated')}, YouTube</span></span></a></li>`).join('')}</ul>`;
const srcs=r=>`<ul class="src">${r.map(k=>`<li><a href="${SRC[k][2]}" target="_blank" rel="noopener"><b>${esc(SRC[k][0])}</b><br><span class="soft sm">${esc(SRC[k][1])}</span></a></li>`).join('')}</ul>`;
const crit=(l,from)=>`<div class="chk">${l.e.map((e,i)=>`<label><input type="checkbox" data-crit="${l.id}" data-i="${i}" ${(S.crit[l.id]||[]).includes(i)?'checked':''}><span>${T(e)}</span></label>`).join('')}</div>`;
function Lesson(l){if(tabFor!==l.id){tab='steps';tabFor=l.id}
 if(S.last!==l.id){S.last=l.id;save()}
 const p=S.prac[l.id],nx=L[L.indexOf(l)+1],tabs=[['steps',t('படிமுறை','Procedure')],['fix',t('திருத்தங்கள்','Corrections')],['watch',t('Videos','Videos')],['check',t('மதிப்பீடு','Assessment')]];
 const body={
 steps:()=>`<div class="cols sideon"><div class="mainc"><div class="safe"><h3>${ic('warn')}${t('பாதுகாப்பு','Safety')}</h3><ul>${l.x.map(x=>`<li>${T(x)}</li>`).join('')}</ul></div><ol class="steps">${l.s.map((s,i)=>`<li><span class="n">${i+1}</span><div><div class="h"><h3>${T(s.t)}</h3><span class="soft sm">${mins(s.n)}</span></div><p>${T(s.d)}</p>${std(s)}</div></li>`).join('')}</ol></div>
  <div class="asidec">${dia(l)}<div class="need"><h3>${t('தேவையானவை','Products and tools')}</h3><ul class="kitl">${l.k.map(k=>`<li>${T(k)}</li>`).join('')}</ul></div></div></div>`,
 fix:()=>`<div class="cols"><div><h2>${t('Client-க்கு ஏற்ப மாற்றுங்கள்','Adapt to the client')}</h2><ul class="two">${l.a.map(a=>`<li><h3>${T(a[0])}</h3><p>${T(a[1])}</p></li>`).join('')}</ul></div><div><h2>${t('தவறுகளும் திருத்தமும்','Faults and corrections')}</h2>${l.f.map(f=>`<div class="flt"><h3>${T(f[0])}</h3><dl><dt>${t('காரணம்','Cause')}</dt><dd>${T(f[1])}</dd><dt>${t('திருத்தம்','Correction')}</dt><dd class="fx">${T(f[2])}</dd></dl></div>`).join('')}</div></div>`,
 watch:()=>`<div class="cols"><div><h2>${t('பார்த்துக் கற்க','Watch the technique')}</h2><p class="soft">${t('இணைப்புகள் YouTube-ல் திறக்கும். Video பாடத்துடன் வேறுபட்டால், சுகாதாரம் மற்றும் பாதுகாப்பில் பாடத்தைப் பின்பற்றுங்கள்.','Links open on YouTube. If a video differs from the lesson on hygiene or safety, follow the lesson.')}</p>${vids(l.v)}</div><div><h2>${t('மூலங்கள்','References')}</h2>${srcs(l.r)}</div></div>`,
 check:()=>`<div class="cols"><div><h2>${t('Practice பணி','Practical task')}</h2><p style="max-width:62ch">${T(l.q)}</p><h3 style="margin-top:24px">${t('ஒருவருக்குச் செய்த பிறகு இவற்றைக் குறியுங்கள்','Tick these after working on a person')}</h3>${crit(l)}</div><div><h2>${t('கேள்விகள்','Questions')}</h2>${l.z.map((z,i)=>{const a=S.qz[l.id]?.[i];return `<fieldset class="q"><legend>${T(z[0])}</legend>${z[1].map((o,j)=>{const on=a!=null&&(j===z[2]?'r':j===a?'w':'');return `<button class="opt ${on||''}" data-a="quiz" data-v="${i}-${j}" ${a===j?'aria-pressed="true"':''}>${T(o)}${on?ic(on==='r'?'ok':'no'):''}</button>`}).join('')}${a!=null?`<p class="why" role="status"><b>${a===z[2]?t('சரி.','Correct.'):t('சரியான பதில் பச்சையில் உள்ளது.','The correct answer is in green.')}</b> ${T(z[3])}</p>`:''}</fieldset>`}).join('')}</div>
  <div><button class="btn ${S.done[l.id]?'done':''}" data-a="done">${S.done[l.id]?ic('ok')+t('பாடம் முடிந்தது','Lesson done'):t('பாடம் முடிந்தது என்று குறி','Mark lesson as done')}</button></div></div>`};
 return `<a class="back" href="#learn">${ic('back')}${t('பாடங்கள்','Lessons')}</a><div class="lhead"><div class="ph">${pic(l.img)}</div><div class="tx"><h1>${T(l.t)}</h1><p>${T(l.o)}</p><p class="facts soft"><span><b>${l.s.length}</b> ${t('படிகள்','steps')}</span><span>${t('சுமார்','about')} <b>${tot(l)}</b> ${t('நிமிடம்','min')}</span><span>${T(MOD[l.m][0])}</span></p><a class="btn" href="#p-${l.id}">${p?t(`Practice தொடருங்கள் (படி ${p.i+1})`,`Continue practice (step ${p.i+1})`):t('Practice தொடங்குங்கள்','Start practice')}</a></div></div>
 <div class="seg" role="tablist" aria-label="${T(l.t)}">${tabs.map(([k,n])=>`<button role="tab" id="t-${k}" aria-selected="${tab===k}" aria-controls="pane" tabindex="${tab===k?0:-1}" data-a="tab" data-v="${k}">${n}</button>`).join('')}</div><div id="pane" role="tabpanel" aria-labelledby="t-${tab}">${body[tab]()}</div>
 ${nx?`<section><h2>${t('அடுத்த பாடம்','Next lesson')}</h2><div class="rows"><a class="row" href="#${nx.id}"><div class="th">${pic(nx.img,1)}</div><div><h3>${T(nx.t)}</h3><p class="soft sm">${statW(nx)}</p></div>${stat(nx)}</a></div></section>`:''}`}
/* ---------- practice ---------- */
let P=null;
function tick(){if(!P||!P.run)return;const n=Date.now();P.t[P.i]=(P.t[P.i]||0)+(n-P.at)/1000;P.at=n;const b=$('#clk');if(b){b.textContent=clock(P.t[P.i]);b.parentNode.classList.toggle('over',P.t[P.i]>P.l.s[P.i].n*60)}}
setInterval(tick,500);
const stash=()=>{if(!P)return;tick();S.prac[P.l.id]={i:Math.min(P.i,P.l.s.length-1),t:P.t.map(x=>Math.round(x||0))};save()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stash()});
function Practice(l){if(!P||P.l!==l){const p=S.prac[l.id];P={l,i:p?.i||0,t:[...(p?.t||[])],run:true,at:Date.now()};S.last=l.id}
 const n=l.s.length,end=P.i>=n,s=l.s[P.i];
 const head=`<header><div><button class="btn sec" data-a="pexit">${ic('no')}${t('வெளியேறு','Exit')}</button><span class="soft">${end?t('முடிவு','Review'):t(`படி ${P.i+1} / ${n}`,`Step ${P.i+1} of ${n}`)}</span></div><div class="segs" aria-hidden="true">${l.s.map((_,i)=>`<i class="${i<=P.i?'on':''}"></i>`).join('')}</div></header>`;
 if(end)return `<div class="pr">${head}<div class="pbody"><div class="pin"><h1 tabindex="-1" id="ph">${t('எப்படி இருந்தது?','How did it go?')}</h1>
  <table class="rev"><thead><tr><th>${t('படி','Step')}</th><th class="num">${t('இலக்கு','Guide')}</th><th class="num">${t('உங்கள் நேரம்','Your time')}</th></tr></thead><tbody>${l.s.map((x,i)=>`<tr><td>${T(x.t)}</td><td class="num">${x.n}:00</td><td class="num">${clock(P.t[i]||0)}</td></tr>`).join('')}</tbody></table>
  <div><h2>${t('செய்ததைச் சரிபாருங்கள்','Check your work')}</h2>${crit(l)}<p class="soft" style="margin-top:12px">${t('எல்லாவற்றையும் குறித்தால் பாடம் முடிந்ததாகப் பதிவாகும்.','If every item is ticked, the lesson is marked as done.')}</p></div></div></div><footer><button class="btn sec" data-a="pback">${t('முந்தைய படி','Back')}</button><button class="btn" data-a="psave">${t('Practice சேமிக்கவும்','Save practice')}</button></footer></div>`;
 return `<div class="pr">${head}<div class="pbody"><div class="pin duo"><div class="pin"><h1 tabindex="-1" id="ph">${T(s.t)}</h1><p class="big">${T(s.d)}</p>${std(s)}
  <div class="clock"><b id="clk">${clock(P.t[P.i]||0)}</b><span class="soft">${t(`வழிகாட்டுதல் ${mins(s.n)}`,`Guide ${mins(s.n)}`)}</span><button class="btn sec" data-a="ppause">${P.run?t('நிறுத்து','Pause'):t('தொடரு','Resume')}</button></div></div>${dia(l)}</div></div>
  <footer>${P.i?`<button class="btn sec" data-a="pback">${t('முந்தைய படி','Back')}</button>`:''}<button class="btn" data-a="pnext">${P.i===n-1?t('முடித்துச் சரிபார்','Finish and review'):t('அடுத்த படி','Next step')}</button></footer></div>`}
/* ---------- clients ---------- */
const FN=[['muh',['முகூர்த்தம்','Muhurtham']],['rec',['Reception','Reception']],['eng',['நிச்சயதார்த்தம்','Engagement']],['val',['வளைகாப்பு','Valaikappu']],['oth',['வேறு function','Other function']]];
const fnName=k=>T((FN.find(f=>f[0]===k)||FN[4])[1]);
const SK=[['oily','Oily'],['dry','Dry'],['comb','Combination'],['norm','Normal'],['sens','Sensitive']],UN=[['warm','Warm'],['neut','Neutral'],['cool','Cool'],['oliv','Olive']];
const ASK=[['react',['Makeup அல்லது skin product-ஆல் முன்பு reaction வந்ததா?','Has any makeup or skin product caused a reaction?']],['recent',['கடந்த சில நாட்களில் facial, peel, threading?','Facial, peel or threading in the last few days?']],['lens',['Contact lens அணிபவரா?','Wears contact lenses?']],['asth',['Asthma அல்லது மூச்சுப் பிரச்சினை?','Asthma or breathing problems?']]];
const ZN=[['base',['Base','Base'],[['#f0cda8','Fair'],['#e3b78f','Light'],['#d9a47a','Light medium'],['#c68f63','Medium'],['#b27a4e','Tan'],['#9c6540','Deep tan'],['#855234','Deep'],['#6e4129','Rich'],['#573220','Dark'],['#43261a','Very dark']]],
 ['blush',['Blush','Blush'],[['#d9727a','Rose'],['#e08f7a','Peach'],['#b5523f','Terracotta'],['#c9484f','Coral red'],['#a8323f','Berry'],['#8e2f45','Plum']]],
 ['brow',['புருவம்','Brows'],[['#5a3b28','Medium brown'],['#3b2418','Dark brown'],['#2a1a14','Espresso'],['#17100d','Soft black']]],
 ['lid',['இமை','Lid'],[['#c9962f','Gold'],['#e5cfa5','Champagne'],['#c98a78','Rose gold'],['#b0623a','Copper'],['#8a5a2b','Bronze'],['#7a1f33','Maroon'],['#2f6b4f','Green'],['#6a2e55','Purple'],['#c9a083','Nude']]],
 ['outer',['வெளி மூலை','Outer corner'],[['#6d4028','Brown'],['#5a2a1e','Red brown'],['#351712','Dark brown'],['#3a2438','Aubergine'],['#1e1a1c','Black']]],
 ['liner',['Liner, lashes','Liner and lashes'],[]],
 ['lip',['உதடு','Lips'],[['#8e1b2e','Deep red'],['#b3202c','Red'],['#6d1230','Wine'],['#a8433f','Brick'],['#c25b63','Rose'],['#d0576b','Pink'],['#b36b5e','Nude rose'],['#8c4a3f','Brown nude']]],
 ['pottu',['பொட்டு','Pottu'],[['#8e1b2e','Maroon'],['#b3202c','Red'],['#1d1413','Black']]]];
const ST=by('c-bridal').s,cm=c=>ST.map((s,i)=>c.mins?.[i]??s.n);
const hm=m=>{m=((m%1440)+1440)%1440;const h=Math.floor(m/60);return `${h%12||12}:${String(m%60).padStart(2,'0')} ${h<12?'AM':'PM'}`};
const endM=c=>{const [h,m]=(c.time||'').split(':').map(Number);return h*60+m};
const startAt=c=>hm(endM(c)-15-cm(c).reduce((a,b)=>a+b,0));
const where=()=>mode==='sync'?t('Cards இந்த browser-லும் உங்கள் Claude கணக்கின் தனிப்பட்ட சேமிப்பிலும் உள்ளன. வேறு யாரும் பார்க்க முடியாது.','Cards are kept in this browser and in private storage on your Claude account. Nobody else can see them.'):t('Cards இந்த browser-ல் மட்டும் சேமிக்கப்படுகின்றன.','Cards are saved in this browser only.');
const note=()=>{const e=$('#where');if(e)e.textContent=where()};
let ft;const flash=ok=>{const e=$('#saved');if(!e)return;e.textContent=ok?t('சேமிக்கப்பட்டது','Saved'):t('Browser சேமிப்பு நிரம்பியுள்ளது. இந்த மாற்றம் சேமிக்கப்படவில்லை.','Browser storage is full. This change was not saved.');clearTimeout(ft);if(ok)ft=setTimeout(()=>e.textContent='',1600)};
const fld=(k,lab,v,type='text',x='')=>`<label class="fld"><span>${lab}</span>${type==='area'?`<textarea data-f="${k}" ${x}>${esc(v)}</textarea>`:`<input type="${type}" data-f="${k}" value="${esc(v)}" ${x}>`}</label>`;
const pick=(k,lab,opts,v,cls='')=>`<fieldset class="grp ${cls}"><legend>${lab}</legend><div class="pick">${opts.map(([o,n])=>`<label><input type="radio" name="${k}" data-f="${k}" value="${o}" ${v===o?'checked':''}><span>${n}</span></label>`).join('')}</div></fieldset>`;
function Clients(){const a=Object.values(C),up=upcoming(),rest=a.filter(c=>!up.includes(c)).sort((x,y)=>y.u-x.u);
 const row=c=>`<a class="cl" href="#k-${c.id}"><div class="paper">${face(c.ch||{},c.name)}</div><div><h3>${esc(c.name)}</h3><p class="soft">${fnName(c.fn)}${c.date?', '+day(c.date):''}</p>${warns(c).length?`<p class="sm" style="color:var(--warn)">${warns(c)[0]}</p>`:''}</div></a>`;
 return `<div class="hd"><h1>Clients</h1>${a.length?`<a class="btn" href="#k-new">${ic('plus')}${t('புதிய client','New client')}</a>`:''}</div>`+(a.length?`${up.length?`<section><h2>${t('வரவிருக்கும் functions','Upcoming functions')}</h2><div>${up.map(row).join('')}</div></section>`:''}${rest.length?`<section><h2>${up.length?t('மற்றவர்கள்','Others'):t('எல்லா clients','All clients')}</h2><div>${rest.map(row).join('')}</div></section>`:''}`
 :`<div class="empty"><div class="paper">${face(DEMO,t('நிரப்பிய face chart','A completed face chart'))}</div><div class="tx"><h2>${t('ஒவ்வொரு client-க்கும் ஒரு card','One card for each client')}</h2><p>${t('ஆலோசனையில் கேட்டவை, patch test முடிவு, face chart, function நாள் அட்டவணை ஆகிய நான்கும் ஒரே இடத்தில்.','Consultation answers, patch test result, face chart and the function-day schedule in one place.')}</p><a class="btn" href="#k-new">${t('முதல் client-ஐச் சேர்','Add your first client')}</a></div></div>`)+`<p class="soft sm" id="where" style="margin-top:28px">${where()}</p>`}
function NewClient(){return `<a class="back" href="#clients">${ic('back')}Clients</a><h1>${t('புதிய client','New client')}</h1><form class="form" id="newc" style="margin-top:22px">${fld('name',t('பெயர்','Name'),'','text','required maxlength="80" autocomplete="off"')}<label class="fld"><span>${t('Function','Function')}</span><select data-f="fn">${FN.map(f=>`<option value="${f[0]}">${T(f[1])}</option>`).join('')}</select></label><div class="grid2">${fld('date',t('தேதி','Date'),'','date')}${fld('time',t('Makeup முடிய வேண்டிய நேரம்','Makeup finish time'),'','time')}</div><div><button class="btn">${t('Client-ஐச் சேர்','Add client')}</button></div></form>`}
const warns=c=>{const w=[];if(c.pr==='react')w.push(t('Patch test-ல் reaction. அந்த product-ஐப் பயன்படுத்த வேண்டாம்.','Reaction in the patch test. Do not use that product.'));
 if(c.react==='y')w.push(t('ஒவ்வாமை வரலாறு உள்ளது.','Has a history of reactions.')+(c.alN?' '+esc(c.alN):''));
 if(c.date&&c.pr!=='react'&&c.pr!=='clear')w.push(t('Patch test முடிவு இன்னும் பதிவாகவில்லை.','No patch test result recorded yet.'));
 if(c.recent==='y')w.push(t('சமீபத்தில் facial, peel அல்லது threading. எரிச்சல் உள்ளதா என்று பாருங்கள்.','Recent facial, peel or threading. Check for irritation.'));
 if(c.lens==='y')w.push(t('Lens-ஐ makeup-க்கு முன் அணியட்டும், நீக்கும் முன் எடுக்கட்டும்.','Lenses go in before makeup and come out before removal.'));if(c.asth==='y')w.push(t('Setting spray-க்கு முன் அனுமதி கேளுங்கள்.','Ask before using setting spray.'));return w};
const warnBox=c=>{const w=warns(c);return w.length?`<div class="safe"><h3>${ic('warn')}${t('கவனிக்க','Take care')}</h3><ul>${w.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''};
let ctab='info',cFor='',zn='base';
const zdot=(c,z)=>z==='liner'?(c.ch?.liner||c.ch?.lash?'#1d1413':''):c.ch?.[z]||'';
function Client(c){if(cFor!==c.id){cFor=c.id;ctab='info';zn='base'}const h=c.ch||{},z=ZN.find(x=>x[0]===zn);
 const tabs=[['info',t('ஆலோசனை','Consultation')],['face','Face chart'],['time',t('அட்டவணை','Schedule')]];
 const body={
 info:()=>`<div class="form"><h2>Function</h2>${fld('name',t('பெயர்','Name'),c.name,'text','maxlength="80" autocomplete="off"')}<label class="fld"><span>Function</span><select data-f="fn">${FN.map(f=>`<option value="${f[0]}" ${c.fn===f[0]?'selected':''}>${T(f[1])}</option>`).join('')}</select></label><div class="grid2">${fld('date',t('தேதி','Date'),c.date,'date')}${fld('time',t('Makeup முடிய வேண்டிய நேரம்','Makeup finish time'),c.time,'time')}${fld('venue',t('இடம்','Venue'),c.venue)}${fld('dress',t('புடவை நிறம், நகை','Saree colour and jewellery'),c.dress)}</div>${fld('look',t('ஒப்புக்கொண்ட look','Agreed look'),c.look,'area',`placeholder="${t('உதா: satin base, gold eye, deep red உதடு','For example: satin base, gold eye, deep red lip')}"`)}
  <h2 style="margin-top:14px">Skin</h2>${pick('skin','Skin type',SK,c.skin)}${pick('under','Undertone',UN,c.under)}
  <div><h2 style="margin:14px 0 6px">${t('உடல்நலக் கேள்விகள்','Health questions')}</h2>${ASK.map(([k,q])=>pick(k,T(q),[['y',t('ஆம்','Yes')],['n',t('இல்லை','No')]],c[k],'yn')).join('')}</div>${fld('alN',t('ஒவ்வாமை விவரம்: product, என்ன நடந்தது','Reaction details: product and what happened'),c.alN,'area')}
  <h2 style="margin-top:14px">Patch test</h2><div class="grid2">${fld('pd',t('செய்த தேதி','Date done'),c.pd,'date')}${fld('pp',t('சோதித்த products','Products tested'),c.pp)}</div>${pick('pr',t('முடிவு','Result'),[['clear',t('Reaction இல்லை','No reaction')],['react',t('Reaction வந்தது','Reaction')],['wait',t('காத்திருக்கிறோம்','Waiting')]],c.pr)}
  <h2 style="margin-top:14px">${t('Photo அனுமதி','Photo permission')}</h2>${pick('photo',t('Client படங்களைப் பகிர எழுத்து அனுமதி உள்ளதா?','Is there written permission to share photos?'),[['y',t('ஆம்','Yes')],['n',t('இல்லை','No')]],c.photo)}${fld('note',t('குறிப்புகள்','Notes'),c.note,'area')}<div><button class="btn txt" data-a="cdel">${t('இந்த client-ஐ நீக்கு','Delete this client')}</button></div></div>`,
 face:()=>`<div class="fc"><div class="paper">${face(h,t(`${c.name} face chart`,`Face chart for ${c.name}`))}</div><div style="display:grid;gap:22px;align-content:start"><div class="zones" role="group" aria-label="${t('பகுதி','Area')}">${ZN.map(x=>`<button data-a="zone" data-v="${x[0]}" aria-pressed="${zn===x[0]}">${zdot(c,x[0])?`<i style="--c:${zdot(c,x[0])}"></i>`:''}${T(x[1])}</button>`).join('')}</div>
  ${zn==='liner'?`<div class="chk"><label><input type="checkbox" data-tog="liner" ${h.liner?'checked':''}><span>Winged liner</span></label><label><input type="checkbox" data-tog="lash" ${h.lash?'checked':''}><span>False lashes</span></label></div>`:`<div><p style="margin-bottom:10px"><b>${T(z[1])}</b> <span class="soft">${(z[2].find(s=>s[0]===h[zn])||['',t('நிறம் தேர்ந்தெடுங்கள்','Choose a colour')])[1]}</span></p><div class="sw">${z[2].map(s=>`<button style="--c:${s[0]}" data-a="col" data-v="${s[0]}" aria-pressed="${h[zn]===s[0]}" aria-label="${s[1]}" title="${s[1]}"></button>`).join('')}<button class="no" data-a="col" data-v="" aria-label="${t('நிறம் வேண்டாம்','No colour')}" title="${t('நிறம் வேண்டாம்','No colour')}"></button></div></div>`}
  ${fld('pn.'+zn,t('Product, shade, கலவை விகிதம்','Product, shade and mix'),c.pn?.[zn],'text','maxlength="160"')}
  ${ZN.some(x=>c.pn?.[x[0]])?`<div><h3>${t('பயன்படுத்தியவை','Products used')}</h3><table><tbody>${ZN.filter(x=>c.pn?.[x[0]]).map(x=>`<tr><td class="soft">${T(x[1])}</td><td>${esc(c.pn[x[0]])}</td></tr>`).join('')}</tbody></table></div>`:''}</div></div>`,
 time:()=>c.time?`<div style="max-width:680px"><h2 id="stt">${t(`${startAt(c)} மணிக்குத் தொடங்குங்கள்`,`Start at ${startAt(c)}`)}</h2><p class="soft" style="margin:6px 0 16px">${t(`${hm(endM(c))} மணிக்கு முடிக்க, 15 நிமிட இடைவெளியுடன். Hair, புடவைக்கான நேரம் இதில் இல்லை. உங்கள் வேகத்துக்கு ஏற்ப நிமிடங்களை மாற்றுங்கள்.`,`To finish by ${hm(endM(c))} with 15 minutes to spare. Hair and draping are not included. Change the minutes to suit your pace.`)}</p><table class="sch"><thead><tr><th>${t('நேரம்','Time')}</th><th>${t('வேலை','Stage')}</th><th class="num">${t('நிமிடம்','Minutes')}</th></tr></thead><tbody>${ST.map((s,i)=>`<tr><td data-st="${i}" style="white-space:nowrap"></td><td>${T(s.t)}</td><td class="num"><input type="number" inputmode="numeric" min="0" max="180" data-min="${i}" value="${cm(c)[i]}" aria-label="${T(s.t)}, ${t('நிமிடம்','minutes')}"></td></tr>`).join('')}</tbody></table></div>`:`<p style="max-width:56ch">${t('ஆலோசனைப் பகுதியில் makeup முடிய வேண்டிய நேரத்தைச் சேருங்கள். அதிலிருந்து பின்னோக்கி ஒவ்வொரு வேலையின் தொடக்க நேரத்தையும் கணக்கிடும்.','Add the makeup finish time under Consultation. The start time for each stage is worked out backwards from it.')}</p><button class="btn" data-a="ctab" data-v="info">${t('நேரத்தைச் சேர்','Add the time')}</button>`};
 return `<div class="crow"><a class="back" href="#clients">${ic('back')}Clients</a><span class="soft sm" id="saved" role="status"></span></div><h1 id="cname">${esc(c.name)}</h1><p class="soft" id="csub">${fnName(c.fn)}${c.date?', '+day(c.date):''}</p>
 <div class="seg" role="tablist" aria-label="${esc(c.name)}" style="margin-top:14px">${tabs.map(([k,n])=>`<button role="tab" id="t-${k}" aria-selected="${ctab===k}" aria-controls="pane" tabindex="${ctab===k?0:-1}" data-a="ctab" data-v="${k}">${n}</button>`).join('')}</div><div id="pane" role="tabpanel" aria-labelledby="t-${ctab}" style="padding-top:26px"><div id="cw" style="max-width:680px;margin-bottom:26px">${warnBox(c)}</div>${body[ctab]()}</div>`}
const times=c=>{if(!c?.time)return;const m=cm(c);let a=endM(c)-15-m.reduce((x,y)=>x+y,0);document.querySelectorAll('[data-st]').forEach((e,i)=>{e.textContent=hm(a);a+=m[i]});const h=$('#stt');if(h)h.textContent=t(`${startAt(c)} மணிக்குத் தொடங்குங்கள்`,`Start at ${startAt(c)}`)};
/* ---------- kit, library, credits ---------- */
const kitAll=KIT.flatMap(g=>g[1]),kitN=()=>kitAll.filter(k=>S.kit[k[0]]).length;
const kitStat=()=>`<div class="bar"><i style="width:${kitN()/kitAll.length*100}%"></i></div><span>${t(`${kitAll.length}-ல் ${kitN()} உள்ளது`,`${kitN()} of ${kitAll.length} packed`)}</span>`;
function Kit(){return `<div class="lhead"><div class="ph">${pic('brushes')}</div><div class="tx"><h1>${t('Kit சரிபார்ப்பு','Kit checklist')}</h1><p>${t('Function-க்குக் கிளம்பும் முன் ஒவ்வொன்றையும் பையில் வைத்துக் குறியுங்கள். புதிதாகத் தொடங்குபவர்கள் இதை வாங்க வேண்டிய பட்டியலாகவும் பயன்படுத்தலாம்.','Tick each item as it goes in the bag before a function. If you are starting out, use it as a shopping list.')}</p><div class="stat" id="ks" style="width:100%">${kitStat()}</div><button class="btn sec" data-a="kreset">${t('எல்லா குறிகளையும் நீக்கு','Clear all ticks')}</button></div></div><div class="two" style="margin-top:10px">${KIT.map(g=>`<div class="kg"><h2>${T(g[0])}</h2><div class="chk">${g[1].map(k=>`<label><input type="checkbox" data-kit="${k[0]}" ${S.kit[k[0]]?'checked':''}><span>${T(k[1])}</span></label>`).join('')}</div></div>`).join('')}</div>`}
let vf='all';
function Library(){return `<h1>${t('நூலகம்','Library')}</h1><section><div class="hd"><h2>Videos</h2><div class="zones" role="group" aria-label="${t('மொழி','Language')}"><button data-a="vf" data-v="all" aria-pressed="${vf==='all'}">${t('எல்லாம்','All')}</button><button data-a="vf" data-v="ta" aria-pressed="${vf==='ta'}">${t('தமிழ் மட்டும்','Tamil only')}</button></div></div>${L.map(l=>{const v=l.v.filter(x=>vf==='all'||x[2]==='ta');return v.length?`<h3 style="margin-top:24px">${T(l.t)}</h3>${vids(v)}`:''}).join('')}</section>
 <section><h2>${t('பாடங்களுக்கான மூலங்கள்','Sources for the lessons')}</h2>${srcs(Object.keys(SRC))}</section>
 <section style="max-width:66ch"><h2>${t('இந்த course பற்றி','About this course')}</h2><p>${t('பாடத் திட்டம் இந்தியாவின் BWS/Q0301 தகுதித் தொகுப்பின் தலைப்புகளைக் கருத்தில் கொண்டு அமைக்கப்பட்டது. இது சான்றிதழ் வழங்கும் course அல்ல. படிகளின் நேரங்களும் கலவைகளும் வழிகாட்டுதல் மட்டுமே.','The lesson plan takes in topics from India\'s BWS/Q0301 qualification pack. This course does not give a certificate. Step times and mixes are guidance only.')}</p><p style="margin-top:12px">${t('பாடங்கள் கடைசியாகத் திருத்தப்பட்டது: 25 டிசம்பர் 2026.','Lessons last revised on 25 December 2026.')}</p><a class="lnk" href="#credits">${t('Photo credits','Photo credits')}</a></section>`}
const CR=[['kit','Behind the Scenes with Aveda™ – Steven Alan SS14 NYFW','Mainstream','gomainstream/9841470583'],['prep','Good skin care for your face','Luke Lehrfeld','dermatologycom/7281530984',1],['base','Makeup Artistry','Ally Mauro','ally_m/7021490777',1],['eyes','Lentik','zaini abdullah','zakulaan/4435043960'],['lips','','Moto "Club4AG" Miwa','moto_club4ag/9681988075',1],['last','Lipneye Loose Powder_01','hello_bonnie','22740419@N03/2297973830',1],['finish','','Tarra Layne','tarralayne/15204119656',1],['bridal','IMG_1104.jpg','James Chew','jameschew/5088377213'],['brushes','face brushes','Anina Abola','guppy/6162000298']];
const Credits=()=>`<a class="back" href="#library">${ic('back')}${t('நூலகம்','Library')}</a><h1>Photo credits</h1><p class="soft" style="margin:8px 0 26px;max-width:62ch">${t('இந்தப் படங்கள் CC BY 2.0 உரிமத்தில் பயன்படுத்தப்படுகின்றன. எல்லாம் சிறிதாக்கப்பட்டவை; குறிப்பிட்டவை வெட்டப்பட்டவை. படம் எடுத்தவர்களுக்கும் இந்த course-க்கும் தொடர்பு இல்லை.','These photos are used under the CC BY 2.0 licence. All are resized and some are cropped, as noted. The photographers have no connection with this course.')}</p><ul class="cred">${CR.map(c=>`<li>${pic(c[0],1)}<div><b>${esc(c[1]||t('தலைப்பு இல்லை','Untitled'))}</b><p>${esc(c[2])}</p><p class="sm soft">${c[4]?t('வெட்டப்பட்டது','Cropped'):t('முழுப் படம்','Full frame')}</p><a class="lnk sm" href="https://www.flickr.com/photos/${c[3]}" target="_blank" rel="noopener">Flickr</a>&ensp;<a class="lnk sm" href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a></div></li>`).join('')}</ul>`;
/* ---------- router ---------- */
const NAV=[['home',['முகப்பு','Home'],'home'],['learn',['பாடங்கள்','Lessons'],'learn'],['clients',['Clients','Clients'],'clients'],['kit',['Kit','Kit'],'kit'],['library',['நூலகம்','Library'],'library']];
const langB=()=>`<button data-a="lang" data-v="0" lang="ta" aria-pressed="${!S.lang}">தமிழ்</button><button data-a="lang" data-v="1" lang="en" aria-pressed="${!!S.lang}">English</button>`;
let was='';
function render(stay){const r=location.hash.slice(1)||'home';let h,sec='home';
 if(P&&r!=='p-'+P.l.id){stash();P=null}
 const pl=r.startsWith('p-')&&by(r.slice(2));document.body.classList.toggle('prac',!!pl);document.documentElement.lang=S.lang?'en':'ta';
 if(pl){h=Practice(pl);sec='learn'}
 else if(by(r)){h=Lesson(by(r));sec='learn'}
 else if(r==='learn'){h=Learn();sec=r}
 else if(r==='k-new'){h=NewClient();sec='clients'}
 else if(r.startsWith('k-')&&C[r.slice(2)]){h=Client(C[r.slice(2)]);sec='clients'}
 else if(r==='clients'||r==='look'||r.startsWith('k-')){h=Clients();sec='clients'}
 else if(r==='kit'){h=Kit();sec=r}else if(r==='library'){h=Library();sec=r}else if(r==='credits'){h=Credits();sec='library'}else h=Home();
 main.innerHTML=h;
 const nav=NAV.map(n=>`<a href="#${n[0]}" ${sec===n[0]?'aria-current="page"':''}>${ic(n[2])}<span>${T(n[1])}</span></a>`).join('');
 $('.side').innerHTML=`<a class="logo" href="#home">Oppanai</a>${nav}<div class="lang">${langB()}</div>`;$('.tabs').innerHTML=nav;$('.top .lang').innerHTML=langB();
 document.querySelectorAll('nav').forEach(n=>n.setAttribute('aria-label',t('முதன்மை','Main')));
 if(sec==='clients')times(C[r.slice(2)]);
 if(!stay&&was!==r){scrollTo(0,0);if(was)main.focus({preventScroll:true})}was=r}
const refocus=q=>{const e=main.querySelector(q);e?.focus({preventScroll:true})};
const cl=()=>C[location.hash.slice(3)],le=()=>by(location.hash.slice(1));
const ask=(ti,tx,yes,fn)=>{const d=$('#dlg');d.innerHTML=`<h2 id="dlgt">${ti}</h2><p style="margin-top:8px">${tx}</p><div class="act"><button class="btn sec" data-d="0">${t('வேண்டாம்','Cancel')}</button><button class="btn" data-d="1">${yes}</button></div>`;d.onclick=e=>{const b=e.target.closest('[data-d]');if(b){d.close();if(b.dataset.d==='1')fn()}};d.showModal()};
const step=d=>{tick();P.i+=d;P.at=Date.now();P.run=P.i<P.l.s.length;stash();render(true);$('.pbody').scrollTop=0;refocus('#ph')};
const ACT={
 lang(v){S.lang=+v;save();render(true)},
 tab(v){tab=v;render(true);refocus('#t-'+v)},ctab(v){ctab=v;render(true);refocus('#t-'+v)},vf(v){vf=v;render(true);refocus(`[data-a=vf][data-v=${v}]`)},
 quiz(v){const l=le(),[i,j]=v.split('-');S.qz[l.id]={...S.qz[l.id],[i]:+j};save();render(true);refocus(`[data-a=quiz][data-v="${v}"]`)},
 done(){const l=le();S.done[l.id]=!S.done[l.id];save();render(true);refocus('[data-a=done]')},
 pexit(){const l=P.l;stash();P=null;location.hash=l.id},pnext(){step(1)},pback(){step(-1)},
 ppause(){tick();P.run=!P.run;P.at=Date.now();stash();render(true);refocus('[data-a=ppause]')},
 psave(){const l=P.l,ok=S.crit[l.id]||[];S.log=[...S.log,{l:l.id,at:new Date().toISOString(),t:P.t.map(x=>Math.round(x||0))}].slice(-60);if(ok.length===l.e.length)S.done[l.id]=true;P=null;delete S.prac[l.id];save();location.hash='home'},
 zone(v){zn=v;render(true);refocus(`[data-a=zone][data-v=${v}]`)},
 col(v){const c=cl();c.ch={...c.ch};if(v)c.ch[zn]=v;else delete c.ch[zn];saveC(c);render(true);flash(true);refocus(`[data-a=col][data-v="${v}"]`)},
 cdel(){const c=cl();ask(t('Client-ஐ நீக்கவா?','Delete this client?'),t(`${esc(c.name)} card-ல் உள்ள எல்லா விவரங்களும் நீங்கும். மீட்க முடியாது.`,`Everything on the card for ${esc(c.name)} is removed. This cannot be undone.`),t('நீக்கு','Delete'),()=>{delete C[c.id];gone.push(c.id);keep();push(c.id);location.hash='clients'})},
 kreset(){S.kit={};save();render(true);refocus('[data-a=kreset]')}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)ACT[b.dataset.a](b.dataset.v)});
document.addEventListener('keydown',e=>{const b=e.target.closest?.('[role=tab]');if(!b||!/Arrow(Left|Right)/.test(e.key))return;const a=[...b.parentNode.children],n=a[(a.indexOf(b)+(e.key==='ArrowRight'?1:-1)+a.length)%a.length];n.click()});
document.addEventListener('submit',e=>{if(e.target.id!=='newc')return;e.preventDefault();const c={id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)};e.target.querySelectorAll('[data-f]').forEach(i=>c[i.dataset.f]=i.value.trim());if(!c.name)return;C[c.id]=c;saveC(c);location.hash='k-'+c.id});
const setF=i=>{const c=cl(),k=i.dataset.f;if(!c||i.closest('#newc'))return;if(k==='name'&&!i.value.trim())return;if(k.startsWith('pn.'))c.pn={...c.pn,[k.slice(3)]:i.value};else c[k]=i.value;saveC(c);
 $('#cname').textContent=c.name;$('#csub').textContent=fnName(c.fn)+(c.date?', '+day(c.date):'');$('#cw').innerHTML=warnBox(c)};
document.addEventListener('input',e=>{const i=e.target;if(i.dataset.f)setF(i);else if(i.dataset.min!=null){const c=cl();c.mins=cm(c);c.mins[i.dataset.min]=Math.min(180,Math.max(0,Math.round(+i.value)||0));saveC(c);times(c)}});
document.addEventListener('change',e=>{const i=e.target,d=i.dataset;
 if(d.crit){const s=new Set(S.crit[d.crit]||[]);i.checked?s.add(+d.i):s.delete(+d.i);S.crit[d.crit]=[...s];save()}
 else if(d.kit){S.kit={...S.kit,[d.kit]:i.checked};save();$('#ks').innerHTML=kitStat()}
 else if(d.tog){const c=cl();c.ch={...c.ch,[d.tog]:i.checked?1:0};saveC(c);render(true);flash(true);refocus(`[data-tog=${d.tog}]`)}});
addEventListener('hashchange',()=>render());
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));
const start=d=>{if(d?.S&&(d.S.u||0)>(S.u||0))S={...S,...d.S};render();connect()};
hot?.ready?hot.ready(start):start(hot?.data??{});
